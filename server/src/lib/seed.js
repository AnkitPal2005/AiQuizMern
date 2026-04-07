import bcrypt from 'bcryptjs';
import prisma from './prisma.js';

export async function seedAdmin() {
  const email = 'Ankit@admin.com';
  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) return;

  await prisma.user.create({
    data: {
      email,
      password: await bcrypt.hash('Ankit@123', 12),
      fullName: 'Ankit Admin',
      role: 'Admin'
    }
  });
  console.log('✅ Admin seeded: Ankit@admin.com / Ankit@123');
}

export async function seedCategories() {
  const count = await prisma.category.count();
  if (count > 0) return;

  await prisma.category.createMany({
    data: [
      { name: 'Data Structures & Algorithms', iconClass: 'bi-diagram-3', colorHex: '#6366f1' },
      { name: 'Computer Networks', iconClass: 'bi-hdd-network', colorHex: '#0ea5e9' },
      { name: 'Operating Systems', iconClass: 'bi-cpu', colorHex: '#10b981' },
      { name: 'Database Management', iconClass: 'bi-database', colorHex: '#f59e0b' },
      { name: 'Object Oriented Programming', iconClass: 'bi-boxes', colorHex: '#ef4444' },
      { name: 'System Design', iconClass: 'bi-layers', colorHex: '#8b5cf6' },
      { name: 'DotNet', iconClass: 'bi-code-slash', colorHex: '#8b5cf5' },
    ]
  });
  console.log('✅ Categories seeded');
}

export async function seedBadges() {
  const count = await prisma.badge.count();
  if (count > 0) return;

  await prisma.badge.createMany({
    data: [
      { name: 'First Step', description: 'Complete your first quiz', iconClass: 'bi-star', colorHex: '#f59e0b', xpRequired: 0 },
      { name: 'Rising Star', description: 'Earn 100 XP', iconClass: 'bi-star-fill', colorHex: '#f59e0b', xpRequired: 100 },
      { name: 'Scholar', description: 'Earn 500 XP', iconClass: 'bi-mortarboard', colorHex: '#6366f1', xpRequired: 500 },
      { name: 'Expert', description: 'Earn 1000 XP', iconClass: 'bi-trophy', colorHex: '#10b981', xpRequired: 1000 },
      { name: 'Legend', description: 'Earn 5000 XP', iconClass: 'bi-trophy-fill', colorHex: '#ef4444', xpRequired: 5000 },
    ]
  });
  console.log('✅ Badges seeded');
}
