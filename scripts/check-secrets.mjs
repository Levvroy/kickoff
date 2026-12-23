// Cari rahasia dan data pribadi di file repo. Hanya membaca. Nilai yang ditemukan selalu disamarkan.
// Pemakaian: node check-secrets.mjs [--staged | --changed] [--strict]
//   (tanpa opsi)  semua file yang dilacak git, ditambah file baru yang tidak di-ignore
//   --staged      hanya isi yang sudah di-stage
//   --changed     yang di-stage, diubah, dan file baru
//   --strict      temuan [CEK] juga membuat exit 1
// Pengecualian: tulis "kickoff:allow-secret" di baris itu, atau path file di .project/custom/secrets-allow.txt.
// Ini pemeriksaan pola, bukan jaminan. Riwayat commit lama tidak diperiksa.
import { execFileSync } from "node:child_process";
import { existsSync, lstatSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

// Windows mencari program di folder kerja lebih dulu. Jalankan dari folder plugin supaya file
// seperti java.bat atau git.exe di repo yang tidak tepercaya tidak ikut terpanggil.
export const SAFE_CWD = dirname(fileURLToPath(import.meta.url));

const MAX = 2_000_000;
const SECRET = [
  ["private key", /-----BEGIN (?:RSA |EC |DSA |OPENSSH |ENCRYPTED )?PRIVATE KEY-----/g],
  ["AWS access key", /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g],
  ["Google API key", /\bAIza[0-9A-Za-z_-]{35}/g],
  ["GitHub token", /\b(?:gh[pousr]_[A-Za-z0-9]{36,255}|github_pat_[A-Za-z0-9_]{50,255})/g],
  ["GitLab token", /\bglpat-[A-Za-z0-9_-]{20,}/g],
  ["Slack token", /\bxox[abeprs]-[A-Za-z0-9-]{10,}/g],
  ["Stripe live key", /\b[rs]k_live_[A-Za-z0-9]{16,}/g],
  ["Anthropic key", /\bsk-ant-[A-Za-z0-9_-]{20,}/g],
  ["OpenAI key", /\bsk-(?:proj|svcacct|admin)-[A-Za-z0-9_-]{20,}/g],
  ["npm token", /\bnpm_[A-Za-z0-9]{36}\b/g],
];
const PLACEHOLDER = /^(?:x+|\*+|<.*|\$.*|%.*|\{.*|your.*|ganti.*|isi.*|change.*|example.*|contoh.*|dummy.*|test.*|fake.*|placeholder.*|password|secret|postgres|root|admin|user|pass)$/i;
const CHECK = [
  ["password di URL", /\b[a-z][a-z0-9+.-]{1,20}:\/\/[^\s:/@"'`]{1,64}:([^\s/@"'`]{3,128})@/gi],
  ["nilai rahasia tertulis langsung", /\b[\w-]{0,40}(?:password|passwd|secret|api_?key|access_?token|private_?key)\b["']?\s{0,4}[:=]\s{0,4}["']([^"'\s]{8,200})["']/gi],
  ["JWT", /(?<![A-Za-z0-9_-])eyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}/g],
  ["email", /(?<![\w.+-])[\w.+-]{1,64}@[a-z0-9-]{1,63}(?:\.[a-z0-9-]{1,63}){0,4}\.[a-z]{2,24}\b/gi],
  ["nomor HP Indonesia", /(?<![\d.])(?:\+62|62|0)8[1-9]\d{7,10}(?!\d)/g],
  // NIK: 6 digit wilayah, tanggal lahir (hari +40 untuk perempuan), bulan, tahun, 4 digit urut.
  ["NIK", /(?<![\d.])[1-9]\d{5}(?:0[1-9]|[1256]\d|[37][01]|4[1-9])(?:0[1-9]|1[0-2])\d{2}\d{4}(?!\d)/g],
];
const SAFE_EMAIL = /@(?:[\w-]+\.)*(?:example\.(?:com|org|net)|[\w-]+\.(?:test|example|invalid)|users\.noreply\.github\.com)$|^(?:no-?reply|git)@|@[\w.-]*\.(?:png|jpe?g|svg|webp|gif)$/i;
const BAD_FILE = /(?:^|\/)(?:\.env(?!\.(?:example|sample|template)$)(?:\.[\w.-]+)?|[^/]+\.(?:jks|keystore|pfx|p12)|key\.properties|id_(?:rsa|dsa|ecdsa|ed25519))$/i;
const SKIP = /(?:^|\/)(?:node_modules|dist|build|vendor)\/|(?:^|\/)(?:package-lock\.json|pnpm-lock\.yaml|yarn\.lock|bun\.lock|Cargo\.lock|composer\.lock|poetry\.lock|uv\.lock|pubspec\.lock|go\.sum)$/;

const mask = (v) => `${v.slice(0, 4)}…(${v.length} karakter)`;

export function scanText(file, text) {
  const out = [];
  text.split(/\r?\n/).forEach((line, i) => {
    if (line.includes("kickoff:allow-secret")) return;
    for (const [level, rules] of [["RAHASIA", SECRET], ["CEK", CHECK]]) {
      for (const [what, re] of rules) for (const m of line.matchAll(re)) {
        const value = m[1] ?? m[0];
        if (m[1] !== undefined && PLACEHOLDER.test(value)) continue;
        if (what === "email" && SAFE_EMAIL.test(value)) continue;
        out.push({ level, what, where: `${file}:${i + 1}`, value: mask(value) });
      }
    }
  });
  return out;
}

export function scanRepo(root, mode = "all") {
  const git = (...a) => execFileSync("git", ["-C", root, ...a], { cwd: SAFE_CWD, maxBuffer: 256 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"] });
  const list = (...a) => git(...a).toString("utf8").split("\0").filter(Boolean);
  const staged = () => list("diff", "--cached", "--name-only", "--diff-filter=d", "--no-renames", "-z");
  const files = new Map(); // path -> dibaca dari index?
  if (mode !== "all") for (const f of staged()) files.set(f, true);
  if (mode === "changed") for (const f of list("ls-files", "-mo", "--exclude-standard", "-z")) files.set(f, false);
  if (mode === "all") for (const f of list("ls-files", "-co", "--exclude-standard", "-z")) files.set(f, false);

  const allowFile = join(root, ".project", "custom", "secrets-allow.txt");
  const allow = new Set(existsSync(allowFile) ? readFileSync(allowFile, "utf8").split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#")) : []);
  const findings = [], skipped = [];
  let scanned = 0;
  for (const [f, index] of files) {
    if (allow.has(f) || SKIP.test(f)) continue;
    const abs = join(root, f);
    if (!index) {
      const st = lstatSync(abs, { throwIfNoEntry: false });
      if (!st?.isFile()) continue; // terhapus, symlink, atau submodule
      if (st.size > MAX) { skipped.push(f); continue; }
    }
    if (BAD_FILE.test(f)) findings.push({ level: "RAHASIA", what: "file kunci atau .env", where: f, value: "jangan masuk git" });
    let buf;
    try { buf = index ? git("cat-file", "blob", `:0:${f}`) : readFileSync(abs); } catch { skipped.push(f); continue; }
    if (buf.length > MAX) { skipped.push(f); continue; }
    if (buf.includes(0)) continue; // biner
    scanned++;
    findings.push(...scanText(f, buf.toString("utf8")));
  }
  return { findings, skipped, scanned };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const mode = args.includes("--staged") ? "staged" : args.includes("--changed") ? "changed" : "all";
  let r;
  try {
    const root = execFileSync("git", ["-C", process.env.CLAUDE_PROJECT_DIR || process.cwd(), "rev-parse", "--show-toplevel"], { cwd: SAFE_CWD, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
    r = scanRepo(root, mode);
  } catch (e) { console.error(`Tidak bisa membaca repo git: ${e.message.split("\n")[0]}`); process.exit(2); }
  const secrets = r.findings.filter((f) => f.level === "RAHASIA"), checks = r.findings.filter((f) => f.level === "CEK");
  console.log(`${r.scanned} file diperiksa. Rahasia: ${secrets.length}. Perlu dicek manusia: ${checks.length}.`);
  for (const f of [...secrets, ...checks.slice(0, 50)]) console.log(`[${f.level}] ${f.where}  ${f.what}: ${f.value}`);
  if (checks.length > 50) console.log(`... ${checks.length - 50} temuan [CEK] lagi.`);
  if (r.skipped.length) console.log(`Tidak diperiksa (terlalu besar atau gagal dibaca): ${r.skipped.join(", ")}`);
  if (secrets.length) console.log("Jika rahasia pernah di-push, anggap sudah bocor: ganti kuncinya. Menghapus file saja tidak cukup.");
  process.exit(secrets.length || (args.includes("--strict") && checks.length) ? 1 : 0);
}
