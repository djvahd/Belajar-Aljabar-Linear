import { add, det, inverse, multiply, scale, transpose, type Matrix } from './matrix';

/**
 * Misi Petualangan per subbab. Dua jenis:
 * - obe: matriks pesanan dirapikan dengan program blok OBE sampai bentuk tujuan.
 * - hitung: pelajar mengisi kotak jawaban; jawabannya dihitung di sini dari data soal, bukan diketik tangan.
 */
interface Base {
  id: string;
  title: string;
  /** Cerita dari warga; boleh memuat rumus $...$. */
  story: string;
  hint?: string;
}

export interface ObeMission extends Base {
  kind: 'obe';
  start: Matrix;
  goal: 'ref' | 'rref';
  /** Jumlah blok paling sedikit yang dibutuhkan. */
  target: number;
  /** Garis pemisah sebelum kolom ini (matriks diperbanyak). */
  bar?: number;
}

export interface HitungMission extends Base {
  kind: 'hitung';
  topic: string;
  /** Apa yang harus diisi, ditampilkan di atas kotak jawaban. */
  ask: string;
  /** Matriks atau vektor yang tampil di papan adegan. */
  show: { label: string; m: Matrix }[];
  answer: Matrix;
  /** Urutan isian bebas (misalnya dua nilai eigen). */
  anyOrder?: boolean;
}

export type Mission = ObeMission | HitungMission;

const col = (...xs: number[]): Matrix => xs.map((x) => [x]);
const minor = (m: Matrix, i: number, j: number): Matrix => m.filter((_, r) => r !== i).map((row) => row.filter((_, c) => c !== j));
const cofactor = (m: Matrix, i: number, j: number) => ((i + j) % 2 ? -1 : 1) * det(minor(m, i, j));
const adj = (m: Matrix): Matrix => transpose(m.map((row, i) => row.map((_, j) => cofactor(m, i, j))));
const inv = (m: Matrix): Matrix => inverse(m)!;
const swapRows = (m: Matrix, i: number, j: number): Matrix => m.map((r, k) => (k === i ? m[j] : k === j ? m[i] : r));
const dot = (u: number[], v: number[]) => u.reduce((s, x, i) => s + x * v[i], 0);
const cross = ([a, b, c]: number[], [d, e, f]: number[]) => [b * f - c * e, c * d - a * f, a * e - b * d];

let n = 0;
let at = '';
/** Mulai daftar misi satu subbab; id misi jadi "<subbab>-m1", "-m2", dan seterusnya. */
function lesson(id: string, make: () => Mission[]): [string, Mission[]] {
  at = id;
  n = 0;
  return [id, make()];
}
const next = () => `${at}-m${++n}`;
const obe = (m: Omit<ObeMission, 'id' | 'kind'>): ObeMission => ({ id: next(), kind: 'obe', ...m });
const hitung = (m: Omit<HitungMission, 'id' | 'kind'>): HitungMission => ({ id: next(), kind: 'hitung', ...m });

// Data bersama beberapa misi.
const STOK = [
  [12, 8, 5],
  [7, 10, 4],
];
const A12 = [
  [5, 3],
  [2, 4],
];
const B12 = [
  [1, 2],
  [3, 0],
];
const K41 = [
  [2, 0, 1],
  [1, 3, 2],
  [0, 1, 1],
];
const A42 = [
  [1, 2, 0],
  [0, 3, 1],
  [2, 0, 1],
];
const A43 = [
  [4, 3],
  [1, 2],
];
const A61 = [
  [2, 1],
  [1, 2],
];
const A62 = [
  [4, 1],
  [2, 3],
];
const T71 = [
  [2, 1],
  [1, -3],
];
const ROT = [
  [0, -1],
  [1, 0],
];
const REFX = [
  [1, 0],
  [0, -1],
];

export const MISSIONS: Record<string, Mission[]> = Object.fromEntries([
  lesson('1.1', () => [
    hitung({
      title: 'Rak di lapak Bu Mira',
      story: 'Bu Mira mencatat stok buah di tabel: baris untuk dua rak, kolom untuk tiga jenis buah.',
      topic: 'Ordo matriks',
      ask: 'Tulis ordonya: banyak baris, lalu banyak kolom.',
      show: [{ label: 'Stok', m: STOK }],
      answer: [[2, 3]],
      hint: 'Hitung baris dari atas ke bawah, kolom dari kiri ke kanan.',
    }),
    hitung({
      title: 'Cari satu angka',
      story: 'Pembeli bertanya berapa stok di rak 2 untuk buah ketiga.',
      topic: 'Elemen matriks',
      ask: 'Tulis elemen $a_{23}$.',
      show: [{ label: '$A$', m: STOK }],
      answer: [[STOK[1][2]]],
      hint: '$a_{23}$ artinya baris 2, kolom 3.',
    }),
    hitung({
      title: 'Label harga baru',
      story: 'Bu Mira menyusun label harga dengan aturan $a_{ij} = i + j$ untuk matriks berordo $2 \\times 3$.',
      topic: 'Elemen matriks',
      ask: 'Isi seluruh matriks $A$.',
      show: [],
      answer: [
        [2, 3, 4],
        [3, 4, 5],
      ],
      hint: 'Baris 1: $1+1$, $1+2$, $1+3$. Baris 2 mulai dari $2+1$.',
    }),
  ]),
  lesson('1.2', () => [
    hitung({
      title: 'Stok dua hari',
      story: 'Kiriman hari ini $B$ ditambahkan ke stok kemarin $A$.',
      topic: 'Penjumlahan matriks',
      ask: 'Hitung $A + B$.',
      show: [
        { label: '$A$', m: A12 },
        { label: '$B$', m: B12 },
      ],
      answer: add(A12, B12),
      hint: 'Jumlahkan elemen yang posisinya sama.',
    }),
    hitung({
      title: 'Pesanan tiga kali lipat',
      story: 'Menjelang lebaran, pesanan semua barang naik tiga kali lipat.',
      topic: 'Perkalian skalar',
      ask: 'Hitung $3A$.',
      show: [{ label: '$A$', m: A12 }],
      answer: scale(A12, 3),
      hint: 'Kalikan setiap elemen dengan 3.',
    }),
    hitung({
      title: 'Sisa setelah retur',
      story: 'Stok dibuat dua kali lipat, lalu barang retur $B$ dikembalikan ke pemasok.',
      topic: 'Kombinasi operasi',
      ask: 'Hitung $2A - B$.',
      show: [
        { label: '$A$', m: A12 },
        { label: '$B$', m: B12 },
      ],
      answer: add(scale(A12, 2), scale(B12, -1)),
      hint: 'Hitung $2A$ dulu, baru kurangi $B$ elemen demi elemen.',
    }),
  ]),
  lesson('1.3', () => [
    hitung({
      title: 'Total belanja',
      story: 'Pembeli mengambil 2 kilo jeruk dan 3 kilo apel. Harganya 5 dan 4 ribu per kilo.',
      topic: 'Baris kali kolom',
      ask: 'Hitung total belanja $\\begin{bmatrix}2 & 3\\end{bmatrix}\\begin{bmatrix}5\\\\4\\end{bmatrix}$.',
      show: [
        { label: 'Jumlah', m: [[2, 3]] },
        { label: 'Harga', m: col(5, 4) },
      ],
      answer: multiply([[2, 3]], col(5, 4)),
      hint: 'Kalikan pasangan yang bersesuaian lalu jumlahkan: $2 \\cdot 5 + 3 \\cdot 4$.',
    }),
    hitung({
      title: 'Dua pembeli, dua toko',
      story: 'Bu Mira membandingkan belanjaan dua pembeli di dua toko sekaligus.',
      topic: 'Perkalian matriks',
      ask: 'Hitung $AB$.',
      show: [
        { label: '$A$', m: [[1, 2], [3, 4]] },
        { label: '$B$', m: [[2, 0], [1, 3]] },
      ],
      answer: multiply([[1, 2], [3, 4]], [[2, 0], [1, 3]]),
      hint: 'Elemen baris $i$ kolom $j$ = baris $i$ dari $A$ dikali kolom $j$ dari $B$.',
    }),
    hitung({
      title: 'Tiga jenis barang',
      story: 'Sekarang ada tiga jenis barang. Matriks $A$ berordo $2 \\times 3$ dan $B$ berordo $3 \\times 2$.',
      topic: 'Perkalian matriks',
      ask: 'Hitung $AB$ (ordonya $2 \\times 2$).',
      show: [
        { label: '$A$', m: [[1, 0, 2], [3, 1, 1]] },
        { label: '$B$', m: [[2, 1], [0, 4], [1, 3]] },
      ],
      answer: multiply([[1, 0, 2], [3, 1, 1]], [[2, 1], [0, 4], [1, 3]]),
      hint: 'Setiap elemen sekarang jumlah tiga hasil kali.',
    }),
  ]),
  lesson('1.4', () => [
    hitung({
      title: 'Tabel diputar',
      story: 'Pemasok minta tabel yang barisnya jadi kolom.',
      topic: 'Transpos',
      ask: 'Tulis $A^T$.',
      show: [{ label: '$A$', m: [[1, 2, 3], [4, 5, 6]] }],
      answer: transpose([[1, 2, 3], [4, 5, 6]]),
      hint: 'Baris 1 dari $A$ menjadi kolom 1 dari $A^T$.',
    }),
    hitung({
      title: 'Tabel yang simetris',
      story: 'Bu Mira menjumlahkan tabel dengan transposnya. Hasilnya selalu simetris.',
      topic: 'Matriks simetris',
      ask: 'Hitung $A + A^T$.',
      show: [{ label: '$A$', m: [[1, 2], [0, 3]] }],
      answer: add([[1, 2], [0, 3]], transpose([[1, 2], [0, 3]])),
      hint: 'Tulis $A^T$ dulu, lalu jumlahkan.',
    }),
    hitung({
      title: 'Diskon per rak',
      story: 'Matriks diagonal $D$ mengalikan tiap baris $A$ dengan angkanya sendiri.',
      topic: 'Matriks diagonal',
      ask: 'Hitung $DA$.',
      show: [
        { label: '$D$', m: [[2, 0], [0, 3]] },
        { label: '$A$', m: [[1, 4], [2, 5]] },
      ],
      answer: multiply([[2, 0], [0, 3]], [[1, 4], [2, 5]]),
      hint: 'Baris 1 dari $A$ dikali 2, baris 2 dikali 3.',
    }),
  ]),
  lesson('2.1', () => [
    obe({
      title: 'Kotak yang kebesaran',
      story: 'Pak Baris mau baris pertama diawali angka 1.',
      start: [[2, 4], [0, 1]],
      goal: 'ref',
      target: 1,
      hint: 'KALI B1 dengan $\\tfrac12$.',
    }),
    obe({
      title: 'Rak terbalik',
      story: 'Baris yang diawali nol harus turun ke bawah.',
      start: [[0, 1], [1, 3]],
      goal: 'ref',
      target: 1,
      hint: 'TUKAR B1 dan B2.',
    }),
    obe({
      title: 'Kosongkan di bawah',
      story: 'Angka 2 di kiri bawah membuat tangganya tidak rapi.',
      start: [[1, 2, 3], [2, 5, 8]],
      goal: 'ref',
      target: 1,
      hint: 'TAMBAH ke B2 sebanyak $-2$ kali B1.',
    }),
    obe({
      title: 'Tangga tiga lantai',
      story: 'Gudang tiga lantai. Susun jadi bentuk tangga.',
      start: [[2, 4, 6], [1, 3, 5], [1, 2, 4]],
      goal: 'ref',
      target: 3,
      hint: 'KALI B1 dengan $\\tfrac12$, lalu kurangi B2 dan B3 dengan B1.',
    }),
  ]),
  lesson('2.2', () => [
    obe({
      title: 'Bersihkan atasnya',
      story: 'Tangga sudah jadi. Sekarang angka di atas 1 utama juga harus nol.',
      start: [[1, 2], [0, 1]],
      goal: 'rref',
      target: 1,
      hint: 'TAMBAH ke B1 sebanyak $-2$ kali B2.',
    }),
    obe({
      title: 'Catatan stok',
      story: 'Pak Baris ingin angka stok langsung terbaca di kolom terakhir.',
      start: [[1, 1, 4], [0, 1, 1]],
      goal: 'rref',
      target: 1,
      bar: 2,
      hint: 'TAMBAH ke B1 sebanyak $-1$ kali B2.',
    }),
    obe({
      title: 'Tiga lantai rapi',
      story: 'Bentuk tangganya sudah ada. Bersihkan semua angka di atas 1 utama.',
      start: [[1, 2, 1], [0, 1, 3], [0, 0, 1]],
      goal: 'rref',
      target: 3,
      hint: 'Mulai dari kolom paling kanan: bersihkan kolom 3 memakai B3, lalu kolom 2 memakai B2.',
    }),
  ]),
  lesson('2.3', () => [
    obe({
      title: 'Kunci gudang',
      story: 'Untuk mencari invers, rapikan $[A \\mid I]$ sampai sisi kiri jadi identitas.',
      start: [[1, 2, 1, 0], [3, 7, 0, 1]],
      goal: 'rref',
      target: 2,
      bar: 2,
      hint: 'TAMBAH ke B2 sebanyak $-3$ kali B1, lalu TAMBAH ke B1 sebanyak $-2$ kali B2.',
    }),
    hitung({
      title: 'Invers cepat',
      story: 'Untuk matriks $2 \\times 2$ ada rumus pendek: tukar diagonal utama, negatifkan sisanya, bagi dengan determinan.',
      topic: 'Invers matriks',
      ask: 'Tulis $A^{-1}$.',
      show: [{ label: '$A$', m: [[2, 1], [5, 3]] }],
      answer: inv([[2, 1], [5, 3]]),
      hint: '$\\det A = 2 \\cdot 3 - 1 \\cdot 5 = 1$.',
    }),
    hitung({
      title: 'Invers berpecahan',
      story: 'Kali ini determinannya bukan 1. Pecahan boleh ditulis seperti 3/2.',
      topic: 'Invers matriks',
      ask: 'Tulis $A^{-1}$.',
      show: [{ label: '$A$', m: [[4, 2], [3, 2]] }],
      answer: inv([[4, 2], [3, 2]]),
      hint: '$\\det A = 2$. Bagi setiap elemen hasil tukar-negatif dengan 2.',
    }),
  ]),
  lesson('3.1', () => [
    hitung({
      title: 'Pesanan jadi matriks',
      story: 'Mas Asep menerima pesanan $2x + y = 7$ dan $x - 3y = 0$.',
      topic: 'Matriks diperbanyak',
      ask: 'Tulis matriks diperbanyaknya $[A \\mid b]$.',
      show: [],
      answer: [[2, 1, 7], [1, -3, 0]],
      hint: 'Satu baris per persamaan: koefisien $x$, koefisien $y$, lalu ruas kanan.',
    }),
    obe({
      title: 'Selesaikan pesanan',
      story: 'Pesanan $x + 2y = 8$ dan $3x + 4y = 18$. Rapikan sampai jawabannya terbaca.',
      start: [[1, 2, 8], [3, 4, 18]],
      goal: 'rref',
      target: 3,
      bar: 2,
      hint: 'TAMBAH ke B2 sebanyak $-3$ kali B1, KALI B2 dengan $-\\tfrac12$, lalu bersihkan B1.',
    }),
    hitung({
      title: 'Baca jawabannya',
      story: 'Hasil misi tadi sudah eselon tereduksi.',
      topic: 'Solusi SPL',
      ask: 'Tulis solusinya: $x$, lalu $y$.',
      show: [{ label: 'Hasil', m: [[1, 0, 2], [0, 1, 3]] }],
      answer: [[2, 3]],
      hint: 'Baris 1 berbunyi $x = 2$.',
    }),
  ]),
  lesson('3.2', () => [
    obe({
      title: 'Pesanan dua bumbu',
      story: 'Mas Asep dapat pesanan: $x + y = 5$ dan $2x + 3y = 12$. Angka 2 di kiri bawah bikin pusing. Rapikan pesanannya jadi bentuk tangga.',
      start: [[1, 1, 5], [2, 3, 12]],
      goal: 'ref',
      target: 1,
      bar: 2,
      hint: 'Kosongkan angka 2 di bawah 1 utama: TAMBAH ke B2 sebanyak $-2$ kali B1.',
    }),
    obe({
      title: 'Rapikan sampai tuntas',
      story: 'Bentuk tangganya sudah jadi. Mas Asep ingin jumlah tiap bumbu langsung terbaca, tanpa hitung mundur.',
      start: [[1, 1, 5], [0, 1, 2]],
      goal: 'rref',
      target: 1,
      bar: 2,
      hint: 'Kosongkan angka di atas 1 utama B2: TAMBAH ke B1 sebanyak $-1$ kali B2.',
    }),
    obe({
      title: 'Catatan yang terbalik',
      story: 'Kertas pesanan tertukar urutannya dan baris atas dimulai dengan nol. Susun ulang lalu rapikan sampai tuntas.',
      start: [[0, 2, 4], [1, 1, 3]],
      goal: 'rref',
      target: 3,
      bar: 2,
      hint: 'TUKAR B1 dan B2 dulu, lalu KALI B2 dengan $\\tfrac12$, lalu kosongkan angka di atas 1 utama B2.',
    }),
    obe({
      title: 'Pesanan tiga bumbu',
      story: 'Pesanan besar: $x + y + 2z = 9$, $2x + 4y - 3z = 1$, $3x + 6y - 5z = 0$. Rapikan sampai tiap bumbu terbaca.',
      start: [[1, 1, 2, 9], [2, 4, -3, 1], [3, 6, -5, 0]],
      goal: 'rref',
      target: 8,
      bar: 3,
      hint: 'Kolom 1 dulu (B2 dan B3 dikurangi kelipatan B1), lalu jadikan 1 utama di B2 dan B3, baru kosongkan angka di atasnya dari bawah ke atas.',
    }),
  ]),
  lesson('3.3', () => [
    hitung({
      title: 'Invers sudah tersedia',
      story: 'Mas Asep sudah punya $A^{-1}$ dari misi lama. Pesanan baru cukup dikalikan: $x = A^{-1}b$.',
      topic: 'Metode invers',
      ask: 'Hitung $x = A^{-1}b$.',
      show: [
        { label: '$A^{-1}$', m: [[3, -1], [-5, 2]] },
        { label: '$b$', m: col(4, 9) },
      ],
      answer: multiply([[3, -1], [-5, 2]], col(4, 9)),
      hint: 'Baris 1: $3 \\cdot 4 + (-1) \\cdot 9$.',
    }),
    hitung({
      title: 'Cari inversnya sendiri',
      story: 'Pesanan $2x + y = 5$ dan $x + y = 3$. Cari $A^{-1}$ dulu, lalu kalikan dengan $b$.',
      topic: 'Metode invers',
      ask: 'Tulis solusinya $x = A^{-1}b$.',
      show: [
        { label: '$A$', m: [[2, 1], [1, 1]] },
        { label: '$b$', m: col(5, 3) },
      ],
      answer: multiply(inv([[2, 1], [1, 1]]), col(5, 3)),
      hint: '$\\det A = 1$, jadi $A^{-1} = \\begin{bmatrix}1 & -1\\\\-1 & 2\\end{bmatrix}$.',
    }),
    hitung({
      title: 'Pesanan kedua',
      story: 'Pembeli lain memesan dengan resep yang sama, hanya ruas kanannya beda. Invers yang tadi bisa dipakai lagi.',
      topic: 'Metode invers',
      ask: 'Tulis solusinya $x = A^{-1}b$.',
      show: [
        { label: '$A$', m: [[2, 1], [1, 1]] },
        { label: '$b$', m: col(7, 4) },
      ],
      answer: multiply(inv([[2, 1], [1, 1]]), col(7, 4)),
      hint: 'Pakai $A^{-1}$ dari misi sebelumnya.',
    }),
  ]),
  lesson('3.4', () => [
    hitung({
      title: 'Determinan pesanan',
      story: 'Pesanan $x + 2y = 5$ dan $3x + 4y = 11$. Aturan Cramer butuh $\\det A$ dulu.',
      topic: 'Aturan Cramer',
      ask: 'Hitung $\\det A$.',
      show: [{ label: '$A$', m: [[1, 2], [3, 4]] }],
      answer: [[det([[1, 2], [3, 4]])]],
      hint: '$1 \\cdot 4 - 2 \\cdot 3$.',
    }),
    hitung({
      title: 'Cramer bekerja',
      story: 'Ganti kolom $x$ dengan $b$ untuk $A_x$, kolom $y$ dengan $b$ untuk $A_y$. Lalu $x = \\det A_x / \\det A$.',
      topic: 'Aturan Cramer',
      ask: 'Tulis solusinya: $x$, lalu $y$.',
      show: [
        { label: '$A_x$', m: [[5, 2], [11, 4]] },
        { label: '$A_y$', m: [[1, 5], [3, 11]] },
      ],
      answer: [[det([[5, 2], [11, 4]]) / det([[1, 2], [3, 4]]), det([[1, 5], [3, 11]]) / det([[1, 2], [3, 4]])]],
      hint: '$\\det A = -2$. Hitung $\\det A_x$ dan $\\det A_y$ lalu bagi.',
    }),
    hitung({
      title: 'Pesanan yang mustahil',
      story: 'Pesanan $x + 2y = 3$ dan $2x + ky = 5$. Untuk satu nilai $k$, pesanan ini tidak bisa dipenuhi sama sekali.',
      topic: 'Kekonsistenan',
      ask: 'Tulis nilai $k$ itu.',
      show: [],
      answer: [[4]],
      hint: 'SPL kehilangan solusi tunggal saat $\\det A = k - 4 = 0$. Periksa apakah ruas kanannya bertentangan.',
    }),
  ]),
  lesson('4.1', () => [
    hitung({
      title: 'Petak kecil',
      story: 'Pak Ukur mengukur petak $2 \\times 2$ lewat determinannya.',
      topic: 'Determinan 2x2',
      ask: 'Hitung $\\det A$.',
      show: [{ label: '$A$', m: [[3, 1], [4, 2]] }],
      answer: [[det([[3, 1], [4, 2]])]],
      hint: '$ad - bc$.',
    }),
    hitung({
      title: 'Satu kofaktor',
      story: 'Untuk petak besar, Pak Ukur mulai dari kofaktor baris pertama.',
      topic: 'Kofaktor',
      ask: 'Hitung kofaktor $C_{12}$.',
      show: [{ label: '$A$', m: K41 }],
      answer: [[cofactor(K41, 0, 1)]],
      hint: 'Hapus baris 1 dan kolom 2, hitung determinannya, lalu kalikan $(-1)^{1+2}$.',
    }),
    hitung({
      title: 'Petak besar',
      story: 'Sekarang hitung determinan penuh lewat ekspansi baris pertama.',
      topic: 'Ekspansi kofaktor',
      ask: 'Hitung $\\det A$.',
      show: [{ label: '$A$', m: K41 }],
      answer: [[det(K41)]],
      hint: '$\\det A = a_{11}C_{11} + a_{12}C_{12} + a_{13}C_{13}$, dan $a_{12} = 0$.',
    }),
  ]),
  lesson('4.2', () => [
    hitung({
      title: 'Baris ditukar',
      story: `Pak Ukur tahu $\\det A = ${det(A42)}$. Lalu B1 dan B2 ditukar.`,
      topic: 'Pengaruh OBE',
      ask: 'Berapa determinan matriks baru?',
      show: [{ label: 'Baru', m: swapRows(A42, 0, 1) }],
      answer: [[det(swapRows(A42, 0, 1))]],
      hint: 'Menukar dua baris membalik tanda determinan.',
    }),
    hitung({
      title: 'Baris dikali tiga',
      story: `Dari $A$ yang sama ($\\det A = ${det(A42)}$), B1 dikali 3.`,
      topic: 'Pengaruh OBE',
      ask: 'Berapa determinan matriks baru?',
      show: [{ label: 'Baru', m: A42.map((r, i) => (i === 0 ? r.map((x) => 3 * x) : r)) }],
      answer: [[3 * det(A42)]],
      hint: 'Mengalikan satu baris dengan $k$ mengalikan determinan dengan $k$.',
    }),
    hitung({
      title: 'Baris ditambah',
      story: `Masih $A$ yang sama. Kali ini B3 dikurangi 2 kali B1.`,
      topic: 'Pengaruh OBE',
      ask: 'Berapa determinan matriks baru?',
      show: [{ label: 'Baru', m: A42.map((r, i) => (i === 2 ? r.map((x, j) => x - 2 * A42[0][j]) : r)) }],
      answer: [[det(A42)]],
      hint: 'Menambah kelipatan baris lain tidak mengubah determinan.',
    }),
    hitung({
      title: 'Seluruh petak digandakan',
      story: `Semua ukuran petak $3 \\times 3$ digandakan: matriksnya jadi $2A$.`,
      topic: 'Pengaruh OBE',
      ask: 'Hitung $\\det(2A)$.',
      show: [{ label: '$A$', m: A42 }],
      answer: [[det(scale(A42, 2))]],
      hint: 'Ada tiga baris yang masing-masing dikali 2, jadi $\\det(2A) = 2^3 \\det A$.',
    }),
  ]),
  lesson('4.3', () => [
    hitung({
      title: 'Adjoin kecil',
      story: 'Adjoin matriks $2 \\times 2$: tukar diagonal utama, negatifkan diagonal lainnya.',
      topic: 'Adjoin',
      ask: 'Tulis $\\operatorname{adj} A$.',
      show: [{ label: '$A$', m: A43 }],
      answer: adj(A43),
      hint: 'Angka 4 dan 2 bertukar tempat, 3 dan 1 menjadi negatif.',
    }),
    hitung({
      title: 'Invers lewat adjoin',
      story: 'Sekarang bagi adjoinnya dengan determinan.',
      topic: 'Invers lewat adjoin',
      ask: 'Tulis $A^{-1} = \\frac{1}{\\det A}\\operatorname{adj} A$.',
      show: [{ label: '$A$', m: A43 }],
      answer: inv(A43),
      hint: `$\\det A = ${det(A43)}$. Pecahan boleh ditulis seperti 2/5.`,
    }),
    hitung({
      title: 'Adjoin tiga lantai',
      story: 'Untuk $3 \\times 3$, adjoin adalah transpos dari matriks kofaktor.',
      topic: 'Adjoin',
      ask: 'Tulis $\\operatorname{adj} A$.',
      show: [{ label: '$A$', m: [[1, 2, 0], [0, 1, 0], [0, 0, 2]] }],
      answer: adj([[1, 2, 0], [0, 1, 0], [0, 0, 2]]),
      hint: 'Hitung sembilan kofaktor $C_{ij}$, lalu letakkan $C_{ij}$ di baris $j$ kolom $i$.',
    }),
  ]),
  lesson('5.1', () => [
    hitung({
      title: 'Dua dorongan',
      story: 'Kapten Arah mendorong perahu dengan $u$, angin menambah $v$.',
      topic: 'Penjumlahan vektor',
      ask: 'Hitung $u + v$.',
      show: [
        { label: '$u$', m: col(2, 1) },
        { label: '$v$', m: col(1, 3) },
      ],
      answer: col(3, 4),
      hint: 'Jumlahkan komponen yang bersesuaian.',
    }),
    hitung({
      title: 'Melawan arus',
      story: 'Dorongan digandakan, tapi arus menarik balik sebesar $v$.',
      topic: 'Kombinasi linear',
      ask: 'Hitung $2u - v$.',
      show: [
        { label: '$u$', m: col(2, 1) },
        { label: '$v$', m: col(1, 3) },
      ],
      answer: col(3, -1),
      hint: '$2u = (4, 2)$.',
    }),
    hitung({
      title: 'Naik ke ruang',
      story: 'Burung camar terbang di $\\mathbb{R}^3$.',
      topic: 'Vektor di R3',
      ask: 'Hitung $u + 2v$.',
      show: [
        { label: '$u$', m: col(1, -2, 3) },
        { label: '$v$', m: col(4, 0, -1) },
      ],
      answer: col(9, -2, 1),
      hint: '$2v = (8, 0, -2)$.',
    }),
  ]),
  lesson('5.2', () => [
    hitung({
      title: 'Jarak tempuh',
      story: 'Perahu bergerak 3 ke timur dan 4 ke utara.',
      topic: 'Norm',
      ask: 'Hitung $\\lVert u \\rVert$.',
      show: [{ label: '$u$', m: col(3, 4) }],
      answer: [[5]],
      hint: '$\\sqrt{3^2 + 4^2}$.',
    }),
    hitung({
      title: 'Hasil kali titik',
      story: 'Kapten mengukur seberapa searah dua tali.',
      topic: 'Hasil kali titik',
      ask: 'Hitung $u \\cdot v$.',
      show: [
        { label: '$u$', m: col(2, -1, 3) },
        { label: '$v$', m: col(4, 5, 1) },
      ],
      answer: [[dot([2, -1, 3], [4, 5, 1])]],
      hint: '$2 \\cdot 4 + (-1) \\cdot 5 + 3 \\cdot 1$.',
    }),
    hitung({
      title: 'Bayangan di dermaga',
      story: 'Seberapa jauh $u$ bergerak searah dermaga $v$? Itulah proyeksinya.',
      topic: 'Proyeksi',
      ask: 'Hitung $\\operatorname{proj}_v u$.',
      show: [
        { label: '$u$', m: col(3, 1) },
        { label: '$v$', m: col(1, 1) },
      ],
      answer: scale(col(1, 1), dot([3, 1], [1, 1]) / dot([1, 1], [1, 1])),
      hint: '$\\frac{u \\cdot v}{v \\cdot v} v$, dengan $u \\cdot v = 4$ dan $v \\cdot v = 2$.',
    }),
  ]),
  lesson('5.3', () => [
    hitung({
      title: 'Tali yang tegak lurus',
      story: 'Dua tali $u = (2, k)$ dan $v = (3, 6)$ harus saling tegak lurus.',
      topic: 'Ortogonalitas',
      ask: 'Tulis nilai $k$.',
      show: [{ label: '$v$', m: col(3, 6) }],
      answer: [[-1]],
      hint: 'Tegak lurus berarti $u \\cdot v = 6 + 6k = 0$.',
    }),
    hitung({
      title: 'Arah tiang layar',
      story: 'Tiang layar harus tegak lurus terhadap dua tali $u$ dan $v$.',
      topic: 'Hasil kali silang',
      ask: 'Hitung $u \\times v$.',
      show: [
        { label: '$u$', m: col(1, 2, 0) },
        { label: '$v$', m: col(0, 1, 3) },
      ],
      answer: col(...cross([1, 2, 0], [0, 1, 3])),
      hint: '$(u_2v_3 - u_3v_2,\\; u_3v_1 - u_1v_3,\\; u_1v_2 - u_2v_1)$.',
    }),
    hitung({
      title: 'Lantai dermaga',
      story: 'Lantai dermaga adalah bidang $2x - y + 3z = d$ yang melewati titik $(1, 2, 1)$.',
      topic: 'Persamaan bidang',
      ask: 'Tulis nilai $d$.',
      show: [
        { label: '$n$', m: col(2, -1, 3) },
        { label: '$P$', m: col(1, 2, 1) },
      ],
      answer: [[dot([2, -1, 3], [1, 2, 1])]],
      hint: 'Masukkan titik ke persamaan: $d = n \\cdot P$.',
    }),
  ]),
  lesson('6.1', () => [
    hitung({
      title: 'Kincir berputar',
      story: 'Nenek Poros memutar kincir $A$ dan melihat ke mana $v$ pergi.',
      topic: 'Matriks kali vektor',
      ask: 'Hitung $Av$.',
      show: [
        { label: '$A$', m: A61 },
        { label: '$v$', m: col(1, 1) },
      ],
      answer: multiply(A61, col(1, 1)),
      hint: 'Baris 1: $2 \\cdot 1 + 1 \\cdot 1$.',
    }),
    hitung({
      title: 'Arah yang setia',
      story: 'Hasilnya searah dengan $v$, hanya lebih panjang. Jadi $Av = \\lambda v$.',
      topic: 'Nilai eigen',
      ask: 'Tulis $\\lambda$.',
      show: [
        { label: '$Av$', m: multiply(A61, col(1, 1)) },
        { label: '$v$', m: col(1, 1) },
      ],
      answer: [[3]],
      hint: '$(3, 3) = \\lambda (1, 1)$.',
    }),
    hitung({
      title: 'Arah yang lain',
      story: 'Nenek Poros mencoba $w = (1, -1)$ pada kincir yang sama.',
      topic: 'Nilai eigen',
      ask: 'Tulis $\\lambda$ untuk $w$.',
      show: [
        { label: '$A$', m: A61 },
        { label: '$w$', m: col(1, -1) },
      ],
      answer: [[1]],
      hint: 'Hitung $Aw$ dulu, lalu bandingkan dengan $w$.',
    }),
  ]),
  lesson('6.2', () => [
    hitung({
      title: 'Persamaan karakteristik',
      story: 'Nilai eigen adalah akar $\\det(A - \\lambda I) = 0$. Untuk $2 \\times 2$ bentuknya $\\lambda^2 - (\\text{tr} A)\\lambda + \\det A$.',
      topic: 'Polinom karakteristik',
      ask: 'Tulis koefisien $\\lambda^2$, $\\lambda$, dan konstanta.',
      show: [{ label: '$A$', m: A62 }],
      answer: [[1, -(A62[0][0] + A62[1][1]), det(A62)]],
      hint: '$\\text{tr} A = 4 + 3$, $\\det A = 12 - 2$.',
    }),
    hitung({
      title: 'Akar kincir',
      story: 'Faktorkan polinom tadi.',
      topic: 'Nilai eigen',
      ask: 'Tulis kedua nilai eigen (urutan bebas).',
      show: [{ label: '$A$', m: A62 }],
      answer: [[2, 5]],
      anyOrder: true,
      hint: '$\\lambda^2 - 7\\lambda + 10 = (\\lambda - 2)(\\lambda - 5)$.',
    }),
    hitung({
      title: 'Poros kincir',
      story: 'Cari vektor eigen untuk $\\lambda = 5$ yang komponen pertamanya 1.',
      topic: 'Vektor eigen',
      ask: 'Tulis vektor eigennya.',
      show: [{ label: '$A - 5I$', m: add(A62, scale([[1, 0], [0, 1]], -5)) }],
      answer: col(1, 1),
      hint: 'Baris pertama memberi $-x + y = 0$, jadi $y = x$.',
    }),
  ]),
  lesson('7.1', () => [
    hitung({
      title: 'Gerakan penari',
      story: 'Mbak Putar memakai aturan $T(x, y) = (2x + y,\\; x - 3y)$.',
      topic: 'Matriks standar',
      ask: 'Tulis matriks standar $[T]$.',
      show: [],
      answer: T71,
      hint: 'Kolom 1 adalah $T(1, 0)$, kolom 2 adalah $T(0, 1)$.',
    }),
    hitung({
      title: 'Penari pindah',
      story: 'Penari berdiri di $(3, -1)$.',
      topic: 'Menerapkan transformasi',
      ask: 'Hitung $T(3, -1)$.',
      show: [
        { label: '$[T]$', m: T71 },
        { label: '$x$', m: col(3, -1) },
      ],
      answer: multiply(T71, col(3, -1)),
      hint: '$(2 \\cdot 3 + (-1),\\; 3 - 3 \\cdot (-1))$.',
    }),
    hitung({
      title: 'Putar seperempat',
      story: 'Panggung berputar $90^\\circ$ berlawanan arah jarum jam.',
      topic: 'Rotasi',
      ask: 'Tulis matriks rotasinya.',
      show: [],
      answer: ROT,
      hint: '$(1, 0)$ pindah ke $(0, 1)$, dan $(0, 1)$ pindah ke $(-1, 0)$.',
    }),
  ]),
  lesson('7.2', () => [
    hitung({
      title: 'Cermin lalu putar',
      story: 'Penari dicerminkan terhadap sumbu $x$ ($T$), lalu diputar $90^\\circ$ ($S$). Matriks gabungannya $[S][T]$.',
      topic: 'Komposisi',
      ask: 'Hitung matriks $S \\circ T$.',
      show: [
        { label: '$[S]$', m: ROT },
        { label: '$[T]$', m: REFX },
      ],
      answer: multiply(ROT, REFX),
      hint: 'Kalikan $[S]$ dengan $[T]$, urutannya penting.',
    }),
    hitung({
      title: 'Ke mana penari pergi',
      story: 'Penari mulai dari $(2, 5)$ dan menjalani $S \\circ T$.',
      topic: 'Komposisi',
      ask: 'Hitung $(S \\circ T)(2, 5)$.',
      show: [
        { label: '$[S \\circ T]$', m: multiply(ROT, REFX) },
        { label: '$x$', m: col(2, 5) },
      ],
      answer: multiply(multiply(ROT, REFX), col(2, 5)),
      hint: 'Atau kerjakan bertahap: cerminkan dulu, baru putar.',
    }),
    hitung({
      title: 'Urutan dibalik',
      story: 'Kali ini diputar dulu, baru dicerminkan. Apakah hasilnya sama?',
      topic: 'Komposisi',
      ask: 'Hitung matriks $T \\circ S$.',
      show: [
        { label: '$[T]$', m: REFX },
        { label: '$[S]$', m: ROT },
      ],
      answer: multiply(REFX, ROT),
      hint: 'Sekarang $[T][S]$. Bandingkan dengan misi pertama.',
    }),
  ]),
]);

export const missionsFor = (lessonId: string): Mission[] => MISSIONS[lessonId] ?? [];
