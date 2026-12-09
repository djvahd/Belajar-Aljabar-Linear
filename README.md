# Belajar Aljabar Linear

Situs belajar Aljabar Linear berbahasa Indonesia dengan latihan interaktif, visualisasi, dan XP.

## Menjalankan

Butuh Node 22.23.4 atau lebih baru.

    npm install
    npm run dev      # http://localhost:4321
    npm test         # tes unit dan konsistensi konten
    npm run check    # pemeriksaan tipe
    npm run build    # hasil di dist/

## Menulis pelajaran

Tambahkan file MDX di `src/content/lessons/<id-bab>/<slug>.mdx` dan daftarkan di `src/lib/curriculum.ts`. Lihat `01-apa-itu-matriks.mdx` sebagai contoh. Tambahkan `?buka` di URL untuk melewati penguncian bab saat menguji.

## Deploy

Cloudflare Pages: build command `npm run build`, output directory `dist`, variabel lingkungan `NODE_VERSION=24`.

Rencana dan desain ada di `docs/superpowers/`.
