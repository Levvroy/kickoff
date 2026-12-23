// Periksa toolchain untuk target build. Hanya membaca, tidak memasang apa pun.
// Pemakaian: node check-env.mjs [android] [windows] [web]   (default: field targets di .project/state.md)
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
let targets = process.argv.slice(2);
const state = join(root, ".project", "state.md");
if (!targets.length && existsSync(state)) {
  const v = (readFileSync(state, "utf8").match(/^targets:[ \t]*([^#\r\n]*)/m) || [])[1] || "";
  targets = v.split(/[,\s]+/).filter((t) => t && t !== "-");
}
if (!targets.length) { console.error("Target belum ditentukan. Contoh: node check-env.mjs android windows"); process.exit(2); }

const win = process.platform === "win32";
// Windows mencari program di folder kerja lebih dulu. Jalankan dari folder plugin supaya file
// seperti java.bat atau git.exe di repo yang tidak tepercaya tidak ikut terpanggil.
const SAFE = { cwd: dirname(fileURLToPath(import.meta.url)), env: { ...process.env, NoDefaultCurrentDirectoryInExePath: "1" } };
const run = (cmd) => {
  // Perintah di bawah semuanya konstan; shell dibutuhkan untuk .bat/.cmd di Windows.
  const r = spawnSync(cmd, { ...SAFE, shell: true, encoding: "utf8", timeout: 60000 });
  if (r.status !== 0) return null;
  return `${r.stdout}\n${r.stderr}`.split(/\r?\n/).map((l) => l.trim()).find(Boolean) || "ada";
};
const show = (name, value, note = "") => console.log(`  ${value ? "[ada]  " : "[tidak]"} ${name}${value ? `: ${value}` : note ? ` (${note})` : ""}`);

const checks = {
  android() {
    const guess = win ? join(process.env.LOCALAPPDATA || "", "Android", "Sdk") : join(process.env.HOME || "", process.platform === "darwin" ? "Library/Android/sdk" : "Android/Sdk");
    const sdk = [process.env.ANDROID_HOME, process.env.ANDROID_SDK_ROOT, guess].find((p) => p && existsSync(p));
    const adb = sdk && join(sdk, "platform-tools", win ? "adb.exe" : "adb");
    show("JDK", run("java -version"), "dibutuhkan Gradle dan keytool");
    show("Android SDK", sdk, "pasang lewat Android Studio");
    show("adb", run("adb --version") || (adb && existsSync(adb) ? `${adb} (tidak ada di PATH)` : null), "bagian dari platform-tools");
    console.log("  Sesuai stack:");
    show("Flutter", run("flutter --version"));
    show("Node.js", run("node --version"));
  },
  windows() {
    if (!win) console.log("  Catatan: mesin ini bukan Windows. Sebagian besar stack harus di-build di Windows.");
    console.log("  Sesuai stack:");
    show(".NET SDK", run("dotnet --version"));
    show("Rust (Tauri)", run("cargo --version"));
    show("Node.js (Tauri/Electron)", run("node --version"));
    show("Flutter", run("flutter --version"));
    show("Python (PyInstaller)", run("python --version"));
  },
  web() { show("Node.js", run("node --version")); },
};
for (const t of new Set(targets.map((x) => x.toLowerCase()))) {
  console.log(`${t}:`);
  if (checks[t]) checks[t](); else console.log("  Belum ada pemeriksaan bawaan. Cek dokumentasi resminya.");
}
