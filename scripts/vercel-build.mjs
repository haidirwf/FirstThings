import { execSync } from "node:child_process";

function run(cmd, extraEnv = {}) {
  console.log(`\n> ${cmd}`);
  execSync(cmd, {
    stdio: "inherit",
    env: { ...process.env, ...extraEnv },
  });
}

const dbUrl = (process.env.DATABASE_URL || "").trim();
const isSqlite = !dbUrl || dbUrl.startsWith("file:");

run("pnpm exec prisma generate");

if (isSqlite) {
  const sqliteEnv = { DATABASE_URL: "file:./dev.db" };
  run("pnpm exec prisma db push --accept-data-loss", sqliteEnv);
  run("pnpm exec tsx prisma/seed.ts", sqliteEnv);
  run("pnpm exec tsx prisma/seed-phase23.ts", sqliteEnv);
}

run("pnpm exec next build");
