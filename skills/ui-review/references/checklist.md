# Checklist UI

## Tugas pengguna
- Dalam beberapa detik terlihat ini layar apa dan apa yang bisa dilakukan. Ada satu aksi utama.
- Jumlah langkah alur utama sesuai target di `docs/scenarios.md`.
- Informasi yang sama tidak muncul dua kali. Yang jarang dipakai tidak bersaing dengan yang penting.
- Aksi memberi respons. Aksi yang merusak bisa dibatalkan atau meminta konfirmasi.

## Kondisi
- Kosong: menjelaskan apa yang akan muncul dan langkah pertamanya.
- Memuat: tata letak tidak melompat. Error: apa yang salah dan cara memperbaikinya, dekat sumbernya.
- Offline atau data lama: dinyatakan, tidak tampil seolah terbaru.
- Teks panjang, angka besar, satu item, ratusan item, dan mode gelap jika didukung.

## Tata letak
- Perataan, jarak, dan ukuran teks konsisten dan memakai token. Tidak ada yang terpotong atau bertumpuk.
- Warna punya satu arti di semua layar.
- Hindari ciri template: kartu di dalam kartu, gradien dan glow tanpa alasan, ikon hias di setiap judul, badge di mana-mana, tiga kolom fitur yang isinya mirip.

## Aksesibilitas
Acuan [WCAG 2.2](https://www.w3.org/TR/WCAG22/) level AA, urut dari yang paling menghambat:
1. Semua kontrol punya nama yang terbaca screen reader, termasuk tombol ikon dan input.
2. Semua bisa dicapai dan dipakai dengan keyboard. Fokus terlihat dan [tidak tertutup elemen lain](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/).
3. Dialog menahan fokus, bisa ditutup dengan Escape, dan mengembalikan fokus.
4. Error form terhubung ke field-nya. Arti tidak hanya disampaikan lewat warna.
5. Kontras teks 4.5:1, teks besar 3:1.
6. Target sentuh minimal [24 x 24 px CSS](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) atau berjarak cukup. Aplikasi mobile mengikuti panduan platform, yang meminta lebih besar.
7. Teks yang diperbesar tidak merusak tata letak. Pengaturan kurangi gerakan dihormati.

## Gerak
- Animasi menjelaskan perubahan. Animasikan `transform` dan `opacity`, bukan ukuran atau posisi tata letak.

## Teks layar
- Istilahnya sama dengan `docs/glossary.md`. Satu hal punya satu nama di semua layar.
- Tombol: kata kerja dan objeknya ("Simpan alamat"). Error: masalahnya, lalu satu perbaikan.
- Hapus kalimat yang hanya mengulang judul atau menjelaskan cara kerja sistem.
- Angka, tanggal, dan syarat tidak disederhanakan sampai menjadi salah.
