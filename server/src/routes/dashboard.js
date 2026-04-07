import { Router } from 'express';
import prisma from '../lib/prisma.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, async (req, res) => {
  const [user, recentAttempts, recentSubmissions, badges] = await Promise.all([
    prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, fullName: true, xp: true, level: true, dailyStreak: true, maxStreak: true, avatarUrl: true }
    }),
    prisma.quizAttempt.findMany({
      where: { userId: req.user.id, status: 'Completed' },
      include: { quiz: { select: { title: true, difficulty: true } } },
      orderBy: { completedAt: 'desc' }, take: 5
    }),
    prisma.codingSubmission.findMany({
      where: { userId: req.user.id },
      include: { problem: { select: { title: true, difficulty: true } } },
      orderBy: { submittedAt: 'desc' }, take: 5
    }),
    prisma.userBadge.findMany({
      where: { userId: req.user.id },
      include: { badge: true }
    })
  ]);

  res.json({ user, recentAttempts, recentSubmissions, badges });
});

export default router;
