---
name: learn
description: Mengubah koreksi user, bug berulang, atau pelajaran proyek menjadi aturan tetap (test, lint, rules proyek, atau kebiasaan user lintas proyek). Gunakan saat user mengoreksi hal yang sama lagi, meminta sesuatu diingat, atau di akhir proyek.
argument-hint: "[koreksi, atau kosong untuk retrospektif]"
---

# Belajar dari koreksi

Tujuannya supaya kesalahan yang sama tidak terulang di sesi baru. Aturan yang terlalu banyak juga merugikan, jadi simpan hanya yang akan mengubah pekerjaan berikutnya.

## Pilih tempat paling kuat yang cocok
| Urutan | Bentuk | Untuk |
| --- | --- | --- |
| 1 | Test atau lint | Bisa diperiksa mesin. Pesan gagalnya menyebutkan penggantinya. |
| 2 | `.claude/rules/*.md` proyek | Berlaku untuk area file tertentu |
| 3 | `CLAUDE.md` proyek | Berlaku di setiap sesi proyek ini |
| 4 | `.project/custom/gates.md` | Harus dicek sebelum pindah fase di proyek ini |
| 5 | `~/.kickoff/` (`rules.md`, `gates.md`, `question-banks/`, `templates/`, `profiles/`, `release/`) | Kebiasaan user di semua proyek. `rules.md` ditampilkan di awal sesi, maksimal 20 butir. |

## Langkah
1. Rumuskan koreksi menjadi satu aturan yang bisa diperiksa. "Terlalu ramai" menjadi, misalnya, "layar utama maksimal satu aksi utama". Jika maksudnya belum jelas, tanyakan satu contoh yang benar.
2. Cek aturan yang sudah ada. Perbarui atau gabungkan, jangan menambah duplikat. Jika bertentangan, tanyakan mana yang berlaku.
3. Koreksi yang baru muncul sekali cukup dikerjakan. Jadikan aturan jika berulang, berdampak besar, atau user memintanya.
4. Tulis aturan proyek langsung. Untuk `~/.kickoff/`, tunjukkan kalimatnya dan minta persetujuan dulu, karena berlaku di semua proyek. Buat foldernya dengan `node "${CLAUDE_PLUGIN_ROOT}/scripts/config.mjs" init user` jika belum ada.
5. Untuk test atau lint, buktikan bahwa contoh yang salah gagal dan contoh yang benar lolos.

**Kerahasiaan:** `~/.kickoff/` terbawa ke proyek klien lain. Jangan menulis nama klien, data, kode, harga, atau proses internal mereka di sana. Tulis pelajarannya secara umum.

## Retrospektif (tanpa argumen)
Baca riwayat fase, `changes.md`, dan bug yang sudah diperbaiki. Usulkan maksimal lima pelajaran: apa yang terjadi, aturan yang mencegahnya, dan tempatnya. Usulkan juga aturan yang sebaiknya **dihapus** karena tidak pernah berguna. Tulis hanya yang disetujui user.
