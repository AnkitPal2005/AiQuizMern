import { Router } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../lib/prisma.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();
router.use(authenticate, authorize('Admin'));

// ── STATS ────────────────────────────────────────────────────
router.get('/stats', async (_, res) => {
  const [users, quizzes, attempts, problems, mentors, students] = await Promise.all([
    prisma.user.count(),
    prisma.quiz.count(),
    prisma.quizAttempt.count(),
    prisma.codingProblem.count(),
    prisma.user.count({ where: { role: 'Mentor' } }),
    prisma.user.count({ where: { role: 'Student' } }),
  ]);
  res.json({ users, quizzes, attempts, problems, mentors, students });
});

// ── USERS (all) ──────────────────────────────────────────────
router.get('/users', async (req, res) => {
  const { role } = req.query;
  const users = await prisma.user.findMany({
    where: role ? { role } : undefined,
    select: { id: true, email: true, fullName: true, role: true, xp: true, level: true, dailyStreak: true, createdAt: true },
    orderBy: { createdAt: 'desc' }
  });
  res.json(users);
});

router.get('/users/:id', async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.params.id },
    select: { id: true, email: true, fullName: true, role: true, xp: true, level: true, dailyStreak: true, createdAt: true }
  });
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
});

router.post('/users', async (req, res) => {
  try {
    const { email, password, fullName, role } = req.body;
    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) return res.status(400).json({ message: 'Email already exists' });

    const user = await prisma.user.create({
      data: { email, password: await bcrypt.hash(password, 12), fullName, role },
      select: { id: true, email: true, fullName: true, role: true }
    });
    res.status(201).json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/users/:id', async (req, res) => {
  try {
    const { password, ...data } = req.body;
    const update = password ? { ...data, password: await bcrypt.hash(password, 12) } : data;
    const user = await prisma.user.update({
      where: { id: req.params.id }, data: update,
      select: { id: true, email: true, fullName: true, role: true, xp: true }
    });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/users/:id', async (req, res) => {
  await prisma.user.delete({ where: { id: req.params.id } });
  res.json({ message: 'User deleted' });
});

// ── QUIZZES ──────────────────────────────────────────────────
router.get('/quizzes', async (_, res) => {
  const quizzes = await prisma.quiz.findMany({
    include: {
      category: true,
      createdBy: { select: { fullName: true } },
      _count: { select: { questions: true, attempts: true } }
    },
    orderBy: { createdAt: 'desc' }
  });
  res.json(quizzes);
});

router.patch('/quizzes/:id/toggle', async (req, res) => {
  const quiz = await prisma.quiz.findUnique({ where: { id: parseInt(req.params.id) } });
  if (!quiz) return res.status(404).json({ message: 'Not found' });
  const updated = await prisma.quiz.update({
    where: { id: quiz.id },
    data: { isPublished: !quiz.isPublished }
  });
  res.json({ isPublished: updated.isPublished });
});

router.delete('/quizzes/:id', async (req, res) => {
  await prisma.quiz.delete({ where: { id: parseInt(req.params.id) } });
  res.json({ message: 'Quiz deleted' });
});

// ── CODING PROBLEMS ──────────────────────────────────────────
router.get('/problems', async (_, res) => {
  const problems = await prisma.codingProblem.findMany({
    include: {
      category: true,
      createdBy: { select: { fullName: true } },
      _count: { select: { testCases: true, submissions: true } }
    },
    orderBy: { createdAt: 'desc' }
  });
  res.json(problems);
});

router.patch('/problems/:id/toggle', async (req, res) => {
  const p = await prisma.codingProblem.findUnique({ where: { id: parseInt(req.params.id) } });
  if (!p) return res.status(404).json({ message: 'Not found' });
  const updated = await prisma.codingProblem.update({
    where: { id: p.id },
    data: { isPublished: !p.isPublished }
  });
  res.json({ isPublished: updated.isPublished });
});

router.delete('/problems/:id', async (req, res) => {
  await prisma.codingProblem.delete({ where: { id: parseInt(req.params.id) } });
  res.json({ message: 'Problem deleted' });
});

// ── STUDY PLANS ──────────────────────────────────────────────
router.get('/study-plans', async (_, res) => {
  const plans = await prisma.studyPlan.findMany({
    include: { _count: { select: { items: true, enrollments: true } } },
    orderBy: { createdAt: 'desc' }
  });
  res.json(plans);
});

router.delete('/study-plans/:id', async (req, res) => {
  await prisma.studyPlan.delete({ where: { id: parseInt(req.params.id) } });
  res.json({ message: 'Deleted' });
});

// ── CATEGORIES ───────────────────────────────────────────────
router.get('/categories', async (_, res) => {
  res.json(await prisma.category.findMany());
});

router.post('/categories', async (req, res) => {
  const cat = await prisma.category.create({ data: req.body });
  res.json(cat);
});

router.delete('/categories/:id', async (req, res) => {
  await prisma.category.delete({ where: { id: parseInt(req.params.id) } });
  res.json({ message: 'Deleted' });
});

// ── POTD (set manually) ──────────────────────────────────────
router.post('/potd', async (req, res) => {
  const { problemId, date, bonusXP } = req.body;
  const d = new Date(date); d.setHours(0, 0, 0, 0);
  const potd = await prisma.problemOfTheDay.upsert({
    where: { date: d },
    create: { date: d, problemId: parseInt(problemId), bonusXP: bonusXP || 25 },
    update: { problemId: parseInt(problemId), bonusXP: bonusXP || 25 }
  });
  res.json(potd);
});

export default router;
