---
name: gate
description: Memeriksa apakah fase kickoff saat ini sudah memenuhi kriteria untuk lanjut (gate). Gunakan setelah menyelesaikan dokumen/fase, sebelum implementasi, atau saat user bertanya apakah sudah boleh lanjut.
---

# Gate fase

1. Baca `phase`, `flow`, `rigor`, dan `user_role` dari `.project/state.md`. Jalankan `node "${CLAUDE_PLUGIN_ROOT}/scripts/config.mjs" show`, lalu gabungkan gate profil dan gate kustom dengan tabel di bawah. Bobot `ringkas`: fase 1-6 boleh diperiksa sekaligus di thread utama, dan kriteria untuk dokumen yang memang tidak dibuat ditulis "tidak berlaku" beserta alasannya.
2. Mulai fase 2, jalankan `node "${CLAUDE_PLUGIN_ROOT}/scripts/check-ids.mjs" docs`. Jika ada error ID, perbaiki dulu sebelum memanggil reviewer.
3. Fase 0, 6, dan 7 diperiksa langsung di thread utama, karena buktinya berupa isian state atau output perintah. Untuk fase lain, delegasikan ke subagent `reviewer`: sertakan kriteria fase, daftar file yang harus diperiksa, dan output `check-ids`.
4. Tampilkan hasil ke user sebagai tabel: kriteria, status (lolos/gagal), bukti/lokasi.
5. Jika ada yang gagal: usulkan perbaikan, tanyakan klien jika butuh keputusan. Jangan menandai gate lolos.
6. Jika semua lolos **dan** pihak yang berwenang menyetujui: catat di tabel Persetujuan (siapa, tanggal, lewat apa). Untuk `user_role: perantara`, persetujuan yang masih menunggu klien ditulis `menunggu klien`. User boleh melanjutkan dengan risiko itu, tetapi jangan mencatatnya sebagai persetujuan klien. Lalu set `gate_status: passed`, majukan `phase`, isi `next_step`, lalu jalankan `/kickoff:handoff`.

## Kriteria per fase
| Fase | Kriteria |
| --- | --- |
| 0 Setup | profile, rigor, mode, user_role, flow, doc_language, project_type, targets terisi. Mode existing: `docs/current-state.md` dikonfirmasi user. |
| 1 Discovery | Masalah, kondisi saat ini, JTBD, aktor terdokumentasi. Klien menyetujui read-back. |
| 2 Elisitasi | Kriteria berhenti di skill `interview` terpenuhi. Semua ID terdaftar. Istilah penting ada di glossary. Aplikasi yang dipasang: `distribution` terisi. |
| 3 Riset | Setiap pilihan stack punya ADR dengan minimal 2 opsi dan sumber S-xx. Tidak ada versi tanpa sumber. ADR stack mencakup semua `targets` dan cara distribusinya. |
| 4 Analisis | Setiap KF tercakup minimal satu UC. Setiap UC punya skenario normal (dan alternatif jika ada). Setiap kelas terkait minimal satu UC. Tabel traceability lengkap. check-ids tanpa error. Alur industry: setiap REQ Must punya kondisi normal dan gagal di `scenarios.md`, bukan UC atau kelas. |
| 5a Arsitektur | Semua kelas tercakup komponen. Nama komponen identik di tabel dan diagram. Lingkungan operasi sama dengan SKPL 2.5 (rpl). `docs/security.md` ada, dan setiap ancaman berdampak tinggi punya tindak lanjut. |
| 5b Desain UI | Semua layar utama punya rancangan sesuai `ui_source`, dan klien menyetujuinya. `sapaan` terisi jika teks layarnya berbahasa Indonesia. Figma: flow, token, komponen, dan layar I-xx ada, token diekspor. |
| 5c Desain rinci | Rpl: setiap skenario UC punya sequence diagram, operasi di sequence ada di kelas, matriks kelas-UC lengkap. Industry: `tasks.md` siap dan setiap REQ Must punya task. Mobile/desktop: task pertama menghasilkan build yang bisa dipasang. |
| 6 CLAUDE.md | Maksimal 200 baris. Perintah teruji atau ditandai TODO. Rules dengan paths dibuat. |
| 7 Implementasi (per task) | Test lulus, lint bersih, trace tag ada, status task diperbarui. `check-secrets` tanpa `[RAHASIA]`. Perubahan kode sudah melewati skill `review` tanpa `penghambat` atau `perlu` yang terbuka, atau user menerima sisanya. Keputusan sulit dibatalkan tercatat beserta siapa yang memilih. UI berubah: gambar sesudahnya sudah dilihat dan di-OK user. |
| 8 Verifikasi | Semua UC/REQ Must terimplementasi atau tercatat alasannya. Matriks traceability lengkap. Profiling (rpl) tercatat. Parity desain dicek. Skill `security` mode `periksa` selesai. Skenario Must sudah dicoba. Mobile/desktop: pemeriksaan di skill `release` lolos dan tercatat di `docs/release.md`. |
