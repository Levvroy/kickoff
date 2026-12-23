// Lapisan kustomisasi kickoff. Urutan menang: proyek (.project/custom) > user (~/.kickoff) > bawaan plugin.
// Pembaruan plugin tidak menyentuh dua lapisan pertama.
// Pemakaian:
//   node config.mjs list                    semua profil dan file kustom yang ditemukan
//   node config.mjs show [profil]           isi profil aktif, ditambah gate kustom
//   node config.mjs path <jenis>/<nama>     lokasi file yang berlaku (profiles, question-banks, templates, release)
//   node config.mjs init <user|project>     buat kerangka folder kustom
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const plugin = join(dirname(fileURLToPath(import.meta.url)), "..");
const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const layers = {
  proyek: join(root, ".project", "custom"),
  user: process.env.KICKOFF_HOME || join(homedir(), ".kickoff"),
};
const skill = (name, ...rest) => join(plugin, "skills", name, ...rest);
const BUILTIN = {
  profiles: [join(plugin, "profiles")],
  "question-banks": [skill("interview", "references", "question-banks")],
  templates: ["docs-industry", "client", "security", "docs-rpl"].map((s) => skill(s, "assets", "templates")),
  release: [skill("release", "references")],
};
const fail = (msg) => { console.error(msg); process.exit(2); };

const find = (kind, name) => {
  if (!BUILTIN[kind]) fail(`Jenis tidak dikenal: ${kind}. Pilihan: ${Object.keys(BUILTIN).join(", ")}`);
  if (!/^[\w][\w.-]*$/.test(name || "")) fail(`Nama tidak valid: ${name}`);
  const file = name.includes(".") ? name : `${name}.md`;
  const dirs = [...Object.entries(layers).map(([l, d]) => [l, join(d, kind)]), ...BUILTIN[kind].map((d) => ["bawaan", d])];
  for (const [layer, dir] of dirs) if (existsSync(join(dir, file))) return { layer, path: join(dir, file) };
  return null;
};
const mdFiles = (dir) => (existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".md")) : []);
const stateField = (key) => {
  const f = join(root, ".project", "state.md");
  if (!existsSync(f)) return "";
  const v = (readFileSync(f, "utf8").match(new RegExp(`^${key}:[ \\t]*([^#\\r\\n]*)`, "m")) || [])[1]?.trim() || "";
  return v === "-" ? "" : v;
};

const [cmd = "show", arg] = process.argv.slice(2);
if (cmd === "list") {
  const names = new Set([...Object.values(layers).map((d) => join(d, "profiles")), ...BUILTIN.profiles].flatMap(mdFiles));
  console.log("Profil:");
  for (const f of [...names].sort()) {
    const hit = find("profiles", f);
    const label = (readFileSync(hit.path, "utf8").match(/^label:\s*(.+)$/m) || [])[1] || "-";
    console.log(`  ${f.replace(/\.md$/, "")} (${hit.layer}): ${label.trim()}`);
  }
  for (const [layer, dir] of Object.entries(layers)) {
    const found = [...["question-banks", "templates", "release"].flatMap((k) => mdFiles(join(dir, k)).map((f) => `${k}/${f}`)), ...["gates.md", "rules.md"].filter((f) => existsSync(join(dir, f)))];
    console.log(`Kustom ${layer} (${dir}): ${found.join(", ") || "-"}`);
  }
} else if (cmd === "path") {
  const [kind, name] = (arg || "").split("/");
  const hit = find(kind, name);
  if (!hit) fail(`Tidak ditemukan: ${arg}`);
  console.log(hit.path);
} else if (cmd === "show") {
  // State sebelum 0.3.0 belum punya profile.
  const name = arg || stateField("profile") || (stateField("flow") === "rpl" ? "akademik" : "produk");
  const seen = new Set();
  for (let next = name; next;) {
    if (seen.has(next)) fail(`extends berputar: ${[...seen, next].join(" > ")}`);
    seen.add(next);
    const hit = find("profiles", next);
    if (!hit) fail(`Profil tidak ditemukan: ${next}. Jalankan "list" untuk melihat pilihan.`);
    const body = readFileSync(hit.path, "utf8").trim();
    console.log(`${seen.size > 1 ? "\n--- diwarisi dari ---\n" : ""}[${next}, ${hit.layer}]\n${body}`);
    next = (body.match(/^extends:\s*([\w.-]+)/m) || [])[1];
  }
  for (const [layer, dir] of Object.entries(layers)) {
    const f = join(dir, "gates.md");
    if (existsSync(f)) console.log(`\n[gate kustom, ${layer}]\n${readFileSync(f, "utf8").trim()}`);
  }
} else if (cmd === "init") {
  const dir = { user: layers.user, project: layers.proyek }[arg];
  if (!dir) fail("Pilih: init user atau init project");
  for (const k of Object.keys(BUILTIN)) mkdirSync(join(dir, k), { recursive: true });
  const seed = { "gates.md": "# Gate tambahan\n| Fase | Kriteria |\n| --- | --- |\n" };
  if (arg === "user") seed["rules.md"] = "# Kebiasaan kerja saya\nBerlaku di semua proyek kickoff. Jangan tulis nama klien, data, atau kode milik klien di sini.\n\n";
  for (const [f, body] of Object.entries(seed)) if (!existsSync(join(dir, f))) writeFileSync(join(dir, f), body);
  console.log(`Siap: ${dir}`);
} else fail(`Perintah tidak dikenal: ${cmd}`);
