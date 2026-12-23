// Bangun matriks traceability kode dari komentar "trace:" di source code.
// Contoh komentar:  // trace: UC03, KF05, C04     atau   # trace: UC01, C02
// Pemakaian: node trace-matrix.mjs [folder ...] [--out docs/trace-code.md]
// Tanpa folder: memakai src, app, lib, apps, packages, src-tauri yang ada.
// Pakai --out di PowerShell, karena ">" bisa menyimpan file sebagai UTF-16.
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from "node:fs";
import { join, relative, extname, dirname } from "node:path";

const args = process.argv.slice(2);
const o = args.indexOf("--out");
const out = o >= 0 ? args.splice(o, 2)[1] : null;
if (o >= 0 && !out) { console.error("--out butuh nama file."); process.exit(2); }
const dirs = args.length ? args : ["src", "app", "lib", "apps", "packages", "src-tauri"].filter((d) => existsSync(d));
const missing = dirs.filter((d) => !existsSync(d));
if (missing.length || !dirs.length) { console.error(`Folder tidak ditemukan: ${missing.join(", ") || "src"}`); process.exit(2); }

const SKIP = new Set(["node_modules", ".git", "dist", "build", "target", "venv", ".venv", ".next", "bin", "obj", ".gradle", ".dart_tool", "Pods", "__pycache__"]);
const EXT = new Set([".js", ".mjs", ".cjs", ".jsx", ".ts", ".tsx", ".vue", ".svelte", ".astro", ".py", ".java", ".kt", ".kts", ".dart", ".swift", ".cs", ".xaml", ".rs", ".go", ".php", ".rb", ".c", ".cc", ".cpp", ".h", ".hpp", ".sql", ".html", ".css", ".scss", ".xml", ".sh", ".ps1"]);
const SYMBOL = /\b(?:class|interface|object|struct|enum|trait|mixin|extension|function|def|fun|fn|func|const|val|record)\s+(?!class\b)([A-Za-z_]\w*)/;
// Metode gaya C#/Java/Dart tanpa kata kunci, misalnya "Future<void> simpan(" atau "public int Hitung(".
const METHOD = /^\s*(?:[\w<>\[\],.?]+\s+)+([A-Za-z_]\w*)\s*\(/;

const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => {
  if (SKIP.has(e.name)) return [];
  const p = join(d, e.name);
  if (e.isDirectory()) return walk(p);
  return EXT.has(extname(e.name).toLowerCase()) ? [p] : [];
});

const symbolAfter = (lines, i) => {
  for (const line of lines.slice(i + 1, i + 7)) {
    if (/^\s*(?:@|\[|\/\/|#|\*|\/\*|<!--|$)/.test(line)) continue; // anotasi, atribut, komentar, baris kosong
    return (line.match(SYMBOL) || line.match(METHOD) || [])[1] || "-";
  }
  return "-";
};

const byId = new Map();
for (const file of new Set(dirs.flatMap(walk))) {
  const lines = readFileSync(file, "utf8").split(/\r?\n/);
  lines.forEach((line, i) => {
    const m = line.match(/\btrace:\s*([A-Za-z0-9,\s-]+)/);
    if (!m) return;
    const path = relative(process.cwd(), file).replaceAll("\\", "/");
    for (const id of m[1].split(/[,\s]+/).filter((t) => /^[A-Za-z]+-?\d+$/.test(t))) {
      if (!byId.has(id)) byId.set(id, []);
      byId.get(id).push(`\`${path}:${i + 1}\` - \`${symbolAfter(lines, i)}\``);
    }
  });
}
const table = ["| ID | Lokasi implementasi |", "| :--- | :--- |",
  ...[...byId.keys()].sort().map((id) => `| ${id} | ${byId.get(id).join("<br>")} |`)].join("\n");
if (out) {
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, table + "\n");
  console.log(`${byId.size} ID ditulis ke ${out}`);
} else console.log(table);
if (!byId.size) console.error("Tidak ada komentar trace: ditemukan.");
