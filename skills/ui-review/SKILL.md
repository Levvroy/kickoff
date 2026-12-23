---
name: ui-review
description: Menilai tampilan aplikasi yang sudah jalan dari screenshot, di semua kondisi (kosong, error, offline, teks panjang), termasuk aksesibilitas dan teks layar. Gunakan setelah mengubah UI, sebelum rilis, atau saat user bilang tampilannya kurang bagus.
argument-hint: "[layar, alur, atau semua]"
---

# Review UI dari hasil nyata

Yang dinilai adalah layar yang dilihat pengguna, bukan kode atau diff. Penilaian agen hanya masukan. **Keputusan akhir ada di user atau klien**, karena semua pemeriksaan bisa lolos sementara aplikasinya tetap tidak enak dipakai.

Tampilan yang terlihat buatan AI: baca `references/generic-look.md`. Menulis atau mengubah teks layar: baca `references/copywriting.md`.

## Langkah
1. **Tentukan cakupan.** Layar yang berubah, ditambah layar lain yang memakai komponen yang sama (cari pemakaiannya). Ambil kondisinya dari `docs/scenarios.md`.
2. **Ambil gambar sebelum** mengubah apa pun, dengan data demo. Simpan di `.scratch/ui/before/` dan pastikan `.scratch/` masuk `.gitignore`. Jangan memakai data asli.
   - Web: browser bawaan atau Playwright, minimal lebar ponsel dan desktop.
   - Android: `adb exec-out screencap -p` lewat Bash (pipa di PowerShell bisa merusak file biner). Windows: screenshot jendela aplikasi.
   - Tidak bisa mengambil gambar? Katakan. Jangan menilai tampilan hanya dari kode.
3. **Ubah, lalu ambil gambar sesudah** di kondisi yang sama. Baca setiap gambar.
4. **Periksa** dengan `references/checklist.md`, lalu jalankan `node "${CLAUDE_PLUGIN_ROOT}/scripts/check-ui.mjs" <folder UI>`. Hasilnya petunjuk: cocokkan dengan gambar sebelum mengubah. Pola yang memang identitas merek dikecualikan di `.project/custom/ui-allow.txt`. Yang bisa diukur (kontras, ukuran target, urutan fokus) diukur, bukan dikira-kira.
5. **Penilai terpisah.** Untuk layar utama atau redesain, panggil subagent `ui-judge` dengan path gambar, tugas pengguna di layar itu, aturan desain proyek, dan daftar "Gagal langsung" dari `references/generic-look.md`. Beri nama netral (`A`, `B`) dan jangan sebutkan mana yang baru. Satu putaran cukup, putaran kedua hanya jika ada perubahan besar.
6. **Serahkan ke user**: gambar sebelum dan sesudah per layar, lalu minta OK atau catatan. Kerjakan semua catatan, lalu tunjukkan lagi hanya layar yang berubah.

Pilihan desain ditanyakan dengan gambar tiap opsi, bukan deskripsi.

## Aturan temuan
- Setiap temuan menyebut layar, kondisi, bukti yang terlihat, dampak ke pengguna, dan satu perbaikan.
- Urutkan menurut dampak. Laporkan sekitar lima yang teratas, sisanya satu baris.
- Tidak ada masalah berarti juga hasil yang sah. Jangan mencari-cari.
- Urutan aturan: keputusan klien, desain dan token proyek, lalu checklist umum. Jangan mengubah identitas merek klien hanya karena mirip ciri tampilan generik.
- Catatan yang sama muncul lagi: jalankan `/kickoff:learn` supaya menjadi aturan.
