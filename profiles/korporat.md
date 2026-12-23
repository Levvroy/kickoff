---
label: Korporasi atau instansi
flow: industry
rigor: lengkap
user_role: perantara
---
# Profil: korporat

Keputusan tersebar di beberapa pihak, dan standar internal mereka mengalahkan default plugin ini.

## Tanyakan
- Siapa pemilik proses bisnis, penanggung jawab IT, keamanan, dan legal? Siapa menyetujui apa?
- Standar internal apa yang wajib diikuti (stack, coding, keamanan, format dokumen)? Minta dokumennya.
- Sistem apa yang harus diintegrasikan, siapa pemiliknya, dan apakah ada lingkungan uji?
- Bagaimana login dan hak akses dikelola (SSO, peran, pemisahan tugas)?
- Klasifikasi data, lokasi penyimpanan, masa simpan, dan kebutuhan audit log?
- Target ketersediaan, RTO, RPO, jendela rilis, dan siapa yang mengoperasikan setelah rilis?
- Kebijakan pemakaian alat AI dan lisensi open source? Catat di `ai_policy`.

## Dokumen
Dokumen profil `produk`, ditambah `docs/runbook.md`, `changes.md`, `acceptance.md`, dan `handover.md`. Jika mereka punya template sendiri, simpan di `.project/custom/templates/` dan pakai itu.

## Tambahan gate
| Fase | Kriteria |
| --- | --- |
| 2 | Tabel pemangku kepentingan terisi. NFR ketersediaan, RTO/RPO, dan audit log terukur atau dinyatakan tidak berlaku. |
| 3 | Lisensi dependensi utama tercatat dan sesuai kebijakan mereka. |
| 5a | Model ancaman direview pihak keamanan mereka, atau tercatat siapa yang menerima risikonya. |
| 8 | Runbook, rollback, dan pemulihan backup sudah dicoba di lingkungan nonproduksi, atau tertulis belum diuji. |
| Semua | Persetujuan mencatat nama peran, tanggal, dan media. |
