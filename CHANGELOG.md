# Riwayat perubahan

## 0.3.0
- Profil `produk`, `freelance`, `korporat`, dan `akademik`, ditambah bobot `ringkas`, `standar`, dan `lengkap`.
- Kustomisasi di `.project/custom/` dan `~/.kickoff/` yang tidak hilang saat plugin diperbarui.
- Skill baru: `security`, `ui-review`, `client`, `adopt`, `maintain`, `learn`. Subagent baru: `ui-judge`.
- Script baru: `config`, `check-secrets`, dan `guard-commit` (hook yang menahan commit berisi rahasia di proyek kickoff).
- Persetujuan user dibedakan dari persetujuan klien.
- Dokumen baru: skenario dan mode demo, kamus istilah, keamanan, runbook, pemakaian AI, dan dokumen klien.
- Desain tidak lagi harus memakai Figma (`ui_source`).
- `check-env` tidak lagi menjalankan program dari folder proyek.
- Proyek lama: jalankan `init-project.mjs --upgrade`.

## 0.2.0
- Dukungan aplikasi Android dan Windows, skill `release`, dan `check-env`.
- Konfirmasi lebih sedikit, dokumen desain lebih rinci, dan riset lebih terarah.
- `check-ids` mendukung alur `industry`. `trace-matrix` mengenali lebih banyak bahasa.

## 0.1.0
- Rilis pertama.
