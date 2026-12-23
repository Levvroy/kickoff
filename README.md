# kickoff

Plugin Claude Code untuk memulai proyek perangkat lunak (web, aplikasi Android `.apk`, aplikasi Windows `.exe`, API, dan lainnya) dengan urutan kerja yang biasa dipakai engineer: wawancara kebutuhan, riset teknologi, dokumentasi, desain antarmuka di Figma, penyusunan `CLAUDE.md`, implementasi per task, rilis, serah terima, dan pemeliharaan. Bisa dipakai untuk produk sendiri, freelance, korporat, dan tugas kuliah.

Versi 0.4.0 ([riwayat perubahan](CHANGELOG.md)). Lisensi MIT.

## Latar belakang

Kalau coding agent langsung diminta "buatkan aplikasi X", hasilnya memang cepat keluar, tapi sering meleset dari kebutuhan. Agent jarang bertanya, versi library ditulis dari ingatan, dan dokumen tidak lagi cocok dengan kode setelah beberapa iterasi. Masalah lain muncul di sesi yang panjang: begitu context window penuh, kualitas jawaban turun.

Plugin ini memaksa urutan yang berbeda. Claude berperan sebagai engineer atau konsultan, sedangkan pengguna berperan sebagai klien, atau sebagai pelaksana yang mewakili klien. Setiap fase punya gate, dan fase berikutnya baru dimulai setelah kriterianya terpenuhi dan klien menyetujui hasilnya.

## Alur kerja

```mermaid
flowchart LR
  A["0 Setup"] --> B["1-2 Wawancara"]
  B --> C["3 Riset dan ADR"]
  C --> D["4 Analisis"]
  D --> E["5 Arsitektur dan desain Figma"]
  E --> F["6 CLAUDE.md"]
  F --> G["7 Implementasi per task"]
  G --> H["8 Verifikasi dan rilis"]
```

Fase 9 (pemeliharaan) dipakai setelah rilis jika diperlukan.

## Profil dan bobot

Profil menentukan dokumen, pertanyaan, dan gate tambahan:

| Profil | Untuk | Tambahan utama |
| --- | --- | --- |
| `produk` | Produk sendiri, startup | PRD, ADR, tech plan, tasks, skenario, keamanan |
| `freelance` | Freelance dan agensi | Pertanyaan untuk klien, proposal, perubahan scope, penerimaan, serah terima |
| `korporat` | Perusahaan dan instansi | Pemangku kepentingan, standar internal, SSO, audit log, runbook, RTO/RPO |
| `akademik` | Tugas kuliah, termasuk IF2150 Rekayasa Perangkat Lunak ITB | SKPL, APL, DPPL, laporan Implementasi, `AI-Usage.md` |

Bobot menentukan seberapa berat prosesnya. `ringkas` untuk pekerjaan beberapa hari, `standar` untuk aplikasi dengan pengguna nyata, dan `lengkap` untuk korporat, pembayaran, atau data sensitif. Pemeriksaan rahasia, test logika inti, dan pemeriksaan artefak berlaku di semua bobot.

Untuk freelance dan korporat, persetujuan pengguna plugin dibedakan dari persetujuan klien. Hal yang hanya bisa dijawab klien dikumpulkan di `docs/client-questions.md`, bukan ditebak.

Bahasa dokumen mengikuti bahasa klien. Istilah teknis tetap dalam bahasa Inggris.

## Isi plugin

Wawancara berjalan satu pertanyaan per giliran. Pertanyaan tertutup memakai AskUserQuestion, dengan opsi yang disertai trade-off. Bank pertanyaan disediakan per tipe proyek: web, mobile, desktop, API, data/AI, dan lainnya. Agent juga punya checklist untuk kata-kata kabur seperti "cepat" atau "banyak", dan wajib melakukan read-back sebelum fase elisitasi ditutup. Agent dilarang langsung menyetujui ide klien; setiap keputusan besar harus disertai minimal satu risiko atau alternatif.

Kebutuhan fungsional ditulis dengan pola EARS ("Ketika ..., sistem harus ..."). Kebutuhan non-fungsional harus terukur, dan ISO/IEC 25010 dipakai sebagai checklist supaya tidak ada kategori yang terlewat.

Rekomendasi teknologi tidak boleh berasal dari ingatan. Versi library, perintah instalasi, dan nama API diverifikasi lewat Context7 atau dokumentasi resmi, lalu dicatat di `.project/sources.md` dengan ID `S-xx`. Klaim tanpa sumber diberi label `[ASUMSI]`. Keputusan stack ditulis sebagai ADR dengan minimal dua opsi.

Desain antarmuka dibuat langsung di Figma oleh agent melalui [figma-console-mcp](https://github.com/southleft/figma-console-mcp). Urutannya: user flow di FigJam, design token di Variables (mode Light dan Dark), component set dengan variant, wireframe, lalu screen. Setiap frame diberi ID layar dan ID requirement supaya bisa ditelusuri. Setelah UI diimplementasikan, agent membandingkan screenshot Figma dengan hasil render aplikasi.

Traceability dijaga oleh dua script. `check-ids.mjs` mencari ID yang dirujuk di dokumen tetapi tidak terdaftar. Di alur `rpl` definisinya dibaca dari registry, di alur `industry` dari PRD, tech plan, dan tasks. `trace-matrix.mjs` membaca komentar `trace: UC03, KF05, C04` di kode dan menyusunnya menjadi tabel Markdown, yang bisa langsung dipakai untuk tabel B.5 laporan Implementasi IF2150.

## Aplikasi Android dan Windows

Di Fase 0 klien memilih satu atau beberapa target (`web`, `android`, `windows`, dan lainnya). Pilihan itu tersimpan di `targets` pada `.project/state.md` dan memengaruhi fase berikutnya:

- Wawancara membahas cara distribusi, pembaruan, dan penandatanganan sejak awal.
- ADR stack membandingkan opsi untuk semua target, misalnya Flutter, Kotlin, Tauri, Electron, atau .NET.
- Task pertama menghasilkan build yang bisa dipasang, supaya masalah SDK dan pengemasan cepat terlihat.
- `/kickoff:release` memandu build, tanda tangan, dan pemeriksaan artefak. Panduan bawaan tersedia untuk Android dan Windows. Target iOS, macOS, dan Linux masih perlu riset per proyek.

Untuk memeriksa toolchain, jalankan `node scripts/check-env.mjs android windows` dari folder plugin. Script ini tidak memasang apa pun.

## Review, keamanan, UI, dan proyek yang sudah berjalan

- **Review kode.** `/kickoff:review` memanggil agen baru yang hanya menerima tujuan dan diff, bukan alasan penulisnya. Bobot `ringkas` satu putaran, yang lain maksimal tiga. Temuan diperiksa ke kode sebelum diperbaiki, dan boleh ditolak dengan bukti.
- **Keputusan besar.** Pilihan yang sulit dibatalkan, seperti tempat menyimpan data atau layanan berbayar, ditanyakan dari dampaknya. Pesan commit mencatat pilihan, biaya, dan siapa yang memilih.
- **Paham hasilnya.** `/kickoff:paham` menjelaskan yang sudah dibuat, lalu mengajukan dua pertanyaan. Ada mode untuk serah terima ke klien dan sidang.
- **Keamanan.** `/kickoff:security` menulis model ancaman dan inventaris data di fase arsitektur, lalu memeriksa buktinya sebelum rilis. `check-secrets.mjs` mencari kunci dan data pribadi. Hook menahan `git commit` di proyek kickoff jika ada rahasia yang ikut. Hook ini jaring pengaman: commit dari luar Claude Code tidak diperiksa.
- **UI.** `/kickoff:ui-review` menilai screenshot aplikasi yang berjalan di kondisi normal, kosong, gagal, dan offline. Penilaian agen hanya masukan, keputusan ada di pengguna atau klien. `check-ui.mjs` mencari teks kaku dan pola tampilan generik di kode. Sapaan (`kamu`, `Anda`, atau `netral`) diatur per proyek lewat field `sapaan` di `state.md`.
- **Codebase yang sudah ada.** `/kickoff:adopt` memetakan kode, menjalankan build dan test apa adanya, lalu mencatat kondisi awal sebelum ada perubahan.
- **Setelah rilis.** `/kickoff:maintain` menangani bug dengan test yang gagal lebih dulu, pembaruan dependensi, dan insiden.

## Satu sesi untuk satu fase

Interview klien harus berjalan di thread utama, karena subagent tidak bisa bertanya ke pengguna. Implementasi sebaiknya dikerjakan di sesi terpisah untuk setiap task supaya konteksnya tetap kecil. Karena dua hal ini, alurnya memang tidak berjalan otomatis dari awal sampai akhir.

Supaya pergantian sesi tidak terlupa, pengingat muncul di tiga tempat:

1. Hook `SessionStart` menampilkan status proyek dan aturan sesi setiap kali sesi dibuka.
2. Setiap fase yang lolos gate dan setiap task yang selesai ditutup dengan `/kickoff:handoff`. Perintah ini menulis `.project/handoff.md` dan meminta pengguna membuka sesi baru.
3. `/kickoff:implement` menolak melanjutkan pekerjaan kalau sesi yang sedang berjalan sudah dipakai untuk hal lain.

Sesi baru cukup membaca `.project/state.md` dan `.project/handoff.md` untuk melanjutkan pekerjaan.

## Instalasi

Prasyarat:

- Claude Code versi terbaru
- Node.js, untuk hook, script, dan `npx`
- Figma Desktop, untuk fase desain (versi browser tidak bisa terhubung ke Desktop Bridge)

Pasang plugin dari dalam Claude Code:

```text
/plugin marketplace add <username-github>/kickoff
/plugin install kickoff@kickoff-marketplace
```

Restart Claude Code, lalu periksa dengan `/plugin`. Untuk mencoba dari folder lokal tanpa marketplace:

```bash
claude --plugin-dir ./kickoff
```

### MCP pendukung

figma-console dibutuhkan untuk fase desain. Tambahkan ke konfigurasi MCP Claude Code:

```json
{
  "mcpServers": {
    "figma-console": {
      "command": "npx",
      "args": ["-y", "figma-console-mcp@1.39.1"]
    }
  }
}
```

Setelah itu, impor dan jalankan plugin Figma Desktop Bridge di Figma Desktop. Cara impor plugin dan kebutuhan token akses bisa berbeda antarversi, jadi ikuti README figma-console-mcp untuk versi yang terpasang.

Context7 tidak wajib tetapi disarankan, karena verifikasi versi library jadi jauh lebih andal:

```bash
claude mcp add --scope user context7 -- npx -y @upstash/context7-mcp
```

Tanpa Context7, agent memakai WebFetch dan WebSearch.

Untuk memeriksa struktur plugin:

```bash
claude plugin validate ./kickoff
```

## Penggunaan

Buka folder kosong untuk proyek baru, jalankan `claude`, lalu:

```text
/kickoff:kickoff aplikasi pencatatan stok untuk warung kelontong
```

Agent akan membuat folder `.project/`. Setelah itu agent memastikan profil, bobot, dan tipe proyek dalam satu pertanyaan gabungan, lalu menanyakan hal khusus dari profil itu. Setelahnya wawancara discovery dimulai.

Di sesi berikutnya, status proyek muncul otomatis. Untuk melanjutkan:

```text
/kickoff:kickoff lanjut
```

| Perintah | Fungsi |
| --- | --- |
| `/kickoff:kickoff [ide \| lanjut]` | Orkestrator. Memulai proyek atau melanjutkan fase aktif. |
| `/kickoff:interview` | Wawancara discovery dan elisitasi kebutuhan. |
| `/kickoff:research` | Riset bersumber dan penulisan ADR. |
| `/kickoff:docs-rpl` | Dokumen alur IF2150. |
| `/kickoff:docs-industry` | PRD, ADR, tech plan, tasks, skenario, kamus istilah, dan runbook. |
| `/kickoff:figma-design` | FigJam flow, token, komponen, screen, dan parity check. |
| `/kickoff:adopt` | Memahami codebase yang sudah ada sebelum mengubahnya. |
| `/kickoff:security [rancang \| periksa]` | Model ancaman, privasi, dan pemeriksaan sebelum rilis. |
| `/kickoff:ui-review [layar]` | Menilai tampilan dari screenshot, termasuk aksesibilitas dan teks. |
| `/kickoff:client [pertanyaan \| proposal \| progres \| perubahan \| penerimaan \| serah-terima]` | Dokumen kerja dengan klien. |
| `/kickoff:maintain [bug \| dependensi \| insiden]` | Pemeliharaan setelah rilis. |
| `/kickoff:learn` | Mengubah koreksi menjadi test, lint, atau aturan tetap. |
| `/kickoff:claude-md` | Membuat atau memperbarui `CLAUDE.md` dan `.claude/rules/`. |
| `/kickoff:implement [T-xx \| UCxx]` | Mengerjakan satu task. |
| `/kickoff:review [pembanding]` | Meninjau perubahan kode dengan agen baru. |
| `/kickoff:paham [bagian \| serah-terima \| sidang]` | Menjelaskan hasil dan mengecek pemahaman. Tidak mengubah kode. |
| `/kickoff:release [android \| windows \| web] [uji \| rilis]` | Mem-build, mengemas, dan memeriksa APK, EXE, atau installer. |
| `/kickoff:gate` | Memeriksa kriteria fase. Fase 0, 6, dan 7 diperiksa langsung, fase lain melalui subagent reviewer. |
| `/kickoff:trace` | Menyusun ulang matriks traceability. |
| `/kickoff:handoff [selesai \| sebagian]` | Menulis catatan serah terima dan mengingatkan pengguna untuk membuka sesi baru. |

Semua skill dari plugin memakai namespace `kickoff:`. Hanya `kickoff:kickoff` yang harus dipanggil manual; skill lain juga bisa dimuat otomatis oleh Claude kalau relevan.

## Fase dan gate

| Fase | Alur `rpl` | Alur `industry` | Contoh kriteria gate |
| --- | --- | --- | --- |
| 0 Setup | Identitas kelompok, konvensi ID | Profil, bobot, tipe proyek | Isian state lengkap |
| 1 Discovery | Topic Brainstorming | PRD bagian masalah dan tujuan | Klien menyetujui read-back |
| 2 Elisitasi | Requirement Gathering | PRD lengkap | Semua KF Must ditulis dalam EARS, tidak ada asumsi terbuka |
| 3 Riset | Sumber dan ADR | ADR | Tidak ada versi library tanpa sumber |
| 4 Analisis | Use Case, Class Diagram, SKPL | Tech plan, skenario | Setiap KF tercakup use case, `check-ids` tanpa error |
| 5 Desain | APL, keamanan, UI, DPPL | Tech plan, keamanan, UI, tasks | Setiap skenario punya sequence diagram, desain disetujui klien |
| 6 CLAUDE.md | Ya | Ya | Maksimal 200 baris, semua perintah sudah diuji |
| 7 Implementasi | `src/` dan laporan Tugas 9 | Kode dan tasks | Test lulus, review kode selesai, trace tag ada |
| 8 Verifikasi dan rilis | Traceability B.5, profiling | Review akhir | Semua use case Must terimplementasi atau tercatat alasannya, artefak aplikasi sudah diuji |

## File yang dibuat di proyek

```text
.project/
  state.md            profil, bobot, fase aktif, persetujuan, penghitung ID
  custom/             kustomisasi khusus proyek ini (opsional)
  handoff.md          catatan serah terima antarsesi
  interview-log.md    tanya-jawab dengan klien, dikutip apa adanya
  assumptions.md      asumsi dan risiko (ASM-xx)
  sources.md          sumber riset (S-xx)
docs/
  00-id-registry.md   daftar seluruh ID proyek (alur rpl)
  glossary.md         kamus istilah
  scenarios.md        mode demo dan kondisi yang harus ditangani (SCN-xx)
  security.md         data, ancaman (THR-xx), mitigasi, dan bukti
  current-state.md    kondisi awal codebase yang sudah ada
  client-questions.md, proposal.md, changes.md, acceptance.md, handover.md
                      dokumen klien, sesuai profil
  release.md          catatan build, SHA-256, dan hasil pemeriksaan artefak
  KXX_GYY_*.md        dokumen alur rpl, atau PRD.md, tech-plan.md, tasks.md untuk alur industry
  adr/                ADR-001-*.md dan seterusnya
  assets/             diagram dan screenshot UI
CLAUDE.md
.claude/rules/        docs.md, code.md, testing.md, security.md (dimuat sesuai path)
```

## Struktur plugin

```text
.claude-plugin/       plugin.json, marketplace.json
profiles/             produk, freelance, korporat, akademik
skills/
  kickoff/            orkestrator
  interview/          teknik elisitasi, checklist ambiguitas, bank pertanyaan
  research/           aturan verifikasi sumber dan ADR
  docs-rpl/           template IF2150, skema ID, panduan diagram Mermaid, ringkasan pola arsitektur
  docs-industry/      template PRD, ADR, tech plan, tasks
  figma-design/       preflight, FigJam, token, komponen, parity
  claude-md/          template CLAUDE.md dan rules
  implement/          satu task, aturan keputusan sulit dibatalkan
  review/             review kode oleh agen baru
  paham/              penjelasan dan cek pemahaman
  release/            build dan rilis Android dan Windows
  security/           ancaman, privasi, template kebijakan
  ui-review/          checklist UI, aksesibilitas, teks layar, tampilan generik
  client/             template dokumen klien
  adopt/              masuk ke codebase yang sudah ada
  maintain/           bug, dependensi, insiden
  learn/              koreksi menjadi aturan
  gate/
  trace/
  handoff/
agents/
  researcher.md       riset bersumber (sonnet)
  architect.md        draf arsitektur dan kelas desain (opus)
  designer.md         eksekusi di Figma lewat figma-console (sonnet)
  reviewer.md         pemeriksa read-only untuk gate (sonnet)
  code-reviewer.md    peninjau kode tanpa riwayat percakapan (opus)
  ui-judge.md         penilai screenshot independen (sonnet)
hooks/hooks.json      SessionStart (ringkasan status), PreToolUse (penjaga git commit)
scripts/              state-summary, init-project, check-ids, trace-matrix, check-env,
                      check-secrets, check-ui, guard-commit, config
tests/                test script dan rujukan antarfile
evals/                uji perilaku skill dengan model
```

## Mengembangkan plugin sesuai kebutuhan

Kustomisasi disimpan di luar plugin, jadi tidak hilang saat plugin diperbarui. File dengan nama yang sama menang menurut urutan ini:

1. `.project/custom/` di proyek, misalnya template milik klien
2. `~/.kickoff/`, kebiasaan Anda di semua proyek
3. Bawaan plugin

| Isi | Fungsi |
| --- | --- |
| `profiles/<nama>.md` | Profil baru, atau pengganti profil bawaan. `extends: freelance` mewarisi profil lain. |
| `gates.md` | Kriteria gate tambahan |
| `question-banks/<tipe>.md` | Bank pertanyaan untuk tipe proyek lain |
| `templates/<nama>.md` | Pengganti template dokumen |
| `release/<target>.md` | Panduan rilis untuk target lain, misalnya iOS |
| `ui-allow.txt` | Aturan `check-ui` yang dikecualikan, satu nama per baris (hanya di `.project/custom/`) |
| `rules.md` | Kebiasaan kerja, ditampilkan di awal sesi (hanya di `~/.kickoff/`) |

Buat kerangkanya dari folder plugin, lalu lihat yang aktif:

```bash
node scripts/config.mjs init user
node scripts/config.mjs list
```

Contoh `~/.kickoff/profiles/klinik.md`:

```markdown
---
label: Klien klinik dan rumah sakit
extends: korporat
---
## Tanyakan
- Data rekam medis disimpan di mana, dan siapa yang boleh membukanya?
```

`/kickoff:learn` membantu mengisi aturan dari koreksi Anda. Jangan menyimpan nama, data, atau kode klien di `~/.kickoff/`, karena folder itu terbawa ke proyek klien lain.

Proyek dari versi sebelum 0.4.0 dilengkapi dengan `init-project.mjs --upgrade`. Isi state yang lama tidak diubah.

Template IF2150 di `skills/docs-rpl/assets/templates/` diikuti apa adanya. Kalau asisten merilis versi baru, taruh penggantinya di `.project/custom/templates/` dengan nama file yang sama. Pola ID diatur di `skills/docs-rpl/references/id-scheme.md` dan regex `PATTERN` di `scripts/check-ids.mjs`. Template asli memakai `A01` untuk aktivitas sekaligus aktor, jadi agent akan menanyakan konvensinya. Model setiap subagent diatur lewat field `model` di `agents/*.md`.

### Setelah mengubah plugin

```bash
node --test "tests/*.test.mjs"
claude plugin validate .
claude plugin eval . --runs 1 --ablation none --max-cost-usd 2
```

Perintah terakhir memakai kuota atau saldo API Anda.

## Troubleshooting

| Gejala | Kemungkinan penyebab | Solusi |
| --- | --- | --- |
| Status proyek tidak muncul saat sesi dibuka | Node.js tidak ada di PATH, atau `.project/state.md` belum dibuat | Pasang Node.js, lalu jalankan `/kickoff:kickoff` sekali |
| Designer melaporkan Figma tidak terhubung | Desktop Bridge belum berjalan, atau yang dibuka adalah Figma versi browser | Buka Figma Desktop dan jalankan plugin Desktop Bridge |
| Nama tool Figma tidak ditemukan | Versi figma-console berbeda | Pin versi di konfigurasi MCP; skill menyesuaikan dengan tool yang tersedia |
| Skill tidak terpanggil otomatis | Deskripsi skill tidak cocok dengan permintaan | Panggil manual dengan `/kickoff:<nama>` |
| `check-ids` melaporkan error padahal ID dipakai | ID belum didefinisikan | Alur `rpl`: daftarkan di kolom pertama tabel registry. Alur `industry`: definisikan di tabel PRD/tech plan atau judul task |
| Perubahan plugin tidak terasa di Claude Code | Yang aktif masih salinan terpasang di cache | Perbarui plugin lewat `/plugin`, atau uji dengan `claude --plugin-dir ./kickoff` |

## Batasan

Hasil skill keamanan bukan pentest, dan dokumen klien bukan nasihat hukum. Ringkasan UU PDP di plugin harus dicek ulang ke teks resminya sebelum dipakai.

Plugin ini tidak menjalankan `git commit`, `push`, atau membuat pull request kecuali pengguna memintanya.

Kualitas hasil wawancara bergantung pada jawaban klien. Kalau semua rekomendasi diterima tanpa koreksi, yang terdokumentasi adalah rencana buatan agent, bukan kebutuhan yang sebenarnya.

Gambar dan foto di desain Figma berupa placeholder. Template IF2150 di repo ini disalin dari spesifikasi semester berjalan, jadi selalu cocokkan dengan versi terbaru dari asisten.

## Referensi

Beberapa ide alur diadaptasi dari proyek lain:

- [Superpowers](https://github.com/obra/superpowers): satu pertanyaan per giliran dan gate sebelum menulis kode
- [GitHub Spec Kit](https://github.com/github/spec-kit): constitution, clarify, dan analyze lintas artefak
- [pabs-stack](https://github.com/pablonification/pabs-stack) dan [tstack](https://github.com/t3dotgg/tstack): review berulang oleh agen baru, keputusan yang sulit dibatalkan, pemahaman pemilik, dan UI yang tidak generik ([lisensi](THIRD_PARTY_NOTICES.md))
- [Kiro](https://kiro.dev): requirement EARS dan task yang merujuk ID requirement
- [BMAD Method](https://github.com/bmad-code-org/BMAD-METHOD): pemecahan dokumen per story dan sesi baru per task

Praktik "wawancara dulu, eksekusi di sesi baru" berasal dari anjuran tim Claude Code.

## Lisensi

[MIT](LICENSE)
