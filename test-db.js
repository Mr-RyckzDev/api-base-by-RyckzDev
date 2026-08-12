import prisma from "./src/config/database.client.js";

try {
  await prisma.$connect();

  console.log("✅ Prisma conectado!");

  const result = await prisma.$queryRaw`SELECT NOW()`;

  console.log(result);
} catch (error) {
  console.error("❌ Erro:", error);
} finally {
  await prisma.$disconnect();
}
