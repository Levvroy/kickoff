---
name: paham
description: Menjelaskan apa yang sudah dibuat dan alasannya dengan bahasa sederhana, lalu mengecek pemahaman user dengan dua pertanyaan. Gunakan saat user ingin paham kodenya, sebelum serah terima ke klien, atau sebelum sidang dan presentasi.
argument-hint: "[kosong = pekerjaan terakhir | bagian tertentu | serah-terima | sidang]"
---

# Paham hasilnya

Aplikasi yang dibuat agen mudah menjadi kotak hitam: jalan, tetapi pemiliknya tidak bisa menjelaskan caranya. Skill ini **hanya menjelaskan**. Jangan mengubah kode, commit, atau push.

## Kumpulkan fakta
Baca diff atau `git log`, file yang akan disebut, blok `Keputusan:` di commit atau `.project/handoff.md`, dan ADR. Alasan yang tertulis adalah fakta. Alasan yang kamu simpulkan dari kode disebut sebagai dugaan. Jika dokumen dan kode berbeda, kode yang dipakai, dan perbedaannya disebutkan. Yang tidak bisa dicek dikatakan.

## Isi penjelasan
Sekitar 250 kata, urut seperti ini. Lewati yang tidak ada isinya.
1. **Intinya**: apa yang sekarang berbeda bagi pengguna aplikasi.
2. **Yang dibuat**: maksimal lima hal, dengan file tempatnya dan tugas file itu.
3. **Keputusan**: apa yang dipilih, pilihan lainnya, alasan, biayanya, dan siapa yang memilih. Untuk pilihan agen, sebutkan apa yang perlu diubah kalau user tidak setuju.
4. **Alurnya**: satu contoh nyata dari awal sampai akhir. "Klik Simpan → ... → ..."
5. **Belum selesai atau belum pasti.**
6. **Coba sendiri**: satu hal yang bisa diklik atau dijalankan.

Pembacanya cerdas tetapi belum membaca kodenya. Mulai dari dampak, baru caranya. Istilah teknis dijelaskan di tempat atau diganti kata sehari-hari, termasuk yang terasa umum seperti *server*, *database*, *API*, dan *deploy*. Baca ulang sekali sebelum mengirim: kata yang harus dicari dulu artinya berarti belum lolos. Pakai nama layar dan file yang asli, bukan contoh umum.

## Cek pemahaman
Setelah penjelasan, ajukan **dua pertanyaan** yang harus bisa dijawab pemilik aplikasi, di chat biasa tanpa pilihan ganda. Sebutkan bahwa boleh dilewati.
- Tanyakan alasan atau tempat mencari masalah: "Pesanan yang sudah disimpan hilang setelah aplikasi dibuka lagi. Anda cek di mana dulu, dan kenapa?"
- Jangan menanyakan nama fungsi atau angka. Jawabannya harus ada di penjelasanmu.

Setelah dijawab, sebutkan yang benar, lalu luruskan yang kurang dalam satu atau dua kalimat. Tanpa skor. Jika dilewati, jangan ditanyakan lagi.

## Mode khusus
- **`serah-terima`**: petakan empat sampai tujuh bagian utama aplikasi, lalu latih pertanyaan yang mungkin datang dari klien: biaya berulang, siapa memegang akses, apa yang terjadi saat layanan mati, dan batas yang diketahui. Yang belum bisa dijawab masuk `docs/handover.md` sebagai hal terbuka.
- **`sidang`**: satu pertanyaan per giliran tentang alasan desain, keterkaitan dokumen dengan kode, dan kelemahan solusi. Beri petunjuk sebelum jawaban lengkap. Jangan menuliskan naskah yang membuat user mengaku mengerjakan sesuatu yang tidak ia kerjakan.
