// Dipanggil oleh hook SessionStart dan oleh /kickoff. Output stdout masuk ke konteks sesi.
// Tidak melakukan apa pun jika proyek belum memakai kickoff (tidak ada .project/state.md).
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const statePath = join(root, ".project", "state.md");
if (!existsSync(statePath)) {
  if (process.argv.includes("--verbose")) console.log("Belum ada .project/state.md. Proyek ini belum di-kickoff.");
  process.exit(0);
}
const state = readFileSync(statePath, "utf8");
const field = (k) => (state.match(new RegExp(`^${k}:\\s*(.*)$`, "m")) || [])[1]?.replace(/\s+#.*$/, "").trim() || "-";

const handoffPath = join(root, ".project", "handoff.md");
const hasHandoff = existsSync(handoffPath);

const lines = [
  "=== KICKOFF: STATUS PROYEK ===",
  `Proyek     : ${field("project")}`,
  `Profil     : ${field("profile")}   Bobot: ${field("rigor")}   Alur: ${field("flow")}   Bahasa dokumen: ${field("doc_language")}`,
  `Peran user : ${field("user_role")}   Penyetuju: ${field("approver")}   Kebijakan AI: ${field("ai_policy")}`,
  `Target     : ${field("targets")}   Distribusi: ${field("distribution")}`,
  `Fase aktif : ${field("phase")}   Gate: ${field("gate_status")}`,
  `Task aktif : ${field("current_task")}`,
  `Langkah berikut: ${field("next_step")}`,
];
if (!/^profile:/m.test(state)) lines.push("", `State ini dari versi lama. Jalankan: node "${process.env.CLAUDE_PLUGIN_ROOT || "<plugin>"}/scripts/init-project.mjs" --upgrade`);
if (hasHandoff) {
  lines.push("", "Ada .project/handoff.md dari sesi sebelumnya. BACA FILE ITU DULU sebelum mengerjakan apa pun,");
  lines.push("lalu sebutkan apa yang akan dikerjakan di sesi ini. Tanya user hanya jika tugasnya belum jelas.");
}
const rulesPath = join(process.env.KICKOFF_HOME || join(homedir(), ".kickoff"), "rules.md");
const rules = existsSync(rulesPath) ? readFileSync(rulesPath, "utf8").split(/\r?\n/).filter((l) => /^\s*[-*] /.test(l)) : [];
if (rules.length) {
  // Dibatasi supaya tidak membebani setiap sesi.
  lines.push("", "KEBIASAAN USER (berlaku kecuali bertentangan dengan dokumen proyek):", ...rules.slice(0, 20).map((l) => l.trim().slice(0, 240)));
  if (rules.length > 20) lines.push(`- (${rules.length - 20} lagi di ${rulesPath})`);
}
lines.push(
  "",
  "ATURAN SESI (wajib diingatkan ke user):",
  field("rigor") === "ringkas"
    ? "- Bobot ringkas: fase 1-6 boleh digabung dalam satu sesi. Implementasi tetap satu task per sesi."
    : "- Satu sesi = satu fase dokumen ATAU satu task implementasi.",
  "- Setelah gate lolos atau task selesai, jalankan /kickoff:handoff, lalu minta user membuka sesi baru (/clear atau sesi baru).",
  "=============================="
);
console.log(lines.join("\n"));
