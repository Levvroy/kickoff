// Cari teks layar yang kaku atau terdengar seperti mesin, dan pola tampilan generik, di kode UI. Hanya membaca.
// Pemakaian: node check-ui.mjs [folder atau file ...] [--teks | --tampilan] [--max 5] [--strict]
//   --strict  temuan membuat exit 1 (untuk CI)
// Sapaan dibaca dari field "sapaan" di .project/state.md: kamu | Anda | netral.
// Pengecualian: "kickoff:allow-ui" di baris itu, atau nama aturan per baris di .project/custom/ui-allow.txt.
// Setiap temuan adalah petunjuk untuk dilihat di layar asli, bukan putusan.
// Idenya diadaptasi dari pabs-stack (MIT), lihat THIRD_PARTY_NOTICES.md.
import { existsSync, lstatSync, readFileSync, readdirSync } from "node:fs";
import { extname, join, relative, resolve } from "node:path";

const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const CODE = new Set([".tsx", ".jsx", ".ts", ".js", ".mjs", ".vue", ".svelte", ".astro", ".html", ".css", ".scss", ".swift", ".kt", ".dart", ".xaml"]);
const TEXT = new Set([".tsx", ".jsx", ".ts", ".js", ".mjs", ".vue", ".svelte", ".astro", ".html", ".swift", ".kt", ".dart", ".xaml", ".json", ".arb", ".xml", ".strings", ".resx"]);
const MARKUP = new Set([".tsx", ".jsx", ".vue", ".svelte", ".astro", ".html", ".xaml", ".xml", ".resx"]);
const SKIP_DIR = new Set(["node_modules", "dist", "build", "out", "coverage", "vendor", "Pods", "DerivedData", "target", "bin", "obj", "test", "tests", "__tests__", "docs"]);
const SKIP_FILE = /\.(?:test|spec|stories|d|min)\.\w+$|^(?:package(?:-lock)?|tsconfig.*|composer|components|angular|manifest)\.json$/;

// [aturan, pola, saran]
const LOOK = [
  ["gradien", /\bbg-(?:gradient|linear|radial|conic)-|(?<!repeating-)\b(?:linear|radial|conic)-gradient\(|\b(?:Linear|Radial)Gradient\b/, "Pertahankan hanya jika gradiennya punya arti atau memang identitas merek."],
  ["teks-gradien", /\bbg-clip-text\b|background-clip:\s*text/, "Pakai warna solid supaya mudah dibaca."],
  ["ungu-bawaan", /\b(?:from|via|to|bg|text|border)-(?:purple|violet|indigo|fuchsia)-\d{2,3}\b/, "Ungu dan indigo adalah warna bawaan UI buatan AI. Apakah warna ini dipilih?"],
  ["blur-kaca", /\bbackdrop-blur|backdrop-filter|\bBlurView\b/, "Pakai permukaan solid atau material bawaan platform."],
  ["glow", /\bshadow-\[0_0_|\bshadow-(?:purple|violet|indigo|blue|cyan|pink)-\d{2,3}/, "Glow tidak membawa informasi."],
  ["sudut-besar", /\brounded(?:-[trblse]{1,2})?-(?:2xl|3xl)\b/, "Ukuran sudut mengikuti ukuran elemennya, bukan satu radius besar untuk semua."],
  ["garis-kiri", /\bborder-l-(?:4|8)\b|border-left:\s*[3-9]px/, "Garis warna di tepi kiri kartu adalah aksen template."],
  ["kapital-renggang", /\buppercase\b[^"'`\n]*\btracking-wid|\btracking-wid\w*[^"'`\n]*\buppercase\b/, "Pakai huruf biasa dengan spasi normal untuk label."],
  ["hover-terangkat", /\bhover:(?:scale-|-translate-y-)/, "Cukup perubahan warna saat hover."],
  ["transition-all", /\btransition-all\b|\btransition:\s*all\b/, "Sebutkan properti yang dianimasikan, idealnya transform dan opacity."],
  ["dialog-browser", /(?<![.\w])(?:window\.)?(?:alert|confirm|prompt)\(\s*["'`]/, "Pakai undo, pesan di tempat, atau dialog aplikasi."],
];
const COPY = [
  ["berhasil-ganda", /\bberhasil\s+(?:di|ter|me)\w+|\bsuccessfully\b/i, "Cukup hasilnya: \"Tersimpan\", \"Saved\"."],
  ["error-kosong", /\bterjadi kesalahan\b|\bsomething went wrong\b|\ban error occurred\b/i, "Sebutkan apa yang gagal dan satu cara memperbaikinya."],
  ["yakin", /\bapakah (?:anda|kamu) yakin\b|\bare you sure\b/i, "Jadikan aksinya pertanyaan: \"Hapus 3 file?\"."],
  ["sapaan-kosong", /\bselamat datang kembali\b|\bwelcome back\b/i, "Tampilkan hal yang dibutuhkan pengguna di layar ini."],
  ["kata-promosi", /\b(?:dengan mudah|tanpa ribet|solusi terbaik|seamless(?:ly)?|effortless(?:ly)?|supercharge)\b/i, "Hapus, atau ganti dengan fakta."],
  ["basa-basi", /\b(?:ups|oops|whoops|waduh|jangan khawatir)\b/i, "Mulai dari apa yang terjadi."],
  ["em-dash", /\u2014/, "Tulis ulang kalimatnya, atau pakai titik atau koma."],
];
const FORMAL = ["permintaan-kaku", /\b(?:mohon|silakan|silahkan|harap)\b/i, "Mulai dari kata kerjanya: \"Masuk lagi\"."];
const ANDA = /\banda\b/i, KAMU = /\bkamu\b/i;

const args = process.argv.slice(2);
const maxAt = args.indexOf("--max");
const max = maxAt < 0 ? 5 : Number(args.splice(maxAt, 2)[1]);
const unknown = args.filter((a) => a.startsWith("--") && !["--teks", "--tampilan", "--strict"].includes(a));
if (unknown.length || !Number.isInteger(max) || max < 1) { console.error(`Opsi tidak dikenal atau salah: ${unknown.join(" ") || "--max"}`); process.exit(2); }
const paths = args.filter((a) => !a.startsWith("--"));
const doText = !args.includes("--tampilan"), doLook = !args.includes("--teks");

const read = (f) => (existsSync(f) ? readFileSync(f, "utf8") : "");
const sapaan = ((read(join(root, ".project", "state.md")).match(/^sapaan:[ \t]*([^#\r\n]*)/m) || [])[1] || "").trim().toLowerCase();
const allow = new Set(read(join(root, ".project", "custom", "ui-allow.txt")).split(/\r?\n/).map((l) => l.replace(/#.*/, "").trim()).filter(Boolean));

function* walk(p, top = true) {
  const st = lstatSync(p);
  if (st.isSymbolicLink()) return;
  if (st.isFile()) { if (top || !SKIP_FILE.test(p.split(/[\\/]/).pop())) yield p; return; }
  if (!st.isDirectory()) return;
  for (const e of readdirSync(p)) if (!e.startsWith(".") && !SKIP_DIR.has(e)) yield* walk(join(p, e), false);
}

// String yang dibaca orang: ada spasi atau satu kata berhuruf besar, dan bukan daftar class, path, atau kode.
const prose = (s) => {
  const t = s.trim();
  if (!/[A-Za-z]{2}/.test(t) || /:\/\/|=>|[{}<>;=]|^[@./#]/.test(t.replace(/\$?\{+[^{}]*\}+/g, "x"))) return false;
  const words = t.split(/\s+/);
  if (words.length === 1) return /^[A-Z][a-z]+[.!?]?$/.test(t);
  return words.filter((w) => /[a-z0-9][-_/:[\]][a-z0-9[]/.test(w)).length <= words.length / 3;
};
const strings = (line, ext) => {
  const out = [...line.matchAll(/"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'|`((?:[^`\\]|\\.)*)`/g)].map((m) => m[1] ?? m[2] ?? m[3]);
  if (MARKUP.has(ext)) {
    // {error}, {{ nama }}, dan ${x} diganti supaya kalimat di sekitarnya tetap terbaca.
    const plain = line.replace(/\$?\{+[^{}]*\}+/g, "x");
    out.push(...[...plain.matchAll(/>([^<>{}]+)</g)].map((m) => m[1]));
    if (!/[<>{}="'`;]/.test(plain)) out.push(plain); // teks JSX/HTML yang berdiri di barisnya sendiri
  }
  return [...new Set(out)].filter(prose);
};

const hits = new Map(), anda = [], kamu = [];
const add = (rule, why, where, text) => {
  if (allow.has(rule)) return;
  if (!hits.has(rule)) hits.set(rule, { why, places: [] });
  hits.get(rule).places.push(`${where}: ${text.trim().slice(0, 100)}`);
};
let files = 0;
for (const p of paths.length ? paths.map((x) => resolve(x)) : [root]) {
  if (!existsSync(p)) { console.error(`Tidak ditemukan: ${p}`); process.exit(2); }
  for (const f of walk(p)) {
    const ext = extname(f).toLowerCase();
    const look = doLook && CODE.has(ext), text = doText && TEXT.has(ext);
    if (!look && !text) continue;
    files++;
    readFileSync(f, "utf8").split(/\r?\n/).forEach((line, i) => {
      if (line.length > 2000 || line.includes("kickoff:allow-ui") || /^\s*(?:\/\/|\/\*|\*(?!\s*[{,:.>[])|<!--|\{\/\*)/.test(line)) return;
      const where = `${relative(root, f).replaceAll("\\", "/")}:${i + 1}`;
      if (look) for (const [rule, re, why] of LOOK) if (re.test(line)) add(rule, why, where, line);
      if (text) for (const s of strings(line, ext)) {
        for (const [rule, re, why] of sapaan === "anda" ? COPY : [...COPY, FORMAL]) if (re.test(s)) add(rule, why, where, s);
        if (ANDA.test(s)) anda.push([where, s]);
        if (KAMU.test(s)) kamu.push([where, s]);
      }
    });
  }
}
const flag = (list, why) => list.forEach(([w, s]) => add("sapaan", why, w, s));
if (sapaan === "kamu") flag(anda, "Proyek ini memakai \"kamu\".");
else if (sapaan === "anda") flag(kamu, "Proyek ini memakai \"Anda\".");
else if (sapaan === "netral") flag([...anda, ...kamu], "Proyek ini tidak memakai kata sapaan.");
else if (anda.length && kamu.length) flag(anda.length < kamu.length ? anda : kamu, `Sapaan tercampur ("Anda" ${anda.length}, "kamu" ${kamu.length}). Yang ditampilkan yang lebih jarang. Pilih satu dan isi field sapaan di .project/state.md.`);

let total = 0;
for (const [rule, { why, places }] of [...hits].sort((a, b) => b[1].places.length - a[1].places.length)) {
  total += places.length;
  console.log(`\n[${rule}] ${places.length} temuan. ${why}`);
  for (const x of places.slice(0, max)) console.log(`  ${x}`);
  if (places.length > max) console.log(`  ... ${places.length - max} lagi (--max ${places.length})`);
}
console.log(`\n${files} file diperiksa, ${total} petunjuk. Lihat di layar asli sebelum mengubah.`);
if (allow.size) console.log(`Aturan yang dikecualikan proyek: ${[...allow].join(", ")}`);
process.exit(total && args.includes("--strict") ? 1 : 0);
