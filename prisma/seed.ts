import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  const testUser = await prisma.user.upsert({
    where: { id: "user-123" },
    update: {},
    create: {
      id: "user-123",
      email: "test@example.com",
      name: "SMIU User",
      password: "hashed_password_here", // Added this
      number: "03001234567",           // Added this
    },
  });
  console.log("✅ Test user created/verified:", testUser.id);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });