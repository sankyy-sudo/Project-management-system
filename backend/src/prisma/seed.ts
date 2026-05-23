import bcrypt from "bcryptjs";
import { PrismaClient, Role } from "@prisma/client";

const prisma = new PrismaClient();

const password = async () => bcrypt.hash("Password@123", 12);

async function main() {
  const hash = await password();
  const superAdmin = await prisma.user.upsert({
    where: { email: "admin@computingmindtechnology.com" },
    update: {},
    create: {
      name: "Computing Mind Admin",
      email: "admin@computingmindtechnology.com",
      password: hash,
      role: Role.SUPER_ADMIN,
      isEmailVerified: true,
      designation: "Super Admin"
    }
  });

  const manager = await prisma.user.upsert({
    where: { email: "pm@computingmindtechnology.com" },
    update: {},
    create: {
      name: "Project Manager",
      email: "pm@computingmindtechnology.com",
      password: hash,
      role: Role.PROJECT_MANAGER,
      isEmailVerified: true,
      designation: "Project Manager"
    }
  });

  const employee = await prisma.user.upsert({
    where: { email: "employee@computingmindtechnology.com" },
    update: {},
    create: {
      name: "Team Member",
      email: "employee@computingmindtechnology.com",
      password: hash,
      role: Role.EMPLOYEE,
      isEmailVerified: true,
      designation: "Full Stack Developer"
    }
  });

  const clientUser = await prisma.user.upsert({
    where: { email: "client@example.com" },
    update: {},
    create: {
      name: "Client Partner",
      email: "client@example.com",
      password: hash,
      role: Role.CLIENT,
      isEmailVerified: true
    }
  });

  const client = await prisma.client.upsert({
    where: { email: "client@example.com" },
    update: {},
    create: {
      companyName: "Northstar Digital",
      contactName: "Client Partner",
      email: "client@example.com",
      phone: "+91-9999999999",
      userId: clientUser.id
    }
  });

  const team = await prisma.team.create({
    data: {
      name: "Platform Delivery",
      description: "Core delivery team",
      members: {
        create: [
          { userId: manager.id, role: "Lead" },
          { userId: employee.id, role: "Developer" }
        ]
      }
    }
  });

  const project = await prisma.project.create({
    data: {
      name: "Enterprise PMS Rollout",
      key: "PMS",
      description: "Company-wide project management platform rollout.",
      status: "IN_PROGRESS",
      priority: "HIGH",
      budget: 250000,
      managerId: manager.id,
      clientId: client.id,
      teamId: team.id,
      milestones: {
        create: [
          { title: "Discovery complete", completedAt: new Date() },
          { title: "MVP launch", dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) }
        ]
      }
    }
  });

  await prisma.task.createMany({
    data: [
      {
        title: "Finalize authentication flow",
        description: "Access, refresh, OTP and RBAC verification.",
        projectId: project.id,
        creatorId: superAdmin.id,
        assigneeId: employee.id,
        status: "IN_PROGRESS",
        priority: "CRITICAL",
        dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)
      },
      {
        title: "Prepare client dashboard",
        projectId: project.id,
        creatorId: manager.id,
        assigneeId: employee.id,
        status: "TODO",
        priority: "HIGH"
      }
    ]
  });

  await prisma.notification.create({
    data: {
      userId: employee.id,
      title: "Welcome to Computing Mind PMS",
      body: "Your workspace is ready.",
      type: "SYSTEM"
    }
  });
}

main()
  .then(async () => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
