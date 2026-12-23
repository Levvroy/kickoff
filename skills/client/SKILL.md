---
name: client
description: Menyiapkan dokumen kerja dengan klien, yaitu pertanyaan untuk klien, proposal dan scope, laporan progres, perubahan scope, penerimaan hasil, dan serah terima. Gunakan untuk proyek freelance atau korporat, saat klien meminta tambahan fitur, atau saat proyek akan diserahkan.
argument-hint: "[pertanyaan | proposal | progres | perubahan | penerimaan | serah-terima]"
---

# Dokumen klien

Ambil template dengan `node "${CLAUDE_PLUGIN_ROOT}/scripts/config.mjs" path templates/<nama>` supaya versi buatan user ikut terpakai. Simpan di `docs/`.

| Argumen | Template | Kapan |
| --- | --- | --- |
| `pertanyaan` | `client-questions` | User tidak bisa menjawab mewakili klien |
| `proposal` | `proposal` | Belum ada kesepakatan tertulis, setelah kebutuhan Must jelas |
| `progres` | `status-report` | Berkala atau diminta |
| `perubahan` | `changes` | Ada permintaan di luar scope |
| `penerimaan` | `acceptance` | Fase 8, sebelum serah terima |
| `serah-terima` | `handover` | Setelah hasil diterima |

## Aturan
- Tulis untuk pembaca yang tidak teknis. Mulai dari hasil dan keputusan yang diminta. Istilah teknis dijelaskan sekali atau dihapus.
- **Jangan mengarang** harga, tarif, tenggat, pengalaman, testimoni, atau janji. Angka uang berasal dari user. Yang belum ada ditulis `[ISI: ...]`.
- Estimasi berupa rentang jam kerja manusia per bagian, disertai asumsi dan hal yang bisa mengubahnya. Sebutkan bagian yang paling tidak pasti.
- Laporan progres hanya menyebut "selesai" untuk task yang kriterianya sudah terbukti. Masalah ditulis lebih dulu, bukan disembunyikan di akhir.
- Dokumen yang keluar tidak memuat catatan internal, isi `.project/`, rahasia, atau informasi klien lain.
- Jangan mengirim apa pun ke klien. User yang membaca dan mengirimnya.
- Bagian berdampak hukum (hak cipta, tanggung jawab, kerahasiaan, pajak) hanya mencatat kesepakatan. Sarankan pemeriksaan ahli untuk nilai besar atau kontrak korporat.

## Perubahan scope
1. Bandingkan permintaan dengan requirement yang sudah disetujui. Bug terhadap requirement yang ada bukan perubahan scope.
2. Catat sebagai `CR-xx` di `changes.md`: isi permintaan, dampak ke fitur lain, rentang jam, jadwal, dan risiko.
3. Beri opsi: tambahkan, tukar dengan fitur lain, atau tunda ke rilis berikutnya.
4. Setelah disetujui, perbarui PRD dan tasks, dan catat di tabel Persetujuan `state.md`. Sebelum itu, jangan dikerjakan.

## Penerimaan dan serah terima
- Kriteria penerimaan berasal dari acceptance criteria di PRD, bukan ditulis ulang supaya lolos. Setiap baris punya bukti atau ditandai belum terpenuhi.
- Serah terima diuji: ikuti README dari folder bersih. Akses diserahkan lewat pengelola password atau undangan akun, bukan ditulis di dokumen.
- Tawarkan `/kickoff:paham serah-terima` supaya user siap menjawab pertanyaan klien.
- Ingatkan user mencabut akses miliknya sendiri dan menghapus data klien sesuai kesepakatan.
