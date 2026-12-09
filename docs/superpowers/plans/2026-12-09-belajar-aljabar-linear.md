# Belajar Aljabar Linear Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membangun situs belajar Aljabar Linear berbahasa Indonesia (7 bab, 21 pelajaran) dengan latihan interaktif yang dicek otomatis, visualisasi, dan gamifikasi ringan, siap deploy ke Cloudflare Pages.

**Architecture:** Situs statis Astro. Pelajaran ditulis sebagai file MDX dan dibagi per langkah dengan komponen `<Step>`. Hanya komponen latihan dan visualisasi yang menjadi React island. Logika yang rawan salah (matriks, pengecekan jawaban, progres) ada di `src/lib` sebagai fungsi murni yang diuji dengan Vitest. Progres tersimpan di localStorage.

**Tech Stack:** Astro 7, MDX, React 19, Mafs (grafik), KaTeX via remark-math dan rehype-katex, TypeScript, Vitest.

Dokumen desain: `docs/superpowers/specs/2026-12-09-belajar-aljabar-linear-design.md`.

## Global Constraints

Berlaku untuk semua task.

- Nama situs: **Belajar Aljabar Linear**. Maskot: rubah bernama **"Vektor"**. Bahasa antarmuka dan materi: Indonesia. Gaya: playful seperti game.
- Teknologi: Astro, MDX, React (hanya komponen interaktif), Mafs, KaTeX (dirender saat build), TypeScript, Vitest.
- Node `>=22.23.4` (dipaksa lewat `engines` dan `.nvmrc`). Astro 7 memakai pemroses Markdown baru: plugin remark/rehype untuk KaTeX **harus** lewat `unified()` dari `@astrojs/markdown-remark` (sudah ada di `astro.config.mjs` Task 1).
- Hosting: Cloudflare Pages, build command `npm run build`, output directory `dist`. Situs statis, tanpa adapter, tanpa backend, tanpa akun.
- Penyimpanan: satu kunci localStorage berversi `bal:v1`. Tidak ada data dikirim ke server.
- XP: 10 per langkah latihan benar, bonus 5 bila benar di percobaan pertama, bonus 50 saat satu bab selesai. Streak: bertambah 1 untuk setiap hari kalender (zona waktu perangkat) yang punya minimal satu langkah latihan benar. Lencana: satu per bab (7) dan satu untuk streak 3 hari.
- Bab terkunci sampai bab sebelumnya selesai. Pelajaran dalam satu bab terbuka berurutan.
- Tidak ada: login, papan peringkat, sistem nyawa/hati, Arena, komunitas, soal acak.
- Konten: slide dosen (Pak E. Kurniadi) dipakai sebagai acuan topik dan urutan saja. Penjelasan ditulis ulang dengan kata-kata sendiri; slide tidak disalin atau dipublikasikan.
- Id latihan unik di seluruh situs dengan format `<id-pelajaran>-q<n>`, mis. `1.1-q1`.
- Git: tanpa atribusi Claude. Pesan commit dan deskripsi PR **tidak** memakai baris `Co-Authored-By` atau "Generated with Claude Code".
- Folder proyek: `D:\4_Project\Belajar-Aljabar-Linear`. Semua path di bawah relatif terhadap folder itu.

## Alur Git

Commit pertama (Task 1) langsung ke `main`. Setelah itu, satu branch per task (nama branch tertulis di tiap task) dan satu PR kecil per task dengan `Closes #n`. Jangan commit langsung ke `main`.

Untuk setiap task, sebelum mengerjakan:

```bash
gh issue create --title "<judul task>" --body "<ringkasan satu kalimat>"
git switch -c <nama-branch>
```

Setelah commit terakhir task itu:

```bash
git push -u origin <nama-branch>
gh pr create --title "<judul task>" --body "Closes #<nomor issue>"
```

Repo GitHub dibuat pada Task 1 Step 9. Review dan merge PR dilakukan pemilik repo.

## Peta File

| Path | Tanggung jawab |
|---|---|
| `src/lib/matrix.ts` | Operasi matriks, OBE, RREF, determinan, invers, eigen 2x2, format pecahan |
| `src/lib/checker.ts` | Membaca isian pelajar dan menilai jawaban |
| `src/lib/rich.ts` | Memecah teks menjadi bagian biasa dan rumus `$...$` |
| `src/lib/curriculum.ts` | Daftar 7 bab dan 21 pelajaran, helper tautan |
| `src/lib/progress.ts` | XP, streak, lencana, penguncian, penyimpanan (fungsi murni dengan penyimpanan yang bisa disuntik) |
| `src/lib/progressClient.ts` | Store progres tunggal di browser dan hook `useProgress` |
| `src/lib/badges.ts` | Label dan ikon lencana |
| `src/components/VektorFace.tsx` | Maskot rubah dengan tiga ekspresi |
| `src/components/exercises/*` | Komponen latihan dan visualisasi (React) |
| `src/components/lesson/*` | Pembungkus Astro agar komponen bisa dipakai di MDX tanpa import |
| `src/scripts/lessonShell.ts` | Mengatur langkah per langkah dan penguncian di halaman pelajaran |
| `src/pages/*` | Beranda, Peta Materi, Profil, halaman pelajaran, 404 |
| `src/content/lessons/<bab>/<slug>.mdx` | Isi pelajaran |

## Jadwal 7 Hari

| Hari | Task |
|---|---|
| 1 | 1 sampai 4 (kerangka dan semua logika berikut tesnya) |
| 2 | 5 sampai 8 (maskot, halaman, komponen latihan dan visualisasi) |
| 3 | 9 sampai 11 (halaman pelajaran, bab 1, bab 2) |
| 4 | 12 sampai 14 (bab 3, 4, 5) |
| 5 | 15 sampai 16 (bab 6, 7) |
| 6 | 17 (polesan dan verifikasi penuh) |
| 7 | 18 (deploy) dan cadangan waktu |

Bila waktu mepet, pangkas dalam urutan ini: pelajaran 3.4, 4.3, 1.4, 5.3, lalu 2.2. Bab 5 sampai 7 yang paling visual dipertahankan. Setiap pelajaran yang dipangkas **harus** dihapus juga dari `src/lib/curriculum.ts`, dan angka `21` pada `src/lib/curriculum.test.ts` disesuaikan, supaya penguncian bab tidak macet.

---

### Task 1: Kerangka proyek

**Branch:** langsung `main` (commit awal).

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `.gitignore`, `.nvmrc`
- Create: `src/styles/global.css`
- Create: `src/pages/index.astro` (sementara, diganti Task 5)

**Interfaces:**
- Produces: perintah `npm run dev`, `build`, `test`, `check`; kelas CSS global (`.btn`, `.card`, `.chip`, `.exercise`, `.matrix-grid`, dst.) dan variabel warna dipakai semua komponen berikutnya.

- [ ] **Step 1: Buat `package.json`**

```json
{
  "name": "belajar-aljabar-linear",
  "type": "module",
  "private": true,
  "version": "0.1.0",
  "engines": {
    "node": ">=22.23.4"
  },
  "scripts": {
    "dev": "astro dev",
    "build": "astro build",
    "preview": "astro preview",
    "test": "vitest run",
    "check": "astro check"
  },
  "dependencies": {
    "@astrojs/markdown-remark": "^7.3.10",
    "@astrojs/mdx": "^8.1.6",
    "@astrojs/react": "^7.1.9",
    "astro": "^7.4.14",
    "katex": "^0.19.1",
    "mafs": "^0.21.0",
    "react": "^19.3.1",
    "react-dom": "^19.3.1",
    "rehype-katex": "^7.0.1",
    "remark-math": "^6.0.0"
  },
  "devDependencies": {
    "@astrojs/check": "^0.9.12",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "typescript": "^5.6.0",
    "vitest": "^5.1.2"
  }
}
```

- [ ] **Step 2: Buat `astro.config.mjs`**

```js
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

export default defineConfig({
  integrations: [mdx(), react()],
  markdown: {
    // Astro 7 memakai pemroses Markdown baru secara bawaan. Plugin remark/rehype (untuk KaTeX)
    // harus lewat pemroses unified.
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [rehypeKatex],
    }),
  },
});
```

- [ ] **Step 3: Buat `tsconfig.json`, `.gitignore`, dan `.nvmrc`**

`tsconfig.json`:

```json
{
  "extends": "astro/tsconfigs/strict",
  "include": [".astro/types.d.ts", "**/*"],
  "exclude": ["dist"],
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "react"
  }
}
```

`.gitignore`:

```text
node_modules/
dist/
.astro/
.env
.DS_Store
```

`.nvmrc`:

```text
24
```

- [ ] **Step 4: Buat `src/styles/global.css`**

```css
:root {
  --bg: #fff8ee;
  --ink: #2b2118;
  --muted: #7a6a5b;
  --orange: #ff8a3d;
  --orange-dark: #e2701f;
  --teal: #2bb5a0;
  --yellow: #ffc93c;
  --card: #ffffff;
  --line: #f0dfc8;
  --good: #1f9d63;
  --good-bg: #e3f7ec;
  --bad: #d63c41;
  --bad-bg: #fde8e8;
  --radius: 16px;
  --font: ui-rounded, 'SF Pro Rounded', 'Nunito', 'Segoe UI', system-ui, -apple-system, sans-serif;
}

* { box-sizing: border-box; }

html { -webkit-text-size-adjust: 100%; }

body {
  margin: 0;
  background: var(--bg);
  color: var(--ink);
  font-family: var(--font);
  font-size: 18px;
  line-height: 1.6;
}

h1, h2, h3 { line-height: 1.2; margin: 0 0 0.5em; }
h1 { font-size: clamp(1.9rem, 5vw, 2.8rem); }
h2 { font-size: 1.5rem; }
a { color: var(--orange-dark); }

.container { width: min(100% - 2rem, 760px); margin-inline: auto; }

/* Header */
.site-header {
  position: sticky; top: 0; z-index: 10;
  background: rgba(255, 248, 238, 0.92);
  backdrop-filter: blur(8px);
  border-bottom: 2px solid var(--line);
}
.site-header .container {
  display: flex; align-items: center; justify-content: space-between;
  gap: 1rem; padding-block: 0.6rem;
}
.brand { display: flex; align-items: center; gap: 0.5rem; font-weight: 800; color: var(--ink); text-decoration: none; }
.nav { display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; }
.nav a { font-weight: 700; text-decoration: none; color: var(--muted); }
.nav a:hover { color: var(--orange-dark); }

.chip {
  display: inline-flex; align-items: center; gap: 0.3rem;
  background: #fff; border: 2px solid var(--line); border-radius: 999px;
  padding: 0.1rem 0.7rem; font-weight: 800; font-size: 0.95rem;
}
.chip-note { font-size: 0.8rem; color: var(--bad); font-weight: 700; }

/* Tombol */
.btn {
  display: inline-block; cursor: pointer; text-decoration: none;
  font: inherit; font-weight: 800; color: var(--ink);
  background: #fff; border: 2px solid var(--line); border-bottom-width: 4px;
  border-radius: 14px; padding: 0.55rem 1.2rem;
  transition: transform 0.08s ease;
}
.btn:hover { transform: translateY(-1px); }
.btn:active { transform: translateY(2px); border-bottom-width: 2px; }
.btn:focus-visible, input:focus-visible, select:focus-visible { outline: 3px solid var(--teal); outline-offset: 2px; }
.btn[disabled] { opacity: 0.45; cursor: not-allowed; transform: none; }
.btn-primary { background: var(--orange); border-color: var(--orange-dark); color: #fff; }
.btn-small { padding: 0.25rem 0.8rem; font-size: 0.9rem; }

/* Kartu dan halaman */
.card { background: var(--card); border: 2px solid var(--line); border-radius: var(--radius); padding: 1.2rem 1.4rem; }
.hero { display: grid; gap: 1.5rem; justify-items: center; text-align: center; padding-block: 3rem 2rem; }
.hero p { color: var(--muted); max-width: 34rem; margin: 0; }
.page { padding-block: 1.5rem 4rem; }
.muted { color: var(--muted); }

/* Peta materi */
.chapter { margin-block: 1.2rem; }
.chapter[data-locked='true'] { opacity: 0.6; }
.chapter-head { display: flex; justify-content: space-between; align-items: baseline; gap: 1rem; }
.progress { height: 10px; background: var(--line); border-radius: 999px; overflow: hidden; margin-block: 0.5rem 0.8rem; }
.progress > span { display: block; height: 100%; background: var(--teal); border-radius: 999px; }
.lesson-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.4rem; }
.lesson-list a, .lesson-list .lesson-locked {
  display: flex; align-items: center; gap: 0.6rem; padding: 0.45rem 0.7rem;
  border-radius: 12px; text-decoration: none; color: var(--ink); font-weight: 700;
}
.lesson-list a:hover { background: #fff1de; }
.lesson-locked { color: var(--muted); }

/* Pelajaran */
.lesson-head { margin-bottom: 1.5rem; }
.step { margin-block: 1.2rem; }
.step[hidden] { display: none; }
.step-nav { margin-top: 1rem; }
.lesson-panel { text-align: center; display: grid; justify-items: center; gap: 0.8rem; }
.lesson-panel[hidden] { display: none; }
.katex-display { overflow-x: auto; overflow-y: hidden; padding-block: 0.3rem; }

/* Latihan */
.exercise { border-color: var(--yellow); background: #fffdf5; display: grid; gap: 0.9rem; }
.exercise-top { display: flex; gap: 1rem; align-items: flex-start; }
.exercise-top .face { flex: 0 0 auto; width: 72px; }
.exercise-prompt { flex: 1; font-weight: 700; }
.exercise input[type='text'] {
  font: inherit; font-weight: 700; text-align: center;
  width: 6rem; padding: 0.4rem 0.5rem; border: 2px solid var(--line); border-radius: 12px; background: #fff;
}
.exercise select { font: inherit; font-weight: 700; padding: 0.35rem; border-radius: 10px; border: 2px solid var(--line); background: #fff; }
.exercise-actions { display: flex; gap: 0.6rem; flex-wrap: wrap; align-items: center; }
.feedback { border-radius: 12px; padding: 0.5rem 0.9rem; font-weight: 800; }
.feedback.ok { background: var(--good-bg); color: var(--good); }
.feedback.no { background: var(--bad-bg); color: var(--bad); }
.hint { background: #eef9f7; border-radius: 12px; padding: 0.5rem 0.9rem; color: #146b5d; }
.matrix-grid { display: inline-grid; gap: 0.35rem; padding: 0.3rem 0.8rem; border-left: 3px solid var(--ink); border-right: 3px solid var(--ink); border-radius: 8px; }
.matrix-grid input[type='text'] { width: 4.2rem; }
.matrix-view { display: inline-grid; gap: 0.3rem 1rem; padding: 0.4rem 0.9rem; border-left: 3px solid var(--ink); border-right: 3px solid var(--ink); border-radius: 8px; font-weight: 800; font-variant-numeric: tabular-nums; }
.matrix-view .cell { text-align: right; min-width: 2.2rem; }
.matrix-view .sep { border-left: 2px dashed var(--muted); padding-left: 0.8rem; }
.choice-list { display: grid; gap: 0.5rem; }
.choice {
  display: flex; align-items: center; gap: 0.6rem; cursor: pointer; text-align: left;
  font: inherit; font-weight: 700; background: #fff; border: 2px solid var(--line);
  border-radius: 12px; padding: 0.55rem 0.9rem;
}
.choice[aria-pressed='true'] { border-color: var(--teal); background: #eefaf8; }
.op-history { margin: 0; padding-left: 1.2rem; color: var(--muted); font-size: 0.95rem; }
.row-op { display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap; }
.row-op input[type='text'] { width: 4rem; }
.mafs-wrap { border-radius: 12px; overflow: hidden; border: 2px solid var(--line); background: #fff; }
.readout { font-weight: 800; font-variant-numeric: tabular-nums; }

/* Profil */
.stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem; }
.stat { text-align: center; }
.stat strong { display: block; font-size: 2rem; }
.badge-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 0.8rem; }
.badge-item { text-align: center; padding: 0.8rem; border: 2px solid var(--line); border-radius: 14px; background: #fff; }
.badge-item[data-earned='false'] { opacity: 0.4; filter: grayscale(1); }
.badge-item .emoji { font-size: 2rem; }

@media (prefers-reduced-motion: reduce) {
  .btn { transition: none; }
}

@media (max-width: 480px) {
  body { font-size: 17px; }
  .exercise-top .face { width: 56px; }
  .nav a.hide-sm { display: none; }
}

/* Tombol navigasi langkah hanya tampil bila JavaScript aktif */
.step-nav { display: none; }
.js .step-nav { display: block; }
```

- [ ] **Step 5: Buat halaman sementara `src/pages/index.astro`**

```astro
---
import '../styles/global.css';
---

<html lang="id">
  <head>
    <meta charset="utf-8" />
    <title>Belajar Aljabar Linear</title>
  </head>
  <body>
    <h1>Belajar Aljabar Linear</h1>
  </body>
</html>
```

- [ ] **Step 6: Pasang dependensi**

Run: `npm install`
Expected: selesai tanpa error. Peringatan "low severity vulnerabilities" boleh diabaikan.

- [ ] **Step 7: Pastikan build lolos**

Run: `npm run build`
Expected: `1 page(s) built`, tanpa error dan tanpa peringatan `deprecated` soal `markdown.remarkPlugins`.

- [ ] **Step 8: Commit awal**

```bash
git add -A
git commit -m "chore: scaffold Astro + MDX + React project"
```

Commit ini ikut membawa dokumen desain dan dokumen rencana yang sudah ada di `docs/`.

- [ ] **Step 9: Buat repo GitHub (bila belum ada) dan dorong**

```bash
gh repo create Belajar-Aljabar-Linear --private --source . --push
```

Expected: repo dibuat dan `main` terdorong. Ganti `--private` dengan `--public` bila pemilik ingin publik.

---

### Task 2: Logika matriks

**Branch:** `feat/matrix-lib`

**Files:**
- Create: `src/lib/matrix.ts`
- Test: `src/lib/matrix.test.ts`

**Interfaces:**
- Produces (semua dari `src/lib/matrix.ts`):
  - `type Matrix = number[][]`
  - `type RowOp = { type: 'swap'; i: number; j: number } | { type: 'scale'; i: number; k: number } | { type: 'add'; i: number; j: number; k: number }` (indeks mulai 0; `add` berarti baris `i` += `k` × baris `j`)
  - `clone`, `rows`, `cols`, `identity(n)`, `eq(a, b, eps?)`
  - `add(a, b)`, `scale(a, k)`, `multiply(a, b)`, `transpose(a)`
  - `applyRowOp(m, op): Matrix` (melempar `Error` bila operasi tidak sah)
  - `rref(m): Matrix`, `isRef(m): boolean`, `isRref(m): boolean`
  - `det(m): number`, `inverse(m): Matrix | null`
  - `eigenvalues2x2(m): number[]`, `applyToVector(m, v): number[]`
  - `toFraction(x, maxDen?): string`

- [ ] **Step 1: Tulis tes yang gagal**

Buat `src/lib/matrix.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import {
  add,
  applyRowOp,
  applyToVector,
  det,
  eigenvalues2x2,
  eq,
  identity,
  inverse,
  isRef,
  isRref,
  multiply,
  rref,
  scale,
  toFraction,
  transpose,
} from './matrix';

describe('operasi dasar', () => {
  it('menjumlahkan dan mengalikan skalar', () => {
    expect(add([[1, 2], [3, 4]], [[5, 6], [7, 8]])).toEqual([[6, 8], [10, 12]]);
    expect(scale([[1, -2]], 3)).toEqual([[3, -6]]);
  });

  it('menolak penjumlahan beda ukuran', () => {
    expect(() => add([[1, 2]], [[1], [2]])).toThrow('Ukuran matriks tidak sama');
  });

  it('mengalikan matriks (tidak komutatif)', () => {
    const a = [[1, 2], [3, 4]];
    const b = [[0, 1], [1, 0]];
    expect(multiply(a, b)).toEqual([[2, 1], [4, 3]]);
    expect(multiply(b, a)).toEqual([[3, 4], [1, 2]]);
    expect(multiply([[1, 2, 3]], [[1], [0], [2]])).toEqual([[7]]);
  });

  it('menolak perkalian dengan ukuran tak cocok', () => {
    expect(() => multiply([[1, 2]], [[1, 2]])).toThrow();
  });

  it('mentranspos', () => {
    expect(transpose([[1, 2, 3], [4, 5, 6]])).toEqual([[1, 4], [2, 5], [3, 6]]);
  });

  it('membuat identitas dan membandingkan dengan toleransi', () => {
    expect(identity(2)).toEqual([[1, 0], [0, 1]]);
    expect(eq([[1, 2]], [[1.0000001, 2]])).toBe(true);
    expect(eq([[1, 2]], [[1.1, 2]])).toBe(false);
    expect(eq([[1, 2]], [[1], [2]])).toBe(false);
  });
});

describe('applyRowOp', () => {
  const m = [[1, 2], [3, 4]];

  it('menukar baris', () => {
    expect(applyRowOp(m, { type: 'swap', i: 0, j: 1 })).toEqual([[3, 4], [1, 2]]);
  });

  it('mengalikan baris dengan skalar bukan nol', () => {
    expect(applyRowOp(m, { type: 'scale', i: 1, k: 2 })).toEqual([[1, 2], [6, 8]]);
  });

  it('menambah kelipatan baris lain', () => {
    expect(applyRowOp(m, { type: 'add', i: 1, j: 0, k: -3 })).toEqual([[1, 2], [0, -2]]);
  });

  it('tidak mengubah matriks asal', () => {
    applyRowOp(m, { type: 'swap', i: 0, j: 1 });
    expect(m).toEqual([[1, 2], [3, 4]]);
  });

  it('menolak operasi tidak sah', () => {
    expect(() => applyRowOp(m, { type: 'scale', i: 0, k: 0 })).toThrow('bukan nol');
    expect(() => applyRowOp(m, { type: 'swap', i: 0, j: 0 })).toThrow();
    expect(() => applyRowOp(m, { type: 'add', i: 0, j: 0, k: 1 })).toThrow();
    expect(() => applyRowOp(m, { type: 'swap', i: 0, j: 5 })).toThrow();
  });
});

describe('bentuk eselon', () => {
  it('rref menyelesaikan matriks yang diperbanyak', () => {
    // x + y + 2z = 9, 2x + 4y - 3z = 1, 3x + 6y - 5z = 0  ->  (1, 2, 3)
    const aug = [[1, 1, 2, 9], [2, 4, -3, 1], [3, 6, -5, 0]];
    expect(rref(aug)).toEqual([[1, 0, 0, 1], [0, 1, 0, 2], [0, 0, 1, 3]]);
  });

  it('rref tidak mengubah matriks asal', () => {
    const m = [[2, 4], [1, 3]];
    rref(m);
    expect(m).toEqual([[2, 4], [1, 3]]);
  });

  it('rref menangani baris bergantung', () => {
    expect(rref([[1, 2], [2, 4]])).toEqual([[1, 2], [0, 0]]);
  });

  it('isRef mengenali eselon dan menolak yang bukan', () => {
    expect(isRef([[1, 2, 3], [0, 1, 4], [0, 0, 1]])).toBe(true);
    expect(isRef([[1, 2], [0, 0]])).toBe(true);
    expect(isRef([[2, 1], [0, 1]])).toBe(false); // 1 utama harus 1
    expect(isRef([[0, 1], [1, 0]])).toBe(false); // 1 utama harus bergeser ke kanan
    expect(isRef([[0, 0], [1, 2]])).toBe(false); // baris nol harus di bawah
  });

  it('isRref menuntut nol di atas dan di bawah 1 utama', () => {
    expect(isRref([[1, 0, 2], [0, 1, 3]])).toBe(true);
    expect(isRref([[1, 2, 3], [0, 1, 4]])).toBe(false);
    expect(isRref(rref([[1, 2, 3], [4, 5, 6], [7, 8, 10]]))).toBe(true);
  });
});

describe('determinan dan invers', () => {
  it('menghitung determinan', () => {
    expect(det([[3]])).toBeCloseTo(3);
    expect(det([[1, 2], [3, 4]])).toBeCloseTo(-2);
    expect(det([[1, 2], [2, 4]])).toBe(0);
  });

  it('menghitung determinan 3x3', () => {
    // 2(3-2) - 0 + 1(1-3) = 0
    expect(det([[2, 0, 1], [1, 3, 2], [1, 1, 1]])).toBeCloseTo(0);
    expect(det([[1, 2, 3], [0, 1, 4], [5, 6, 0]])).toBeCloseTo(1);
  });

  it('menukar dua baris membalik tanda determinan', () => {
    expect(det([[3, 4], [1, 2]])).toBeCloseTo(-det([[1, 2], [3, 4]]));
  });

  it('menolak determinan matriks tidak persegi', () => {
    expect(() => det([[1, 2, 3], [4, 5, 6]])).toThrow();
  });

  it('menghitung invers dan A * A^-1 = I', () => {
    const a = [[1, 2, 3], [0, 1, 4], [5, 6, 0]];
    const inv = inverse(a)!;
    expect(inv).not.toBeNull();
    expect(eq(multiply(a, inv), identity(3))).toBe(true);
    expect(inv[0]).toEqual([-24, 18, 5]);
  });

  it('mengembalikan null untuk matriks singular', () => {
    expect(inverse([[1, 2], [2, 4]])).toBeNull();
  });
});

describe('eigen dan vektor', () => {
  it('menghitung nilai eigen real', () => {
    expect(eigenvalues2x2([[2, 0], [0, 3]])).toEqual([2, 3]);
    const [l1, l2] = eigenvalues2x2([[3, 1], [0, 2]]);
    expect(l1).toBeCloseTo(2);
    expect(l2).toBeCloseTo(3);
    const [a, b] = eigenvalues2x2([[1, 2], [2, 1]]);
    expect(a).toBeCloseTo(-1);
    expect(b).toBeCloseTo(3);
  });

  it('nilai eigen kembar dan kompleks', () => {
    expect(eigenvalues2x2([[2, 0], [0, 2]])).toEqual([2, 2]);
    expect(eigenvalues2x2([[0, -1], [1, 0]])).toEqual([]); // rotasi 90 derajat
  });

  it('menerapkan matriks ke vektor', () => {
    expect(applyToVector([[2, 0], [0, 3]], [1, 1])).toEqual([2, 3]);
    expect(applyToVector([[0, -1], [1, 0]], [1, 0])).toEqual([0, 1]);
  });
});

describe('toFraction', () => {
  it('menampilkan bilangan bulat dan pecahan', () => {
    expect(toFraction(3)).toBe('3');
    expect(toFraction(-3)).toBe('-3');
    expect(toFraction(0)).toBe('0');
    expect(toFraction(0.5)).toBe('1/2');
    expect(toFraction(-0.75)).toBe('-3/4');
    expect(toFraction(1 / 3)).toBe('1/3');
    expect(toFraction(2.5)).toBe('5/2');
  });

  it('jatuh ke desimal bila bukan pecahan sederhana', () => {
    expect(toFraction(Math.SQRT2)).toBe('1.414');
  });
});
```

- [ ] **Step 2: Jalankan tes, pastikan gagal**

Run: `npx vitest run src/lib/matrix.test.ts`
Expected: FAIL, pesan memuat `Failed to resolve import "./matrix"`.

- [ ] **Step 3: Tulis implementasi**

Buat `src/lib/matrix.ts`:

```ts
export type Matrix = number[][];

/** Operasi baris elementer. Untuk 'add': baris i += k * baris j. */
export type RowOp =
  | { type: 'swap'; i: number; j: number }
  | { type: 'scale'; i: number; k: number }
  | { type: 'add'; i: number; j: number; k: number };

const EPS = 1e-9;
/** Buang derau pecahan-biner (mis. 0.9999999999999) dan ubah -0 menjadi 0. */
const clean = (x: number): number => {
  const r = Math.round(x * 1e9) / 1e9;
  return r === 0 ? 0 : r;
};

export const clone = (m: Matrix): Matrix => m.map((r) => [...r]);
export const rows = (m: Matrix): number => m.length;
export const cols = (m: Matrix): number => m[0]?.length ?? 0;

export function identity(n: number): Matrix {
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
  );
}

export function eq(a: Matrix, b: Matrix, eps = 1e-6): boolean {
  return (
    a.length === b.length &&
    a.every(
      (r, i) =>
        r.length === b[i].length && r.every((x, j) => Math.abs(x - b[i][j]) <= eps),
    )
  );
}

export function add(a: Matrix, b: Matrix): Matrix {
  if (rows(a) !== rows(b) || cols(a) !== cols(b)) {
    throw new Error('Ukuran matriks tidak sama');
  }
  return a.map((r, i) => r.map((x, j) => x + b[i][j]));
}

export function scale(a: Matrix, k: number): Matrix {
  return a.map((r) => r.map((x) => x * k));
}

export function multiply(a: Matrix, b: Matrix): Matrix {
  if (cols(a) !== rows(b)) {
    throw new Error('Banyak kolom A harus sama dengan banyak baris B');
  }
  return a.map((r) =>
    Array.from({ length: cols(b) }, (_, j) =>
      r.reduce((sum, x, k) => sum + x * b[k][j], 0),
    ),
  );
}

export function transpose(a: Matrix): Matrix {
  return Array.from({ length: cols(a) }, (_, j) => a.map((r) => r[j]));
}

/** Kembalikan matriks baru setelah satu OBE. Melempar error bila operasi tidak sah. */
export function applyRowOp(m: Matrix, op: RowOp): Matrix {
  const n = rows(m);
  const inRange = (x: number) => Number.isInteger(x) && x >= 0 && x < n;
  const out = clone(m);
  switch (op.type) {
    case 'swap':
      if (!inRange(op.i) || !inRange(op.j) || op.i === op.j) {
        throw new Error('Baris yang ditukar tidak sah');
      }
      [out[op.i], out[op.j]] = [out[op.j], out[op.i]];
      return out;
    case 'scale':
      if (!inRange(op.i)) throw new Error('Baris tidak sah');
      if (!Number.isFinite(op.k) || op.k === 0) {
        throw new Error('Pengali harus bukan nol');
      }
      out[op.i] = out[op.i].map((x) => clean(x * op.k));
      return out;
    case 'add':
      if (!inRange(op.i) || !inRange(op.j) || op.i === op.j) {
        throw new Error('Baris yang dijumlahkan tidak sah');
      }
      if (!Number.isFinite(op.k)) throw new Error('Pengali tidak sah');
      out[op.i] = out[op.i].map((x, c) => clean(x + op.k * out[op.j][c]));
      return out;
  }
}

/** Bentuk eselon baris tereduksi (Gauss-Jordan). */
export function rref(m: Matrix): Matrix {
  const a = clone(m);
  const R = rows(a);
  const C = cols(a);
  let r = 0;
  for (let c = 0; c < C && r < R; c++) {
    let p = r;
    for (let i = r + 1; i < R; i++) {
      if (Math.abs(a[i][c]) > Math.abs(a[p][c])) p = i;
    }
    if (Math.abs(a[p][c]) < EPS) continue;
    [a[r], a[p]] = [a[p], a[r]];
    const d = a[r][c];
    a[r] = a[r].map((x) => x / d);
    for (let i = 0; i < R; i++) {
      if (i === r) continue;
      const f = a[i][c];
      a[i] = a[i].map((x, j) => x - f * a[r][j]);
    }
    r++;
  }
  return a.map((row) => row.map(clean));
}

const TOL = 1e-6;
const leadIndex = (row: number[]): number => row.findIndex((x) => Math.abs(x) > TOL);

/** Bentuk eselon baris: 1 utama, 1 utama bergeser ke kanan, baris nol di bawah. */
export function isRef(m: Matrix): boolean {
  let prev = -1;
  let seenZeroRow = false;
  for (const row of m) {
    const li = leadIndex(row);
    if (li === -1) {
      seenZeroRow = true;
      continue;
    }
    if (seenZeroRow) return false;
    if (Math.abs(row[li] - 1) > TOL) return false;
    if (li <= prev) return false;
    prev = li;
  }
  return true;
}

/** Eselon baris tereduksi: eselon dan setiap kolom 1-utama hanya berisi satu entri bukan nol. */
export function isRref(m: Matrix): boolean {
  if (!isRef(m)) return false;
  return m.every((row) => {
    const li = leadIndex(row);
    if (li === -1) return true;
    return m.every((other) => other === row || Math.abs(other[li]) <= TOL);
  });
}

export function det(m: Matrix): number {
  const n = rows(m);
  if (n === 0 || cols(m) !== n) throw new Error('Determinan hanya untuk matriks persegi');
  const a = clone(m);
  let d = 1;
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let i = c + 1; i < n; i++) {
      if (Math.abs(a[i][c]) > Math.abs(a[p][c])) p = i;
    }
    if (Math.abs(a[p][c]) < EPS) return 0;
    if (p !== c) {
      [a[c], a[p]] = [a[p], a[c]];
      d = -d;
    }
    d *= a[c][c];
    for (let i = c + 1; i < n; i++) {
      const f = a[i][c] / a[c][c];
      a[i] = a[i].map((x, j) => x - f * a[c][j]);
    }
  }
  return clean(d);
}

/** Invers matriks, atau null bila matriks singular. */
export function inverse(m: Matrix): Matrix | null {
  const n = rows(m);
  if (n === 0 || cols(m) !== n) throw new Error('Invers hanya untuk matriks persegi');
  const aug = m.map((r, i) => [...r, ...identity(n)[i]]);
  const red = rref(aug);
  const left = red.map((r) => r.slice(0, n));
  if (!eq(left, identity(n))) return null;
  return red.map((r) => r.slice(n));
}

/** Nilai eigen real matriks 2x2, urut naik. Kosong bila nilai eigennya kompleks. */
export function eigenvalues2x2(m: Matrix): number[] {
  const [[a, b], [c, d]] = m;
  const half = (a + d) / 2;
  const disc = half * half - (a * d - b * c);
  if (disc < -EPS) return [];
  const s = Math.sqrt(Math.max(disc, 0));
  return [half - s, half + s];
}

export function applyToVector(m: Matrix, v: number[]): number[] {
  return m.map((r) => r.reduce((sum, x, j) => sum + x * v[j], 0));
}

/** Tampilkan angka sebagai pecahan sederhana ("1/2", "-3") bila bisa, jika tidak desimal 3 angka. */
export function toFraction(x: number, maxDen = 100): string {
  if (!Number.isFinite(x)) return String(x);
  const sign = x < 0 ? '-' : '';
  const ax = Math.abs(x);
  const whole = Math.round(ax);
  if (Math.abs(ax - whole) < 1e-9) return whole === 0 ? '0' : `${sign}${whole}`;
  let h0 = 0;
  let h1 = 1;
  let k0 = 1;
  let k1 = 0;
  let b = ax;
  for (let i = 0; i < 20; i++) {
    const a = Math.floor(b);
    const h2 = a * h1 + h0;
    const k2 = a * k1 + k0;
    if (k2 > maxDen) break;
    h0 = h1;
    h1 = h2;
    k0 = k1;
    k1 = k2;
    const f = b - a;
    if (Math.abs(ax - h1 / k1) < 1e-9 || f < 1e-12) break;
    b = 1 / f;
  }
  if (Math.abs(ax - h1 / k1) > 1e-6) return String(Number(x.toFixed(3)));
  return `${sign}${h1}/${k1}`;
}
```

- [ ] **Step 4: Jalankan tes, pastikan lolos**

Run: `npx vitest run src/lib/matrix.test.ts`
Expected: `Tests  27 passed (27)`.

- [ ] **Step 5: Commit**

```bash
git add src/lib/matrix.ts src/lib/matrix.test.ts
git commit -m "feat: add matrix library (ops, RREF, det, inverse, eigen 2x2)"
```

---

### Task 3: Pengecek jawaban dan teks berumus

**Branch:** `feat/checker-rich`

**Files:**
- Create: `src/lib/checker.ts`, `src/lib/rich.ts`
- Test: `src/lib/checker.test.ts`, `src/lib/rich.test.ts`

**Interfaces:**
- Consumes: `Matrix` dari Task 2.
- Produces:
  - `type CheckResult = 'correct' | 'wrong' | 'invalid'`
  - `parseNumber(input: string): number | null` (menerima `3`, `-2.5`, `0,5`, `1/2`)
  - `checkNumber(input: string, expected: number, tol = 0.01): CheckResult`
  - `checkMatrix(inputs: string[][], expected: Matrix, tol = 0.01): CheckResult`
  - `type RichPart = { kind: 'text' | 'math'; value: string }` dan `splitRich(text: string): RichPart[]`

- [ ] **Step 1: Tulis tes yang gagal**

`src/lib/checker.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { checkMatrix, checkNumber, parseNumber } from './checker';

describe('parseNumber', () => {
  it('membaca bilangan bulat, desimal, dan koma desimal', () => {
    expect(parseNumber('3')).toBe(3);
    expect(parseNumber(' -2.5 ')).toBe(-2.5);
    expect(parseNumber('0,5')).toBe(0.5);
    expect(parseNumber('.5')).toBe(0.5);
    expect(parseNumber('−2')).toBe(-2);
  });

  it('membaca pecahan', () => {
    expect(parseNumber('1/2')).toBe(0.5);
    expect(parseNumber('-3/4')).toBe(-0.75);
    expect(parseNumber(' 6 / 3 ')).toBe(2);
  });

  it('menolak isian yang tidak bisa dibaca', () => {
    expect(parseNumber('')).toBeNull();
    expect(parseNumber('abc')).toBeNull();
    expect(parseNumber('1/0')).toBeNull();
    expect(parseNumber('1/2/3')).toBeNull();
    expect(parseNumber('--3')).toBeNull();
    expect(parseNumber('1e5')).toBeNull();
  });
});

describe('checkNumber', () => {
  it('benar, salah, dan tidak valid', () => {
    expect(checkNumber('6', 6)).toBe('correct');
    expect(checkNumber('7', 6)).toBe('wrong');
    expect(checkNumber('enam', 6)).toBe('invalid');
  });

  it('menerima pecahan dan pembulatan wajar', () => {
    expect(checkNumber('1/3', 1 / 3)).toBe('correct');
    expect(checkNumber('0.33', 1 / 3)).toBe('correct');
    expect(checkNumber('0.3', 1 / 3)).toBe('wrong');
  });

  it('toleransi bisa diperketat', () => {
    expect(checkNumber('0.33', 1 / 3, 0.0001)).toBe('wrong');
  });
});

describe('checkMatrix', () => {
  const expected = [[1, 2], [3, 4]];

  it('menilai benar dan salah', () => {
    expect(checkMatrix([['1', '2'], ['3', '4']], expected)).toBe('correct');
    expect(checkMatrix([['1', '2'], ['3', '5']], expected)).toBe('wrong');
  });

  it('invalid bila ada sel yang tidak terbaca', () => {
    expect(checkMatrix([['1', ''], ['3', '4']], expected)).toBe('invalid');
  });

  it('menerima pecahan di dalam sel', () => {
    expect(checkMatrix([['1/1', '4/2'], ['3', '4']], expected)).toBe('correct');
  });

  it('wrong bila ukuran tidak cocok', () => {
    expect(checkMatrix([['1', '2']], expected)).toBe('wrong');
  });
});
```

`src/lib/rich.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { splitRich } from './rich';

describe('splitRich', () => {
  it('memisahkan teks dan rumus', () => {
    expect(splitRich('Hitung $A+B$ lalu $\\det A$.')).toEqual([
      { kind: 'text', value: 'Hitung ' },
      { kind: 'math', value: 'A+B' },
      { kind: 'text', value: ' lalu ' },
      { kind: 'math', value: '\\det A' },
      { kind: 'text', value: '.' },
    ]);
  });

  it('teks tanpa rumus tetap satu bagian', () => {
    expect(splitRich('halo')).toEqual([{ kind: 'text', value: 'halo' }]);
    expect(splitRich('')).toEqual([]);
  });

  it('tanda $ yang tidak berpasangan dianggap teks', () => {
    expect(splitRich('harga $5')).toEqual([{ kind: 'text', value: 'harga $5' }]);
  });
});
```

- [ ] **Step 2: Jalankan tes, pastikan gagal**

Run: `npx vitest run src/lib/checker.test.ts src/lib/rich.test.ts`
Expected: FAIL, `Failed to resolve import` untuk `./checker` dan `./rich`.

- [ ] **Step 3: Tulis implementasi**

`src/lib/checker.ts`:

```ts
import type { Matrix } from './matrix';

export type CheckResult = 'correct' | 'wrong' | 'invalid';

/**
 * Ubah isian pelajar menjadi angka. Menerima "3", "-2.5", "0,5" (koma desimal),
 * dan pecahan "1/2". Mengembalikan null bila isian tidak bisa dibaca.
 */
export function parseNumber(input: string): number | null {
  const s = input.trim().replace(/\s+/g, '').replace(/−/g, '-').replace(',', '.');
  if (s === '') return null;
  const frac = /^([+-]?\d+(?:\.\d+)?)\/([+-]?\d+(?:\.\d+)?)$/.exec(s);
  if (frac) {
    const den = Number(frac[2]);
    return den === 0 ? null : Number(frac[1]) / den;
  }
  if (/^[+-]?(\d+\.?\d*|\.\d+)$/.test(s)) return Number(s);
  return null;
}

/** Bandingkan isian dengan jawaban. tol = selisih terbesar yang masih dianggap benar. */
export function checkNumber(input: string, expected: number, tol = 0.01): CheckResult {
  const v = parseNumber(input);
  if (v === null) return 'invalid';
  return Math.abs(v - expected) <= tol ? 'correct' : 'wrong';
}

/** Bandingkan isian matriks (teks per sel) dengan jawaban. Satu sel tak terbaca = invalid. */
export function checkMatrix(inputs: string[][], expected: Matrix, tol = 0.01): CheckResult {
  if (inputs.length !== expected.length) return 'wrong';
  let allCorrect = true;
  for (let i = 0; i < inputs.length; i++) {
    if (inputs[i].length !== expected[i].length) return 'wrong';
    for (let j = 0; j < inputs[i].length; j++) {
      const v = parseNumber(inputs[i][j]);
      if (v === null) return 'invalid';
      if (Math.abs(v - expected[i][j]) > tol) allCorrect = false;
    }
  }
  return allCorrect ? 'correct' : 'wrong';
}
```

`src/lib/rich.ts`:

```ts
export type RichPart = { kind: 'text' | 'math'; value: string };

/** Pecah teks menjadi bagian biasa dan bagian rumus yang diapit tanda $...$. */
export function splitRich(text: string): RichPart[] {
  const parts: RichPart[] = [];
  const re = /\$([^$]+)\$/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) parts.push({ kind: 'text', value: text.slice(last, m.index) });
    parts.push({ kind: 'math', value: m[1] });
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push({ kind: 'text', value: text.slice(last) });
  return parts;
}
```

- [ ] **Step 4: Jalankan tes, pastikan lolos**

Run: `npx vitest run src/lib/checker.test.ts src/lib/rich.test.ts`
Expected: `Tests  13 passed (13)` (10 checker + 3 rich).

- [ ] **Step 5: Commit**

```bash
git add src/lib/checker.ts src/lib/checker.test.ts src/lib/rich.ts src/lib/rich.test.ts
git commit -m "feat: add answer checker and rich-text splitter"
```

---

### Task 4: Kurikulum, progres, dan lencana

**Branch:** `feat/progress`

**Files:**
- Create: `src/lib/curriculum.ts`, `src/lib/progress.ts`, `src/lib/progressClient.ts`, `src/lib/badges.ts`
- Test: `src/lib/curriculum.test.ts`, `src/lib/progress.test.ts`

**Interfaces:**
- Produces dari `curriculum.ts`: `Lesson { id, slug, title }`, `Chapter { id, title, lessons }`, `curriculum: Chapter[]`, `findLesson(chapterId, slug)`, `lessonHref(chapter, lesson)`, `flatLessons()`, `nextLessonAfter(lessonId)`.
- Produces dari `progress.ts`: `ProgressState`, `Award { xp, newBadges }`, `StorageLike`, `STORAGE_KEY = 'bal:v1'`, `XP = { step: 10, firstTryBonus: 5, chapter: 50 }`, `BADGE_STREAK_3`, `chapterBadge(chapterId)`, `emptyState()`, `dayKey`, `previousDayKey`, `parseState`, `createStore({ storage, now, curriculum })` yang mengembalikan `{ getState, subscribe, awardStep(stepId, firstTry), completeLesson(lessonId), isLessonDone, isChapterDone, isChapterUnlocked, isLessonUnlocked, isPersistent, reset }`.
- Produces dari `progressClient.ts`: `progress` (store tunggal) dan `useProgress()` (hook React).
- Produces dari `badges.ts`: `BadgeInfo` dan `allBadges()`.

- [ ] **Step 1: Tulis tes yang gagal**

`src/lib/curriculum.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { curriculum, findLesson, flatLessons, lessonHref, nextLessonAfter } from './curriculum';

describe('curriculum', () => {
  it('punya 7 bab dan 21 pelajaran', () => {
    expect(curriculum).toHaveLength(7);
    expect(flatLessons()).toHaveLength(21);
  });

  it('id pelajaran unik dan slug unik di dalam bab', () => {
    const ids = flatLessons().map((x) => x.lesson.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const c of curriculum) {
      const slugs = c.lessons.map((l) => l.slug);
      expect(new Set(slugs).size).toBe(slugs.length);
    }
  });

  it('id pelajaran berawalan nomor bab', () => {
    curriculum.forEach((c, i) => {
      c.lessons.forEach((l) => expect(l.id.startsWith(`${i + 1}.`)).toBe(true));
    });
  });

  it('findLesson dan lessonHref', () => {
    const found = findLesson('bab-1-matriks', '01-apa-itu-matriks');
    expect(found?.lesson.id).toBe('1.1');
    expect(lessonHref(found!.chapter, found!.lesson)).toBe('/belajar/bab-1-matriks/01-apa-itu-matriks/');
    expect(findLesson('x', 'y')).toBeUndefined();
  });

  it('nextLessonAfter lintas bab dan di akhir', () => {
    expect(nextLessonAfter('1.1')?.lesson.id).toBe('1.2');
    expect(nextLessonAfter('1.4')?.lesson.id).toBe('2.1');
    expect(nextLessonAfter('7.2')).toBeUndefined();
    expect(nextLessonAfter('99.9')).toBeUndefined();
  });
});
```

`src/lib/progress.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import type { Chapter } from './curriculum';
import {
  BADGE_STREAK_3,
  STORAGE_KEY,
  XP,
  chapterBadge,
  createStore,
  dayKey,
  emptyState,
  parseState,
  previousDayKey,
  type StorageLike,
} from './progress';

const curriculum: Chapter[] = [
  {
    id: 'a',
    title: 'A',
    lessons: [
      { id: 'a1', slug: 's1', title: 'A1' },
      { id: 'a2', slug: 's2', title: 'A2' },
    ],
  },
  { id: 'b', title: 'B', lessons: [{ id: 'b1', slug: 's1', title: 'B1' }] },
];

function memoryStorage(initial: Record<string, string> = {}): StorageLike & {
  data: Record<string, string>;
} {
  const data = { ...initial };
  return {
    data,
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => {
      data[k] = v;
    },
  };
}

const at = (iso: string) => () => new Date(`${iso}T12:00:00`);

describe('tanggal', () => {
  it('membuat kunci hari lokal dan hari sebelumnya', () => {
    expect(dayKey(new Date(2026, 0, 5))).toBe('2026-01-05');
    expect(previousDayKey('2026-03-01')).toBe('2026-02-28');
    expect(previousDayKey('2027-01-01')).toBe('2026-12-31');
  });
});

describe('parseState', () => {
  it('memberi state kosong untuk data kosong, rusak, atau versi lain', () => {
    expect(parseState(null)).toEqual(emptyState());
    expect(parseState('bukan json')).toEqual(emptyState());
    expect(parseState('{"v":2}')).toEqual(emptyState());
    expect(parseState('{"v":1,"xp":"banyak"}')).toEqual(emptyState());
    expect(parseState('[]')).toEqual(emptyState());
  });

  it('membaca state yang valid', () => {
    const s = { ...emptyState(), xp: 25 };
    expect(parseState(JSON.stringify(s))).toEqual(s);
  });
});

describe('awardStep', () => {
  it('memberi 10 XP, plus 5 bila benar di percobaan pertama', () => {
    const store = createStore({ storage: null, now: at('2026-12-01'), curriculum });
    expect(store.awardStep('a1-q1', true).xp).toBe(XP.step + XP.firstTryBonus);
    expect(store.awardStep('a1-q2', false).xp).toBe(XP.step);
    expect(store.getState().xp).toBe(25);
  });

  it('langkah yang sama hanya dihitung sekali', () => {
    const store = createStore({ storage: null, now: at('2026-12-01'), curriculum });
    store.awardStep('a1-q1', true);
    expect(store.awardStep('a1-q1', true)).toEqual({ xp: 0, newBadges: [] });
    expect(store.getState().xp).toBe(15);
  });

  it('streak: hari sama tidak menambah, hari berikutnya menambah, lompat hari mengulang', () => {
    let day = '2026-12-01';
    const store = createStore({ storage: null, now: () => at(day)(), curriculum });
    store.awardStep('s1', true);
    store.awardStep('s2', true);
    expect(store.getState().streak).toEqual({ count: 1, last: '2026-12-01' });
    day = '2026-12-02';
    store.awardStep('s3', true);
    expect(store.getState().streak.count).toBe(2);
    day = '2026-12-05';
    store.awardStep('s4', true);
    expect(store.getState().streak).toEqual({ count: 1, last: '2026-12-05' });
  });

  it('lencana streak 3 hari diberikan sekali', () => {
    let day = '2026-12-01';
    const store = createStore({ storage: null, now: () => at(day)(), curriculum });
    store.awardStep('s1', true);
    day = '2026-12-02';
    store.awardStep('s2', true);
    day = '2026-12-03';
    const award = store.awardStep('s3', true);
    expect(award.newBadges).toEqual([BADGE_STREAK_3]);
    day = '2026-12-04';
    expect(store.awardStep('s4', true).newBadges).toEqual([]);
    expect(store.getState().badges).toEqual([BADGE_STREAK_3]);
  });
});

describe('completeLesson dan penguncian', () => {
  it('bonus bab dan lencana hanya saat semua pelajaran bab selesai', () => {
    const store = createStore({ storage: null, now: at('2026-12-01'), curriculum });
    expect(store.completeLesson('a1')).toEqual({ xp: 0, newBadges: [] });
    const done = store.completeLesson('a2');
    expect(done).toEqual({ xp: XP.chapter, newBadges: [chapterBadge('a')] });
    expect(store.completeLesson('a2')).toEqual({ xp: 0, newBadges: [] });
    expect(store.getState().xp).toBe(XP.chapter);
  });

  it('bab pertama terbuka, bab berikutnya menunggu bab sebelumnya selesai', () => {
    const store = createStore({ storage: null, now: at('2026-12-01'), curriculum });
    expect(store.isChapterUnlocked('a')).toBe(true);
    expect(store.isChapterUnlocked('b')).toBe(false);
    store.completeLesson('a1');
    store.completeLesson('a2');
    expect(store.isChapterUnlocked('b')).toBe(true);
    expect(store.isChapterDone('a')).toBe(true);
  });

  it('pelajaran dalam bab terbuka berurutan', () => {
    const store = createStore({ storage: null, now: at('2026-12-01'), curriculum });
    expect(store.isLessonUnlocked('a1')).toBe(true);
    expect(store.isLessonUnlocked('a2')).toBe(false);
    store.completeLesson('a1');
    expect(store.isLessonUnlocked('a2')).toBe(true);
    expect(store.isLessonUnlocked('b1')).toBe(false);
    expect(store.isLessonUnlocked('tidak-ada')).toBe(false);
  });
});

describe('penyimpanan', () => {
  it('menyimpan dan memuat ulang progres', () => {
    const storage = memoryStorage();
    const one = createStore({ storage, now: at('2026-12-01'), curriculum });
    one.awardStep('a1-q1', true);
    expect(storage.data[STORAGE_KEY]).toBeDefined();
    const two = createStore({ storage, now: at('2026-12-01'), curriculum });
    expect(two.getState().xp).toBe(15);
  });

  it('data rusak di penyimpanan diabaikan tanpa error', () => {
    const storage = memoryStorage({ [STORAGE_KEY]: '{rusak' });
    const store = createStore({ storage, now: at('2026-12-01'), curriculum });
    expect(store.getState()).toEqual(emptyState());
    expect(store.isPersistent()).toBe(true);
  });

  it('tanpa penyimpanan, situs tetap jalan dan menandai tidak tersimpan', () => {
    const store = createStore({ storage: null, now: at('2026-12-01'), curriculum });
    store.awardStep('a1-q1', true);
    expect(store.getState().xp).toBe(15);
    expect(store.isPersistent()).toBe(false);
  });

  it('gagal menulis menandai tidak tersimpan tetapi progres di memori tetap ada', () => {
    const storage: StorageLike = {
      getItem: () => null,
      setItem: () => {
        throw new Error('quota');
      },
    };
    const store = createStore({ storage, now: at('2026-12-01'), curriculum });
    store.awardStep('a1-q1', true);
    expect(store.getState().xp).toBe(15);
    expect(store.isPersistent()).toBe(false);
  });

  it('subscribe dipanggil saat berubah dan bisa berhenti', () => {
    const store = createStore({ storage: null, now: at('2026-12-01'), curriculum });
    let calls = 0;
    const off = store.subscribe(() => calls++);
    store.awardStep('x', true);
    off();
    store.awardStep('y', true);
    expect(calls).toBe(1);
  });

  it('reset mengosongkan progres', () => {
    const store = createStore({ storage: memoryStorage(), now: at('2026-12-01'), curriculum });
    store.awardStep('x', true);
    store.reset();
    expect(store.getState()).toEqual(emptyState());
  });
});
```

- [ ] **Step 2: Jalankan tes, pastikan gagal**

Run: `npx vitest run src/lib/curriculum.test.ts src/lib/progress.test.ts`
Expected: FAIL, `Failed to resolve import` untuk `./curriculum` dan `./progress`.

- [ ] **Step 3: Tulis implementasi**

`src/lib/curriculum.ts`:

```ts
export interface Lesson {
  /** Nomor tampil, juga awalan id langkah, mis. "1.1". */
  id: string;
  /** Nama file MDX tanpa ekstensi di folder bab. */
  slug: string;
  title: string;
}

export interface Chapter {
  /** Nama folder di src/content/lessons. */
  id: string;
  title: string;
  lessons: Lesson[];
}

export const curriculum: Chapter[] = [
  {
    id: 'bab-1-matriks',
    title: 'Matriks dan Operasinya',
    lessons: [
      { id: '1.1', slug: '01-apa-itu-matriks', title: 'Apa itu matriks?' },
      { id: '1.2', slug: '02-jumlah-dan-skalar', title: 'Penjumlahan dan perkalian skalar' },
      { id: '1.3', slug: '03-perkalian-matriks', title: 'Perkalian matriks' },
      { id: '1.4', slug: '04-transpos-matriks-khusus', title: 'Transpos dan matriks khusus' },
    ],
  },
  {
    id: 'bab-2-obe-invers',
    title: 'Eselon, OBE, dan Invers',
    lessons: [
      { id: '2.1', slug: '01-obe-eselon', title: 'OBE dan bentuk eselon' },
      { id: '2.2', slug: '02-eselon-tereduksi', title: 'Eselon tereduksi' },
      { id: '2.3', slug: '03-invers-matriks', title: 'Invers matriks' },
    ],
  },
  {
    id: 'bab-3-spl',
    title: 'Sistem Persamaan Linear',
    lessons: [
      { id: '3.1', slug: '01-spl-dan-solusi', title: 'SPL dan solusinya' },
      { id: '3.2', slug: '02-gauss-jordan', title: 'Gauss dan Gauss-Jordan' },
      { id: '3.3', slug: '03-metode-invers', title: 'Metode invers' },
      { id: '3.4', slug: '04-cramer-kekonsistenan', title: 'Cramer dan kekonsistenan' },
    ],
  },
  {
    id: 'bab-4-determinan',
    title: 'Determinan',
    lessons: [
      { id: '4.1', slug: '01-determinan-kofaktor', title: 'Determinan dan ekspansi kofaktor' },
      { id: '4.2', slug: '02-pengaruh-obe', title: 'Pengaruh OBE pada determinan' },
      { id: '4.3', slug: '03-adjoin', title: 'Adjoin dan invers lewat adjoin' },
    ],
  },
  {
    id: 'bab-5-vektor',
    title: 'Vektor di R² dan R³',
    lessons: [
      { id: '5.1', slug: '01-vektor-operasi', title: 'Vektor dan operasinya' },
      { id: '5.2', slug: '02-norm-proyeksi', title: 'Norm dan proyeksi' },
      { id: '5.3', slug: '03-ortogonal-garis-bidang', title: 'Ortogonalitas, garis, dan bidang' },
    ],
  },
  {
    id: 'bab-6-eigen',
    title: 'Nilai dan Vektor Eigen',
    lessons: [
      { id: '6.1', slug: '01-konsep-eigen', title: 'Konsep eigen' },
      { id: '6.2', slug: '02-mencari-eigen', title: 'Mencari nilai dan vektor eigen' },
    ],
  },
  {
    id: 'bab-7-transformasi',
    title: 'Transformasi Linear',
    lessons: [
      { id: '7.1', slug: '01-definisi-matriks-standar', title: 'Definisi dan matriks standar' },
      { id: '7.2', slug: '02-komposisi', title: 'Komposisi transformasi' },
    ],
  },
];

export const findLesson = (
  chapterId: string,
  slug: string,
): { chapter: Chapter; lesson: Lesson } | undefined => {
  const chapter = curriculum.find((c) => c.id === chapterId);
  const lesson = chapter?.lessons.find((l) => l.slug === slug);
  return chapter && lesson ? { chapter, lesson } : undefined;
};

export const lessonHref = (chapter: Chapter, lesson: Lesson): string =>
  `/belajar/${chapter.id}/${lesson.slug}/`;

/** Semua pelajaran berurutan, lengkap dengan bab pemiliknya. */
export const flatLessons = (): { chapter: Chapter; lesson: Lesson }[] =>
  curriculum.flatMap((chapter) => chapter.lessons.map((lesson) => ({ chapter, lesson })));

/** Pelajaran sesudah pelajaran ini (lintas bab), atau undefined bila ini yang terakhir. */
export const nextLessonAfter = (
  lessonId: string,
): { chapter: Chapter; lesson: Lesson } | undefined => {
  const all = flatLessons();
  const i = all.findIndex((x) => x.lesson.id === lessonId);
  return i >= 0 ? all[i + 1] : undefined;
};
```

`src/lib/progress.ts`:

```ts
import type { Chapter } from './curriculum';

export interface ProgressState {
  v: 1;
  xp: number;
  streak: { count: number; last: string | null };
  steps: Record<string, { firstTry: boolean }>;
  lessons: Record<string, true>;
  badges: string[];
}

export interface Award {
  xp: number;
  newBadges: string[];
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export const STORAGE_KEY = 'bal:v1';
export const XP = { step: 10, firstTryBonus: 5, chapter: 50 } as const;
export const BADGE_STREAK_3 = 'streak-3';
export const chapterBadge = (chapterId: string): string => `bab:${chapterId}`;

export const emptyState = (): ProgressState => ({
  v: 1,
  xp: 0,
  streak: { count: 0, last: null },
  steps: {},
  lessons: {},
  badges: [],
});

/** Tanggal lokal perangkat, format YYYY-MM-DD. */
export function dayKey(d: Date): string {
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

export function previousDayKey(key: string): string {
  const [y, m, d] = key.split('-').map(Number);
  return dayKey(new Date(y, m - 1, d - 1));
}

const isRecord = (x: unknown): x is Record<string, unknown> =>
  typeof x === 'object' && x !== null && !Array.isArray(x);

/** Baca state dari teks tersimpan. Data rusak atau versi lain menghasilkan state kosong. */
export function parseState(raw: string | null): ProgressState {
  if (!raw) return emptyState();
  try {
    const x: unknown = JSON.parse(raw);
    if (
      isRecord(x) &&
      x.v === 1 &&
      typeof x.xp === 'number' &&
      isRecord(x.streak) &&
      typeof x.streak.count === 'number' &&
      (x.streak.last === null || typeof x.streak.last === 'string') &&
      isRecord(x.steps) &&
      isRecord(x.lessons) &&
      Array.isArray(x.badges) &&
      x.badges.every((b) => typeof b === 'string')
    ) {
      return x as unknown as ProgressState;
    }
  } catch {
    // jatuh ke state kosong
  }
  return emptyState();
}

export interface StoreOptions {
  storage: StorageLike | null;
  now: () => Date;
  curriculum: Chapter[];
}

export function createStore(opts: StoreOptions) {
  const { storage, now, curriculum } = opts;
  let persistent = storage !== null;
  let raw: string | null = null;
  try {
    raw = storage ? storage.getItem(STORAGE_KEY) : null;
  } catch {
    persistent = false;
  }
  let state = parseState(raw);
  const listeners = new Set<() => void>();

  const commit = (next: ProgressState): void => {
    state = next;
    if (storage && persistent) {
      try {
        storage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {
        persistent = false;
      }
    }
    listeners.forEach((fn) => fn());
  };

  const withBadge = (badges: string[], badge: string): string[] =>
    badges.includes(badge) ? badges : [...badges, badge];

  const chapterOf = (lessonId: string): Chapter | undefined =>
    curriculum.find((c) => c.lessons.some((l) => l.id === lessonId));

  const isLessonDone = (lessonId: string): boolean => state.lessons[lessonId] === true;

  const isChapterDone = (chapterId: string): boolean => {
    const c = curriculum.find((x) => x.id === chapterId);
    return !!c && c.lessons.every((l) => isLessonDone(l.id));
  };

  const isChapterUnlocked = (chapterId: string): boolean => {
    const idx = curriculum.findIndex((c) => c.id === chapterId);
    if (idx < 0) return false;
    return idx === 0 || isChapterDone(curriculum[idx - 1].id);
  };

  const isLessonUnlocked = (lessonId: string): boolean => {
    const c = chapterOf(lessonId);
    if (!c || !isChapterUnlocked(c.id)) return false;
    const idx = c.lessons.findIndex((l) => l.id === lessonId);
    return idx === 0 || isLessonDone(c.lessons[idx - 1].id);
  };

  return {
    getState: (): ProgressState => state,

    subscribe(fn: () => void): () => void {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },

    /** Catat satu langkah latihan yang dijawab benar. Langkah yang sama hanya dihitung sekali. */
    awardStep(stepId: string, firstTry: boolean): Award {
      if (state.steps[stepId]) return { xp: 0, newBadges: [] };
      const xp = XP.step + (firstTry ? XP.firstTryBonus : 0);
      const today = dayKey(now());
      let streak = state.streak;
      if (streak.last !== today) {
        const count = streak.last === previousDayKey(today) ? streak.count + 1 : 1;
        streak = { count, last: today };
      }
      let badges = state.badges;
      const newBadges: string[] = [];
      if (streak.count >= 3 && !badges.includes(BADGE_STREAK_3)) {
        badges = withBadge(badges, BADGE_STREAK_3);
        newBadges.push(BADGE_STREAK_3);
      }
      commit({
        ...state,
        xp: state.xp + xp,
        streak,
        badges,
        steps: { ...state.steps, [stepId]: { firstTry } },
      });
      return { xp, newBadges };
    },

    /** Tandai pelajaran selesai. Bila seluruh bab selesai, beri bonus bab dan lencana. */
    completeLesson(lessonId: string): Award {
      if (isLessonDone(lessonId)) return { xp: 0, newBadges: [] };
      const lessons = { ...state.lessons, [lessonId]: true as const };
      let xp = 0;
      let badges = state.badges;
      const newBadges: string[] = [];
      const c = chapterOf(lessonId);
      if (c && c.lessons.every((l) => lessons[l.id])) {
        const badge = chapterBadge(c.id);
        if (!badges.includes(badge)) {
          xp = XP.chapter;
          badges = withBadge(badges, badge);
          newBadges.push(badge);
        }
      }
      commit({ ...state, xp: state.xp + xp, lessons, badges });
      return { xp, newBadges };
    },

    isLessonDone,
    isChapterDone,
    isChapterUnlocked,
    isLessonUnlocked,

    /** False bila penyimpanan browser tidak tersedia atau gagal menulis. */
    isPersistent: (): boolean => persistent,

    reset(): void {
      commit(emptyState());
    },
  };
}

export type Store = ReturnType<typeof createStore>;
```

- [ ] **Step 4: Tulis `progressClient.ts` dan `badges.ts`**

`src/lib/progressClient.ts` (hanya dipakai di browser, jadi tidak ada tes unit):

```ts
import { useSyncExternalStore } from 'react';
import { curriculum } from './curriculum';
import { createStore, emptyState, type ProgressState } from './progress';

function browserStorage(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null; // mis. mode privat yang memblokir penyimpanan
  }
}

/** Satu-satunya store progres di browser. Di server (saat build) tidak ada penyimpanan. */
export const progress = createStore({
  storage: browserStorage(),
  now: () => new Date(),
  curriculum,
});

const SERVER_STATE: ProgressState = emptyState();

/** Hook React: komponen dirender ulang setiap progres berubah. */
export function useProgress(): ProgressState {
  return useSyncExternalStore(progress.subscribe, progress.getState, () => SERVER_STATE);
}
```

`src/lib/badges.ts`:

```ts
import { BADGE_STREAK_3, chapterBadge } from './progress';
import { curriculum } from './curriculum';

export interface BadgeInfo {
  id: string;
  emoji: string;
  label: string;
  hint: string;
}

const CHAPTER_EMOJI = ['🧮', '🪜', '🧩', '⚖️', '🏹', '🧭', '🌀'];

/** Semua lencana yang bisa diraih: satu per bab, ditambah lencana streak. */
export const allBadges = (): BadgeInfo[] => [
  ...curriculum.map((c, i) => ({
    id: chapterBadge(c.id),
    emoji: CHAPTER_EMOJI[i] ?? '⭐',
    label: c.title,
    hint: 'Selesaikan semua pelajaran bab ini',
  })),
  { id: BADGE_STREAK_3, emoji: '🔥', label: 'Streak 3 hari', hint: 'Belajar 3 hari berturut-turut' },
];
```

- [ ] **Step 5: Jalankan seluruh tes dan cek tipe**

Run: `npm test`
Expected: `Test Files  5 passed (5)`, `Tests  61 passed (61)`.

Run: `npm run check`
Expected: `0 errors`.

- [ ] **Step 6: Commit**

```bash
git add src/lib
git commit -m "feat: add curriculum, progress store (XP, streak, badges, locking)"
```

---

### Task 5: Maskot, tata letak, dan halaman utama

**Branch:** `feat/shell-pages`

**Files:**
- Create: `src/components/VektorFace.tsx`, `src/components/StatusBar.tsx`, `src/components/ContinueButton.tsx`, `src/components/ChapterMap.tsx`, `src/components/Profile.tsx`
- Create: `src/layouts/Layout.astro`
- Modify: `src/pages/index.astro` (ganti halaman sementara)
- Create: `src/pages/peta.astro`, `src/pages/profil.astro`

**Interfaces:**
- Consumes: `progress`, `useProgress` (Task 4); `curriculum`, `lessonHref`, `flatLessons` (Task 4); `allBadges` (Task 4).
- Produces: `VektorFace` dengan prop `mood: 'semangat' | 'senang' | 'bingung'` dan `size`; `Layout.astro` dengan prop `title` dan `description?`.

- [ ] **Step 1: Buat maskot `src/components/VektorFace.tsx`**

```tsx
export type Mood = 'semangat' | 'senang' | 'bingung';

interface Props {
  mood?: Mood;
  size?: number;
  title?: string;
}

/** Maskot rubah "Vektor". Gambar SVG sederhana dengan tiga ekspresi. */
export default function VektorFace({ mood = 'semangat', size = 96, title = 'Vektor si rubah' }: Props) {
  const ink = '#3b2a20';
  return (
    <svg
      className="face"
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label={title}
      data-mood={mood}
    >
      <polygon points="18,54 26,10 54,34" fill="#ff8a3d" />
      <polygon points="102,54 94,10 66,34" fill="#ff8a3d" />
      <polygon points="27,44 30,22 44,34" fill="#ffd2b0" />
      <polygon points="93,44 90,22 76,34" fill="#ffd2b0" />
      <ellipse cx="60" cy="68" rx="44" ry="38" fill="#ff8a3d" />
      <path d="M60 108 C34 102 22 82 30 68 C44 78 76 78 90 68 C98 82 86 102 60 108 Z" fill="#fff4e6" />
      <ellipse cx="60" cy="82" rx="5.5" ry="4.2" fill={ink} />
      {mood === 'semangat' && (
        <g>
          <circle cx="44" cy="64" r="5.5" fill={ink} />
          <circle cx="76" cy="64" r="5.5" fill={ink} />
          <circle cx="45.8" cy="62" r="1.8" fill="#fff" />
          <circle cx="77.8" cy="62" r="1.8" fill="#fff" />
          <path d="M52 90 Q60 98 68 90" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
      {mood === 'senang' && (
        <g>
          <path d="M37 66 Q44 56 51 66" fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M69 66 Q76 56 83 66" fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M49 90 Q60 106 71 90 Z" fill="#c2453d" stroke={ink} strokeWidth="2.5" strokeLinejoin="round" />
        </g>
      )}
      {mood === 'bingung' && (
        <g>
          <circle cx="44" cy="65" r="5" fill={ink} />
          <circle cx="76" cy="65" r="5" fill={ink} />
          <path d="M36 54 L52 51" stroke={ink} strokeWidth="3" strokeLinecap="round" />
          <path d="M68 53 L84 57" stroke={ink} strokeWidth="3" strokeLinecap="round" />
          <path d="M52 93 Q56 88 60 93 T68 93" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}
```

- [ ] **Step 2: Buat `src/components/StatusBar.tsx`**

```tsx
import { useEffect, useState } from 'react';
import { progress, useProgress } from '../lib/progressClient';

/** XP dan streak di header. Memberi tahu bila progres tidak bisa disimpan di browser. */
export default function StatusBar() {
  const state = useProgress();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const unsaved = mounted && !progress.isPersistent();

  return (
    <div className="nav" aria-label="Status belajar">
      {unsaved && (
        <span className="chip-note" role="status">
          Progres tidak tersimpan
        </span>
      )}
      <span className="chip" title="Total XP">⭐ {state.xp}</span>
      <span className="chip" title="Streak belajar harian">🔥 {state.streak.count}</span>
    </div>
  );
}
```

- [ ] **Step 3: Buat `src/layouts/Layout.astro`**

```astro
---
import 'katex/dist/katex.min.css';
import '../styles/global.css';
import StatusBar from '../components/StatusBar';

interface Props {
  title: string;
  description?: string;
}
const { title, description = 'Belajar Aljabar Linear dengan latihan interaktif, visualisasi, dan XP.' } = Astro.props;
const fullTitle = title === 'Belajar Aljabar Linear' ? title : `${title} · Belajar Aljabar Linear`;
---

<!doctype html>
<html lang="id">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="description" content={description} />
    <title>{fullTitle}</title>
    <link
      rel="icon"
      href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ctext y='.9em' font-size='90'%3E🦊%3C/text%3E%3C/svg%3E"
    />
  </head>
  <body>
    <header class="site-header">
      <div class="container">
        <a class="brand" href="/">🦊 Belajar Aljabar Linear</a>
        <nav class="nav" aria-label="Navigasi utama">
          <a href="/peta/">Peta Materi</a>
          <a href="/profil/" class="hide-sm">Profil</a>
          <StatusBar client:load />
        </nav>
      </div>
    </header>
    <main class="container page">
      <slot />
    </main>
  </body>
</html>
```

- [ ] **Step 4: Buat komponen halaman**

`src/components/ContinueButton.tsx`:

```tsx
import { curriculum, flatLessons, lessonHref } from '../lib/curriculum';
import { progress, useProgress } from '../lib/progressClient';

/** Tombol "Mulai belajar" / "Lanjutkan" menuju pelajaran terbuka pertama yang belum selesai. */
export default function ContinueButton() {
  const state = useProgress();
  const next = flatLessons().find(
    ({ lesson }) => progress.isLessonUnlocked(lesson.id) && !progress.isLessonDone(lesson.id),
  );
  const started = Object.keys(state.lessons).length > 0 || state.xp > 0;

  if (!next) {
    return (
      <a className="btn btn-primary" href="/peta/">
        Semua bab selesai! Lihat peta
      </a>
    );
  }
  const first = curriculum[0].lessons[0];
  const href = started ? lessonHref(next.chapter, next.lesson) : lessonHref(curriculum[0], first);
  return (
    <a className="btn btn-primary" href={href}>
      {started ? 'Lanjutkan belajar' : 'Mulai belajar'}
    </a>
  );
}
```

`src/components/ChapterMap.tsx`:

```tsx
import { curriculum, lessonHref } from '../lib/curriculum';
import { progress, useProgress } from '../lib/progressClient';

/** Peta Materi: daftar bab dan pelajaran dengan status selesai/terkunci. */
export default function ChapterMap() {
  useProgress(); // render ulang saat progres berubah

  return (
    <div>
      {curriculum.map((chapter, ci) => {
        const unlocked = progress.isChapterUnlocked(chapter.id);
        const doneCount = chapter.lessons.filter((l) => progress.isLessonDone(l.id)).length;
        const pct = Math.round((doneCount / chapter.lessons.length) * 100);
        return (
          <section key={chapter.id} className="card chapter" data-locked={!unlocked}>
            <div className="chapter-head">
              <h2>
                {unlocked ? '' : '🔒 '}Bab {ci + 1}. {chapter.title}
              </h2>
              <span className="muted">
                {doneCount}/{chapter.lessons.length}
              </span>
            </div>
            <div className="progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
              <span style={{ width: `${pct}%` }} />
            </div>
            <ul className="lesson-list">
              {chapter.lessons.map((lesson) => {
                const done = progress.isLessonDone(lesson.id);
                const open = progress.isLessonUnlocked(lesson.id);
                const label = `${lesson.id} ${lesson.title}`;
                return (
                  <li key={lesson.id}>
                    {open ? (
                      <a href={lessonHref(chapter, lesson)}>
                        <span aria-hidden="true">{done ? '✅' : '▶️'}</span> {label}
                      </a>
                    ) : (
                      <span className="lesson-locked">
                        <span aria-hidden="true">🔒</span> {label}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
```

`src/components/Profile.tsx`:

```tsx
import { allBadges } from '../lib/badges';
import { curriculum } from '../lib/curriculum';
import { progress, useProgress } from '../lib/progressClient';
import VektorFace from './VektorFace';

/** Halaman profil: XP, streak, lencana, dan tombol hapus progres. */
export default function Profile() {
  const state = useProgress();
  const lessonCount = curriculum.reduce((n, c) => n + c.lessons.length, 0);
  const doneCount = Object.keys(state.lessons).length;

  const onReset = () => {
    if (window.confirm('Hapus semua progres di browser ini? Ini tidak bisa dibatalkan.')) {
      progress.reset();
    }
  };

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <div className="card" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <VektorFace mood={state.xp > 0 ? 'senang' : 'semangat'} size={80} />
        <p style={{ margin: 0 }}>
          {state.xp > 0
            ? 'Mantap! Terus kumpulkan XP dan lencana ya.'
            : 'Halo, aku Vektor! Selesaikan pelajaran pertamamu untuk mulai mengumpulkan XP.'}
        </p>
      </div>

      <div className="stats">
        <div className="card stat"><strong>⭐ {state.xp}</strong>Total XP</div>
        <div className="card stat"><strong>🔥 {state.streak.count}</strong>Streak hari</div>
        <div className="card stat"><strong>{doneCount}/{lessonCount}</strong>Pelajaran selesai</div>
      </div>

      <section>
        <h2>Lencana</h2>
        <div className="badge-grid">
          {allBadges().map((b) => {
            const earned = state.badges.includes(b.id);
            return (
              <div key={b.id} className="badge-item" data-earned={earned}>
                <div className="emoji" aria-hidden="true">{b.emoji}</div>
                <strong>{b.label}</strong>
                <div className="muted" style={{ fontSize: '0.85rem' }}>{earned ? 'Diraih!' : b.hint}</div>
              </div>
            );
          })}
        </div>
      </section>

      <div>
        <button type="button" className="btn btn-small" onClick={onReset}>
          Hapus progres
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Ganti `src/pages/index.astro` dan buat halaman lain**

`src/pages/index.astro` (timpa isi sementara):

```astro
---
import Layout from '../layouts/Layout.astro';
import VektorFace from '../components/VektorFace';
import ContinueButton from '../components/ContinueButton';
---

<Layout title="Belajar Aljabar Linear">
  <section class="hero">
    <VektorFace client:load mood="semangat" size={150} />
    <h1>Aljabar Linear, pelan-pelan, sambil main.</h1>
    <p>
      Matriks, SPL, determinan, vektor, nilai eigen, sampai transformasi linear. Baca singkat,
      coba sendiri, kumpulkan XP bareng Vektor si rubah. Gratis dan jalan di browser.
    </p>
    <ContinueButton client:load />
    <a href="/peta/">Lihat peta materi</a>
  </section>
</Layout>
```

`src/pages/peta.astro`:

```astro
---
import Layout from '../layouts/Layout.astro';
import ChapterMap from '../components/ChapterMap';
---

<Layout title="Peta Materi">
  <h1>Peta Materi</h1>
  <p class="muted">Selesaikan semua pelajaran di satu bab untuk membuka bab berikutnya.</p>
  <ChapterMap client:load />
</Layout>
```

`src/pages/profil.astro`:

```astro
---
import Layout from '../layouts/Layout.astro';
import Profile from '../components/Profile';
---

<Layout title="Profil">
  <h1>Profil</h1>
  <Profile client:load />
</Layout>
```

- [ ] **Step 6: Build dan cek tipe**

Run: `npm run build`
Expected: `3 page(s) built` (`/`, `/peta/`, `/profil/`), tanpa error.

Run: `npm run check`
Expected: `0 errors`.

- [ ] **Step 7: Periksa di browser**

Run: `npm run dev` lalu buka `http://localhost:4321/`.

Expected:
- Beranda: rubah oranye di tengah, judul "Aljabar Linear, pelan-pelan, sambil main.", tombol "Mulai belajar".
- `/peta/`: 7 kartu bab. Hanya Bab 1 yang terbuka dan pelajaran 1.1 yang berikon ▶️; pelajaran lain dan bab 2 sampai 7 berikon 🔒.
- `/profil/`: ⭐ 0, 🔥 0, 0/21 pelajaran, delapan lencana tampil pudar.
- Header menampilkan ⭐ 0 dan 🔥 0.

Hentikan server dengan Ctrl+C.

- [ ] **Step 8: Commit**

```bash
git add src
git commit -m "feat: add mascot, layout, home, map, and profile pages"
```

---

### Task 6: Infrastruktur latihan dan tiga jenis latihan dasar

**Branch:** `feat/exercises-basic`

**Files:**
- Create: `src/components/Rich.tsx`
- Create: `src/components/exercises/useExercise.ts`, `ExerciseFrame.tsx`, `NumberExercise.tsx`, `MatrixExercise.tsx`, `ChoiceExercise.tsx`

**Interfaces:**
- Consumes: `checkNumber`, `checkMatrix`, `CheckResult` (Task 3); `progress` (Task 4); `VektorFace`, `Mood` (Task 5); `splitRich` (Task 3).
- Produces:
  - `Rich({ text })`, `Tex({ tex, display? })`, `matrixTex(m)` dari `Rich.tsx`.
  - `useExercise(id)` mengembalikan `{ status, attempts, gained, submit(result: CheckResult), penalize(), solved }`; `Status = 'idle' | 'wrong' | 'invalid' | 'correct'`.
  - `ExerciseFrame` dengan props `{ prompt, hint?, status, gained, onCheck?, checkLabel?, children }`.
  - Props latihan: `NumberExercise { id, prompt, answer, tol?, hint? }`, `MatrixExercise { id, prompt, answer: Matrix, tol?, hint? }`, `ChoiceExercise { id, prompt, options: string[], correct: number, hint? }`.

- [ ] **Step 1: Buat `src/components/Rich.tsx`**

```tsx
import katex from 'katex';
import { splitRich } from '../lib/rich';

/** Satu rumus LaTeX. Rumus yang salah ditulis ditampilkan apa adanya, tidak membuat halaman error. */
export function Tex({ tex, display = false }: { tex: string; display?: boolean }) {
  const html = katex.renderToString(tex, { throwOnError: false, displayMode: display });
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}

/** Teks dengan rumus di antara tanda $...$. */
export function Rich({ text }: { text: string }) {
  return (
    <>
      {splitRich(text).map((p, i) =>
        p.kind === 'math' ? <Tex key={i} tex={p.value} /> : <span key={i}>{p.value}</span>,
      )}
    </>
  );
}

/** Matriks sebagai LaTeX (bmatrix), mis. [[1,2],[3,4]]. */
export const matrixTex = (m: number[][]): string =>
  `\\begin{bmatrix}${m.map((r) => r.join('&')).join('\\\\')}\\end{bmatrix}`;
```

- [ ] **Step 2: Buat hook dan kerangka latihan**

`src/components/exercises/useExercise.ts`:

```ts
import { useEffect, useState } from 'react';
import type { CheckResult } from '../../lib/checker';
import { progress } from '../../lib/progressClient';

export type Status = 'idle' | 'wrong' | 'invalid' | 'correct';

/**
 * Logika bersama semua latihan: status jawaban, hitungan percobaan, dan pemberian XP.
 * `id` harus unik di seluruh situs, mis. "1.1-q1".
 */
export function useExercise(id: string) {
  const [status, setStatus] = useState<Status>('idle');
  const [attempts, setAttempts] = useState(0);
  const [gained, setGained] = useState<number | null>(null);

  // Latihan yang sudah pernah dikerjakan ditampilkan sebagai selesai.
  useEffect(() => {
    if (progress.getState().steps[id]) {
      setStatus('correct');
      setGained(0);
    }
  }, [id]);

  /** Terima hasil pengecekan. 'correct' memberi XP satu kali. */
  function submit(result: CheckResult): void {
    if (result === 'invalid') {
      setStatus('invalid');
      return;
    }
    if (result === 'wrong') {
      setAttempts((a) => a + 1);
      setStatus('wrong');
      return;
    }
    const award = progress.awardStep(id, attempts === 0);
    setGained(award.xp);
    setStatus('correct');
  }

  /** Kurangi bonus percobaan pertama (mis. saat pelajar mengulang dari awal). */
  const penalize = (): void => setAttempts((a) => a + 1);

  return { status, attempts, gained, submit, penalize, solved: status === 'correct' };
}
```

`src/components/exercises/ExerciseFrame.tsx`:

```tsx
import { useState, type ReactNode } from 'react';
import { Rich } from '../Rich';
import VektorFace, { type Mood } from '../VektorFace';
import type { Status } from './useExercise';

interface Props {
  prompt: string;
  hint?: string;
  status: Status;
  gained: number | null;
  /** Bila diisi, tombol "Periksa" ditampilkan. */
  onCheck?: () => void;
  checkLabel?: string;
  children: ReactNode;
}

const MOOD: Record<Status, Mood> = {
  idle: 'semangat',
  correct: 'senang',
  wrong: 'bingung',
  invalid: 'bingung',
};

/** Kerangka tampilan semua latihan: soal, maskot, petunjuk, tombol periksa, dan umpan balik. */
export default function ExerciseFrame({
  prompt,
  hint,
  status,
  gained,
  onCheck,
  checkLabel = 'Periksa',
  children,
}: Props) {
  const [showHint, setShowHint] = useState(false);
  return (
    <div className="card exercise" role="group" aria-label="Latihan">
      <div className="exercise-top">
        <VektorFace mood={MOOD[status]} size={72} />
        <div className="exercise-prompt">
          <Rich text={prompt} />
        </div>
      </div>

      <div>{children}</div>

      <div className="exercise-actions">
        {onCheck && (
          <button type="button" className="btn btn-primary" onClick={onCheck} disabled={status === 'correct'}>
            {checkLabel}
          </button>
        )}
        {hint && status !== 'correct' && (
          <button type="button" className="btn btn-small" onClick={() => setShowHint((s) => !s)}>
            {showHint ? 'Sembunyikan petunjuk' : 'Petunjuk'}
          </button>
        )}
      </div>

      {showHint && hint && status !== 'correct' && (
        <div className="hint">
          <Rich text={hint} />
        </div>
      )}

      <div aria-live="polite">
        {status === 'correct' && (
          <div className="feedback ok">{gained ? `Benar! +${gained} XP` : 'Sudah selesai. Kerja bagus!'}</div>
        )}
        {status === 'wrong' && <div className="feedback no">Belum tepat, coba lagi.</div>}
        {status === 'invalid' && (
          <div className="feedback no">Isi dengan angka atau pecahan seperti 1/2, ya.</div>
        )}
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Buat tiga latihan dasar**

`src/components/exercises/NumberExercise.tsx`:

```tsx
import { useState } from 'react';
import { checkNumber } from '../../lib/checker';
import ExerciseFrame from './ExerciseFrame';
import { useExercise } from './useExercise';

interface Props {
  id: string;
  prompt: string;
  answer: number;
  tol?: number;
  hint?: string;
}

/** Latihan isian satu angka. Menerima desimal, koma desimal, dan pecahan. */
export default function NumberExercise({ id, prompt, answer, tol, hint }: Props) {
  const ex = useExercise(id);
  const [value, setValue] = useState('');
  const check = () => ex.submit(checkNumber(value, answer, tol));

  return (
    <ExerciseFrame prompt={prompt} hint={hint} status={ex.status} gained={ex.gained} onCheck={check}>
      <input
        type="text"
        inputMode="text"
        aria-label="Jawaban"
        value={value}
        disabled={ex.solved}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && check()}
      />
    </ExerciseFrame>
  );
}
```

`src/components/exercises/MatrixExercise.tsx`:

```tsx
import { useState } from 'react';
import { checkMatrix } from '../../lib/checker';
import type { Matrix } from '../../lib/matrix';
import ExerciseFrame from './ExerciseFrame';
import { useExercise } from './useExercise';

interface Props {
  id: string;
  prompt: string;
  /** Jawaban yang benar. Ukurannya menentukan banyak kotak isian. */
  answer: Matrix;
  tol?: number;
  hint?: string;
}

/** Latihan isian matriks: satu kotak per entri. */
export default function MatrixExercise({ id, prompt, answer, tol, hint }: Props) {
  const ex = useExercise(id);
  const rows = answer.length;
  const cols = answer[0].length;
  const [cells, setCells] = useState<string[][]>(() =>
    Array.from({ length: rows }, () => Array.from({ length: cols }, () => '')),
  );

  const set = (i: number, j: number, v: string) =>
    setCells((prev) => prev.map((r, ri) => r.map((c, ci) => (ri === i && ci === j ? v : c))));

  return (
    <ExerciseFrame
      prompt={prompt}
      hint={hint}
      status={ex.status}
      gained={ex.gained}
      onCheck={() => ex.submit(checkMatrix(cells, answer, tol))}
    >
      <div className="matrix-grid" style={{ gridTemplateColumns: `repeat(${cols}, auto)` }}>
        {cells.map((row, i) =>
          row.map((c, j) => (
            <input
              key={`${i}-${j}`}
              type="text"
              aria-label={`Baris ${i + 1} kolom ${j + 1}`}
              value={c}
              disabled={ex.solved}
              onChange={(e) => set(i, j, e.target.value)}
            />
          )),
        )}
      </div>
    </ExerciseFrame>
  );
}
```

`src/components/exercises/ChoiceExercise.tsx`:

```tsx
import { useState } from 'react';
import { Rich } from '../Rich';
import ExerciseFrame from './ExerciseFrame';
import { useExercise } from './useExercise';

interface Props {
  id: string;
  prompt: string;
  options: string[];
  /** Indeks (mulai 0) pilihan yang benar. */
  correct: number;
  hint?: string;
}

/** Latihan pilihan ganda. Pilihan boleh memuat rumus di antara $...$. */
export default function ChoiceExercise({ id, prompt, options, correct, hint }: Props) {
  const ex = useExercise(id);
  const [picked, setPicked] = useState<number | null>(null);

  return (
    <ExerciseFrame
      prompt={prompt}
      hint={hint}
      status={ex.status}
      gained={ex.gained}
      onCheck={() => picked !== null && ex.submit(picked === correct ? 'correct' : 'wrong')}
    >
      <div className="choice-list">
        {options.map((opt, i) => (
          <button
            key={i}
            type="button"
            className="choice"
            aria-pressed={picked === i}
            disabled={ex.solved}
            onClick={() => setPicked(i)}
          >
            <Rich text={opt} />
          </button>
        ))}
      </div>
    </ExerciseFrame>
  );
}
```

- [ ] **Step 4: Cek tipe**

Run: `npm run check`
Expected: `0 errors`.

- [ ] **Step 5: Commit**

```bash
git add src/components
git commit -m "feat: add exercise frame and number, matrix, choice exercises"
```

Latihan ini baru bisa dicoba di browser setelah Task 9 (halaman pelajaran).

---

### Task 7: Stepper operasi baris elementer

**Branch:** `feat/row-op-stepper`

**Files:**
- Create: `src/components/exercises/MatrixView.tsx`, `src/components/exercises/RowOpExercise.tsx`

**Interfaces:**
- Consumes: `applyRowOp`, `isRef`, `isRref`, `toFraction`, `Matrix`, `RowOp` (Task 2); `parseNumber` (Task 3); `useExercise`, `ExerciseFrame` (Task 6).
- Produces: `MatrixView({ m, augmented? })`; `RowOpExercise { id, prompt, start: Matrix, goal: 'ref' | 'rref', augmented?: boolean, hint? }`. Nomor baris di antarmuka mulai dari 1. Mengurungkan atau mengulang dari awal menghilangkan bonus percobaan pertama.

- [ ] **Step 1: Buat `MatrixView.tsx`**

```tsx
import { toFraction, type Matrix } from '../../lib/matrix';

/** Tampilan matriks (hanya baca). `augmented` memberi garis pemisah sebelum kolom terakhir. */
export default function MatrixView({ m, augmented = false }: { m: Matrix; augmented?: boolean }) {
  const cols = m[0]?.length ?? 0;
  return (
    <div className="matrix-view" style={{ gridTemplateColumns: `repeat(${cols}, auto)` }} role="img" aria-label="Matriks">
      {m.map((row, i) =>
        row.map((x, j) => (
          <span key={`${i}-${j}`} className={`cell${augmented && j === cols - 1 ? ' sep' : ''}`}>
            {toFraction(x)}
          </span>
        )),
      )}
    </div>
  );
}
```

- [ ] **Step 2: Buat `RowOpExercise.tsx`**

```tsx
import { useState } from 'react';
import { parseNumber } from '../../lib/checker';
import { applyRowOp, isRef, isRref, toFraction, type Matrix, type RowOp } from '../../lib/matrix';
import ExerciseFrame from './ExerciseFrame';
import MatrixView from './MatrixView';
import { useExercise } from './useExercise';

interface Props {
  id: string;
  prompt: string;
  start: Matrix;
  /** 'ref' = bentuk eselon baris, 'rref' = eselon tereduksi. */
  goal: 'ref' | 'rref';
  /** Beri garis pemisah sebelum kolom terakhir (matriks yang diperbanyak). */
  augmented?: boolean;
  hint?: string;
}

type OpType = RowOp['type'];

const describe = (op: RowOp): string => {
  if (op.type === 'swap') return `B${op.i + 1} ↔ B${op.j + 1}`;
  if (op.type === 'scale') return `B${op.i + 1} ← (${toFraction(op.k)}) · B${op.i + 1}`;
  return `B${op.i + 1} ← B${op.i + 1} + (${toFraction(op.k)}) · B${op.j + 1}`;
};

/** Latihan operasi baris elementer: pelajar menerapkan OBE satu per satu sampai mencapai bentuk tujuan. */
export default function RowOpExercise({ id, prompt, start, goal, augmented, hint }: Props) {
  const ex = useExercise(id);
  const [history, setHistory] = useState<Matrix[]>([start]);
  const [ops, setOps] = useState<RowOp[]>([]);
  const [type, setType] = useState<OpType>('add');
  const [i, setI] = useState('2');
  const [j, setJ] = useState('1');
  const [k, setK] = useState('-1');
  const [error, setError] = useState('');

  const current = history[history.length - 1];
  const reached = goal === 'rref' ? isRref : isRef;

  function apply(): void {
    const row = (s: string) => Number(s) - 1;
    const kk = parseNumber(k);
    if ((type === 'scale' || type === 'add') && kk === null) {
      setError('Pengali harus berupa angka atau pecahan, mis. 2 atau -1/2.');
      return;
    }
    const op: RowOp =
      type === 'swap'
        ? { type, i: row(i), j: row(j) }
        : type === 'scale'
          ? { type, i: row(i), k: kk as number }
          : { type, i: row(i), j: row(j), k: kk as number };
    try {
      const next = applyRowOp(current, op);
      setHistory([...history, next]);
      setOps([...ops, op]);
      setError('');
      if (reached(next)) ex.submit('correct');
    } catch (e) {
      setError(e instanceof Error ? `${e.message}. Nomor baris dimulai dari 1.` : 'Operasi tidak sah.');
    }
  }

  function undo(): void {
    if (history.length < 2) return;
    setHistory(history.slice(0, -1));
    setOps(ops.slice(0, -1));
    ex.penalize();
  }

  const reset = (): void => {
    setHistory([start]);
    setOps([]);
    setError('');
    ex.penalize();
  };

  return (
    <ExerciseFrame prompt={prompt} hint={hint} status={ex.status} gained={ex.gained}>
      <div style={{ display: 'grid', gap: '0.8rem' }}>
        <MatrixView m={current} augmented={augmented} />

        <div className="row-op">
          <label>
            Operasi{' '}
            <select value={type} disabled={ex.solved} onChange={(e) => setType(e.target.value as OpType)}>
              <option value="add">Tambah kelipatan baris lain</option>
              <option value="scale">Kalikan satu baris</option>
              <option value="swap">Tukar dua baris</option>
            </select>
          </label>
          <label>
            Baris{' '}
            <input type="text" inputMode="numeric" aria-label="Baris tujuan" value={i} disabled={ex.solved} onChange={(e) => setI(e.target.value)} />
          </label>
          {type !== 'scale' && (
            <label>
              dengan baris{' '}
              <input type="text" inputMode="numeric" aria-label="Baris kedua" value={j} disabled={ex.solved} onChange={(e) => setJ(e.target.value)} />
            </label>
          )}
          {type !== 'swap' && (
            <label>
              pengali{' '}
              <input type="text" aria-label="Pengali" value={k} disabled={ex.solved} onChange={(e) => setK(e.target.value)} />
            </label>
          )}
        </div>

        <div className="exercise-actions">
          <button type="button" className="btn btn-primary" onClick={apply} disabled={ex.solved}>
            Terapkan
          </button>
          <button type="button" className="btn btn-small" onClick={undo} disabled={ex.solved || ops.length === 0}>
            Urungkan
          </button>
          <button type="button" className="btn btn-small" onClick={reset} disabled={ex.solved || ops.length === 0}>
            Ulangi dari awal
          </button>
        </div>

        {error && <div className="feedback no" role="alert">{error}</div>}
        {ops.length > 0 && (
          <ol className="op-history" aria-label="Langkah yang sudah dilakukan">
            {ops.map((op, n) => (
              <li key={n}>{describe(op)}</li>
            ))}
          </ol>
        )}
      </div>
    </ExerciseFrame>
  );
}
```

- [ ] **Step 3: Cek tipe**

Run: `npm run check`
Expected: `0 errors`.

- [ ] **Step 4: Commit**

```bash
git add src/components/exercises
git commit -m "feat: add row-operation stepper exercise"
```

---

### Task 8: Visualisasi interaktif (Mafs)

**Branch:** `feat/visual-exercises`

**Files:**
- Create: `src/components/exercises/VectorPlayground.tsx`, `TransformExercise.tsx`, `EigenExercise.tsx`

**Interfaces:**
- Consumes: `useExercise`, `ExerciseFrame` (Task 6); `checkMatrix`, `parseNumber` (Task 3); `applyToVector`, `Matrix` (Task 2).
- Produces:
  - `VectorPlayground { id, prompt, initial: [number, number], goal: { kind: 'near'; point: [number, number] } | { kind: 'norm'; value: number }, hint? }`. Ujung vektor menempel ke titik bulat dalam kotak -6..6.
  - `TransformExercise { id, prompt, goal: Matrix, hint? }`. Pelajar mengisi matriks 2x2; bayangan kotak satuan jingga, sasaran hijau putus-putus.
  - `EigenExercise { id, prompt, matrix: Matrix, hint? }`. Pelajar menyeret `v` di lingkaran jari-jari 2 sampai `Av` sejajar `v` (toleransi sin sudut 0,06).
- Ketiganya hanya dirender di browser (`client:only="react"` di pembungkus Task 9) karena Mafs butuh ukuran layar.

- [ ] **Step 1: Buat `VectorPlayground.tsx`**

```tsx
import { Coordinates, Mafs, Point, Vector, useMovablePoint } from 'mafs';
import 'mafs/core.css';
import 'mafs/font.css';
import ExerciseFrame from './ExerciseFrame';
import { useExercise } from './useExercise';

type Goal = { kind: 'near'; point: [number, number] } | { kind: 'norm'; value: number };

interface Props {
  id: string;
  prompt: string;
  initial: [number, number];
  goal: Goal;
  hint?: string;
}

const snap = ([x, y]: [number, number]): [number, number] => [
  Math.max(-6, Math.min(6, Math.round(x))),
  Math.max(-6, Math.min(6, Math.round(y))),
];

/** Geser ujung vektor di bidang (titik bulat). Selesai bila vektor memenuhi tujuan. */
export default function VectorPlayground({ id, prompt, initial, goal, hint }: Props) {
  const ex = useExercise(id);
  const p = useMovablePoint(initial, { constrain: snap, color: '#ff8a3d' });
  const norm = Math.hypot(p.x, p.y);

  const satisfied =
    goal.kind === 'near'
      ? p.x === goal.point[0] && p.y === goal.point[1]
      : Math.abs(norm - goal.value) < 0.01;

  return (
    <ExerciseFrame
      prompt={prompt}
      hint={hint}
      status={ex.status}
      gained={ex.gained}
      onCheck={() => ex.submit(satisfied ? 'correct' : 'wrong')}
    >
      <div className="mafs-wrap">
        <Mafs height={320} pan={false} zoom={false} viewBox={{ x: [-6, 6], y: [-6, 6] }}>
          <Coordinates.Cartesian />
          {goal.kind === 'near' && <Point x={goal.point[0]} y={goal.point[1]} color="#2bb5a0" />}
          <Vector tip={p.point} color="#ff8a3d" />
          {p.element}
        </Mafs>
      </div>
      <p className="readout">
        v = ({p.x}, {p.y}) &nbsp; ‖v‖ = {Number.isInteger(norm) ? norm : norm.toFixed(2)}
      </p>
    </ExerciseFrame>
  );
}
```

- [ ] **Step 2: Buat `TransformExercise.tsx`**

```tsx
import { Coordinates, Line, Mafs, Polygon, Vector } from 'mafs';
import 'mafs/core.css';
import 'mafs/font.css';
import { useState } from 'react';
import { checkMatrix, parseNumber } from '../../lib/checker';
import { applyToVector, type Matrix } from '../../lib/matrix';
import ExerciseFrame from './ExerciseFrame';
import { useExercise } from './useExercise';

interface Props {
  id: string;
  prompt: string;
  /** Matriks 2x2 yang harus dibuat pelajar. Bayangannya ditampilkan putus-putus sebagai sasaran. */
  goal: Matrix;
  hint?: string;
}

const IDENTITY: Matrix = [[1, 0], [0, 1]];
const SQUARE: [number, number][] = [[0, 0], [1, 0], [1, 1], [0, 1]];
const RANGE = [-3, -2, -1, 0, 1, 2, 3];

/** Ubah entri matriks 2x2 dan lihat grid bidang berubah bentuk. Selesai bila matriksnya sama dengan sasaran. */
export default function TransformExercise({ id, prompt, goal, hint }: Props) {
  const ex = useExercise(id);
  const [cells, setCells] = useState<string[][]>([['1', '0'], ['0', '1']]);

  const parsed: Matrix = cells.map((r, i) =>
    r.map((c, j) => {
      const v = parseNumber(c);
      return v === null ? IDENTITY[i][j] : v;
    }),
  );
  const map = (pt: number[]): [number, number] => {
    const [x, y] = applyToVector(parsed, pt);
    return [x, y];
  };
  const mapGoal = (pt: number[]): [number, number] => {
    const [x, y] = applyToVector(goal, pt);
    return [x, y];
  };
  const set = (i: number, j: number, v: string) =>
    setCells((prev) => prev.map((r, ri) => r.map((c, ci) => (ri === i && ci === j ? v : c))));

  return (
    <ExerciseFrame
      prompt={prompt}
      hint={hint}
      status={ex.status}
      gained={ex.gained}
      onCheck={() => ex.submit(checkMatrix(cells, goal))}
    >
      <div style={{ display: 'grid', gap: '0.8rem' }}>
        <div className="matrix-grid" style={{ gridTemplateColumns: 'repeat(2, auto)' }}>
          {cells.map((row, i) =>
            row.map((c, j) => (
              <input
                key={`${i}-${j}`}
                type="text"
                aria-label={`Baris ${i + 1} kolom ${j + 1}`}
                value={c}
                disabled={ex.solved}
                onChange={(e) => set(i, j, e.target.value)}
              />
            )),
          )}
        </div>
        <div className="mafs-wrap">
          <Mafs height={340} pan={false} zoom={false} viewBox={{ x: [-4, 4], y: [-4, 4] }}>
            <Coordinates.Cartesian />
            {RANGE.map((k) => (
              <Line.Segment key={`v${k}`} point1={map([k, -3])} point2={map([k, 3])} color="#ff8a3d" opacity={0.35} />
            ))}
            {RANGE.map((k) => (
              <Line.Segment key={`h${k}`} point1={map([-3, k])} point2={map([3, k])} color="#ff8a3d" opacity={0.35} />
            ))}
            <Polygon points={SQUARE.map(mapGoal)} color="#2bb5a0" fillOpacity={0} strokeStyle="dashed" />
            <Polygon points={SQUARE.map(map)} color="#ff8a3d" fillOpacity={0.25} />
            <Vector tip={map([1, 0])} color="#d63c41" />
            <Vector tip={map([0, 1])} color="#2563eb" />
          </Mafs>
        </div>
        <p className="muted">Kotak jingga adalah bayangan kotak satuan. Kotak putus-putus hijau adalah sasarannya.</p>
      </div>
    </ExerciseFrame>
  );
}
```

- [ ] **Step 3: Buat `EigenExercise.tsx`**

```tsx
import { Coordinates, Line, Mafs, Vector, useMovablePoint } from 'mafs';
import 'mafs/core.css';
import 'mafs/font.css';
import { applyToVector, type Matrix } from '../../lib/matrix';
import ExerciseFrame from './ExerciseFrame';
import { useExercise } from './useExercise';

interface Props {
  id: string;
  prompt: string;
  /** Matriks 2x2 yang akan dicari vektor eigennya. */
  matrix: Matrix;
  hint?: string;
}

const R = 2;
const onCircle = ([x, y]: [number, number]): [number, number] => {
  const n = Math.hypot(x, y) || 1;
  return [(R * x) / n, (R * y) / n];
};
/** Batas sin(sudut) antara v dan Av agar dianggap sejajar. */
const ALIGN = 0.06;

/** Seret vektor v mengelilingi lingkaran sampai Av sejajar dengan v. Saat itu v adalah vektor eigen. */
export default function EigenExercise({ id, prompt, matrix, hint }: Props) {
  const ex = useExercise(id);
  const v = useMovablePoint([1.4, 1.4], { constrain: onCircle, color: '#2563eb' });
  const [ax, ay] = applyToVector(matrix, [v.x, v.y]);
  const lenA = Math.hypot(ax, ay);
  const sin = lenA === 0 ? 0 : (v.x * ay - v.y * ax) / (R * lenA);
  const aligned = Math.abs(sin) < ALIGN;
  const lambda = (v.x * ax + v.y * ay) / (R * R);

  return (
    <ExerciseFrame
      prompt={prompt}
      hint={hint}
      status={ex.status}
      gained={ex.gained}
      onCheck={() => ex.submit(aligned ? 'correct' : 'wrong')}
    >
      <div className="mafs-wrap">
        <Mafs height={340} pan={false} zoom={false} viewBox={{ x: [-6, 6], y: [-6, 6] }}>
          <Coordinates.Cartesian />
          {aligned && <Line.ThroughPoints point1={[0, 0]} point2={[v.x, v.y]} color="#1f9d63" opacity={0.5} />}
          <Vector tip={[v.x, v.y]} color="#2563eb" />
          <Vector tip={[ax, ay]} color="#ff8a3d" />
          {v.element}
        </Mafs>
      </div>
      <p className="readout">
        {aligned
          ? `Av sejajar dengan v! Faktor skalanya λ ≈ ${lambda.toFixed(2)}`
          : 'Biru: v. Jingga: Av. Geser v sampai keduanya segaris.'}
      </p>
    </ExerciseFrame>
  );
}
```

- [ ] **Step 4: Cek tipe**

Run: `npm run check`
Expected: `0 errors`. Bila Mafs melaporkan perbedaan tipe prop, periksa `node_modules/mafs/build/index.d.ts` untuk nama prop yang benar. Versi yang diuji: `mafs@0.21.0`.

- [ ] **Step 5: Commit**

```bash
git add src/components/exercises
git commit -m "feat: add vector, transform, and eigen visual exercises"
```

---

### Task 9: Halaman pelajaran dan pelajaran contoh 1.1

**Branch:** `feat/lesson-page`

**Files:**
- Create: `src/components/lesson/Step.astro`
- Create: `src/components/lesson/NumberExercise.astro`, `MatrixExercise.astro`, `ChoiceExercise.astro`, `RowOpExercise.astro`, `VectorPlayground.astro`, `TransformExercise.astro`, `EigenExercise.astro`
- Create: `src/components/lesson/index.ts`
- Create: `src/scripts/lessonShell.ts`
- Create: `src/pages/belajar/[bab]/[slug].astro`
- Create: `src/content/lessons/bab-1-matriks/01-apa-itu-matriks.mdx`

**Interfaces:**
- Consumes: semua komponen latihan (Task 6 sampai 8); `curriculum`, `lessonHref`, `nextLessonAfter` (Task 4); `progress` (Task 4); `Layout`, `VektorFace` (Task 5).
- Produces untuk penulis konten: komponen yang bisa dipakai di MDX **tanpa import**: `<Step ex="id">`, `<NumberExercise>`, `<MatrixExercise>`, `<ChoiceExercise>`, `<RowOpExercise>`, `<VectorPlayground>`, `<TransformExercise>`, `<EigenExercise>`.
  - `<Step>` tanpa `ex` adalah langkah bacaan biasa. `<Step ex="1.1-q1">` mengunci tombol "Lanjut" sampai latihan ber-`id="1.1-q1"` dijawab benar.
  - Halaman otomatis dibuat untuk setiap pelajaran di `curriculum.ts` yang file MDX-nya ada di `src/content/lessons/<id-bab>/<slug>.mdx`.
  - Menambahkan `?buka` di URL melewati penguncian bab (untuk menguji pelajaran).

- [ ] **Step 1: Buat `Step.astro`**

```astro
---
interface Props {
  /** Id latihan yang harus dijawab benar sebelum tombol "Lanjut" aktif. Kosongkan bila langkah ini hanya bacaan. */
  ex?: string;
}
const { ex } = Astro.props;
---

<section class="step" data-step data-ex={ex}>
  <slot />
  <div class="step-nav">
    <button type="button" class="btn btn-primary" data-next>Lanjut</button>
  </div>
</section>
```

- [ ] **Step 2: Buat tujuh pembungkus latihan**

Pembungkus ini memungkinkan MDX memakai komponen latihan tanpa `import` dan tanpa menulis `client:load`.

`src/components/lesson/NumberExercise.astro`:

```astro
---
import type { ComponentProps } from 'astro/types';
import Island from '../exercises/NumberExercise';

type Props = ComponentProps<typeof Island>;
const props = Astro.props;
---

<Island client:load {...props} />
```

`src/components/lesson/MatrixExercise.astro`:

```astro
---
import type { ComponentProps } from 'astro/types';
import Island from '../exercises/MatrixExercise';

type Props = ComponentProps<typeof Island>;
const props = Astro.props;
---

<Island client:load {...props} />
```

`src/components/lesson/ChoiceExercise.astro`:

```astro
---
import type { ComponentProps } from 'astro/types';
import Island from '../exercises/ChoiceExercise';

type Props = ComponentProps<typeof Island>;
const props = Astro.props;
---

<Island client:load {...props} />
```

`src/components/lesson/RowOpExercise.astro`:

```astro
---
import type { ComponentProps } from 'astro/types';
import Island from '../exercises/RowOpExercise';

type Props = ComponentProps<typeof Island>;
const props = Astro.props;
---

<Island client:load {...props} />
```

`src/components/lesson/VectorPlayground.astro`:

```astro
---
import type { ComponentProps } from 'astro/types';
import Island from '../exercises/VectorPlayground';

type Props = ComponentProps<typeof Island>;
const props = Astro.props;
---

<!-- Mafs butuh ukuran layar, jadi hanya dirender di browser. -->
<Island client:only="react" {...props} />
```

`src/components/lesson/TransformExercise.astro`:

```astro
---
import type { ComponentProps } from 'astro/types';
import Island from '../exercises/TransformExercise';

type Props = ComponentProps<typeof Island>;
const props = Astro.props;
---

<!-- Mafs butuh ukuran layar, jadi hanya dirender di browser. -->
<Island client:only="react" {...props} />
```

`src/components/lesson/EigenExercise.astro`:

```astro
---
import type { ComponentProps } from 'astro/types';
import Island from '../exercises/EigenExercise';

type Props = ComponentProps<typeof Island>;
const props = Astro.props;
---

<!-- Mafs butuh ukuran layar, jadi hanya dirender di browser. -->
<Island client:only="react" {...props} />
```

- [ ] **Step 3: Buat `src/components/lesson/index.ts`**

```ts
import Step from './Step.astro';
import NumberExercise from './NumberExercise.astro';
import MatrixExercise from './MatrixExercise.astro';
import ChoiceExercise from './ChoiceExercise.astro';
import RowOpExercise from './RowOpExercise.astro';
import VectorPlayground from './VectorPlayground.astro';
import TransformExercise from './TransformExercise.astro';
import EigenExercise from './EigenExercise.astro';

/** Komponen yang bisa dipakai langsung di file MDX pelajaran tanpa import. */
export const lessonComponents = {
  Step,
  NumberExercise,
  MatrixExercise,
  ChoiceExercise,
  RowOpExercise,
  VectorPlayground,
  TransformExercise,
  EigenExercise,
};
```

- [ ] **Step 4: Buat `src/scripts/lessonShell.ts`**

```ts
import { progress } from '../lib/progressClient';

/**
 * Mengatur jalannya satu pelajaran di browser: menampilkan langkah satu per satu,
 * mengunci tombol "Lanjut" sampai latihan langkah itu benar, dan menandai pelajaran selesai.
 */
const root = document.querySelector<HTMLElement>('[data-lesson]');
if (root) init(root);

function init(root: HTMLElement): void {
  document.documentElement.classList.add('js');

  const lessonId = root.dataset.lesson ?? '';
  const stepsBox = root.querySelector<HTMLElement>('#steps')!;
  const lockedPanel = root.querySelector<HTMLElement>('#locked')!;
  const completePanel = root.querySelector<HTMLElement>('#complete')!;
  const awardLine = root.querySelector<HTMLElement>('#award')!;
  const steps = [...stepsBox.querySelectorAll<HTMLElement>('[data-step]')];
  const last = steps.length - 1;
  // ?buka di URL melewati penguncian bab (untuk penulis konten yang menguji pelajaran).
  const bypass = new URLSearchParams(location.search).has('buka');

  if (!bypass && !progress.isLessonUnlocked(lessonId)) {
    stepsBox.hidden = true;
    lockedPanel.hidden = false;
    return;
  }

  const stepDone = (el: HTMLElement): boolean =>
    !el.dataset.ex || Boolean(progress.getState().steps[el.dataset.ex]);
  const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let current = 0;

  function render(): void {
    const complete = progress.isLessonDone(lessonId);
    steps.forEach((el, i) => {
      el.hidden = !(complete || i <= current);
      const btn = el.querySelector<HTMLButtonElement>('[data-next]');
      if (!btn) return;
      btn.hidden = complete || i !== current;
      btn.textContent = i === last ? 'Selesai' : 'Lanjut';
      btn.disabled = !stepDone(el);
    });
    completePanel.hidden = !complete;
  }

  stepsBox.addEventListener('click', (e) => {
    if (!(e.target as HTMLElement).closest('[data-next]')) return;
    if (current < last) {
      current += 1;
      render();
      steps[current].scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
      return;
    }
    const award = progress.completeLesson(lessonId);
    awardLine.textContent =
      award.xp > 0
        ? `Bab selesai! Bonus +${award.xp} XP dan lencana baru. Cek di profil.`
        : 'Pelajaran selesai. Lanjut terus!';
    render();
    completePanel.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'center' });
  });

  progress.subscribe(render);
  render();
}
```

- [ ] **Step 5: Buat halaman pelajaran `src/pages/belajar/[bab]/[slug].astro`**

```astro
---
import Layout from '../../../layouts/Layout.astro';
import VektorFace from '../../../components/VektorFace';
import { curriculum, lessonHref, nextLessonAfter } from '../../../lib/curriculum';
import { lessonComponents } from '../../../components/lesson';

export function getStaticPaths() {
  const modules = import.meta.glob('/src/content/lessons/**/*.mdx', { eager: true }) as Record<
    string,
    { Content: any }
  >;
  return curriculum.flatMap((chapter, ci) =>
    chapter.lessons.flatMap((lesson) => {
      const mod = modules[`/src/content/lessons/${chapter.id}/${lesson.slug}.mdx`];
      if (!mod) return []; // pelajaran yang belum ditulis tidak dibuatkan halaman
      return [
        {
          params: { bab: chapter.id, slug: lesson.slug },
          props: { chapter, chapterNumber: ci + 1, lesson, Content: mod.Content },
        },
      ];
    }),
  );
}

const { chapter, chapterNumber, lesson, Content } = Astro.props;
const next = nextLessonAfter(lesson.id);
const nextHref = next ? lessonHref(next.chapter, next.lesson) : '/peta/';
const nextLabel = next ? `Lanjut ke ${next.lesson.id} ${next.lesson.title}` : 'Kembali ke peta materi';
---

<Layout title={`${lesson.id} ${lesson.title}`}>
  <div data-lesson={lesson.id}>
    <div class="lesson-head">
      <a href="/peta/">← Peta Materi</a>
      <p class="muted">Bab {chapterNumber}. {chapter.title}</p>
      <h1>{lesson.id} {lesson.title}</h1>
    </div>

    <div id="locked" class="card lesson-panel" hidden>
      <VektorFace client:load mood="bingung" size={100} />
      <p>Pelajaran ini masih terkunci. Selesaikan pelajaran sebelumnya dulu ya.</p>
      <a class="btn btn-primary" href="/peta/">Buka peta materi</a>
    </div>

    <div id="steps">
      <Content components={lessonComponents} />
    </div>

    <div id="complete" class="card lesson-panel" hidden>
      <VektorFace client:load mood="senang" size={110} />
      <h2>Pelajaran selesai!</h2>
      <p id="award"></p>
      <a class="btn btn-primary" href={nextHref}>{nextLabel}</a>
    </div>
  </div>

  <script>
    import '../../../scripts/lessonShell';
  </script>
</Layout>
```

- [ ] **Step 6: Tulis pelajaran contoh 1.1**

Ini sekaligus contoh gaya untuk semua pelajaran berikutnya: langkah pendek, rumus dengan `$...$` atau `$$...$$`, latihan di langkah ber-`ex`, dan ringkasan di akhir.

`src/content/lessons/bab-1-matriks/01-apa-itu-matriks.mdx`:

```mdx
---
title: Apa itu matriks?
---

<Step>

## Matriks itu tabel angka

Matriks adalah angka-angka yang disusun dalam **baris** dan **kolom**, lalu diapit kurung siku. Bayangkan tabel nilai: tiap baris satu mahasiswa, tiap kolom satu mata kuliah.

$$
A = \begin{bmatrix} 2 & 5 & 1 \ 0 & -3 & 7 \end{bmatrix}
$$

Matriks $A$ di atas punya 2 baris dan 3 kolom. Angka di dalamnya disebut **entri** (atau elemen).

</Step>

<Step ex="1.1-q1">

## Ordo: ukuran matriks

Ukuran matriks ditulis **banyak baris × banyak kolom** dan disebut **ordo**. Baris dulu, baru kolom. Urutan ini akan terus dipakai di seluruh materi.

Matriks $A$ tadi berordo $2 \times 3$.

<ChoiceExercise
  id="1.1-q1"
  prompt="Matriks $B$ punya 4 baris dan 1 kolom. Berapa ordonya?"
  options={["$1 \times 4$", "$4 \times 1$", "$4 \times 4$", "$5$"]}
  correct={1}
  hint="Sebut baris dulu, baru kolom."
/>

</Step>

<Step ex="1.1-q2">

## Menunjuk satu entri

Entri di baris ke-$i$ dan kolom ke-$j$ ditulis $a_{ij}$. Misalnya $a_{12}$ ada di baris 1, kolom 2.

Pada $A$ di atas, $a_{12} = 5$ dan $a_{21} = 0$.

<NumberExercise
  id="1.1-q2"
  prompt="Untuk $A = \begin{bmatrix} 2 & 5 & 1 \ 0 & -3 & 7 \end{bmatrix}$, berapa nilai $a_{23}$?"
  answer={7}
  hint="Baris ke-2, kolom ke-3."
/>

</Step>

<Step ex="1.1-q3">

## Berapa banyak entri?

Matriks berordo $m \times n$ punya $m \cdot n$ entri, karena ada $m$ baris dan tiap baris berisi $n$ entri. Matriks dengan $m = n$ disebut **matriks persegi**.

<NumberExercise
  id="1.1-q3"
  prompt="Berapa banyak entri pada matriks berordo $4 \times 5$?"
  answer={20}
/>

</Step>

<Step>

## Ringkasan

- Matriks = tabel angka berbaris dan berkolom.
- Ordo $m \times n$ artinya $m$ baris dan $n$ kolom.
- $a_{ij}$ = entri di baris $i$, kolom $j$.
- Matriks persegi: banyak baris sama dengan banyak kolom.

Berikutnya: cara menjumlahkan matriks dan mengalikannya dengan bilangan.

</Step>
```

- [ ] **Step 7: Build**

Run: `npm run build`
Expected: `4 page(s) built`, termasuk `/belajar/bab-1-matriks/01-apa-itu-matriks/index.html`, tanpa error.

- [ ] **Step 8: Uji tempat semua jenis latihan dengan pelajaran sementara**

Buat empat file sementara berikut. **Jangan di-commit**; dihapus di Step 10.

`src/content/lessons/bab-2-obe-invers/01-obe-eselon.mdx`:

```mdx
---
title: OBE dan bentuk eselon
---

<Step ex="2.1-q1">

## Uji stepper

<RowOpExercise
  id="2.1-q1"
  prompt="Ubah matriks ini ke **bentuk eselon baris** dengan OBE."
  start={[[2, 4], [1, 3]]}
  goal="ref"
  hint="Kalikan baris 1 dengan 1/2, lalu kurangi baris 2 dengan baris 1."
/>

</Step>
```

`src/content/lessons/bab-5-vektor/01-vektor-operasi.mdx`:

```mdx
---
title: Vektor
---

<Step ex="5.1-q1">

## Uji vektor

<VectorPlayground
  id="5.1-q1"
  prompt="Geser ujung vektor $v$ ke titik hijau $(3, 2)$."
  initial={[1, 1]}
  goal={{ kind: "near", point: [3, 2] }}
/>

</Step>
```

`src/content/lessons/bab-6-eigen/01-konsep-eigen.mdx`:

```mdx
---
title: Konsep eigen
---

<Step ex="6.1-q1">

## Uji eigen

<EigenExercise
  id="6.1-q1"
  prompt="Seret $v$ sampai $Av$ sejajar dengan $v$."
  matrix={[[3, 1], [0, 2]]}
/>

</Step>
```

`src/content/lessons/bab-7-transformasi/01-definisi-matriks-standar.mdx`:

```mdx
---
title: Definisi
---

<Step ex="7.1-q1">

## Uji transformasi

<TransformExercise
  id="7.1-q1"
  prompt="Buat matriks yang memutar bidang 90° berlawanan arah jarum jam."
  goal={[[0, -1], [1, 0]]}
/>

</Step>
```

- [ ] **Step 9: Periksa di browser**

Run: `npm run dev`, lalu periksa satu per satu di `http://localhost:4321`:

1. `/belajar/bab-1-matriks/01-apa-itu-matriks/`: hanya langkah 1 yang terlihat. Klik "Lanjut": langkah 2 muncul dengan pilihan ganda, dan tombol "Lanjut" di langkah itu **nonaktif**. Pilih `$1 \times 4$` lalu "Periksa": muncul "Belum tepat, coba lagi.". Pilih `$4 \times 1$` lalu "Periksa": muncul "Benar! +10 XP" (+10 karena bukan percobaan pertama), tombol "Lanjut" aktif, dan header berubah menjadi ⭐ 10 🔥 1. Selesaikan sampai tombol "Selesai": panel "Pelajaran selesai!" muncul.
2. Di DevTools, `localStorage.getItem('bal:v1')` berisi JSON dengan `xp`, `steps`, dan `lessons`.
3. `/belajar/bab-2-obe-invers/01-obe-eselon/` **tanpa** `?buka`: muncul panel terkunci dengan rubah bingung. Dengan `?buka`: stepper tampil. Pilih operasi "Kalikan satu baris", baris `1`, pengali `1/2`, "Terapkan"; lalu "Tambah kelipatan baris lain", baris `2`, dengan baris `1`, pengali `-1`, "Terapkan". Matriks menjadi `1 2 / 0 1` dan muncul "Benar! +15 XP".
4. `/belajar/bab-5-vektor/01-vektor-operasi/?buka`: grafik Mafs tampil, titik jingga bisa digeser, readout `v = (x, y)` ikut berubah. Geser ke titik hijau `(3, 2)`, klik "Periksa": "Benar!".
5. `/belajar/bab-6-eigen/01-konsep-eigen/?buka`: dua panah (biru v, jingga Av). Seret v sampai segaris dengan Av: garis hijau dan teks "Av sejajar dengan v!" muncul.
6. `/belajar/bab-7-transformasi/01-definisi-matriks-standar/?buka`: ketik `0`, `-1`, `1`, `0` pada empat kotak, klik "Periksa": "Benar!".
7. Konsol browser tidak menampilkan error merah di semua halaman di atas.

- [ ] **Step 10: Hapus pelajaran sementara dan commit**

```bash
rm src/content/lessons/bab-2-obe-invers/01-obe-eselon.mdx
rm src/content/lessons/bab-5-vektor/01-vektor-operasi.mdx
rm src/content/lessons/bab-6-eigen/01-konsep-eigen.mdx
rm src/content/lessons/bab-7-transformasi/01-definisi-matriks-standar.mdx
git add src
git commit -m "feat: add lesson page, step gating, and lesson 1.1"
```

Bersihkan juga progres uji di browser: `localStorage.removeItem('bal:v1')` lalu muat ulang.

---

## Prosedur menulis satu pelajaran

Dipakai oleh Task 10 sampai 16. Tiap pelajaran mengikuti langkah yang sama.

Peta nama file slide di `D:\1_Kuliah\Semester_3\AljabarLinear\0_Materi`:

| Kode | File |
|---|---|
| P1 | `Slide_Kuliah_ALE_Pert_1-210825.pdf` |
| P2 | `Slide Kuliah ALE Pert 2-070923.pdf` |
| P3 | `Slide Kuliah ALE Pert 3-15092022.pdf` |
| P4 | `SLIDE PERTEMUAN KE-4.pdf` |
| P5 | `SLIDE PERTEMUAN KELIMA.pdf` |
| P7 | `SLIDE PERTEMUAN KETUJUH.pdf` |
| P14 | `Slide Kuliah ALE Pert 14-011222.pdf` |
| P15 | `Slide Kuliah ALE Pert 15-08122022.pdf` |

- [ ] **Langkah A: Baca slide sumber.** Ekstrak teksnya per file dan baca bagian yang relevan:

```bash
pdftotext -layout "D:/1_Kuliah/Semester_3/AljabarLinear/0_Materi/<file>.pdf" - | head -300
```

Hasil ekstraksi tidak membawa rumus dengan baik. Buka PDF-nya bila ragu dengan sebuah rumus atau contoh.

- [ ] **Langkah B: Tulis file MDX** di `src/content/lessons/<id-bab>/<slug>.mdx` (path tertulis di tiap pelajaran) dengan struktur seperti pelajaran 1.1:
  - Frontmatter `title: <judul pelajaran>`.
  - 5 sampai 8 blok `<Step>`. Langkah bacaan tanpa `ex`; langkah latihan memakai `<Step ex="<id>">` dengan komponen latihan ber-`id` yang sama di dalamnya.
  - Penjelasan ditulis ulang dengan kata-kata sendiri, singkat (3 sampai 8 kalimat per langkah), bahasa Indonesia, memakai rumus `$...$` atau `$$...$$`. Bukan salinan kalimat slide.
  - Langkah terakhir adalah "Ringkasan" berisi daftar poin.
  - **Salin blok latihan dari rencana ini apa adanya.** Jawabannya sudah dihitung dan diperiksa dengan pustaka matriks.

- [ ] **Langkah C: Perhatikan aturan penulisan MDX.**
  - Di atribut teks biasa (`prompt="..."`), tulis LaTeX apa adanya: `\begin{bmatrix}1&2\\3&4\end{bmatrix}`.
  - Di dalam ekspresi JavaScript seperti `options={["..."]}`, gandakan garis miring terbalik: `"$1 \\times 4$"`, `"\\begin{bmatrix}1&2\\\\3&-1\\end{bmatrix}"`.
  - Di luar rumus, jangan menulis `{` atau `<` mentah di teks biasa. Bila build gagal dengan pesan `Unexpected character`, pindahkan rumus bermasalah ke blok `$$ ... $$`.
  - Beri baris kosong antara tag `<Step>` / `</Step>` dan teks di dalamnya, agar Markdown di dalam blok dikenali.

- [ ] **Langkah D: Build.** `npm run build`. Expected: jumlah halaman bertambah satu per pelajaran baru, tanpa error.

- [ ] **Langkah E: Uji di browser.** `npm run dev`, buka `/belajar/<id-bab>/<slug>/?buka`. Klik semua langkah, jawab semua latihan dengan benar, dan pastikan satu jawaban salah menampilkan "Belum tepat, coba lagi.". Rumus tidak boleh tampil sebagai teks merah (itu tanda LaTeX salah).

- [ ] **Langkah F: Commit** satu pelajaran per commit: `git add src/content && git commit -m "feat(konten): pelajaran <id> <judul>"`. Setelah semua pelajaran satu bab selesai, buka satu PR untuk bab itu.

---

### Task 10: Bab 1, pelajaran 1.2 sampai 1.4

**Branch:** `feat/konten-bab-1`

**Files:**
- Create: `src/content/lessons/bab-1-matriks/02-jumlah-dan-skalar.mdx`
- Create: `src/content/lessons/bab-1-matriks/03-perkalian-matriks.mdx`
- Create: `src/content/lessons/bab-1-matriks/04-transpos-matriks-khusus.mdx`

Pelajaran 1.1 sudah ada (Task 9). Ikuti **Prosedur menulis satu pelajaran**.

**1.2 Penjumlahan dan perkalian skalar** (sumber: P1, bagian operasi-operasi matriks).
Poin: penjumlahan hanya untuk matriks berordo sama (jumlahkan entri seletak); perkalian skalar mengalikan setiap entri; sifat dasar $A+B=B+A$. Langkah: 1 bacaan penjumlahan, 2 `1.2-q1`, 3 bacaan perkalian skalar, 4 `1.2-q2`, 5 `1.2-q3`, 6 ringkasan.

```mdx
<MatrixExercise
  id="1.2-q1"
  prompt="Hitung $A+B$ dengan $A=\begin{bmatrix}1&2\\3&4\end{bmatrix}$ dan $B=\begin{bmatrix}5&0\\-1&2\end{bmatrix}$."
  answer={[[6, 2], [2, 6]]}
  hint="Jumlahkan entri yang letaknya sama."
/>

<MatrixExercise
  id="1.2-q2"
  prompt="Hitung $3A$ dengan $A=\begin{bmatrix}1&-2\\0&4\end{bmatrix}$."
  answer={[[3, -6], [0, 12]]}
  hint="Kalikan setiap entri dengan 3."
/>

<ChoiceExercise
  id="1.2-q3"
  prompt="Bisakah matriks berordo $2 \times 3$ dijumlahkan dengan matriks berordo $3 \times 2$?"
  options={["Bisa, hasilnya berordo $3 \\times 3$", "Tidak bisa, karena ordonya harus sama", "Bisa, hasilnya berordo $2 \\times 2$"]}
  correct={1}
/>
```

**1.3 Perkalian matriks** (sumber: P1 dan P2, perkalian matriks).
Poin: $AB$ terdefinisi bila banyak kolom $A$ sama dengan banyak baris $B$; ordo hasilnya baris $A$ × kolom $B$; entri $(i,j)$ = baris $i$ dari $A$ dikali kolom $j$ dari $B$ (jumlah hasil kali pasangan); perkalian matriks **tidak komutatif** (beri contoh $AB \ne BA$ memakai matriks pada `1.3-q2` dan kebalikannya). Langkah: 1 bacaan syarat dan ordo, 2 `1.3-q3`, 3 bacaan cara menghitung satu entri, 4 `1.3-q1`, 5 bacaan hitung seluruh hasil dan tidak komutatif, 6 `1.3-q2`, 7 ringkasan.

```mdx
<NumberExercise
  id="1.3-q1"
  prompt="Untuk $A=\begin{bmatrix}1&2\\3&4\end{bmatrix}$ dan $B=\begin{bmatrix}5&6\\7&8\end{bmatrix}$, berapa entri baris 1 kolom 1 dari $AB$?"
  answer={19}
  hint="Baris 1 dari A dikali kolom 1 dari B: 1·5 + 2·7."
/>

<MatrixExercise
  id="1.3-q2"
  prompt="Hitung $AB$ dengan $A=\begin{bmatrix}1&2\\3&4\end{bmatrix}$ dan $B=\begin{bmatrix}0&1\\1&0\end{bmatrix}$."
  answer={[[2, 1], [4, 3]]}
/>

<ChoiceExercise
  id="1.3-q3"
  prompt="$A$ berordo $2 \times 3$ dan $B$ berordo $3 \times 4$. Berapa ordo $AB$?"
  options={["$2 \\times 4$", "$3 \\times 3$", "$4 \\times 2$", "$AB$ tidak terdefinisi"]}
  correct={0}
  hint="Hasilnya: baris dari A, kolom dari B."
/>
```

**1.4 Transpos dan matriks khusus** (sumber: P1 dan P2).
Poin: $A^T$ menukar baris dan kolom (ordo $m \times n$ menjadi $n \times m$); matriks simetri ($A^T=A$); diagonal utama; jejak (jumlah entri diagonal utama) sebagai istilah tambahan. Langkah: 1 bacaan transpos, 2 `1.4-q1`, 3 bacaan matriks simetri, 4 `1.4-q2`, 5 bacaan diagonal utama, 6 `1.4-q3`, 7 ringkasan.

```mdx
<MatrixExercise
  id="1.4-q1"
  prompt="Tentukan $A^T$ untuk $A=\begin{bmatrix}1&2&3\\4&5&6\end{bmatrix}$."
  answer={[[1, 4], [2, 5], [3, 6]]}
  hint="Baris pertama A menjadi kolom pertama."
/>

<ChoiceExercise
  id="1.4-q2"
  prompt="Matriks persegi $A$ disebut simetri bila..."
  options={["$A^T = A$", "$A^T = -A$", "$A^T = A^{-1}$", "$A^2 = A$"]}
  correct={0}
/>

<NumberExercise
  id="1.4-q3"
  prompt="Jumlahkan entri diagonal utama dari $\begin{bmatrix}2&1&0\\5&3&4\\7&8&9\end{bmatrix}$."
  answer={14}
  hint="Diagonal utama: 2, 3, 9."
/>
```

- [ ] **Step 1: Tulis ketiga pelajaran** mengikuti Langkah A sampai F pada prosedur. Satu commit per pelajaran.
- [ ] **Step 2: Uji alur bab di browser.** Tanpa `?buka`, kerjakan 1.1 sampai 1.4 berurutan. Setelah 1.4 selesai harus muncul pesan "Bab selesai! Bonus +50 XP dan lencana baru", `/peta/` menunjukkan Bab 1 ✅, Bab 2 terbuka, dan `/profil/` menampilkan lencana 🧮 "Matriks dan Operasinya". Bersihkan progres uji (`localStorage.removeItem('bal:v1')`).
- [ ] **Step 3: Push dan buka PR** sesuai Alur Git.

---

### Task 11: Bab 2, pelajaran 2.1 sampai 2.3

**Branch:** `feat/konten-bab-2`

**Files:**
- Create: `src/content/lessons/bab-2-obe-invers/01-obe-eselon.mdx`
- Create: `src/content/lessons/bab-2-obe-invers/02-eselon-tereduksi.mdx`
- Create: `src/content/lessons/bab-2-obe-invers/03-invers-matriks.mdx`

Ikuti **Prosedur menulis satu pelajaran**. Sumber semua pelajaran bab ini: P2 (bentuk eselon dan tereduksi, invers matriks).

**2.1 OBE dan bentuk eselon.**
Poin: tiga OBE (tukar dua baris, kalikan satu baris dengan skalar bukan nol, tambahkan kelipatan satu baris ke baris lain); ciri bentuk eselon baris (1 utama, bergeser ke kanan, baris nol di bawah); cara kerja stepper (nomor baris mulai dari 1). Langkah: 1 bacaan tiga OBE, 2 `2.1-q2`, 3 bacaan bentuk eselon, 4 `2.1-q1`, 5 bacaan menukar baris, 6 `2.1-q3`, 7 ringkasan.

```mdx
<RowOpExercise
  id="2.1-q1"
  prompt="Ubah matriks ini ke **bentuk eselon baris** dengan OBE."
  start={[[2, 4], [1, 3]]}
  goal="ref"
  hint="Kalikan baris 1 dengan 1/2, lalu kurangi baris 2 dengan baris 1."
/>

<ChoiceExercise
  id="2.1-q2"
  prompt="Manakah yang **bukan** operasi baris elementer?"
  options={["Menukar dua baris", "Mengalikan sebuah baris dengan 0", "Menambah kelipatan satu baris ke baris lain", "Mengalikan sebuah baris dengan $-2$"]}
  correct={1}
  hint="Satu operasi akan membuat informasi baris itu hilang."
/>

<RowOpExercise
  id="2.1-q3"
  prompt="Ubah ke bentuk eselon baris. Entri kiri atas masih 0, jadi ada satu langkah penukaran dulu."
  start={[[0, 2, 4], [1, 1, 1]]}
  goal="ref"
  hint="Tukar baris 1 dan 2, lalu kalikan baris 2 dengan 1/2."
/>
```

**2.2 Eselon tereduksi.**
Poin: eselon tereduksi = eselon + nol di atas dan di bawah setiap 1 utama; dari eselon ke tereduksi dengan menghapus entri di atas 1 utama; matriks eselon tereduksi itu unik. Langkah: 1 bacaan definisi, 2 `2.2-q2`, 3 bacaan cara mereduksi, 4 `2.2-q1`, 5 `2.2-q3`, 6 ringkasan.

```mdx
<RowOpExercise
  id="2.2-q1"
  prompt="Matriks ini sudah eselon. Ubah ke **eselon baris tereduksi**."
  start={[[1, 2, 3], [0, 1, 4]]}
  goal="rref"
  hint="Kurangi baris 1 dengan 2 kali baris 2."
/>

<ChoiceExercise
  id="2.2-q2"
  prompt="Matriks $\begin{bmatrix}1&2\\0&1\end{bmatrix}$ berbentuk..."
  options={["Eselon baris, tetapi bukan eselon baris tereduksi", "Eselon baris tereduksi", "Bukan bentuk eselon"]}
  correct={0}
  hint="Lihat kolom 2: ada angka selain 1 utamanya?"
/>

<RowOpExercise
  id="2.2-q3"
  prompt="Ubah ke **eselon baris tereduksi**."
  start={[[2, 4, 2], [1, 3, 0]]}
  goal="rref"
  hint="Mulai dengan baris 1 dikali 1/2."
/>
```

**2.3 Invers matriks.**
Poin: $A^{-1}$ memenuhi $AA^{-1}=A^{-1}A=I$; hanya matriks persegi yang bisa punya invers; cara mencari: ubah $[A \mid I]$ menjadi $[I \mid A^{-1}]$ dengan OBE; bila bagian kiri tidak bisa menjadi $I$, matriks tidak punya invers. Langkah: 1 bacaan definisi, 2 `2.3-q3`, 3 bacaan cara $[A \mid I]$, 4 `2.3-q2`, 5 `2.3-q1`, 6 ringkasan.

```mdx
<MatrixExercise
  id="2.3-q1"
  prompt="Tentukan $A^{-1}$ untuk $A=\begin{bmatrix}2&1\\5&3\end{bmatrix}$."
  answer={[[3, -1], [-5, 2]]}
  hint="Untuk matriks 2x2 dengan determinan 1: tukar entri diagonal utama dan ubah tanda entri lainnya."
/>

<RowOpExercise
  id="2.3-q2"
  prompt="Cari invers $\begin{bmatrix}1&2\\3&7\end{bmatrix}$: ubah $[A \mid I]$ ini menjadi $[I \mid A^{-1}]$ (eselon baris tereduksi)."
  start={[[1, 2, 1, 0], [3, 7, 0, 1]]}
  goal="rref"
  augmented
  hint="Kurangi baris 2 dengan 3 kali baris 1, lalu kurangi baris 1 dengan 2 kali baris 2."
/>

<ChoiceExercise
  id="2.3-q3"
  prompt="Apakah $\begin{bmatrix}1&2\\2&4\end{bmatrix}$ punya invers?"
  options={["Ya", "Tidak, karena baris keduanya kelipatan baris pertama (determinannya 0)"]}
  correct={1}
/>
```

- [ ] **Step 1: Tulis ketiga pelajaran** mengikuti prosedur. Satu commit per pelajaran.
- [ ] **Step 2: Push dan buka PR** sesuai Alur Git.

---

### Task 12: Bab 3, pelajaran 3.1 sampai 3.4

**Branch:** `feat/konten-bab-3`

**Files:**
- Create: `src/content/lessons/bab-3-spl/01-spl-dan-solusi.mdx`
- Create: `src/content/lessons/bab-3-spl/02-gauss-jordan.mdx`
- Create: `src/content/lessons/bab-3-spl/03-metode-invers.mdx`
- Create: `src/content/lessons/bab-3-spl/04-cramer-kekonsistenan.mdx`

Ikuti **Prosedur menulis satu pelajaran**. Sumber: P4 (SPL, Gauss, Gauss-Jordan) dan P5 (metode invers, Cramer, kekonsistenan).

**3.1 SPL dan solusinya** (P4).
Poin: persamaan linear dan sistemnya; solusi = nilai variabel yang memenuhi semua persamaan; tiga kemungkinan: tepat satu solusi, tak hingga solusi, tidak ada solusi; matriks yang diperbanyak $[A \mid b]$. Langkah: 1 bacaan, 2 `3.1-q1`, 3 bacaan tiga kemungkinan, 4 `3.1-q2`, 5 `3.1-q3`, 6 ringkasan.

```mdx
<NumberExercise
  id="3.1-q1"
  prompt="Dari sistem $x + y = 5$ dan $x - y = 1$, berapa nilai $x$?"
  answer={3}
  hint="Jumlahkan kedua persamaan."
/>

<ChoiceExercise
  id="3.1-q2"
  prompt="Sistem $x + y = 2$ dan $x + y = 3$ memiliki..."
  options={["Tepat satu solusi", "Tak hingga banyak solusi", "Tidak ada solusi"]}
  correct={2}
  hint="Bisakah $x + y$ sekaligus bernilai 2 dan 3?"
/>

<ChoiceExercise
  id="3.1-q3"
  prompt="Sistem $2x + 2y = 4$ dan $x + y = 2$ memiliki..."
  options={["Tepat satu solusi", "Tak hingga banyak solusi", "Tidak ada solusi"]}
  correct={1}
  hint="Bandingkan persamaan pertama dengan dua kali persamaan kedua."
/>
```

**3.2 Gauss dan Gauss-Jordan** (P4).
Poin: tuliskan SPL sebagai $[A \mid b]$; Gauss = OBE sampai eselon baris lalu substitusi mundur; Gauss-Jordan = OBE sampai eselon baris tereduksi lalu solusi terbaca langsung. Pakai contoh $x+y+2z=9$, $2x+4y-3z=1$, $3x+6y-5z=0$ (jawaban $x=1,y=2,z=3$). Langkah: 1 bacaan Gauss dan Gauss-Jordan, 2 `3.2-q3`, 3 bacaan contoh, 4 `3.2-q1`, 5 `3.2-q2`, 6 ringkasan.

```mdx
<RowOpExercise
  id="3.2-q1"
  prompt="Selesaikan SPL $x+y+2z=9$, $2x+4y-3z=1$, $3x+6y-5z=0$ dengan Gauss-Jordan: ubah matriks yang diperbanyak ke eselon baris tereduksi."
  start={[[1, 1, 2, 9], [2, 4, -3, 1], [3, 6, -5, 0]]}
  goal="rref"
  augmented
  hint="Mulai dengan baris 2 dikurangi 2 kali baris 1 dan baris 3 dikurangi 3 kali baris 1."
/>

<NumberExercise
  id="3.2-q2"
  prompt="Hasil eselon tereduksinya adalah $\begin{bmatrix}1&0&0&1\\0&1&0&2\\0&0&1&3\end{bmatrix}$. Berapa nilai $x + y + z$?"
  answer={6}
  hint="Baca x, y, z dari kolom paling kanan."
/>

<ChoiceExercise
  id="3.2-q3"
  prompt="Apa beda metode Gauss dan Gauss-Jordan?"
  options={["Gauss berhenti di bentuk eselon baris lalu memakai substitusi mundur; Gauss-Jordan lanjut sampai eselon baris tereduksi", "Tidak ada bedanya", "Gauss hanya untuk dua variabel"]}
  correct={0}
/>
```

**3.3 Metode invers** (P5).
Poin: $Ax=b$ dengan $A$ persegi dan punya invers memberi $x=A^{-1}b$; kapan metode ini tidak bisa dipakai. Langkah: 1 bacaan, 2 `3.3-q2`, 3 bacaan contoh hitung, 4 `3.3-q1`, 5 ringkasan.

```mdx
<MatrixExercise
  id="3.3-q1"
  prompt="Selesaikan $Ax=b$ dengan $A=\begin{bmatrix}2&1\\5&3\end{bmatrix}$ dan $b=\begin{bmatrix}1\\2\end{bmatrix}$. Gunakan $A^{-1}=\begin{bmatrix}3&-1\\-5&2\end{bmatrix}$. Isi $x$ (dua baris, satu kolom)."
  answer={[[1], [-1]]}
  hint="Hitung $A^{-1}b$."
/>

<ChoiceExercise
  id="3.3-q2"
  prompt="Metode invers $x = A^{-1}b$ dapat dipakai bila..."
  options={["$A$ persegi dan punya invers", "$A$ berukuran sembarang", "$b$ adalah vektor nol"]}
  correct={0}
/>
```

**3.4 Cramer dan kekonsistenan** (P5).
Poin: aturan Cramer $x_i=\det(A_i)/\det(A)$ dengan $A_i$ = $A$ yang kolom ke-$i$-nya diganti $b$, berlaku bila $\det(A)\ne0$; SPL konsisten bila punya paling sedikit satu solusi. Langkah: 1 bacaan Cramer, 2 `3.4-q1`, 3 `3.4-q2`, 4 bacaan kekonsistenan, 5 `3.4-q3`, 6 ringkasan.

```mdx
<NumberExercise
  id="3.4-q1"
  prompt="Dengan aturan Cramer, selesaikan $2x + y = 5$ dan $x + 3y = 10$. Berapa nilai $x$?"
  answer={1}
  hint="$x = \det\begin{bmatrix}5&1\\10&3\end{bmatrix} / \det\begin{bmatrix}2&1\\1&3\end{bmatrix}$."
/>

<NumberExercise
  id="3.4-q2"
  prompt="Untuk SPL yang sama, berapa nilai $y$?"
  answer={3}
  hint="Ganti kolom kedua dengan $b$."
/>

<ChoiceExercise
  id="3.4-q3"
  prompt="Apakah sistem $x + y = 1$ dan $x + y = 2$ konsisten?"
  options={["Konsisten", "Tidak konsisten (tidak punya solusi)"]}
  correct={1}
/>
```

- [ ] **Step 1: Tulis keempat pelajaran** mengikuti prosedur. Satu commit per pelajaran.
- [ ] **Step 2: Push dan buka PR** sesuai Alur Git.

---

### Task 13: Bab 4, pelajaran 4.1 sampai 4.3

**Branch:** `feat/konten-bab-4`

**Files:**
- Create: `src/content/lessons/bab-4-determinan/01-determinan-kofaktor.mdx`
- Create: `src/content/lessons/bab-4-determinan/02-pengaruh-obe.mdx`
- Create: `src/content/lessons/bab-4-determinan/03-adjoin.mdx`

Ikuti **Prosedur menulis satu pelajaran**. Sumber semua pelajaran bab ini: P3 (determinan, pengaruh OBE, adjoin, ekspansi kofaktor).

**4.1 Determinan dan ekspansi kofaktor.**
Poin: determinan 2x2 ($ad-bc$); minor $M_{ij}$ dan kofaktor $C_{ij}=(-1)^{i+j}M_{ij}$; ekspansi sepanjang satu baris atau kolom (pilih yang banyak nolnya). Langkah: 1 bacaan 2x2, 2 `4.1-q1`, 3 bacaan minor dan kofaktor, 4 `4.1-q2`, 5 bacaan ekspansi, 6 `4.1-q3`, 7 ringkasan.

```mdx
<NumberExercise
  id="4.1-q1"
  prompt="Hitung $\det\begin{bmatrix}3&1\\2&4\end{bmatrix}$."
  answer={10}
  hint="$ad - bc$."
/>

<NumberExercise
  id="4.1-q2"
  prompt="Untuk $A=\begin{bmatrix}1&2&3\\0&1&4\\5&6&0\end{bmatrix}$, berapa kofaktor $C_{12}$?"
  answer={20}
  hint="Hapus baris 1 dan kolom 2, hitung determinan sisanya, lalu kalikan $(-1)^{1+2}$."
/>

<NumberExercise
  id="4.1-q3"
  prompt="Hitung $\det A$ untuk matriks $A$ yang sama dengan ekspansi kofaktor sepanjang baris 1."
  answer={1}
  hint="$1\cdot C_{11} + 2\cdot C_{12} + 3\cdot C_{13}$."
/>
```

**4.2 Pengaruh OBE pada determinan.**
Poin: menukar dua baris membalik tanda; mengalikan satu baris dengan $k$ mengalikan determinan dengan $k$; menambah kelipatan baris lain tidak mengubah determinan; manfaatnya untuk menghitung determinan lewat eliminasi. Langkah: 1 bacaan tiga aturan, 2 `4.2-q1`, 3 `4.2-q2`, 4 `4.2-q3`, 5 ringkasan.

```mdx
<NumberExercise
  id="4.2-q1"
  prompt="Diketahui $\det A = 5$. Berapa determinan setelah dua baris $A$ ditukar?"
  answer={-5}
/>

<NumberExercise
  id="4.2-q2"
  prompt="Diketahui $\det A = 5$. Berapa determinan setelah baris 1 dikalikan 3?"
  answer={15}
/>

<NumberExercise
  id="4.2-q3"
  prompt="Diketahui $\det A = 5$. Berapa determinan setelah baris 2 ditambah 4 kali baris 1?"
  answer={5}
  hint="Operasi ini tidak mengubah determinan."
/>
```

**4.3 Adjoin dan invers lewat adjoin.**
Poin: adjoin = transpos dari matriks kofaktor; $A^{-1}=\frac{1}{\det A}\operatorname{adj}(A)$; $A$ punya invers jika dan hanya jika $\det A\ne0$; untuk 2x2, adjoin $\begin{bmatrix}a&b\\c&d\end{bmatrix}$ adalah $\begin{bmatrix}d&-b\\-c&a\end{bmatrix}$. Langkah: 1 bacaan adjoin, 2 `4.3-q1`, 3 bacaan rumus invers, 4 `4.3-q2`, 5 `4.3-q3`, 6 ringkasan.

```mdx
<MatrixExercise
  id="4.3-q1"
  prompt="Tentukan adjoin dari $\begin{bmatrix}1&2\\3&4\end{bmatrix}$."
  answer={[[4, -2], [-3, 1]]}
  hint="Untuk 2x2: tukar diagonal utama, ubah tanda diagonal lainnya."
/>

<MatrixExercise
  id="4.3-q2"
  prompt="Tentukan invers $\begin{bmatrix}1&2\\3&4\end{bmatrix}$ dengan $A^{-1}=\operatorname{adj}(A)/\det A$. Pecahan boleh ditulis seperti 3/2."
  answer={[[-2, 1], [1.5, -0.5]]}
  hint="Determinannya $-2$."
/>

<ChoiceExercise
  id="4.3-q3"
  prompt="Matriks persegi $A$ punya invers jika dan hanya jika..."
  options={["$\\det A \\neq 0$", "$\\det A = 0$", "$A$ simetri"]}
  correct={0}
/>
```

- [ ] **Step 1: Tulis ketiga pelajaran** mengikuti prosedur. Satu commit per pelajaran.
- [ ] **Step 2: Push dan buka PR** sesuai Alur Git.

---

### Task 14: Bab 5, pelajaran 5.1 sampai 5.3

**Branch:** `feat/konten-bab-5`

**Files:**
- Create: `src/content/lessons/bab-5-vektor/01-vektor-operasi.mdx`
- Create: `src/content/lessons/bab-5-vektor/02-norm-proyeksi.mdx`
- Create: `src/content/lessons/bab-5-vektor/03-ortogonal-garis-bidang.mdx`

Ikuti **Prosedur menulis satu pelajaran**. Sumber semua pelajaran bab ini: P7 (vektor geometris, operasi, norm, ortogonal, proyeksi, garis dan bidang di R³). Bab ini paling visual: pakai `VectorPlayground` secukupnya sebagai pengantar konsep.

**5.1 Vektor dan operasinya.**
Poin: vektor sebagai panah/pasangan terurut di $\mathbb{R}^2$ dan $\mathbb{R}^3$; penjumlahan dan perkalian skalar komponen demi komponen; arti geometrisnya. Langkah: 1 bacaan, 2 `5.1-q1`, 3 bacaan operasi, 4 `5.1-q2`, 5 `5.1-q3`, 6 ringkasan.

```mdx
<VectorPlayground
  id="5.1-q1"
  prompt="Geser ujung vektor $v$ ke titik hijau $(3, 2)$."
  initial={[1, 1]}
  goal={{ kind: "near", point: [3, 2] }}
  hint="Ujung vektor menempel ke titik bulat. Geser ke kanan 2 dan ke atas 1."
/>

<NumberExercise
  id="5.1-q2"
  prompt="Diketahui $u=(1,2)$ dan $v=(3,-1)$. Berapa komponen pertama $u+v$?"
  answer={4}
/>

<MatrixExercise
  id="5.1-q3"
  prompt="Hitung $2u - v$ dengan $u=(1,2)$ dan $v=(3,-1)$. Isi sebagai satu baris dua kolom."
  answer={[[-1, 5]]}
  hint="$2u = (2, 4)$."
/>
```

**5.2 Norm dan proyeksi.**
Poin: norm $\|v\|=\sqrt{v_1^2+v_2^2}$ (panjang vektor); hasil kali titik $u\cdot v$; proyeksi ortogonal $\operatorname{proj}_v u=\frac{u\cdot v}{v\cdot v}v$. Langkah: 1 bacaan norm, 2 `5.2-q1`, 3 `5.2-q2`, 4 bacaan proyeksi, 5 `5.2-q3`, 6 ringkasan.

```mdx
<NumberExercise
  id="5.2-q1"
  prompt="Berapa norm vektor $(3, 4)$?"
  answer={5}
  hint="$\sqrt{3^2 + 4^2}$."
/>

<VectorPlayground
  id="5.2-q2"
  prompt="Geser ujung vektor sampai panjangnya (norm) tepat 5."
  initial={[1, 0]}
  goal={{ kind: "norm", value: 5 }}
  hint="Titik bulat mana yang berjarak 5 dari titik asal? Coba $(3, 4)$."
/>

<MatrixExercise
  id="5.2-q3"
  prompt="Hitung proyeksi ortogonal $u=(3,4)$ pada $v=(2,0)$. Isi sebagai satu baris dua kolom."
  answer={[[3, 0]]}
  hint="$u\cdot v = 6$ dan $v\cdot v = 4$, jadi hasilnya $\frac{6}{4}v$."
/>
```

**5.3 Ortogonalitas, garis, dan bidang.**
Poin: $u\perp v$ jika dan hanya jika $u\cdot v=0$; persamaan bidang di $\mathbb{R}^3$ dengan vektor normal $n=(a,b,c)$ melalui titik $P$: $a x+b y+c z=n\cdot P$; garis di $\mathbb{R}^3$ dalam bentuk parameter (cukup definisi dan satu contoh). Langkah: 1 bacaan ortogonal, 2 `5.3-q1`, 3 `5.3-q2`, 4 bacaan bidang, 5 `5.3-q3`, 6 bacaan garis (tanpa latihan), 7 ringkasan.

```mdx
<NumberExercise
  id="5.3-q1"
  prompt="Hitung $u\cdot v$ untuk $u=(1,2,3)$ dan $v=(2,-1,0)$."
  answer={0}
  hint="1·2 + 2·(−1) + 3·0."
/>

<NumberExercise
  id="5.3-q2"
  prompt="Berapa nilai $x$ agar $(x, 2)$ tegak lurus dengan $(4, -1)$?"
  answer={0.5}
  hint="Hasil kali titiknya harus 0: $4x - 2 = 0$."
/>

<NumberExercise
  id="5.3-q3"
  prompt="Bidang melalui titik $(1, 0, 0)$ dengan vektor normal $(2, 3, 4)$ berbentuk $2x + 3y + 4z = d$. Berapa $d$?"
  answer={2}
  hint="$d = n \cdot P$."
/>
```

- [ ] **Step 1: Tulis ketiga pelajaran** mengikuti prosedur. Satu commit per pelajaran.
- [ ] **Step 2: Push dan buka PR** sesuai Alur Git.

---

### Task 15: Bab 6, pelajaran 6.1 dan 6.2

**Branch:** `feat/konten-bab-6`

**Files:**
- Create: `src/content/lessons/bab-6-eigen/01-konsep-eigen.mdx`
- Create: `src/content/lessons/bab-6-eigen/02-mencari-eigen.mdx`

Ikuti **Prosedur menulis satu pelajaran**. Sumber: P14 (nilai dan vektor eigen, cara mencarinya).

**6.1 Konsep eigen.**
Poin: $Av=\lambda v$ dengan $v\ne0$; arti geometris: $A$ hanya menarik, menekan, atau membalik $v$, arahnya tetap segaris; $\lambda$ adalah nilai eigen, $v$ vektor eigen. Langkah: 1 bacaan, 2 `6.1-q1`, 3 bacaan visual, 4 `6.1-q2`, 5 `6.1-q3`, 6 ringkasan.

```mdx
<ChoiceExercise
  id="6.1-q1"
  prompt="$Av = \lambda v$ artinya..."
  options={["$v$ hanya diperpanjang, diperpendek, atau dibalik oleh $A$; arahnya tetap segaris", "$v$ selalu diputar 90 derajat oleh $A$", "$v$ menjadi vektor nol"]}
  correct={0}
/>

<EigenExercise
  id="6.1-q2"
  prompt="Matriks $A=\begin{bmatrix}3&1\\0&2\end{bmatrix}$. Seret $v$ (biru) sampai $Av$ (jingga) segaris dengan $v$, lalu klik Periksa."
  matrix={[[3, 1], [0, 2]]}
  hint="Coba arahkan v ke kanan sepanjang sumbu x, atau ke arah kanan-bawah."
/>

<NumberExercise
  id="6.1-q3"
  prompt="Matriks diagonal $\begin{bmatrix}2&0\\0&3\end{bmatrix}$ punya nilai eigen 2 dan 3. Berapa nilai eigen yang terbesar?"
  answer={3}
/>
```

**6.2 Mencari nilai dan vektor eigen.**
Poin: $Av=\lambda v \iff (A-\lambda I)v=0$ punya solusi tak nol hanya bila $\det(A-\lambda I)=0$ (persamaan karakteristik); hitung nilai $\lambda$, lalu untuk tiap $\lambda$ selesaikan $(A-\lambda I)v=0$. Langkah: 1 bacaan persamaan karakteristik, 2 `6.2-q3`, 3 bacaan contoh 2x2, 4 `6.2-q1`, 5 `6.2-q2`, 6 ringkasan.

```mdx
<NumberExercise
  id="6.2-q1"
  prompt="Untuk $A=\begin{bmatrix}2&1\\1&2\end{bmatrix}$, persamaan karakteristiknya $\lambda^2 - 4\lambda + 3 = 0$. Berapa nilai eigen yang terbesar?"
  answer={3}
  hint="Faktorkan: $(\lambda - 1)(\lambda - 3) = 0$."
/>

<NumberExercise
  id="6.2-q2"
  prompt="Untuk $A=\begin{bmatrix}4&1\\2&3\end{bmatrix}$ (jejak 7, determinan 10), berapa nilai eigen yang terkecil?"
  answer={2}
  hint="$\lambda^2 - 7\lambda + 10 = 0$."
/>

<ChoiceExercise
  id="6.2-q3"
  prompt="Nilai eigen $A$ dicari dari persamaan..."
  options={["$\\det(A - \\lambda I) = 0$", "$\\det(A + \\lambda I) = 1$", "$A\\lambda = 0$"]}
  correct={0}
/>
```

- [ ] **Step 1: Tulis kedua pelajaran** mengikuti prosedur. Satu commit per pelajaran.
- [ ] **Step 2: Push dan buka PR** sesuai Alur Git.

---

### Task 16: Bab 7, pelajaran 7.1 dan 7.2

**Branch:** `feat/konten-bab-7`

**Files:**
- Create: `src/content/lessons/bab-7-transformasi/01-definisi-matriks-standar.mdx`
- Create: `src/content/lessons/bab-7-transformasi/02-komposisi.mdx`

Ikuti **Prosedur menulis satu pelajaran**. Sumber: P15 (definisi transformasi linear, komposisi).

**7.1 Definisi dan matriks standar.**
Poin: $T:\mathbb{R}^n\to\mathbb{R}^m$ linear bila $T(u+v)=T(u)+T(v)$ dan $T(ku)=kT(u)$; setiap transformasi linear punya matriks standar $A$ dengan $T(x)=Ax$, kolomnya adalah $T$ dari vektor basis standar; contoh rotasi 90° dan peregangan. Langkah: 1 bacaan definisi, 2 `7.1-q4`, 3 bacaan matriks standar, 4 `7.1-q3`, 5 bacaan visual, 6 `7.1-q1`, 7 `7.1-q2`, 8 ringkasan.

```mdx
<TransformExercise
  id="7.1-q1"
  prompt="Buat matriks yang **memutar** bidang 90° berlawanan arah jarum jam. Kotak hijau putus-putus adalah sasarannya."
  goal={[[0, -1], [1, 0]]}
  hint="Kolom pertama adalah bayangan (1, 0), kolom kedua bayangan (0, 1). Setelah diputar 90°, (1, 0) menjadi (0, 1)."
/>

<TransformExercise
  id="7.1-q2"
  prompt="Buat matriks yang **meregangkan** bidang 2 kali ke arah sumbu x dan tidak mengubah arah sumbu y."
  goal={[[2, 0], [0, 1]]}
/>

<NumberExercise
  id="7.1-q3"
  prompt="Diketahui $T(x, y) = (2x + y,\; x - y)$. Berapa komponen pertama $T(1, 2)$?"
  answer={4}
/>

<ChoiceExercise
  id="7.1-q4"
  prompt="Matriks standar untuk $T(x, y) = (x + 2y,\; 3x - y)$ adalah..."
  options={["$\\begin{bmatrix}1&2\\\\3&-1\\end{bmatrix}$", "$\\begin{bmatrix}1&3\\\\2&-1\\end{bmatrix}$", "$\\begin{bmatrix}2&1\\\\1&-1\\end{bmatrix}$"]}
  correct={0}
  hint="Koefisien $x$ dan $y$ pada komponen pertama menjadi baris pertama."
/>
```

**7.2 Komposisi transformasi.**
Poin: $(T_2\circ T_1)(x)=T_2(T_1(x))$; matriks standarnya $A_2A_1$ (urutan terbalik dari penulisan: yang dikerjakan pertama berada di kanan); komposisi tidak komutatif; dua rotasi 90° = rotasi 180°. Langkah: 1 bacaan komposisi, 2 `7.2-q2`, 3 bacaan contoh hitung, 4 `7.2-q1`, 5 bacaan visual, 6 `7.2-q3`, 7 ringkasan.

```mdx
<MatrixExercise
  id="7.2-q1"
  prompt="$T_1$ punya matriks $A_1=\begin{bmatrix}1&1\\0&1\end{bmatrix}$ dan $T_2$ punya matriks $A_2=\begin{bmatrix}2&0\\0&3\end{bmatrix}$. Tentukan matriks standar $T_2\circ T_1$."
  answer={[[2, 2], [0, 3]]}
  hint="Hitung $A_2 A_1$."
/>

<ChoiceExercise
  id="7.2-q2"
  prompt="Matriks standar $T_2\circ T_1$ adalah..."
  options={["$A_2 A_1$", "$A_1 A_2$", "$A_1 + A_2$"]}
  correct={0}
  hint="$T_1$ dikerjakan pertama, jadi $A_1$ berada paling dekat dengan vektor."
/>

<TransformExercise
  id="7.2-q3"
  prompt="Dua kali rotasi 90° sama dengan rotasi 180°. Buat matriks rotasi 180°."
  goal={[[-1, 0], [0, -1]]}
  hint="Kalikan matriks rotasi 90° dengan dirinya sendiri, atau balik arah kedua sumbu."
/>
```

- [ ] **Step 1: Tulis kedua pelajaran** mengikuti prosedur. Satu commit per pelajaran.
- [ ] **Step 2: Push dan buka PR** sesuai Alur Git.

---

### Task 17: Polesan dan verifikasi penuh

**Branch:** `feat/polish-verify`

**Files:**
- Create: `src/lib/content.test.ts`
- Create: `src/pages/404.astro`
- Create: `README.md`

**Interfaces:**
- Consumes: semua tugas sebelumnya. Task ini hanya jalan setelah ke-21 pelajaran ada.

- [ ] **Step 1: Tulis tes konsistensi konten**

`src/lib/content.test.ts` memastikan setiap pelajaran di kurikulum punya file MDX (dan sebaliknya), id latihan unik dan berawalan id pelajaran, dan setiap `<Step ex="...">` menunjuk latihan yang ada.

```ts
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { curriculum } from './curriculum';

const root = join(process.cwd(), 'src/content/lessons');
const fileOf = (chapterId: string, slug: string) => join(root, chapterId, `${slug}.mdx`);

describe('konten pelajaran', () => {
  it('setiap pelajaran di kurikulum punya file MDX', () => {
    const missing = curriculum.flatMap((c) =>
      c.lessons.filter((l) => !existsSync(fileOf(c.id, l.slug))).map((l) => l.id),
    );
    expect(missing).toEqual([]);
  });

  it('setiap file MDX terdaftar di kurikulum', () => {
    const known = new Set(curriculum.flatMap((c) => c.lessons.map((l) => `${c.id}/${l.slug}.mdx`)));
    const found = readdirSync(root, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .flatMap((d) => readdirSync(join(root, d.name)).map((f) => `${d.name}/${f}`));
    expect(found.filter((f) => !known.has(f))).toEqual([]);
  });

  it('id latihan unik, berawalan id pelajaran, dan setiap <Step ex> menunjuk latihan yang ada', () => {
    const seen = new Set<string>();
    for (const c of curriculum) {
      for (const l of c.lessons) {
        const path = fileOf(c.id, l.slug);
        if (!existsSync(path)) continue;
        const src = readFileSync(path, 'utf8');
        const ids = [...src.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
        const gates = [...src.matchAll(/<Step ex="([^"]+)"/g)].map((m) => m[1]);
        for (const id of ids) {
          expect(id.startsWith(`${l.id}-q`), `${id} harus berawalan ${l.id}-q`).toBe(true);
          expect(seen.has(id), `id ${id} dipakai dua kali`).toBe(false);
          seen.add(id);
        }
        for (const g of gates) {
          expect(ids.includes(g), `<Step ex="${g}"> tidak punya latihan dengan id itu`).toBe(true);
        }
      }
    }
  });
});
```

- [ ] **Step 2: Jalankan semua tes**

Run: `npm test`
Expected: `Test Files  6 passed (6)`, `Tests  64 passed (64)`. Bila tes konten melaporkan pelajaran yang hilang atau id yang salah, perbaiki file MDX yang disebut.

- [ ] **Step 3: Buat halaman 404**

`src/pages/404.astro`:

```astro
---
import Layout from '../layouts/Layout.astro';
import VektorFace from '../components/VektorFace';
---

<Layout title="Halaman tidak ditemukan">
  <section class="hero">
    <VektorFace client:load mood="bingung" size={130} />
    <h1>Waduh, halaman ini tidak ketemu.</h1>
    <p>Mungkin tautannya salah, atau pelajarannya belum ditulis.</p>
    <a class="btn btn-primary" href="/peta/">Ke peta materi</a>
  </section>
</Layout>
```

- [ ] **Step 4: Buat `README.md`**

```markdown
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
```

- [ ] **Step 5: Verifikasi otomatis penuh**

Run: `npm test`
Expected: semua lulus.

Run: `npm run check`
Expected: `0 errors`.

Run: `npm run build`
Expected: `25 page(s) built` (beranda, peta, profil, 404, dan 21 pelajaran), tanpa error.

- [ ] **Step 6: Verifikasi manual satu putaran penuh**

Run: `npm run dev`. Bersihkan progres (`localStorage.removeItem('bal:v1')`). Lalu:
1. Kerjakan seluruh Bab 1 tanpa `?buka`: bonus +50 XP dan lencana 🧮 muncul, Bab 2 terbuka.
2. Buka bab terkunci lewat URL langsung tanpa `?buka`: panel terkunci tampil.
3. Selesaikan satu pelajaran dari bab lain dengan `?buka` dan periksa `/profil/` memuat XP dan streak yang benar.
4. Tombol "Hapus progres" di `/profil/` mengosongkan semuanya.

- [ ] **Step 7: Verifikasi tampilan ponsel dan aksesibilitas**

Dengan DevTools lebar 375 px, buka `/`, `/peta/`, `/profil/`, satu pelajaran dengan Mafs (mis. 7.1), dan satu pelajaran dengan stepper (2.1):
- Tidak ada geser horizontal pada halaman; rumus panjang menggulir di dalam kotaknya sendiri.
- Semua tombol dan kotak isian bisa dicapai dengan Tab dan punya cincin fokus yang terlihat.
- Latihan bisa diselesaikan dengan keyboard saja (Enter pada isian angka memeriksa jawaban).
- Dengan `prefers-reduced-motion` aktif, tidak ada animasi gulir halus.
Perbaiki masalah apa pun di `src/styles/global.css` atau komponen terkait.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "chore: add content consistency test, 404 page, README"
```

- [ ] **Step 9: Push dan buka PR** sesuai Alur Git.

---

### Task 18: Deploy ke Cloudflare Pages

**Branch:** tidak ada perubahan kode bila Task 17 sudah di-merge ke `main`.

Langkah di dashboard Cloudflare dilakukan pemilik akun. Agen tidak memasukkan kredensial atau menyetujui izin atas nama pemilik.

- [ ] **Step 1: Pastikan `main` hijau**

Pastikan semua PR sudah di-merge dan di `main` perintah `npm test`, `npm run check`, dan `npm run build` lolos.

- [ ] **Step 2: Hubungkan repo di Cloudflare (dikerjakan pemilik)**

Di dashboard Cloudflare: Workers & Pages, Create, tab Pages, Connect to Git, pilih repo `Belajar-Aljabar-Linear`. Isi:
- Production branch: `main`
- Build command: `npm run build`
- Build output directory: `dist`
- Environment variable: `NODE_VERSION` = `24`

Simpan dan deploy.

- [ ] **Step 3: Verifikasi hasil produksi**

Buka alamat `*.pages.dev` yang diberikan Cloudflare dan periksa:
1. Beranda tampil dengan rubah dan tombol "Mulai belajar".
2. Tautan langsung ke satu pelajaran (mis. `/belajar/bab-3-spl/02-gauss-jordan/?buka`) terbuka dan latihannya berfungsi.
3. Alamat acak (mis. `/tidak-ada`) menampilkan halaman 404 dengan rubah bingung.
4. Konsol browser bersih dari error, dan rumus KaTeX tampil benar di seluruh halaman yang diperiksa.

- [ ] **Step 4: Catat hasil**

Tambahkan alamat produksi ke `README.md` melalui PR kecil.
