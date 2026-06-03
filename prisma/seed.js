const { PrismaClient } = require('@prisma/client');
const { faker } = require('@faker-js/faker');
const { scryptSync, randomBytes } = require('crypto');

// Copy of hashPassword from src/lib/auth.ts
function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `${salt}$${hash}`;
}

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  const defaultPassword = 'Password123!';
  const passwordHash = hashPassword(defaultPassword);

  // Create Admin
  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: { passwordHash },
    create: {
      fullName: 'Admin User',
      email: 'admin@example.com',
      passwordHash,
      role: 'ADMIN',
    },
  });

  // Create Project Managers
  const pm1 = await prisma.user.upsert({
    where: { email: 'pm1@example.com' },
    update: { passwordHash },
    create: { fullName: 'PM One', email: 'pm1@example.com', passwordHash, role: 'PROJECT_MANAGER' },
  });

  const pm2 = await prisma.user.upsert({
    where: { email: 'pm2@example.com' },
    update: { passwordHash },
    create: { fullName: 'PM Two', email: 'pm2@example.com', passwordHash, role: 'PROJECT_MANAGER' },
  });

  // Team members
  const members = [];
  for (let i = 0; i < 5; i++) {
    const email = `member${i}@example.com`;
    const user = await prisma.user.upsert({
      where: { email },
      update: { passwordHash },
      create: { fullName: faker.person.fullName(), email, passwordHash, role: 'TEAM_MEMBER' },
    });
    members.push(user);
  }

  // Projects
  const projects = [];
  for (let i = 0; i < 5; i++) {
    const owner = i % 2 === 0 ? pm1 : pm2;
    const project = await prisma.project.upsert({
      where: { id: `project-${i + 1}` },
      update: {},
      create: {
        id: `project-${i + 1}`,
        name: `Project ${i + 1}`,
        description: faker.lorem.paragraph(),
        deadline: faker.date.soon({ days: 30 }),
        ownerId: owner.id,
      },
    });
    projects.push(project);

    // Add members
    await prisma.projectMember.upsert({
      where: { projectId_userId: { projectId: project.id, userId: admin.id } },
      update: { role: 'ADMIN' },
      create: { projectId: project.id, userId: admin.id, role: 'ADMIN' },
    });

    for (const m of members.slice(0, 3)) {
      await prisma.projectMember.upsert({
        where: { projectId_userId: { projectId: project.id, userId: m.id } },
        update: { role: 'TEAM_MEMBER' },
        create: { projectId: project.id, userId: m.id, role: 'TEAM_MEMBER' },
      });
    }
  }

  // Tasks
  for (const project of projects) {
    for (let t = 0; t < 5; t++) {
      const assignee = members[t % members.length];
      await prisma.task.create({
        data: {
          projectId: project.id,
          title: `Task ${t + 1} for ${project.name}`,
          description: faker.lorem.sentences(2),
          assignedTo: assignee.id,
          priority: t % 3 === 0 ? 'HIGH' : t % 3 === 1 ? 'MEDIUM' : 'LOW',
          dueDate: faker.date.soon({ days: 20 }),
        },
      });
    }
  }

  console.log('✅ Seeding complete!');
  console.log('Demo credentials:');
  console.log('  Email: admin@example.com');
  console.log('  Password: Password123!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
