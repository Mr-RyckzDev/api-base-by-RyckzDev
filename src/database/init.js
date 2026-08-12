import prisma from "../config/database.client.js";

async function initDatabase() {
  try {
    console.log("Inicializando banco de dados...");

    // Role enum
    await prisma.$executeRawUnsafe(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1
          FROM pg_type
          WHERE typname = 'Role'
        ) THEN
          CREATE TYPE "Role" AS ENUM (
            'USER',
            'CREATOR'
          );
        END IF;
      END
      $$;
    `);

    // Plan enum
    await prisma.$executeRawUnsafe(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1
          FROM pg_type
          WHERE typname = 'Plan'
        ) THEN
          CREATE TYPE "Plan" AS ENUM (
            'COMMON',
            'PRO',
            'PREMIUM',
            'CREATOR'
          );
        END IF;
      END
      $$;
    `);

    // User
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "User" (
        "id" TEXT PRIMARY KEY,
        "name" TEXT NOT NULL,
        "email" TEXT NOT NULL UNIQUE,
        "passwordHash" TEXT NOT NULL,
        "role" "Role" NOT NULL DEFAULT 'USER',
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // ApiKey
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "ApiKey" (
        "id" TEXT PRIMARY KEY,
        "userId" TEXT NOT NULL,
        "keyHash" TEXT NOT NULL UNIQUE,
        "plan" "Plan" NOT NULL DEFAULT 'COMMON',
        "expiresAt" TIMESTAMP(3),
        "requestLimit" INTEGER,
        "requestCount" INTEGER NOT NULL DEFAULT 0,
        "active" BOOLEAN NOT NULL DEFAULT true,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

        CONSTRAINT "ApiKey_userId_fkey"
          FOREIGN KEY ("userId")
          REFERENCES "User"("id")
          ON DELETE CASCADE
          ON UPDATE CASCADE
      );
    `);

    // Índice para consultas por usuário
    await prisma.$executeRawUnsafe(`
      CREATE INDEX IF NOT EXISTS "ApiKey_userId_idx"
      ON "ApiKey"("userId");
    `);

    console.log("✅ Banco inicializado com sucesso!");
  } catch (error) {
    console.error("❌ Erro ao inicializar banco:");
    console.error(error);
    throw error;
  }
}

export default initDatabase;