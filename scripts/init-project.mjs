// Membuat kerangka .project/ di proyek target. Tidak menimpa file yang sudah ada.
// --upgrade: menambahkan field baru ke state.md lama tanpa mengubah isinya.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const dir = join(root, ".project");
const today = new Date().toISOString().slice(0, 10);
const FIELDS = [
  ["project", "-", ""],
  ["profile", "-", "produk | freelance | korporat | akademik | profil buatan sendiri"],
  ["rigor", "-", "ringkas | standar | lengkap"],
  ["mode", "-", "baru | existing"],
  ["user_role", "-", "pemilik | perantara (klien ada di luar percakapan)"],
  ["approver", "-", "peran atau nama yang berwenang menyetujui"],
  ["flow", "-", "industry | rpl"],
  ["doc_language", "-", "mengikuti bahasa klien"],
  ["project_type", "-", "web | mobile | desktop | api | data-ai | lainnya"],
  ["targets", "-", "web, android, ios, windows, macos, linux (boleh lebih dari satu)"],
  ["distribution", "-", "misalnya APK langsung, Play Store, installer, portable, hosting web"],
  ["data_class", "-", "publik | internal | pribadi | sensitif"],
  ["ai_policy", "-", "aturan klien/kampus soal alat AI"],
  ["phase", "0-setup", ""],
  ["gate_status", "open", "open | passed"],
  ["current_task", "-", ""],
  ["next_step", "Jalankan wawancara awal (Fase 0)", ""],
  ["ui_source", "-", "figma | kode | desain klien | tanpa UI"],
  ["sapaan", "-", "kamu | Anda | netral (teks layar berbahasa Indonesia)"],
  ["figma_file", "-", ""],
  ["updated", today, ""],
];
const row = ([k, v, note]) => `${`${k}: ${v}`.padEnd(note ? 18 : 0)}${note ? ` # ${note}` : ""}`;
const statePath = join(dir, "state.md");

if (process.argv.includes("--upgrade")) {
  if (!existsSync(statePath)) { console.error("Belum ada .project/state.md."); process.exit(2); }
  const text = readFileSync(statePath, "utf8");
  const eol = text.includes("\r\n") ? "\r\n" : "\n";
  const flow = (text.match(/^flow:[ \t]*([\w-]+)/m) || [])[1];
  const missing = FIELDS.filter(([k]) => !new RegExp(`^${k}:`, "m").test(text))
    .map(([k, v, n]) => [k, k === "profile" && flow === "rpl" ? "akademik" : v, n]);
  if (!missing.length) console.log("state.md sudah lengkap.");
  else {
    const at = text.search(/^phase:/m);
    if (at < 0) { console.error("state.md tidak punya field phase. Periksa manual."); process.exit(2); }
    writeFileSync(statePath, text.slice(0, at) + missing.map((f) => row(f) + eol).join("") + text.slice(at));
    console.log(`ditambahkan ke state.md: ${missing.map(([k]) => k).join(", ")}`);
  }
  process.exit(0);
}

mkdirSync(dir, { recursive: true });
const files = {
  "state.md": `# State Proyek (sumber kebenaran fase)
${FIELDS.map(row).join("\n")}

## Riwayat fase
| Tanggal | Fase | Status | Catatan |
| --- | --- | --- | --- |
| ${today} | 0-setup | mulai | dibuat oleh /kickoff |

## Persetujuan
| Tanggal | Yang disetujui | Oleh | Lewat |
| --- | --- | --- | --- |

## Penghitung ID (nomor terakhir yang dipakai)
US: 0 | R: 0 | KF: 0 | KNF: 0 | A: 0 | UC: 0 | C: 0 | I: 0 | ASM: 0 | S: 0 | ADR: 0 | REQ: 0 | NFR: 0 | T: 0 | SCN: 0 | THR: 0 | CR: 0
`,
  "interview-log.md": `# Log Wawancara\nFormat: **[YYYY-MM-DD] Q:** pertanyaan / **A:** jawaban (kutip apa adanya, sebutkan siapa yang menjawab) / **Catatan:** inferensi agen diberi label [INFERENSI].\n`,
  "assumptions.md": `# Asumsi & Risiko\n| ID | Asumsi / Risiko | Sumber | Dampak jika salah | Status | Cara verifikasi |\n| --- | --- | --- | --- | --- | --- |\n`,
  "sources.md": `# Sumber Riset\nFormat: [S-xx] Judul - URL - diakses YYYY-MM-DD - kutipan/temuan singkat\n`,
};
for (const [name, body] of Object.entries(files)) {
  const p = join(dir, name);
  if (existsSync(p)) { console.log(`skip (sudah ada): .project/${name}`); continue; }
  writeFileSync(p, body);
  console.log(`dibuat: .project/${name}`);
}
