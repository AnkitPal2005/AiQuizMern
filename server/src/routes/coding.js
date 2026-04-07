import { Router } from 'express';
import prisma from '../lib/prisma.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { generateCodingProblem, getCodingHint, reviewCode, executeCode, askDoubt } from '../services/groq.js';

const router = Router();
const calcLevel = (xp) => xp < 100 ? 1 : xp < 300 ? 2 : xp < 600 ? 3 : xp < 1000 ? 4 : xp < 2000 ? 5 : xp < 5000 ? 6 : 7;

// ── STATIC ROUTES FIRST (before /:id) ────────────────────────

// AI Generate problem
router.post('/ai/generate', authenticate, authorize('Admin', 'Mentor'), async (req, res) => {
  try {
    const { topic, difficulty, categoryId } = req.body;
    const generated = await generateCodingProblem(topic, difficulty);
    const problem = await prisma.codingProblem.create({
      data: {
        title: generated.title,
        description: generated.description,
        constraints: generated.constraints,
        sampleInput: generated.sampleInput,
        sampleOutput: generated.sampleOutput,
        difficulty,
        categoryId: parseInt(categoryId),
        createdById: req.user.id,
        isPublished: true,
        testCases: { create: (generated.testCases || []).map((tc, i) => ({ ...tc, orderIndex: i })) }
      },
      include: { testCases: true, category: true }
    });
    res.json(problem);
  } catch (err) {
    console.error('AI generate error:', err.message);
    res.status(500).json({ message: err.message });
  }
});

// Problem of the Day
router.get('/potd/today', async (req, res) => {
  try {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    let potd = await prisma.problemOfTheDay.findUnique({
      where: { date: today },
      include: { problem: { include: { category: true } } }
    });
    if (!potd) {
      const problems = await prisma.codingProblem.findMany({ where: { isPublished: true } });
      if (!problems.length) return res.json(null);
      const rnd = problems[Math.floor(Math.random() * problems.length)];
      potd = await prisma.problemOfTheDay.create({
        data: { date: today, problemId: rnd.id },
        include: { problem: { include: { category: true } } }
      });
    }
    res.json(potd);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get bookmarks
router.get('/user/bookmarks', authenticate, async (req, res) => {
  const bookmarks = await prisma.problemBookmark.findMany({
    where: { userId: req.user.id },
    include: { problem: { include: { category: true } } },
    orderBy: { bookmarkedAt: 'desc' }
  });
  res.json(bookmarks);
});

// Study Plans
router.get('/study-plans/all', async (_, res) => {
  const plans = await prisma.studyPlan.findMany({
    where: { isPublished: true },
    include: { _count: { select: { items: true } } }
  });
  res.json(plans);
});

router.post('/study-plans', authenticate, authorize('Admin', 'Mentor'), async (req, res) => {
  const { title, description, durationDays, items } = req.body;
  const plan = await prisma.studyPlan.create({
    data: { title, description, durationDays, items: { create: items } },
    include: { items: true }
  });
  res.json(plan);
});

router.get('/study-plans/:id', authenticate, async (req, res) => {
  const plan = await prisma.studyPlan.findUnique({
    where: { id: parseInt(req.params.id) },
    include: { items: { include: { problem: { include: { category: true } } }, orderBy: { dayNumber: 'asc' } } }
  });
  res.json(plan);
});

router.post('/study-plans/:id/enroll', authenticate, async (req, res) => {
  const enrollment = await prisma.userStudyPlan.upsert({
    where: { userId_planId: { userId: req.user.id, planId: parseInt(req.params.id) } },
    create: { userId: req.user.id, planId: parseInt(req.params.id) },
    update: {}
  });
  res.json(enrollment);
});

// Discussion upvote
router.post('/discussions/:commentId/upvote', authenticate, async (req, res) => {
  const comment = await prisma.problemDiscussion.update({
    where: { id: parseInt(req.params.commentId) },
    data: { upvotes: { increment: 1 } }
  });
  res.json({ upvotes: comment.upvotes });
});

// ── GET ALL PROBLEMS ──────────────────────────────────────────
router.get('/', async (req, res) => {
  const { difficulty, categoryId } = req.query;
  const problems = await prisma.codingProblem.findMany({
    where: {
      isPublished: true,
      ...(difficulty && { difficulty }),
      ...(categoryId && { categoryId: parseInt(categoryId) })
    },
    include: { category: true, _count: { select: { testCases: true, submissions: true } } },
    orderBy: [{ difficulty: 'asc' }, { title: 'asc' }]
  });
  res.json(problems);
});

// Create problem
router.post('/', authenticate, authorize('Admin', 'Mentor'), async (req, res) => {
  try {
    const { title, description, constraints, sampleInput, sampleOutput, difficulty, categoryId, tags, testCases } = req.body;
    const problem = await prisma.codingProblem.create({
      data: {
        title, description, constraints, sampleInput, sampleOutput,
        difficulty, categoryId: parseInt(categoryId), tags,
        createdById: req.user.id,
        testCases: { create: testCases.map((tc, i) => ({ ...tc, orderIndex: i })) }
      },
      include: { testCases: true }
    });
    res.status(201).json(problem);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── DYNAMIC /:id ROUTES ───────────────────────────────────────

// Get single problem
router.get('/:id', authenticate, async (req, res) => {
  const problem = await prisma.codingProblem.findUnique({
    where: { id: parseInt(req.params.id) },
    include: {
      category: true,
      testCases: { where: { isHidden: false }, orderBy: { orderIndex: 'asc' } }
    }
  });
  if (!problem) return res.status(404).json({ message: 'Problem not found' });
  res.json(problem);
});

// Update problem
router.put('/:id', authenticate, authorize('Admin', 'Mentor'), async (req, res) => {
  try {
    const { testCases, ...data } = req.body;
    await prisma.testCase.deleteMany({ where: { problemId: parseInt(req.params.id) } });
    const problem = await prisma.codingProblem.update({
      where: { id: parseInt(req.params.id) },
      data: { ...data, testCases: { create: testCases.map((tc, i) => ({ ...tc, orderIndex: i })) } },
      include: { testCases: true }
    });
    res.json(problem);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete problem
router.delete('/:id', authenticate, authorize('Admin'), async (req, res) => {
  await prisma.codingProblem.delete({ where: { id: parseInt(req.params.id) } });
  res.json({ message: 'Deleted' });
});

// Run code (visible test cases)
router.post('/:id/run', authenticate, async (req, res) => {
  try {
    const { code, language } = req.body;
    const testCases = await prisma.testCase.findMany({
      where: { problemId: parseInt(req.params.id), isHidden: false },
      orderBy: { orderIndex: 'asc' }
    });

    const results = await Promise.all(testCases.map(async (tc, idx) => {
      const start = Date.now();
      const { output, error } = await executeCode(code, language, tc.input);
      const passed = output.trim() === tc.expectedOutput.trim() && !error;
      return { testCaseIndex: idx, passed, actualOutput: output, expectedOutput: tc.expectedOutput, errorMessage: error, executionTimeMs: Date.now() - start, isHidden: false };
    }));

    res.json(results);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Submit code (all test cases)
router.post('/:id/submit', authenticate, async (req, res) => {
  try {
    const { code, language } = req.body;
    const problem = await prisma.codingProblem.findUnique({
      where: { id: parseInt(req.params.id) },
      include: { testCases: { orderBy: { orderIndex: 'asc' } } }
    });
    if (!problem) return res.status(404).json({ message: 'Problem not found' });

    const results = await Promise.all(problem.testCases.map(async (tc, idx) => {
      const start = Date.now();
      const { output, error } = await executeCode(code, language, tc.input);
      const passed = output.trim() === tc.expectedOutput.trim() && !error;
      return {
        testCaseIndex: idx, passed,
        actualOutput: tc.isHidden ? null : output,
        expectedOutput: tc.isHidden ? null : tc.expectedOutput,
        errorMessage: error,
        executionTimeMs: Date.now() - start,
        isHidden: tc.isHidden,
        testCaseId: tc.id
      };
    }));

    const passed = results.filter(r => r.passed).length;
    const total = results.length;
    const hasError = results.some(r => r.errorMessage);
    const status = passed === total ? 'Accepted'
      : results.some(r => r.errorMessage?.toLowerCase().includes('compile')) ? 'CompileError'
      : hasError ? 'RuntimeError' : 'WrongAnswer';

    let xpGained = 0;
    if (status === 'Accepted') {
      xpGained = problem.difficulty === 'Easy' ? 50 : problem.difficulty === 'Medium' ? 100 : 200;
      const user = await prisma.user.findUnique({ where: { id: req.user.id } });
      const newXP = user.xp + xpGained;
      await prisma.user.update({ where: { id: req.user.id }, data: { xp: newXP, level: calcLevel(newXP) } });
    }

    const submission = await prisma.codingSubmission.create({
      data: {
        code, language, status, testCasesPassed: passed, totalTestCases: total,
        xpGained, userId: req.user.id, problemId: problem.id,
        executionTimeMs: Math.max(...results.map(r => r.executionTimeMs || 0)),
        testCaseResults: {
          create: results.map(r => ({
            passed: r.passed,
            actualOutput: r.actualOutput,
            errorMessage: r.errorMessage,
            executionTimeMs: r.executionTimeMs,
            testCaseId: r.testCaseId
          }))
        }
      }
    });

    res.json({ ...submission, results });
  } catch (err) {
    console.error('Submit error:', err.message);
    res.status(500).json({ message: err.message });
  }
});

// AI Hint
router.post('/:id/hint', authenticate, async (req, res) => {
  try {
    const problem = await prisma.codingProblem.findUnique({ where: { id: parseInt(req.params.id) } });
    const hint = await getCodingHint(problem.title, problem.description, req.body.code, req.body.language, req.body.hintLevel);
    res.json({ hint });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// AI Code Review
router.post('/:id/review', authenticate, async (req, res) => {
  try {
    const problem = await prisma.codingProblem.findUnique({ where: { id: parseInt(req.params.id) } });
    const review = await reviewCode(problem.title, req.body.code, req.body.language);
    res.json({ review });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// AI Doubt
router.post('/:id/doubt', authenticate, async (req, res) => {
  try {
    const problem = await prisma.codingProblem.findUnique({ where: { id: parseInt(req.params.id) } });
    const answer = await askDoubt(req.body.question, `Problem: ${problem.title}\n${problem.description}`);
    res.json({ answer });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Bookmark toggle
router.post('/:id/bookmark', authenticate, async (req, res) => {
  const existing = await prisma.problemBookmark.findUnique({
    where: { userId_problemId: { userId: req.user.id, problemId: parseInt(req.params.id) } }
  });
  if (existing) {
    await prisma.problemBookmark.delete({ where: { id: existing.id } });
    return res.json({ bookmarked: false });
  }
  await prisma.problemBookmark.create({ data: { userId: req.user.id, problemId: parseInt(req.params.id) } });
  res.json({ bookmarked: true });
});

// Discussions
router.get('/:id/discussions', async (req, res) => {
  const discussions = await prisma.problemDiscussion.findMany({
    where: { problemId: parseInt(req.params.id), parentId: null },
    include: {
      user: { select: { fullName: true, avatarUrl: true } },
      replies: { include: { user: { select: { fullName: true } } } }
    },
    orderBy: { upvotes: 'desc' }
  });
  res.json(discussions);
});

router.post('/:id/discussions', authenticate, async (req, res) => {
  const comment = await prisma.problemDiscussion.create({
    data: {
      content: req.body.content,
      userId: req.user.id,
      problemId: parseInt(req.params.id),
      parentId: req.body.parentId || null
    },
    include: { user: { select: { fullName: true } } }
  });
  res.json(comment);
});

export default router;
