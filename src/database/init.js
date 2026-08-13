/*
import prisma from "../config/database.client.js";

async function initDatabase() {
  try {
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
            'ADMIN'
          );
        END IF;
      END
      $$;
    `);

    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "User" (
        "id" TEXT PRIMARY KEY,
        "name" TEXT NOT NULL,
        "email" TEXT NOT NULL UNIQUE,
        "passwordHash" TEXT NOT NULL,
        "role" "Role" NOT NULL DEFAULT 'USER',
        "refreshToken" TEXT,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await prisma.$executeRawUnsafe(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns 
          WHERE table_name='User' AND column_name='refreshToken'
        ) THEN
          ALTER TABLE "User" ADD COLUMN "refreshToken" TEXT;
        END IF;
      END
      $$;
    `);

    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "ApiKey" (
        "id" TEXT PRIMARY KEY,
        "key" TEXT NOT NULL UNIQUE,
        "name" TEXT NOT NULL,
        "userId" TEXT NOT NULL,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "lastUsed" TIMESTAMP(3),

        CONSTRAINT "ApiKey_userId_fkey"
          FOREIGN KEY ("userId")
          REFERENCES "User"("id")
          ON DELETE CASCADE
          ON UPDATE CASCADE
      );
    `);

    await prisma.$executeRawUnsafe(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns 
          WHERE table_name='ApiKey' AND column_name='lastUsed'
        ) THEN
          ALTER TABLE "ApiKey" ADD COLUMN "lastUsed" TIMESTAMP(3);
        END IF;
      END
      $$;
    `);
*/

import prisma from "../config/database.client.js";

async function initDatabase() {
  try {
    // 1. Criação do Enum (se não existir)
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
            'ADMIN'
          );
        END IF;
      END
      $$;
    `);

    // 2. Atualização do Enum (adiciona ADMIN caso o enum antigo só tivesse CREATOR)
    await prisma.$executeRawUnsafe(`
      DO $$
      BEGIN
        IF EXISTS (SELECT 1 FROM pg_type WHERE typname = 'Role') THEN
          IF NOT EXISTS (
            SELECT 1 FROM pg_enum 
            WHERE enumtypid = (SELECT oid FROM pg_type WHERE typname = 'Role') 
            AND enumlabel = 'ADMIN'
          ) THEN
            ALTER TYPE "Role" ADD VALUE 'ADMIN';
          END IF;
        END IF;
      END
      $$;
    `);
/*
    // 3. Tabela User e restante do código...
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "User" (
// ... resto do seu código
*/
    await prisma.$executeRawUnsafe(`
      CREATE INDEX IF NOT EXISTS "ApiKey_userId_idx"
      ON "ApiKey"("userId");
    `);

  } catch (error) {
    throw error;
  }
}

export default initDatabase;
