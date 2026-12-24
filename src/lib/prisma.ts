import "server-only";
import fs from "fs";
import path from "path";
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function resolveDatabaseUrl(): string | undefined {
  const envUrl = process.env.DATABASE_URL?.trim();

  // Mode preview Vercel sebelum terhubung ke Supabase PostgreSQL:
  // salin prisma/dev.db (read-only) ke /tmp/firstthings.db (writable) saat cold start.
  if (process.env.VERCEL && (!envUrl || envUrl.startsWith("file:"))) {
    const tmpDb = "/tmp/firstthings.db";
    if (!fs.existsSync(tmpDb)) {
      const bundledDb = path.join(process.cwd(), "prisma", "dev.db");
      if (fs.existsSync(bundledDb)) {
        fs.copyFileSync(bundledDb, tmpDb);
      }
    }
    return `file:${tmpDb}`;
  }

  return envUrl;
}

function createPrismaClient() {
  const url = resolveDatabaseUrl();
  return new PrismaClient({
    ...(url ? { datasources: { db: { url } } } : {}),
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
