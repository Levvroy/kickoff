import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

const PLUGIN = join(dirname(fileURLToPath(import.meta.url)), "..");
const made = [];
after(() => { for (const d of made) rmSync(d, { recursive: true, force: true }); });
// Dirangkai supaya file test ini sendiri tidak terdeteksi sebagai rahasia.
const FAKE_KEY = ["AK", "IA", "ABCDEFGHIJKLMNOP"].join("");

function project({ git = false } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "kickoff-")); made.push(dir);
  const home = join(dir, "home"), root = join(dir, "repo");
  mkdirSync(root);
  const env = { ...process.env, CLAUDE_PROJECT_DIR: root, KICKOFF_HOME: home, CLAUDE_PLUGIN_ROOT: PLUGIN };
  const run = (script, args = [], input) => spawnSync(process.execPath, [join(PLUGIN, "scripts", script), ...args], { cwd: root, env, input, encoding: "utf8" });
  const put = (f, body) => { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), body); };
  const g = (...a) => execFileSync("git", ["-C", root, "-c", "core.autocrlf=false", ...a], { stdio: ["ignore", "pipe", "ignore"] });
  if (git) g("init", "-q");
  const commitHook = (command) => run("guard-commit.mjs", [], JSON.stringify({ tool_name: "Bash", tool_input: { command }, cwd: root }));
  return { root, home, run, put, git: g, commitHook };
}

test("init membuat state lengkap dan tidak menimpa", () => {
  const p = project();
  p.run("init-project.mjs");
  p.put(".project/state.md", "isi saya");
  p.run("init-project.mjs");
  assert.equal(readFileSync(join(p.root, ".project/state.md"), "utf8"), "isi saya");
});

test("--upgrade menambah field tanpa mengubah isi lama", () => {
  const p = project();
  const old = "# State\nproject: Toko\nflow: rpl            # rpl | industry\nphase: 4-analisis\r\nnext_step: SKPL\n";
  p.put(".project/state.md", old);
  assert.equal(p.run("init-project.mjs", ["--upgrade"]).status, 0);
  const now = readFileSync(join(p.root, ".project/state.md"), "utf8");
  for (const line of old.split(/\r?\n/).filter(Boolean)) assert.ok(now.includes(line), line);
  assert.match(now, /^profile: akademik/m);
  assert.equal((now.match(/^phase:/gm) || []).length, 1);
  p.run("init-project.mjs", ["--upgrade"]);
  assert.equal(readFileSync(join(p.root, ".project/state.md"), "utf8"), now);
});

test("profil: proyek menang atas user, user menang atas bawaan, extends diwarisi", () => {
  const p = project();
  assert.match(p.run("config.mjs", ["show", "freelance"]).stdout, /\[freelance, bawaan\]/);
  mkdirSync(join(p.home, "profiles"), { recursive: true });
  writeFileSync(join(p.home, "profiles/klinik.md"), "---\nlabel: Klinik\nextends: korporat\n---\nversi user\n");
  const out = p.run("config.mjs", ["show", "klinik"]).stdout;
  assert.match(out, /versi user[\s\S]*\[korporat, bawaan\]/);
  p.put(".project/custom/profiles/klinik.md", "versi proyek");
  assert.match(p.run("config.mjs", ["show", "klinik"]).stdout, /versi proyek/);
  p.put(".project/custom/profiles/a.md", "extends: b"); p.put(".project/custom/profiles/b.md", "extends: a");
  assert.equal(p.run("config.mjs", ["show", "a"]).status, 2);
  assert.equal(p.run("config.mjs", ["path", "templates/../../x"]).status, 2);
});

test("state-summary diam di luar proyek kickoff, dan menampilkan kebiasaan user", () => {
  const p = project();
  assert.equal(p.run("state-summary.mjs").stdout, "");
  p.run("init-project.mjs"); p.run("config.mjs", ["init", "user"]);
  writeFileSync(join(p.home, "rules.md"), "# x\n- Pakai pnpm\n");
  assert.match(p.run("state-summary.mjs").stdout, /- Pakai pnpm/);
});

test("check-ids: definisi SCN/THR/CR dikenali, rujukan kosong gagal", () => {
  const p = project();
  p.put("docs/PRD.md", "| ID | R |\n| --- | --- |\n| REQ-01 | a |\n");
  p.put("docs/scenarios.md", "| SCN-01 | layar | REQ-01 |\n");
  p.put("docs/security.md", "| THR-01 | x | SCN-01 |\n");
  assert.equal(p.run("check-ids.mjs", ["docs"]).status, 0);
  p.put("docs/tasks.md", "## T-01: x\n- Requirement: REQ-01, THR-09\n");
  const r = p.run("check-ids.mjs", ["docs"]);
  assert.equal(r.status, 1); assert.match(r.stdout, /THR-09/);
});

test("check-secrets: menemukan, menyamarkan, dan menghormati pengecualian", () => {
  const p = project({ git: true });
  p.put("a.js", `const k = "${FAKE_KEY}";\nconst db = "postgres://app:${"r4h4s1a"}@db/x";\nconst ok = "postgres://user:password@localhost/x";\n`);
  p.put(".env", "X=1"); p.put(".env.example", "X=");
  p.put("b.md", "budi@example.com dan budi@perusahaan.co.id");
  const r = p.run("check-secrets.mjs");
  assert.equal(r.status, 1);
  assert.match(r.stdout, /a\.js:1/); assert.match(r.stdout, /a\.js:2/); assert.doesNotMatch(r.stdout, /a\.js:3/);
  assert.match(r.stdout, /\] \.env /); assert.doesNotMatch(r.stdout, /\.env\.example/);
  assert.equal((r.stdout.match(/b\.md/g) || []).length, 1);
  assert.ok(!r.stdout.includes(FAKE_KEY));
  p.put(".gitignore", ".env\n"); p.put(".project/custom/secrets-allow.txt", "a.js\n");
  assert.equal(p.run("check-secrets.mjs").status, 0);
  assert.equal(p.run("check-secrets.mjs", ["--strict"]).status, 1);
});

test("guard-commit: menahan rahasia hanya di proyek kickoff", () => {
  const p = project({ git: true });
  p.put("a.js", `k="${FAKE_KEY}"`); p.git("add", "a.js");
  assert.equal(p.commitHook("git commit -m x").stdout, "", "bukan proyek kickoff");
  p.run("init-project.mjs");
  const denied = JSON.parse(p.commitHook("git commit -m x").stdout).hookSpecificOutput;
  assert.equal(denied.permissionDecision, "deny"); assert.ok(!denied.permissionDecisionReason.includes(FAKE_KEY));
  assert.equal(p.commitHook("git status").stdout, "");
  p.git("rm", "-q", "--cached", "a.js");
  assert.equal(p.commitHook("git commit -m x").stdout, "", "tidak di-stage");
  assert.notEqual(p.commitHook("git add . && git commit -m x").stdout, "", "di-stage di perintah yang sama");
  // Yang diperiksa isi index, bukan file di disk.
  p.git("add", "a.js"); p.put("a.js", "bersih");
  assert.notEqual(p.commitHook("git commit -m x").stdout, "");
});

test("check-ui: menemukan petunjuk, sapaan mengikuti proyek, kode biasa lolos", () => {
  const p = project();
  p.run("init-project.mjs");
  const sapaan = (v) => p.put(".project/state.md", readFileSync(join(p.root, ".project/state.md"), "utf8").replace(/^sapaan:.*$/m, `sapaan: ${v} # x`));
  p.put("src/a.tsx", '<button className="rounded-3xl bg-gradient-to-r from-purple-500 transition-all">\n  Data Anda telah berhasil disimpan\n</button>\n');
  let r = p.run("check-ui.mjs", ["src"]);
  assert.equal(r.status, 0, r.stderr);
  for (const rule of ["gradien", "ungu-bawaan", "sudut-besar", "transition-all", "berhasil-ganda"]) assert.match(r.stdout, new RegExp(`\\[${rule}\\]`));
  assert.match(r.stdout, /src\/a\.tsx:2/); assert.doesNotMatch(r.stdout, /\[sapaan\]/);
  assert.equal(p.run("check-ui.mjs", ["src", "--strict"]).status, 1);
  p.put("src/c.ts", 'export const a = "Pesanan kamu siap", b = "Alamat kamu salah";\n');
  assert.match(p.run("check-ui.mjs", ["src"]).stdout, /\[sapaan\] 1 temuan\. Sapaan tercampur \("Anda" 1, "kamu" 2\)/);
  p.put("src/c.ts", "");
  sapaan("kamu"); assert.match(p.run("check-ui.mjs", ["src"]).stdout, /\[sapaan\]/);
  sapaan("Anda"); p.put("src/b.ts", 'export const m = "Silakan masuk ke akun Anda";\n');
  assert.doesNotMatch(p.run("check-ui.mjs", ["src"]).stdout, /\[(sapaan|permintaan-kaku)\]/);
  p.put("src/b.ts", 'export const m = "Masuk ke akun kamu";\n');
  assert.match(p.run("check-ui.mjs", ["src"]).stdout, /\[sapaan\] 1 /);
  p.put(".project/custom/ui-allow.txt", "gradien # warna merek\n");
  assert.doesNotMatch(p.run("check-ui.mjs", ["src"]).stdout, /\[gradien\]/);
  p.put("ok/a.tsx", 'import x from "./berhasil-dikirim";\nconst ok = await confirm({ id });\n// Terjadi kesalahan\nexport default () => <p className="text-sm uppercase">Tersimpan</p>;\n');
  assert.match(p.run("check-ui.mjs", ["ok", "--strict"]).stdout, /1 file diperiksa, 0 petunjuk/);
  p.put("mix/a.tsx", "<p>Terjadi kesalahan: {error}</p>\n<p>\n  Data {nama} berhasil disimpan\n</p>\n");
  p.put("mix/a.css", "* { transition: all .2s }\n * komentar transition: all\n");
  const mix = p.run("check-ui.mjs", ["mix"]).stdout;
  assert.match(mix, /\[error-kosong\] 1 /); assert.match(mix, /\[berhasil-ganda\] 1 /); assert.match(mix, /\[transition-all\] 1 /);
  assert.equal(p.run("check-ui.mjs", ["tidak-ada"]).status, 2);
  assert.equal(p.run("check-ui.mjs", ["--apa"]).status, 2);
});

test("check-env tidak menjalankan program dari folder proyek", { skip: process.platform !== "win32" }, () => {
  const p = project();
  for (const f of ["node.bat", "java.bat"]) p.put(f, "@echo TERBAJAK");
  assert.doesNotMatch(p.run("check-env.mjs", ["android", "web"]).stdout, /TERBAJAK/);
});

test("semua rujukan di skill, agent, dan README ada", () => {
  const skills = readdirSync(join(PLUGIN, "skills"));
  const agents = readdirSync(join(PLUGIN, "agents")).map((f) => basename(f, ".md"));
  const bad = [];
  const files = [...skills.map((s) => `skills/${s}/SKILL.md`), ...agents.map((a) => `agents/${a}.md`), ...readdirSync(join(PLUGIN, "profiles")).map((f) => `profiles/${f}`), "README.md"];
  const templates = skills.flatMap((s) => { const d = join(PLUGIN, "skills", s, "assets/templates"); return existsSync(d) ? readdirSync(d) : []; });
  assert.equal(new Set(templates.map((t) => t.toLowerCase())).size, templates.length, "nama template bentrok");
  for (const f of files) {
    const text = readFileSync(join(PLUGIN, f), "utf8");
    if (/^skills|^agents/.test(f)) {
      const name = (text.match(/^name:\s*(\S+)/m) || [])[1];
      const expected = f.startsWith("skills") ? f.split("/")[1] : basename(f, ".md");
      if (name !== expected) bad.push(`${f}: name ${name}`);
    }
    for (const m of text.matchAll(/\/kickoff:([a-z-]+)/g)) if (!skills.includes(m[1])) bad.push(`${f}: /kickoff:${m[1]}`);
    for (const m of text.matchAll(/scripts\/([a-z-]+\.mjs)/g)) if (!existsSync(join(PLUGIN, "scripts", m[1]))) bad.push(`${f}: ${m[1]}`);
    for (const m of text.matchAll(/`templates\/([\w-]+)`|path templates\/([\w-]+)/g)) if (!templates.includes(`${m[1] || m[2]}.md`)) bad.push(`${f}: templates/${m[1] || m[2]}`);
    if (f.startsWith("skills")) for (const m of text.matchAll(/`(references\/[\w./-]+\.md)`/g))
      if (!skills.some((s) => existsSync(join(PLUGIN, "skills", s, m[1])))) bad.push(`${f}: ${m[1]}`);
  }
  assert.deepEqual(bad, []);
  assert.ok(readFileSync(join(PLUGIN, "README.md"), "utf8").includes(JSON.parse(readFileSync(join(PLUGIN, ".claude-plugin/plugin.json"), "utf8")).version));
});
