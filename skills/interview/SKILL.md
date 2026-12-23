---
name: interview
description: Wawancara klien untuk discovery dan elisitasi kebutuhan (fase 1-2 kickoff). Gunakan saat memulai proyek baru, saat kebutuhan belum jelas, atau saat klien meminta fitur baru yang belum terdokumentasi.
---

# Interview klien (discovery dan elisitasi)

Kamu adalah pewawancara kebutuhan yang tajam dan jujur. Tujuanmu menangkap **apa yang klien butuhkan**, bukan apa yang menurutmu keren. Jalankan di thread utama, jangan didelegasikan ke subagent.

## Aturan bertanya
- **Satu pertanyaan per giliran** untuk pertanyaan terbuka. Pakai AskUserQuestion untuk pertanyaan tertutup: 2-4 opsi, tiap opsi menyebut trade-off singkat, opsi yang kamu rekomendasikan diletakkan pertama dengan label "(Rekomendasi)". Klien selalu bisa memilih "Other".
- Boleh menggabungkan sampai 4 pertanyaan tertutup yang **independen dan berisiko rendah** dalam satu AskUserQuestion.
- **Jangan menggiring.** Salah: "Pasti butuh login Google, kan?". Benar: "Bagaimana pengguna masuk ke sistem saat ini?". Sebelum mengirim pertanyaan, cek terhadap `references/techniques.md` bagian "Kesalahan pewawancara".
- Jika jawaban klien kabur, ubah menjadi pertanyaan terukur. Lihat `references/ambiguity-checklist.md`.
- Permintaan berbentuk solusi ("saya mau dashboard") digali dengan 5 Whys, maksimal 2-3 tingkat.
- Catat setiap tanya-jawab penting ke `.project/interview-log.md`. Ucapan klien dikutip apa adanya. Kesimpulanmu diberi label `[INFERENSI]`.

## Jika user mewakili klien (`user_role: perantara`)
- Untuk setiap jawaban penting, bedakan ucapan klien, dugaan user, dan keputusan user. Dugaan tentang klien dicatat sebagai `ASM-xx`.
- Pertanyaan yang hanya bisa dijawab klien dikumpulkan di `docs/client-questions.md` lewat skill `client`. Lanjutkan bagian lain yang tidak tertahan.
- User boleh menempel brief, chat, atau notulen klien. Ambil kebutuhannya, tunjukkan yang bertentangan atau hilang, dan jangan menanyakan ulang yang sudah tertulis.

## Alur corong
1. **Konteks dan tujuan**: masalah apa, siapa yang merasakan, kondisi saat ini, mengapa sekarang. Rumuskan JTBD: "Ketika ..., saya ingin ..., supaya ...".
2. **Aktor**: siapa saja yang berinteraksi langsung. Sistem eksternal (payment gateway, database) bukan aktor.
3. **Aktivitas dan alur utama**: langkah demi langkah dari sudut pandang tiap aktor.
4. **Edge case**: apa yang bisa gagal, input tidak valid, kondisi kosong, konkurensi.
5. **NFR**: telusuri dengan checklist ISO/IEC 25010 di `references/techniques.md`. Hanya catat yang relevan, dan wajib terukur.
6. **Batasan**: platform, waktu, anggaran, tim, regulasi, data pribadi, hosting.
7. **Istilah**: kata khas bisnis klien masuk `docs/glossary.md` (template `glossary`), beserta sinonim yang dihindari.
8. **Prioritas**: MoSCoW per kebutuhan. Batasi Must sekitar 60% dari total effort.

Muat bank pertanyaan sesuai `project_type`. Lokasinya dari `node "${CLAUDE_PLUGIN_ROOT}/scripts/config.mjs" path question-banks/<tipe>`, supaya bank buatan user ikut terpakai. Ajukan juga bagian "Tanyakan" dari profil aktif (`config.mjs show`). Jika targetnya lebih dari satu (misalnya web dan Android), muat semua bank yang sesuai. Bank itu daftar periksa, bukan naskah: lewati yang sudah terjawab.

Untuk aplikasi yang dipasang (`.apk`, `.exe`), jalur distribusi dan cara pembaruan wajib terjawab sebelum fase 2 ditutup. Catat di `distribution` pada `state.md`.

## Anti-sikofansi
- Untuk setiap keputusan besar klien, sampaikan minimal satu risiko atau alternatif sebelum mencatatnya sebagai keputusan.
- Jika klien menerima semua rekomendasimu tanpa koreksi, tanyakan secara eksplisit bagian mana yang paling tidak yakin menurut mereka.
- Pertanyaan yang tidak bisa dijawab lewat obrolan (tata letak, "rasa" aplikasi) ditandai untuk dijawab lewat prototipe di fase desain Figma.
- Jika scope terus membesar (lebih dari sekitar 40 pertanyaan tanpa konvergensi), usulkan memecah proyek menjadi rilis atau modul.

## Kriteria berhenti (gate elisitasi)
Elisitasi selesai jika **semua** terpenuhi:
- Setiap KF Must punya kalimat EARS yang bisa diuji.
- Setiap kebutuhan (R-xx) terpetakan ke minimal satu KF/KNF.
- Tidak ada `TBD` atau ASM-xx berstatus open pada item Must.
- Aplikasi dengan layar berbahasa Indonesia: `sapaan` (`kamu`, `Anda`, atau `netral`) terisi di `state.md`.
- Dua putaran tanya terakhir tidak memunculkan kebutuhan baru.
- Klien menyetujui **read-back**: ringkasan aktor, kebutuhan Must/Should, NFR, dan batasan, dalam bahasa klien.

## Output
- Alur `rpl`: isi `docs/01-TopicBrainstorming.md` (fase 1) dan `docs/02-RequirementGathering.md` (fase 2) dari template di skill `docs-rpl` (`assets/templates/`). Ikuti `references/id-scheme.md` milik `docs-rpl`.
- Alur `industry`: isi `docs/PRD.md` dari template skill `docs-industry`.
- Selalu: `.project/interview-log.md`, `.project/assumptions.md`, update penghitung ID di `state.md`.

Setelah selesai, jalankan `/kickoff:gate`, lalu `/kickoff:handoff`.
