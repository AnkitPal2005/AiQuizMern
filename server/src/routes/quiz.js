import { Router } from 'express';
import prisma from '../lib/prisma.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { generateQuizQuestions, askDoubt } from '../services/groq.js';

const router = Router();

const calcLevel = (xp) => xp < 100 ? 1 : xp < 300 ? 2 : xp < 600 ? 3 : xp < 1000 ? 4 : xp < 2000 ? 5 : xp < 5000 ? 6 : 7;

// Get all published quizzes
router.get('/', async (req, res) => {
  const { categoryId, search } = req.query;
  const quizzes = await prisma.quiz.findMany({
    where: {
      isPublished: true,
      ...(categoryId && { categoryId: parseInt(categoryId) }),
      ...(search && { OR: [{ title: { contains: search, mode: 'insensitive' } }, { topic: { contains: search, mode: 'insensitive' } }] })
    },
    include: { category: true, _count: { select: { questions: true } } },
    orderBy: { createdAt: 'desc' }
  });
  res.json(quizzes);
});

// Get categories
router.get('/categories', async (_, res) => {
  res.json(await prisma.category.findMany());
});

// Get single quiz with questions
router.get('/:id', authenticate, async (req, res) => {
  const quiz = await prisma.quiz.findUnique({
    where: { id: parseInt(req.params.id) },
    include: { questions: { orderBy: { orderIndex: 'asc' } }, category: true }
  });
  if (!quiz) return res.status(404).json({ message: 'Quiz not found' });
  res.json(quiz);
});

// AI Generate quiz
router.post('/generate', authenticate, authorize('Admin', 'Mentor'), async (req, res) => {
  try {
    const { topic, difficulty, questionCount, categoryId, tags } = req.body;
    const questions = await generateQuizQuestions(topic, difficulty, questionCount);

    const quiz = await prisma.quiz.create({
      data: {
        title: `${topic} - ${difficulty} Quiz`,
        topic, difficulty, categoryId: parseInt(categoryId),
        createdById: req.user.id, isAIGenerated: true, isPublished: true,
        tags, timeLimitSeconds: questionCount * 60,
        questions: {
          create: questions.map((q, i) => ({
            text: q.text, optionA: q.optionA, optionB: q.optionB,
            optionC: q.optionC, optionD: q.optionD,
            correctOption: q.correctOption, explanation: q.explanation, orderIndex: i
          }))
        }
      },
      include: { questions: true }
    });
    res.json(quiz);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Submit quiz attempt
router.post('/:id/submit', authenticate, async (req, res) => {
  try {
    const { answers, timeTaken } = req.body; // answers: { questionId: selectedOption }
    const quiz = await prisma.quiz.findUnique({
      where: { id: parseInt(req.params.id) },
      include: { questions: true }
    });
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

    let correct = 0, wrong = 0;
    const answerData = quiz.questions.map(q => {
      const selected = answers[q.id];
      const isCorrect = selected === q.correctOption;
      if (isCorrect) correct++;
      else if (selected) wrong++;
      return { questionId: q.id, selectedOption: selected || null, isCorrect };
    });

    const score = quiz.negativeMarking ? correct * 4 - wrong : correct * 4;

    // XP + streak
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    let xpGained = correct * 10;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const yesterday = new Date(today); yesterday.setDate(yesterday.getDate() - 1);

    let newStreak = user.dailyStreak;
    if (user.lastQuizDate?.toDateString() === yesterday.toDateString()) {
      newStreak++;
      if (newStreak % 7 === 0) xpGained += 50;
    } else if (user.lastQuizDate?.toDateString() !== today.toDateString()) {
      newStreak = 1;
    }

    const newXP = user.xp + xpGained;
    await prisma.user.update({
      where: { id: req.user.id },
      data: { xp: newXP, level: calcLevel(newXP), dailyStreak: newStreak, maxStreak: Math.max(user.maxStreak, newStreak), lastQuizDate: new Date() }
    });

    const attempt = await prisma.quizAttempt.create({
      data: {
        quizId: quiz.id, userId: req.user.id,
        totalQuestions: quiz.questions.length, correctAnswers: correct,
        wrongAnswers: wrong, score, timeTakenSeconds: timeTaken,
        status: 'Completed', completedAt: new Date(), xpGained,
        answers: { create: answerData }
      },
      include: { answers: { include: { question: true } }, quiz: true }
    });

    res.json(attempt);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// export default router;

// Get attempt result by id
router.get('/attempts/:id', authenticate, async (req, res) => {
  const attempt = await prisma.quizAttempt.findUnique({
    where: { id: parseInt(req.params.id) },
    include: {
      quiz: { select: { title: true, topic: true, difficulty: true } },
      answers: { include: { question: true } }
    }
  });
  if (!attempt) return res.status(404).json({ message: 'Not found' });
  if (attempt.userId !== req.user.id && req.user.role !== 'Admin')
    return res.status(403).json({ message: 'Forbidden' });
  res.json(attempt);
});

// AI Doubt solver on quiz result
router.post('/attempts/:id/doubt', authenticate, async (req, res) => {
  const attempt = await prisma.quizAttempt.findUnique({
    where: { id: parseInt(req.params.id) },
    include: { quiz: { select: { title: true, topic: true } } }
  });
  if (!attempt) return res.status(404).json({ message: 'Not found' });
  const answer = await askDoubt(req.body.question, `Quiz topic: ${attempt.quiz.topic}`);
  res.json({ answer });
});

export default router;
