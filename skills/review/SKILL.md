---
name: review
description: Meninjau perubahan kode proyek kickoff dengan agen baru yang tidak tahu alasan penulisnya, lalu memperbaiki temuan yang terbukti. Gunakan setelah satu task atau perbaikan bug selesai diuji, sebelum commit atau PR.
argument-hint: "[kosong = perubahan saat ini | branch atau commit pembanding]"
---

# Review kode oleh agen baru

Penulis cenderung membenarkan kodenya sendiri. Karena itu peninjau hanya menerima tujuan dan diff, bukan alasanmu.

## Kapan dan berapa kali
| Perubahan | Putaran |
| --- | --- |
| Hanya dokumen, teks, atau format | Tidak perlu. Sebutkan bahwa review dilewati. |
| Bobot `ringkas` | 1 |
| Bobot `standar` dan `lengkap` | Maksimal 3 |

Berhenti lebih awal jika tidak ada temuan `penghambat` atau `perlu`. Jika di batas putaran masih ada perbaikan yang mengubah perilaku dan belum ditinjau, katakan itu. Untuk `ringkas`, perbaikan `penghambat` boleh diperiksa sekali lagi.

## Langkah
1. **Cakupan.** Jalankan `git status --short`. Pembandingnya commit sebelum task ini, atau `git merge-base HEAD <branch utama>` jika sudah di-commit di branch task. Perubahan lain milik user tidak ikut, dan jangan di-stash atau dibuang. Belum ada commit atau git: beri daftar file.
2. **Test dulu.** Jangan mengirim kode yang test-nya gagal karena perubahan ini.
3. **Panggil subagent `code-reviewer`** yang baru, bukan fork dan bukan melanjutkan peninjau sebelumnya. Isi brief:
   ```
   Repo: <path absolut>   Pembanding: <commit>   Putaran: <n>
   Tujuan: <1-2 kalimat>   Kriteria selesai: <dari task>   Di luar cakupan: <...>
   Lihat: git diff <pembanding> -- <path>; file baru: <daftar>
   Perintah test: <...>   Hasil: <...>   Aturan proyek: <path>
   ```
   Jangan menulis kenapa kamu memilih pendekatan itu atau bagian mana yang menurutmu aman. Jangan mengubah file yang ditinjau selama review berjalan.
4. **Periksa setiap temuan ke kodenya.** Peninjau juga bisa salah.
   - Benar: perbaikan terkecil. Bug logika mendapat satu test yang gagal tanpa perbaikan itu.
   - Salah: tolak dengan bukti (`file:baris`, test, atau output).
   - `kecil` atau di luar cakupan: tolak satu baris, catat sebagai usulan. Jangan memperbesar perubahan.
5. **Putaran berikutnya** hanya jika ada `penghambat` atau `perlu` yang diperbaiki atau diperdebatkan. Panggil peninjau baru dengan brief yang sama, daftar temuan dengan status (`diperbaiki`, `ditolak: bukti`), dan perubahan sejak putaran lalu.
6. Jalankan ulang test setelah perubahan terakhir.

Hasil test di laporan berasal dari test yang kamu jalankan sendiri. Jika baris `Dijalankan:` tidak menyebut `git diff`, periksa sendiri baris yang dihapus. Jangan menuduh peninjau tidak menjalankan sesuatu tanpa bukti dari transkripnya.

Balasan tanpa baris `PUTUSAN`, gagal, atau kehabisan waktu **bukan persetujuan**. Ulangi sekali. Jika tetap gagal, laporkan bahwa review belum berjalan.

## Laporan
Sebutkan jumlah putaran, putusan terakhir, yang diperbaiki, yang ditolak beserta alasannya, dan yang tidak bisa diperiksa. Temuan yang masih diperdebatkan ditampilkan dari dua sisi, lalu user yang memutuskan. Catat model peninjau di `docs/AI-Usage.md` hanya jika proyek memakainya dan modelnya diketahui.

Review ini tidak menggantikan skill `security` atau peninjau manusia untuk pembayaran, data sensitif, dan sistem korporat.
