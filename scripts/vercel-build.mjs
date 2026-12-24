import { execSync } from "node:child_process";

function run(cmd) {
  console.log(`\n> ${cmd}`);
  execSync(cmd, { stdio: "inherit", env: process.env });
}

const dbUrl = (process.env.DATABASE_URL || "").trim();

run("pnpm exec prisma generate");

// Saat deploy produksi ke Supabase PostgreSQL, sinkronkan schema & inisialisasi 8 kategori (tanpa data mock)
if (dbUrl.startsWith("postgres://") || dbUrl.startsWith("postgresql://")) {
  run("pnpm exec prisma db push --skip-generate");
  run("pnpm exec tsx prisma/seed-categories.ts");
}

run("pnpm exec next build");
