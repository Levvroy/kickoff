---
name: docs-industry
description: Menyusun dokumen alur industri (PRD, ADR, tech plan, tasks, skenario, kamus istilah, runbook) untuk produk sendiri, klien, atau korporat. Gunakan saat state flow = industry atau klien meminta PRD/spec/plan.
---

# Dokumen alur industri

Ambil template dengan `node "${CLAUDE_PLUGIN_ROOT}/scripts/config.mjs" path templates/<nama>`, supaya versi buatan user atau klien ikut terpakai. Hasil disimpan di `docs/`.

| Dokumen | Fase | Isi inti |
| --- | --- | --- |
| `docs/PRD.md` | 1-2 | masalah, tujuan, pengguna, requirement EARS + MoSCoW, NFR terukur, scope out, metrik sukses |
| `docs/adr/ADR-xxx-*.md` | 3 | keputusan stack dan arsitektur, minimal 2 opsi + sumber |
| `docs/tech-plan.md` | 4-5 | arsitektur, model data, API, struktur folder, strategi test, risiko |
| `docs/tasks.md` | 5c | task kecil berurutan, tiap task merujuk ID requirement dan punya kriteria selesai |
| `docs/glossary.md` | 2 | istilah bisnis, nama di kode, teks di layar |
| `docs/scenarios.md` | 4 | mode demo, kondisi `SCN-xx`, dan target langkah perjalanan pengguna |
| `docs/runbook.md` | 8 | profil korporat, atau jika orang lain yang mengoperasikan |
| `docs/AI-Usage.md` | 7-8 | jika diwajibkan klien atau kampus |

## Aturan
- Isi dokumen harus lengkap: tulis setiap poin dengan padat, tetapi jangan menghilangkan poin supaya lebih pendek, karena pembaca tidak membaca ulang sumbernya. Yang singkat cukup ringkasan di chat.
- PRD fokus pada **apa dan mengapa**, tanpa tech stack. Stack masuk ADR dan tech plan.
- ID requirement: `REQ-xx` untuk fungsional, `NFR-xx` untuk non-fungsional, kecuali klien ingin memakai skema RPL (KF/KNF).
- ID didefinisikan di kolom pertama tabel PRD/tech plan dan di judul `## T-xx` pada `tasks.md`. `check-ids.mjs` membacanya dari sana, jadi registry terpisah tidak diperlukan.
- Setiap task di `tasks.md` berukuran satu sesi kerja (kira-kira kurang dari 1-2 jam kerja manusia atau satu PR kecil). Jika lebih besar, pecah.
- Task punya bagian: tujuan, requirement terkait, file yang kemungkinan disentuh, kriteria selesai yang bisa diuji, dan dependensi.
- Presentasikan PRD per bagian ke klien dan minta persetujuan. Jangan menulis seluruh PRD lalu meminta persetujuan sekaligus.
- Sebelum implementasi, jalankan `/kickoff:gate` (memanggil subagent `reviewer` untuk analisis konsistensi PRD, ADR, plan, dan tasks).
