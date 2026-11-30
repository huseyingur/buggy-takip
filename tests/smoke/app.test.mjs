// Runs the production build against a fake Supabase that rejects every session.
// Needs `npm run build` with NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { after, before, test } from "node:test";

const PORT = 3123;
const base = `http://127.0.0.1:${PORT}`;
let app;
let fake;

before(async () => {
  fake = createServer((_req, res) => {
    res.writeHead(401, { "content-type": "application/json" });
    res.end('{"message":"no session"}');
  }).listen(54321, "127.0.0.1");

  app = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(PORT)], {
    stdio: "ignore",
  });

  for (let i = 0; i < 60; i++) {
    try {
      await fetch(`${base}/robots.txt`);
      return;
    } catch {
      await new Promise((r) => setTimeout(r, 500));
    }
  }
  throw new Error("server did not start");
});

after(() => {
  app?.kill();
  fake?.close();
});

test("protected pages send signed-out visitors to login", async () => {
  const paths = ["/", "/sofor", "/cagri", "/panel", "/panel/kullanicilar", "/b/B-01"];
  for (const path of paths) {
    const res = await fetch(base + path, { redirect: "manual" });
    assert.equal(res.status, 307, path);
    const location = new URL(res.headers.get("location"), base);
    assert.equal(location.pathname, "/giris", path);
    assert.equal(location.searchParams.get("next"), path === "/" ? null : path, path);
  }
});

test("login page renders its form", async () => {
  const res = await fetch(`${base}/giris`);
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.match(html, /name="kullanici"/);
  assert.match(html, /name="sifre"/);
});

test("browser bundle carries no service role key", () => {
  const files = readdirSync(".next/static", { recursive: true }).filter((f) => String(f).endsWith(".js"));
  assert.ok(files.length > 0);
  for (const file of files) {
    const code = readFileSync(`.next/static/${file}`, "utf8");
    // supabase-js itself contains the bare "sb_secret_" prefix, so require a key after it.
    assert.ok(!code.includes("SUPABASE_SERVICE_ROLE_KEY"), `${file} names the service role variable`);
    assert.ok(!/sb_secret_[A-Za-z0-9_-]{10,}/.test(code), `${file} contains a secret key`);
    for (const [, payload] of code.matchAll(/eyJ[\w-]+\.(eyJ[\w-]+)\.[\w-]+/g)) {
      const claims = Buffer.from(payload, "base64url").toString();
      assert.ok(!claims.includes("service_role"), `${file} contains a service role token`);
    }
  }
});
