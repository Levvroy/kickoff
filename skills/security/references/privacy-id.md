# Data pribadi di Indonesia

Ringkasan untuk merancang fitur, bukan nasihat hukum. Terakhir dicek 2026-12-23 dari sumber sekunder. **Cek ulang teks resminya lewat skill `research` sebelum dipakai di dokumen klien**, karena aturannya sedang berubah. Pengguna di negara lain bisa terkena aturan lain, misalnya GDPR.

- UU 27/2022 (UU PDP) sudah berlaku. PP 33/2026 sebagai aturan pelaksana diundangkan 16 Juli 2026 dan [dilaporkan berlaku enam bulan kemudian](https://siplawfirm.id/resources/pp-33-2026-pelindungan-data-pribadi-kewajiban-korporasi), yaitu 16 Januari 2027. Lembaga pengawasnya dilaporkan belum terbentuk.
- [Pasal 46](https://pasal.id/peraturan/uu/uu-no-27-tahun-2022/pasal-46): jika terjadi kegagalan pelindungan data, pengendali wajib memberi tahu subjek data dan lembaga secara tertulis paling lambat 3 x 24 jam.

## Yang harus terjawab
1. Siapa pengendali (menentukan tujuan, biasanya klien) dan siapa prosesor (memproses atas perintahnya, bisa freelancer, hosting, atau SaaS)?
2. Untuk setiap data: untuk apa, dasar pemrosesannya, disimpan di mana dan berapa lama, siapa yang bisa melihat? Data tanpa tujuan jelas tidak dikumpulkan.
3. Bagaimana pengguna melihat, memperbaiki, menghapus datanya, dan menarik persetujuan? Ini fitur, jadi masuk requirement.
4. Pihak ketiga mana yang menerima data (analitik, email, pembayaran, AI), dan di negara mana?
5. Siapa yang menangani insiden, dan bagaimana kebocoran diketahui dalam batas waktu itu?

## Selama pengembangan
- Data uji selalu buatan. Jangan menyalin database produksi ke laptop atau ke sesi AI.
- Perlu bentuk data asli? Minta klien memberi contoh yang sudah disamarkan.
- Log, screenshot, dan issue tidak memuat data pribadi.
