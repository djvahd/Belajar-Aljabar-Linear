# Belajar Aljabar Linear: Dokumen Desain

Tanggal: 2026-12-09
Status: disetujui per bagian dalam sesi brainstorming, menunggu review dokumen utuh.

## 1. Tujuan

Situs belajar Aljabar Linear berbahasa Indonesia yang terasa seperti game, terinspirasi learnhypersheets.com. Pelajar membaca penjelasan singkat, mencoba contoh interaktif, mengerjakan latihan yang dicek otomatis, dan mendapat XP, streak, serta lencana.

Target: versi pertama (MVP) selesai dalam seminggu kerja.

Pengguna utama: mahasiswa Matematika/Informatika yang mengambil mata kuliah Aljabar Linear Elementer. Materi mengacu pada slide kuliah di `D:\1_Kuliah\Semester_3\AljabarLinear\0_Materi`.

## 2. Ruang lingkup

### Masuk MVP
- 7 bab, sekitar 21 pelajaran (bagian 4).
- Latihan interaktif dengan pengecekan jawaban otomatis.
- Visualisasi interaktif untuk vektor, nilai eigen, dan transformasi linear.
- Gamifikasi ringan: XP, streak harian, lencana per bab, reaksi maskot.
- Progres tersimpan di browser (localStorage).
- Tampilan responsif (ponsel dan desktop).

### Tidak masuk MVP
- Akun, login, dan backend apa pun.
- Papan peringkat, sistem nyawa/hati, Arena, komunitas.
- Aplikasi Android.
- Bab ruang baris/kolom/rank/nulitas, ruang vektor umum (basis, dimensi), dan hasil kali dalam beserta Gram-Schmidt. Ini kandidat versi 2.
- Soal acak otomatis. Semua soal tetap (ditulis di MDX).

## 3. Merek dan tampilan

- Nama situs: **Belajar Aljabar Linear**.
- Maskot: **rubah bernama "Vektor"**, warna dasar oranye, digambar sebagai SVG sederhana dengan ekspresi senang, bingung, dan semangat. Ekornya dipakai sebagai motif panah arah.
- Gaya: playful dan seperti game. Warna cerah, sudut membulat, animasi singkat saat jawaban benar.
- Bahasa: Indonesia.

## 4. Konten

Urutan bab mengikuti urutan kuliah. Sumber di kolom kanan adalah nomor pertemuan pada slide.

| Bab | Pelajaran | Sumber |
|---|---|---|
| 1. Matriks dan operasinya | 1.1 Apa itu matriks, notasi; 1.2 Penjumlahan dan perkalian skalar; 1.3 Perkalian matriks; 1.4 Transpos dan matriks khusus | P1, P2 |
| 2. Eselon, OBE, invers | 2.1 OBE dan bentuk eselon; 2.2 Eselon tereduksi; 2.3 Invers matriks | P2 |
| 3. Sistem persamaan linear | 3.1 SPL dan solusinya; 3.2 Gauss dan Gauss-Jordan; 3.3 Metode invers; 3.4 Cramer dan kekonsistenan | P4, P5 |
| 4. Determinan | 4.1 Determinan dan ekspansi kofaktor; 4.2 Pengaruh OBE; 4.3 Adjoin dan invers lewat adjoin | P3 |
| 5. Vektor di R² dan R³ | 5.1 Vektor dan operasinya; 5.2 Norm dan proyeksi; 5.3 Ortogonalitas, garis, dan bidang | P7 |
| 6. Nilai dan vektor eigen | 6.1 Konsep eigen (visual); 6.2 Mencari nilai dan vektor eigen | P14 |
| 7. Transformasi linear | 7.1 Definisi dan matriks standar (visual); 7.2 Komposisi | P15 |

Total: 4 + 3 + 4 + 3 + 3 + 2 + 2 = 21 pelajaran.

Catatan sumber:
- Slide Pertemuan 6, 8, dan 9 tidak tersedia sebagai file di LiVE. Materi pada slide yang ada sudah cukup untuk 7 bab di atas.
- Nama file slide tidak selalu sama dengan nomor pertemuan di LiVE (misalnya `SLIDE PERTEMUAN KETUJUH` ada di bagian Pertemuan 9).
- Slide P11 dan P12 tumpang tindih. P12 lebih lengkap dan menjadi acuan bila bab ruang vektor ditambahkan.
- Ekstraksi teks PDF tidak membawa rumus dengan baik. Rumus ditulis ulang dari slide, bukan disalin.
- Slide adalah karya dosen. Penjelasan ditulis ulang dengan kata-kata sendiri, hanya topik dan urutannya yang diikuti. Slide tidak disalin atau dipublikasikan.

## 5. Format pelajaran

Satu pelajaran terdiri dari 5 sampai 8 langkah pendek. Pola yang berulang: penjelasan singkat dengan rumus, lalu contoh yang bisa diutak-atik, lalu latihan yang dicek otomatis, lalu lanjut. Halaman pelajaran menampilkan satu langkah pada satu waktu.

### Jenis latihan
- Isian angka (menerima desimal dan pecahan seperti `1/2`).
- Isian matriks.
- Pilihan ganda.
- Stepper operasi baris elementer (OBE).
- Playground vektor: menggeser vektor di grafik.
- Grid transformasi: mengubah entri matriks 2×2 dan melihat grid berubah bentuk.

## 6. Gamifikasi

- XP: 10 per langkah latihan yang benar, bonus 5 bila benar di percobaan pertama, bonus 50 saat satu bab selesai.
- Streak: bertambah satu untuk setiap hari kalender (zona waktu perangkat) yang memiliki minimal satu langkah latihan benar. Putus bila satu hari terlewat.
- Lencana: satu per bab selesai (7), ditambah lencana streak 3 hari.
- Maskot Vektor bereaksi pada jawaban benar dan salah.
- Bab terkunci sampai bab sebelumnya selesai. Pelajaran di dalam satu bab terbuka berurutan.

Angka XP bersifat awal dan boleh disetel saat implementasi tanpa mengubah desain.

## 7. Arsitektur teknis

### Teknologi
Astro, MDX, React (hanya untuk komponen interaktif), Mafs (grafik matematika), KaTeX (rumus, dirender saat build lewat remark-math dan rehype-katex), TypeScript, Vitest.

### Struktur proyek
```
src/
  content/lessons/<bab>/<nn-slug>.mdx   satu file = satu pelajaran
  components/
    exercises/   isian angka, isian matriks, pilihan ganda,
                 stepper OBE, playground vektor, grid transformasi
    Vektor.astro maskot SVG dengan beberapa ekspresi
  lib/
    matrix.ts    fungsi murni: operasi, RREF, determinan, invers, eigen 2x2
    checker.ts   pengecekan jawaban
    progress.ts  XP, streak, lencana, penyimpanan localStorage
  pages/         beranda, peta materi, pelajaran, profil
```

### Halaman
- **Beranda:** sapaan Vektor dan tombol "Mulai belajar" atau "Lanjutkan".
- **Peta Materi:** 7 bab sebagai jalur bertahap.
- **Pelajaran:** halaman belajar per langkah.
- **Profil:** XP, streak, dan koleksi lencana.

### Model konten
Frontmatter tiap MDX berisi bab, urutan, judul, dan XP. Isi dibagi per langkah dengan komponen `<Step>`. Teks pelajaran tetap HTML statis; hanya komponen latihan dan visualisasi yang menjadi React island, sehingga halaman tetap terbaca meski JavaScript lambat dimuat.

### Pengecekan jawaban
Soal tetap. Jawaban dibandingkan secara numerik dengan toleransi. Untuk stepper OBE, setiap operasi baris pelajar diperiksa validitasnya dan kedekatannya ke bentuk eselon. Logika ini berada di `checker.ts` dan `matrix.ts` sebagai fungsi murni agar mudah diuji.

### Penyimpanan
Satu kunci localStorage berversi: `bal:v1`. Bila data rusak atau versi lama, progres di-reset dengan aman dan situs tetap berjalan. Tidak ada data yang dikirim ke server.

### Penanganan kegagalan
- Data localStorage rusak atau tidak tersedia (misalnya mode privat): situs berjalan tanpa menyimpan progres, dengan pemberitahuan singkat.
- Input latihan tidak valid (huruf, kosong): ditolak dengan pesan, tidak dihitung sebagai percobaan.

## 8. Pengujian

- Unit test Vitest untuk `matrix.ts`, `checker.ts`, dan `progress.ts` (hitungan, penerimaan pecahan, XP, streak, kunci bab).
- Tampilan dan visualisasi diperiksa langsung di browser, termasuk ukuran ponsel.
- `npm run build` harus lolos sebelum merge.

## 9. Deploy dan alur kerja

- Hosting: Cloudflare Pages. Build command `npm run build`, output directory `dist`. Situs statis, tanpa adapter.
- Setiap merge ke `main` men-deploy ulang. Setiap PR mendapat tautan pratinjau.
- Koneksi repo ke Cloudflare dilakukan pemilik akun.
- Alur Git sesuai preferensi pemilik: issue, branch per fitur, PR kecil dengan `Closes #n`, tanpa commit langsung ke `main` setelah commit awal, dan tanpa atribusi Claude pada commit maupun PR.

## 10. Jadwal kasar (7 hari)

- Hari 1-2: kerangka Astro, sistem pelajaran dan langkah, `matrix.ts`, `checker.ts`, `progress.ts` beserta tes, maskot.
- Hari 3-5: isi bab 1-7 dan komponen interaktif.
- Hari 6-7: polesan tampilan, uji ponsel, perbaikan, deploy.

Jadwal ini bergantung pada seberapa cepat isi pelajaran selesai ditulis. Bila waktu mepet, bab 5-7 (yang paling visual) dipertahankan dan pelajaran akhir di bab lain dipangkas lebih dulu.

## 11. Risiko

- **Menulis konten:** 21 pelajaran dengan latihan dan visualisasi adalah pekerjaan terbesar. Mitigasi: sistem MDX membuat menambah pelajaran murah, dan urutan prioritas pemangkasan sudah ditentukan (bagian 10).
- **Rumus dari PDF:** teks hasil ekstraksi tidak andal. Mitigasi: rumus ditulis ulang dan diverifikasi lewat tes `matrix.ts`.
- **Stepper OBE:** logika pengecekan paling rumit. Mitigasi: dibangun di atas fungsi murni yang diuji.
- **Hak cipta slide dosen:** lihat catatan sumber di bagian 4.
