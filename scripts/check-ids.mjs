// Cek konsistensi ID: dirujuk tapi tidak didefinisikan, dan didefinisikan tapi tidak pernah dirujuk.
// Pemakaian: node check-ids.mjs [folder-docs=docs] [registry=docs/00-id-registry.md]
// Sumber definisi: registry (alur rpl), PRD.md/tech-plan.md/tasks.md (alur industry),
// scenarios.md/security.md/changes.md (kedua alur), docs/adr/, serta .project/sources.md dan .project/assumptions.md.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, extname, basename, dirname, resolve, relative } from "node:path";

const docsDir = resolve(process.argv[2] || "docs");
const registry = resolve(process.argv[3] || join(docsDir, "00-id-registry.md"));
const projectDir = join(dirname(docsDir), ".project");
const INDUSTRY = new Set(["PRD.md", "tech-plan.md", "tasks.md"].map((f) => join(docsDir, f)));

// Dokumen tambahan yang mendefinisikan ID-nya sendiri. Barisnya boleh merujuk REQ/KF di kolom lain.
const EXTRA = new Map([["scenarios.md", /^SCN-/], ["security.md", /^THR-/], ["changes.md", /^CR-/]].map(([f, re]) => [join(docsDir, f), re]));

if (!existsSync(docsDir)) { console.error(`Folder tidak ditemukan: ${docsDir}`); process.exit(2); }
if (!existsSync(registry) && ![...INDUSTRY].some((f) => existsSync(f))) {
  console.error(`Tidak ada sumber definisi ID: ${registry} (rpl) atau PRD.md (industry).`);
  process.exit(2);
}

// Pola ID. Sesuaikan dengan docs/00-id-registry.md jika kelompok memakai pola lain.
const PATTERN = /\b(US-\d{2,}|REQ-\d{2,}|NFR-\d{2,}|T-\d{2,}|R\d{2,}|KNF\d{2,}|KF\d{2,}|UC\d{2,}|C\d{2,}|ACT\d{2,}|A\d{2,}|I-\d{2,}|ASM-\d{2,}|S-\d{2,}|ADR-\d{3,}|Algo-\d{3,}|SCN-\d{2,}|THR-\d{2,}|CR-\d{2,}|Q-\d{3,})\b/g;
const TABLE_ID = /^\|[\s*`]*([A-Za-z]+-?\d+)[\s*`]*\|/; // kolom pertama tabel
const HEADING_ID = /^#{1,6}\s+([A-Za-z]+-?\d+)\b/;       // misalnya "## T-01: judul"

const read = (f) => readFileSync(f, "utf8").split(/\r?\n/);
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => {
  const p = join(d, e.name);
  if (e.isDirectory()) return e.name === "node_modules" || e.name.startsWith(".git") ? [] : walk(p);
  return [".md", ".mmd", ".puml"].includes(extname(e.name)) ? [p] : [];
});

const defined = new Set();  // diperiksa juga apakah pernah dirujuk
const external = new Set(); // sumber, asumsi, ADR: cukup terdaftar
const referenced = new Map();

if (existsSync(registry)) for (const line of read(registry)) {
  const m = line.match(TABLE_ID);
  if (m) defined.add(m[1]);
}
for (const name of ["sources.md", "assumptions.md"]) {
  const f = join(projectDir, name);
  if (!existsSync(f)) continue;
  for (const line of read(f)) {
    const m = line.match(TABLE_ID) || line.match(/^\W*\[?((?:S|ASM)-\d+)\b/);
    if (m) external.add(m[1]);
  }
}

for (const f of walk(docsDir)) {
  if (f === registry) continue;
  const adr = basename(f).match(/^(ADR-\d{3,})/);
  if (adr) external.add(adr[1]);
  for (let line of read(f)) {
    const own = line.match(TABLE_ID);
    if (own && EXTRA.get(f)?.test(own[1])) external.add(own[1]);
    if (INDUSTRY.has(f)) {
      const m = line.match(TABLE_ID) || line.match(HEADING_ID);
      // Baris definisi tidak dihitung sebagai rujukan ke dirinya sendiri.
      if (m && !defined.has(m[1])) { defined.add(m[1]); line = line.replace(m[1], ""); }
    }
    for (const id of line.match(PATTERN) || []) {
      if (!referenced.has(id)) referenced.set(id, new Set());
      referenced.get(id).add(relative(process.cwd(), f).replaceAll("\\", "/"));
    }
  }
}
const undefinedIds = [...referenced.keys()].filter((id) => !defined.has(id) && !external.has(id)).sort();
// Task adalah ujung rantai, jadi wajar jika tidak dirujuk dokumen lain.
const orphans = [...defined].filter((id) => !referenced.has(id) && !/^T-/.test(id)).sort();

console.log(`ID terdefinisi: ${defined.size + external.size}, ID dirujuk: ${referenced.size}`);
if (undefinedIds.length) {
  console.log("\n[ERROR] Dirujuk tapi tidak terdaftar:");
  for (const id of undefinedIds) console.log(`  ${id}  <- ${[...referenced.get(id)].join(", ")}`);
}
if (orphans.length) console.log(`\n[WARN] Terdaftar tapi tidak pernah dirujuk: ${orphans.join(", ")}`);
if (!undefinedIds.length && !orphans.length) console.log("OK: semua ID konsisten.");
process.exit(undefinedIds.length ? 1 : 0);
