# Keputusan yang sulit dibatalkan

Pemilik proyek harus bisa menjelaskan pilihan besar di aplikasinya. Pilihan kecil tetap urusanmu, supaya user tidak kebanjiran pertanyaan.

## Pisahkan dulu
**Sulit dibatalkan**, jadi user yang memilih:
- tempat data disimpan dan bentuk datanya (tabel, format file, isi API)
- library utama, framework, atau layanan luar yang baru
- cara bagian aplikasi saling berhubungan
- login, hak akses, uang, dan data pribadi
- hal yang dilihat atau dialami pengguna, jika requirement tidak menyebutkannya

**Mudah dibatalkan**, jadi putuskan sendiri: nama, susunan file, fungsi bantu, detail kode.

Ujiannya: kalau bulan depan user tidak suka, apakah cukup satu perubahan kecil? Jika ya, itu mudah dibatalkan.

Bukan pertanyaan: yang sudah diputuskan di PRD, ADR, atau percakapan; yang sudah punya pola di codebase; dan yang hanya punya satu opsi masuk akal. Jangan membuat opsi kedua hanya supaya ada yang ditanyakan.

## Bertanya
- Di awal task: maksimal **tiga** pertanyaan, dalam satu AskUserQuestion, bersama persetujuan rencana. Jika lebih, tanyakan yang paling sulit dibatalkan. Sisanya ambil yang paling mudah diubah dan laporkan.
- Di tengah task: berhenti lagi hanya untuk keputusan sulit dibatalkan yang tidak mungkin terlihat di awal.
- Tanyakan dampaknya, bukan nama alatnya. Setiap opsi menyebut artinya bagi pengguna dan biayanya. Rekomendasimu di urutan pertama dengan alasan satu baris.
- User `perantara`: pilihan teknis dijawab user. Pilihan yang mengubah scope, biaya, data, atau pengalaman pengguna klien masuk `docs/client-questions.md`.

Kurang baik: "Pakai SQLite atau Postgres?"

Lebih baik: "Catatan pesanan disimpan di mana?"
1. Di satu file pada komputer kasir (saran saya). Tanpa biaya bulanan. Kekurangannya, komputer kedua tidak bisa melihat pesanan yang sama.
2. Di server. Semua perangkat melihat data yang sama. Kekurangannya, ada biaya bulanan dan perlu internet.

Jika user memilih opsi lain, kerjakan tanpa mendebat lagi. Angkat bicara hanya jika pilihannya tidak bisa jalan atau melanggar batas keamanan.

Jika user meminta dikerjakan tanpa ditanya, ambil opsi yang paling mudah dibatalkan dan catat sebagai pilihan agen. Ini tidak berlaku untuk hal yang membutuhkan izin, seperti biaya, penghapusan data, atau pengiriman ke luar.

## Mencatat
Selama belum di-commit, usulan pesan commit disimpan di `.project/handoff.md` supaya catatannya tidak hilang saat sesi berganti.

Usulan pesan commit (dan PR jika diminta) memuat blok ini, hanya jika ada keputusan sulit dibatalkan:

```
Keputusan:
- Pesanan disimpan di satu file di komputer kasir, bukan di server.
  Alasan: satu kasir. Biaya: tidak ada sinkronisasi antarkomputer. (dipilih user)
- Library zod untuk memeriksa data tersimpan.
  Alasan: data rusak ketahuan saat dibuka. Biaya: satu dependensi lagi. (dipilih agen, belum ditinjau)
```

Tulis jujur siapa yang memilih. Pilihan stack, integrasi, dan keputusan yang mengikat beberapa task tetap ditulis sebagai ADR, lalu blok commit cukup merujuk `ADR-xxx`. ADR yang tidak berlaku lagi diberi status baru, bukan dibiarkan.
