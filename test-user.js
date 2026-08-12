import prisma from "./src/config/database.client.js";

try {
  const users = await prisma.user.findMany();

  console.log("Usuários:", users);
} catch (error) {
  console.error(error);
} finally {
  await prisma.$disconnect();
}
