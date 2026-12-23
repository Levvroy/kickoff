// Hook PreToolUse: menahan git commit jika ada rahasia yang akan ikut. Hanya aktif di proyek kickoff.
// Jaring pengaman, bukan jaminan: commit dari luar Claude Code dan "git -C folder-lain" tidak diperiksa.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { SAFE_CWD, scanRepo } from "./check-secrets.mjs";

try {
  const input = JSON.parse(readFileSync(0, "utf8"));
  const command = String(input.tool_input?.command || "");
  if (!/\bgit\b[^;&|\n]*\bcommit\b/.test(command)) process.exit(0);
  const root = execFileSync("git", ["-C", input.cwd || process.cwd(), "rev-parse", "--show-toplevel"], { cwd: SAFE_CWD, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  if (!existsSync(join(root, ".project", "state.md"))) process.exit(0);
  // "git add ... && git commit" atau "commit -a": hook berjalan sebelum file di-stage.
  const stagesToo = /\bgit\b[^;&|\n]*\badd\b/.test(command) || /\bcommit\b[^;&|\n]*\s(?:-[a-zA-Z]*a[a-zA-Z]*|--all)(?=\s|$)/.test(command);
  const secrets = scanRepo(root, stagesToo ? "changed" : "staged").findings.filter((f) => f.level === "RAHASIA");
  if (secrets.length) {
    const list = secrets.slice(0, 10).map((f) => `${f.where} (${f.what})`).join("; ");
    console.log(JSON.stringify({ hookSpecificOutput: {
      hookEventName: "PreToolUse", permissionDecision: "deny",
      permissionDecisionReason: `Commit ditahan oleh kickoff karena ada kemungkinan rahasia: ${list}. Keluarkan dari commit dan pindahkan ke environment variable atau secret store. Jika ini salah deteksi, minta konfirmasi user dulu sebelum menambahkan pengecualian (lihat scripts/check-secrets.mjs).`,
    } }));
  }
} catch (e) {
  // Kegagalan pemeriksa tidak boleh menghentikan pekerjaan, tetapi harus terlihat.
  console.error(`kickoff guard-commit tidak berjalan: ${e.message.split("\n")[0]}`);
  process.exit(1);
}
