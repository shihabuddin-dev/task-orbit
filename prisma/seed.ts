import { PrismaClient } from '@prisma/client';
import { faker } from '@faker-js/faker';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create Admin
  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      fullName: 'Admin User',
      email: 'admin@example.com',
      passwordHash: 'DEMO_PASSWORD_HASH',
      role: 'ADMIN',
    },
  });

  // Create Project Managers
  const pm1 = await prisma.user.create({ data: { fullName: 'PM One', email: 'pm1@example.com', passwordHash: 'DEMO', role: 'PROJECT_MANAGER' } });
  const pm2 = await prisma.user.create({ data: { fullName: 'PM Two', email: 'pm2@example.com', passwordHash: 'DEMO', role: 'PROJECT_MANAGER' } });

  // Team members
  const members = [];
  for (let i = 0; i < 5; i++) {
    const u = await prisma.user.create({ data: { fullName: faker.person.fullName(), email: `member${i}@example.com`, passwordHash: 'DEMO', role: 'TEAM_MEMBER' } });
    members.push(u);
  }

  // Projects
  const projects = [];
  for (let i = 0; i < 5; i++) {
    const owner = i % 2 === 0 ? pm1 : pm2;
    const project = await prisma.project.create({
      data: {
        name: `Project ${i + 1}`,
        description: faker.lorem.paragraph(),
        deadline: faker.date.soon({ days: 30 }),
        ownerId: owner.id,
      },
    });
    projects.push(project);

    // Add members
    await prisma.projectMember.create({ data: { projectId: project.id, userId: admin.id, role: 'ADMIN' } });
    for (const m of members.slice(0, 3)) {
      await prisma.projectMember.create({ data: { projectId: project.id, userId: m.id, role: 'TEAM_MEMBER' } });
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

  console.log('Seeding complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
