# Windows: EXE dan installer

Diperiksa di dokumentasi resmi pada 2026-12-23. Buka lagi tautannya sebelum rilis dan catat sebagai `S-xx`.

## Bentuk distribusi
| Bentuk | Cocok untuk | Catatan |
| --- | --- | --- |
| Portable (satu `.exe` atau folder `.zip`) | Uji coba, tugas kuliah, PC tanpa hak admin | Tanpa shortcut, uninstall, atau auto-update bawaan |
| Installer (`setup.exe`, `.msi`) | Pengguna umum | Pasang per pengguna jika hak admin tidak tersedia |
| Microsoft Store | Distribusi publik | Tidak kena peringatan unduhan SmartScreen |

## Build
| Stack | Perintah | Hal yang perlu diketahui |
| --- | --- | --- |
| .NET | `dotnet publish -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true` | Library native tidak ikut ke dalam satu file kecuali `IncludeNativeLibrariesForSelfExtract=true`. Pakai `AppContext.BaseDirectory`, karena `Assembly.Location` kosong. |
| Tauri | `npm run tauri build` | Menghasilkan installer NSIS (`-setup.exe`) dan/atau MSI. MSI harus dibuat di Windows. Butuh WebView2, yang sudah ada di Windows 11 dan Windows 10 versi April 2018 ke atas. |
| Electron | `npx electron-builder --win` atau `npm run make` (Electron Forge) | Target default electron-builder adalah NSIS. |
| Flutter | `flutter build windows` | Hasil di `build\windows\` dalam folder `runner\Release`. Kirim seluruh isi folder (exe, semua `.dll`, dan `data`), bukan exe-nya saja. |
| Python | `pyinstaller --windowed <script>.py`, tambah `--onefile` untuk satu file | `--onefile` lebih lambat dibuka karena diekstrak dulu ke folder sementara. |

PyInstaller bukan cross-compiler: build harus dijalankan di Windows. Untuk stack lain, periksa dukungannya sebelum mengandalkan build dari OS berbeda.

## Tanda tangan dan SmartScreen
- File tanpa tanda tangan bisa dijalankan, tetapi pengguna kemungkinan melihat peringatan SmartScreen. Reputasinya mulai dari nol di setiap versi baru.
- Sertifikat EV **tidak lagi** langsung melewati SmartScreen (berubah sejak 2024). EV dan OV sama-sama membangun reputasi secara bertahap.
- Azure Artifact Signing hanya tersedia untuk organisasi di AS, Kanada, Uni Eropa, dan Inggris, serta individu di AS dan Kanada. Developer di Indonesia umumnya memilih sertifikat OV, Microsoft Store, atau rilis tanpa tanda tangan dengan petunjuk pemasangan.
- Untuk tugas kuliah dan pemakaian internal, tanpa tanda tangan biasanya cukup. Jelaskan peringatan yang akan muncul di README, dan sertakan SHA-256. Jangan menyarankan pengguna mematikan SmartScreen atau antivirus.

## Pemeriksaan (PowerShell)
```powershell
Get-FileHash .\<file>.exe -Algorithm SHA256
Get-AuthenticodeSignature .\<file>.exe
```
Jalankan artefaknya di Windows Sandbox (tidak tersedia di edisi Home), mesin virtual, atau PC lain yang tidak punya toolchain. Ini cara menemukan DLL atau runtime yang tertinggal.

## Kesalahan umum
- Data ditulis ke folder instalasi, lalu gagal di `Program Files`. Simpan di `%APPDATA%` atau `%LOCALAPPDATA%`.
- Path relatif bergantung pada folder kerja. Hitung dari lokasi aplikasi.
- Uninstall atau pembaruan menghapus database pengguna.
- Tampilan pecah di skala layar 125-150%.

## Sumber
- https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/smartscreen-reputation
- https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/code-signing-options
- https://learn.microsoft.com/en-us/dotnet/core/deploying/single-file/overview
- https://v2.tauri.app/distribute/windows-installer/
- https://www.electron.build/docs/cli
- https://docs.flutter.dev/platform-integration/windows/building
- https://pyinstaller.org/en/stable/operating-mode.html
