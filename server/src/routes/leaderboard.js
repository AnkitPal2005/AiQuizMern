import { Router } from 'express';
import prisma from '../lib/prisma.js';

const router = Router();

router.get('/', async (_, res) => {
  const users = await prisma.user.findMany({
    select: { id: true, fullName: true, xp: true, level: true, avatarUrl: true, _count: { select: { quizAttempts: true } } },
    orderBy: { xp: 'desc' },
    take: 20
  });
  res.json(users);
});

export default router;
