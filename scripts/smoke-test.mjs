import { spawn } from "node:child_process";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const PORT = 3097;
const BASE = `http://127.0.0.1:${PORT}`;
const ORIGIN = BASE;

const server = spawn(
  "pnpm",
  ["exec", "next", "start", "-H", "127.0.0.1", "-p", String(PORT)],
  { stdio: "ignore" }
);

async function waitForServer() {
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch(`${BASE}/robots.txt`);
      if (r.status === 200) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error("Server failed to start within timeout");
}

function assert(cond, msg) {
  if (!cond) throw new Error(`FAIL: ${msg}`);
  console.log(`PASS: ${msg}`);
}

const testEmail = `smoke_${Date.now()}@example.com`;
let createdSubId = null;

try {
  await waitForServer();

  // 1. SEO, Security Headers & Public Routes
  const home = await fetch(`${BASE}/`);
  assert(home.status === 200, "GET / returns 200");
  assert(home.headers.get("x-frame-options") === "DENY", "X-Frame-Options: DENY");
  assert(home.headers.get("x-content-type-options") === "nosniff", "X-Content-Type-Options: nosniff");
  assert(!home.headers.get("x-powered-by"), "X-Powered-By disabled");

  const robots = await fetch(`${BASE}/robots.txt`);
  assert(robots.status === 200 && (await robots.text()).includes("Disallow: /admin"), "GET /robots.txt blocks /admin");

  const sitemap = await fetch(`${BASE}/sitemap.xml`);
  assert(sitemap.status === 200 && (await sitemap.text()).includes("/curated"), "GET /sitemap.xml includes /curated");

  for (const p of ["/discover", "/curated", "/deals", "/rekomendasi", "/masuk", "/about"]) {
    const r = await fetch(`${BASE}${p}`);
    assert(r.status === 200, `GET ${p} returns 200`);
  }

  // 2. Auth Fail-Closed
  const adminGuest = await fetch(`${BASE}/admin`, { redirect: "manual" });
  assert([302, 303, 307, 308].includes(adminGuest.status), "GET /admin without session redirects");

  const adminApiGuest = await fetch(`${BASE}/api/admin/listings`);
  assert(adminApiGuest.status === 401, "GET /api/admin/listings without session returns 401");

  const savedGuest = await fetch(`${BASE}/tersimpan`, { redirect: "manual" });
  assert([302, 303, 307, 308].includes(savedGuest.status), "GET /tersimpan without session redirects");

  // 3. CSRF Origin Check
  const csrf = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: "https://evil.example" },
    body: JSON.stringify({ email: "admin@persulungan.id", password: "wrong" }),
  });
  assert(csrf.status === 403, "Cross-origin POST /api/auth/login blocked (403)");

  // 4. User Registration + Privilege Isolation + Saved Toggle
  const reg = await fetch(`${BASE}/api/user/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: ORIGIN },
    body: JSON.stringify({ name: "Smoke User", email: testEmail, password: "PasswordKuat123!" }),
  });
  assert(reg.status === 201, "POST /api/user/register returns 201");
  const userCookie = (reg.headers.get("set-cookie") || "").split(";")[0];

  const priv = await fetch(`${BASE}/api/admin/listings`, { headers: { Cookie: userCookie } });
  assert(priv.status === 401, "User session cannot access /api/admin/listings (401)");

  const firstListing = await prisma.listing.findFirst({ where: { status: "PUBLISHED" }, select: { id: true, slug: true } });
  const saveOn = await fetch(`${BASE}/api/user/saved`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: ORIGIN, Cookie: userCookie },
    body: JSON.stringify({ listingId: firstListing.id }),
  });
  assert(saveOn.status === 201 && (await saveOn.json()).saved === true, "User saves listing");

  const saveOff = await fetch(`${BASE}/api/user/saved`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: ORIGIN, Cookie: userCookie },
    body: JSON.stringify({ listingId: firstListing.id }),
  });
  assert(saveOff.status === 200 && (await saveOff.json()).saved === false, "User unsaves listing");

  // 5. Open Redirect & Safe /go/[slug]
  const go = await fetch(`${BASE}/go/${firstListing.slug}?url=https://evil.example`, { redirect: "manual" });
  assert(go.status === 302 && go.headers.get("location") !== "https://evil.example", "GET /go/[slug] ignores open redirect param");

  // 6. Submission XSS Rejection + Valid Submission + Admin Cleanup
  const firstCat = await prisma.category.findFirst({ where: { isActive: true }, select: { id: true } });
  const badSub = await fetch(`${BASE}/api/submissions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: ORIGIN },
    body: JSON.stringify({
      title: "Bad URL",
      description: "Testing javascript URL rejection cleanly.",
      destinationUrl: "javascript:alert(1)",
      categoryId: firstCat.id,
      submitterName: "Tester",
    }),
  });
  assert(badSub.status === 400, "javascript: URL rejected on /api/submissions (400)");

  const goodSub = await fetch(`${BASE}/api/submissions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: ORIGIN },
    body: JSON.stringify({
      title: "Valid Submission",
      description: "Testing valid recommendation submission flow.",
      destinationUrl: "https://shopee.co.id/test-valid",
      categoryId: firstCat.id,
      submitterName: "Tester",
    }),
  });
  assert(goodSub.status === 201, "Valid submission returns 201");
  createdSubId = (await goodSub.json()).submission.id;

  const adminLogin = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: ORIGIN },
    body: JSON.stringify({ email: "admin@persulungan.id", password: "Persulungan!2026" }),
  });
  assert(adminLogin.status === 200, "Admin login returns 200");
  const adminCookie = (adminLogin.headers.get("set-cookie") || "").split(";")[0];

  const delSub = await fetch(`${BASE}/api/admin/submissions/${createdSubId}`, {
    method: "DELETE",
    headers: { Origin: ORIGIN, Cookie: adminCookie },
  });
  assert(delSub.status === 200, "Admin deletes test submission");
  createdSubId = null;

  console.log("\nALL SMOKE & SECURITY TESTS PASSED!");
} catch (err) {
  console.error(err);
  process.exitCode = 1;
} finally {
  await prisma.user.deleteMany({ where: { email: testEmail } }).catch(() => {});
  if (createdSubId) {
    await prisma.submission.deleteMany({ where: { id: createdSubId } }).catch(() => {});
  }
  await prisma.$disconnect();
  server.kill("SIGTERM");
}
