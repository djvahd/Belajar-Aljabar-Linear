import type { SceneKind } from './scene';

/** Ciri khas penampilan warga di atas bentuk dasar. */
export type Accessory = 'kerudung' | 'peci' | 'celemek' | 'caping' | 'topi-kapten' | 'sanggul' | 'rambut-panjang';

export interface Look {
  hair: string;
  skin: string;
  shirt: string;
  pants: string;
  /** warna dinding rumah di adegan */
  wall: string;
  accessory: Accessory;
}

/** Satu baris percakapan. 'npc' adalah warga dunia itu. */
export interface Line {
  who: 'npc' | 'vektor';
  text: string;
}

/** Cerita Kampung Matriks: tiap bab punya satu warga yang minta tolong, tiap level satu percakapan. */
export interface World {
  /** id bab di curriculum */
  chapter: string;
  place: string;
  npc: string;
  scene: SceneKind;
  look: Look;
  intro: string;
  /** percakapan pembuka per id level */
  ask: Record<string, Line[]>;
  /** ucapan warga setelah satu level selesai (dipilih bergantian) */
  thanks: string[];
  /** percakapan saat seluruh dunia selesai */
  finale: Line[];
}

const npc = (text: string): Line => ({ who: 'npc', text });
const vektor = (text: string): Line => ({ who: 'vektor', text });

export const PROLOGUE: Line[] = [
  vektor('Halo! Aku Vektor, penjaga Menara Grid di Kampung Matriks.'),
  vektor('Semalam ketujuh lampu menara padam. Tanpa cahayanya, warga kebingungan dengan angka-angka mereka.'),
  vektor('Bantu tujuh warga memecahkan masalah aljabar linear. Tiap level menyalakan satu jendela, tiap dunia menyalakan satu lampu menara.'),
];

export function villageStatus(lit: number, total: number): Line {
  if (lit === 0) return vektor('Kita mulai dari Pasar Matriks. Bu Mira sudah menunggu!');
  if (lit >= total) return vektor('Ketujuh lampu menyala. Kampung Matriks terang lagi. Terima kasih, sahabat!');
  return vektor(`Lampu menyala ${lit} dari ${total}. Ayo lanjutkan, warga berikutnya menunggu.`);
}

export const WORLDS: World[] = [
  {
    chapter: 'bab-1-matriks',
    place: 'Pasar Matriks',
    npc: 'Bu Mira',
    scene: 'pasar',
    look: { hair: '#2f8f6e', skin: '#e0ac84', shirt: '#d9453d', pants: '#3d4a7a', wall: '#8a5a44', accessory: 'kerudung' },
    intro: 'Dagangan saya kacau, Vektor! Kalau tersusun rapi dalam baris dan kolom, pasti gampang dicari.',
    ask: {
      '1.1': [
        npc('Aduh, catatan daganganku berantakan. Kue, buah, sayur, tercampur semua!'),
        vektor('Kita susun jadi tabel: baris untuk hari, kolom untuk barang. Tabel angka seperti itu namanya matriks.'),
        npc('Berapa baris dan kolomnya, dan apa isi tiap kotak? Tolong ya.'),
      ],
      '1.2': [
        npc('Stok tokoku dan toko adikku mau digabung.'),
        vektor('Gampang, jumlahkan kotak yang posisinya sama. Kalau pesanan dilipat tiga, kalikan semua kotak dengan 3.'),
      ],
      '1.3': [
        npc('Tiap pelanggan pesan beda jumlah, tiap barang beda harga. Berapa yang harus mereka bayar?'),
        vektor('Baris pesanan dikali kolom harga, lalu dijumlahkan. Itulah perkalian matriks.'),
        npc('Asal banyak kolom yang pertama sama dengan banyak baris yang kedua, ya?'),
      ],
      '1.4': [
        npc('Pembukuanku ditulis menyamping, baris jadi kolom. Pusing bacanya.'),
        vektor('Itu transpos. Kita balik tabelnya, sekalian kenalan dengan matriks-matriks khusus.'),
      ],
    },
    thanks: ['Rak sudah rapi. Terima kasih, Vektor!', 'Nah, begini baru enak dilihat.', 'Jendela rumahku menyala lagi!'],
    finale: [
      npc('Seluruh pasar terang lagi! Bawa kabar baik ini ke menara.'),
      vektor('Lampu pertama Menara Grid menyala. Enam lagi!'),
    ],
  },
  {
    chapter: 'bab-2-obe-invers',
    place: 'Gudang Eselon',
    npc: 'Pak Baris',
    scene: 'gudang',
    look: { hair: '#8a8a8a', skin: '#d29a72', shirt: '#4d7a4a', pants: '#5b3a29', wall: '#5f6f8f', accessory: 'peci' },
    intro: 'Barang di gudang harus bertangga dari atas ke bawah. Kita pakai tiga jurus: tukar, kalikan, tambahkan baris.',
    ask: {
      '2.1': [
        npc('Kotak di rakku harus bertangga. Tiap baris mulai lebih ke kanan daripada baris di atasnya.'),
        vektor('Kita cuma boleh pakai tiga jurus: tukar baris, kalikan baris, dan tambahkan kelipatan baris lain.'),
      ],
      '2.2': [
        npc('Tangganya sudah jadi. Sekarang tiap anak tangga harus bernilai 1, dan atas bawahnya kosong.'),
        vektor('Itu eselon baris tereduksi. Sedikit lagi!'),
      ],
      '2.3': [
        npc('Kemarin aku menyusun ulang gudang. Sekarang mau kukembalikan seperti semula.'),
        vektor('Kita cari matriks invers: kalau dikalikan dengan aslinya, hasilnya matriks identitas.'),
      ],
    },
    thanks: ['Gudang makin lega. Mantap!', 'Rapi sekali, terima kasih.', 'Tangganya lurus, aku suka.'],
    finale: [
      npc('Gudangku jadi gudang paling rapi sekampung!'),
      vektor('Lampu kedua menyala. Ayo ke warung sebelah.'),
    ],
  },
  {
    chapter: 'bab-3-spl',
    place: 'Warung Sistem',
    npc: 'Mbak Racik',
    scene: 'warung',
    look: { hair: '#4a2418', skin: '#e8b996', shirt: '#e0a21a', pants: '#2e5a6b', wall: '#a8553a', accessory: 'celemek' },
    intro: 'Tiga bumbu, tiga pesanan, takarannya hilang. Kita cari takaran yang cocok untuk semua pesanan sekaligus.',
    ask: {
      '3.1': [
        npc('Resep bumbu rahasiaku hilang! Yang tersisa cuma catatan pesanan pelanggan.'),
        vektor('Tiap pesanan jadi satu persamaan. Kumpulannya disebut sistem persamaan linear.'),
        npc('Jawabannya bisa satu, banyak, atau malah tidak ada. Bantu cek, ya.'),
      ],
      '3.2': [
        npc('Coret satu bumbu dari tiap persamaan sampai tinggal satu yang tersisa.'),
        vektor('Itu metode Gauss. Kalau diteruskan sampai eselon tereduksi, namanya Gauss-Jordan.'),
      ],
      '3.3': [
        npc('Aku sudah punya kebalikan dari matriks resepnya. Bisa langsung dipakai?'),
        vektor('Bisa! Takarannya tinggal invers A dikali b.'),
      ],
      '3.4': [
        npc('Kata orang, takaran bisa dihitung satu per satu pakai determinan.'),
        vektor('Itu aturan Cramer. Kita juga periksa apakah sistemnya konsisten.'),
      ],
    },
    thanks: ['Resepnya pas! Terima kasih.', 'Enak sekali, rasanya tepat.', 'Warungku wangi lagi!'],
    finale: [
      npc('Pelanggan antre lagi! Ini, bawa sebungkus untuk perjalanan.'),
      vektor('Lampu ketiga menyala. Wah, enak juga.'),
    ],
  },
  {
    chapter: 'bab-4-determinan',
    place: 'Kebun Determinan',
    npc: 'Pak Ukur',
    scene: 'kebun',
    look: { hair: '#2b2b2b', skin: '#c98e63', shirt: '#2f7a8f', pants: '#6b5a2e', wall: '#6b4f8f', accessory: 'caping' },
    intro: 'Petak kebun ini harus kuhitung luasnya. Satu angka dari matriks, namanya determinan.',
    ask: {
      '4.1': [
        npc('Petak kebun ini harus kuukur. Katanya ada satu angka dari matriks yang bisa membantu.'),
        vektor('Determinan! Untuk matriks besar kita pakai ekspansi kofaktor. Pilih baris yang banyak nolnya.'),
      ],
      '4.2': [
        npc('Kalau petaknya kutukar atau kurenggangkan, apakah angkanya ikut berubah?'),
        vektor('Tergantung jurusnya. Tukar baris membalik tanda, mengalikan satu baris ikut mengalikan determinannya.'),
      ],
      '4.3': [
        npc('Terakhir, aku perlu kebalikan dari peta petakku.'),
        vektor('Kita pakai adjoin: susun kofaktornya, transposkan, lalu bagi dengan determinan.'),
      ],
    },
    thanks: ['Ukurannya tepat. Terima kasih!', 'Batas kebunku jadi jelas.', 'Satu jendela lagi menyala.'],
    finale: [
      npc('Semua petak terukur. Panen tahun ini pasti adil.'),
      vektor('Lampu keempat menyala! Sudah lebih dari setengah jalan.'),
    ],
  },
  {
    chapter: 'bab-5-vektor',
    place: 'Dermaga Vektor',
    npc: 'Kapten Arah',
    scene: 'dermaga',
    look: { hair: '#c9c9c9', skin: '#c68863', shirt: '#2f4f8f', pants: '#e8e8e8', wall: '#3d6f9a', accessory: 'topi-kapten' },
    intro: 'Perahu bergerak karena arah dan jarak. Itulah vektor, dan kita akan menjumlahkan dorongan angin.',
    ask: {
      '5.1': [
        npc('Ahoi! Perahuku didorong dua angin sekaligus. Ke mana ia akan melaju?'),
        vektor('Angin punya arah dan besar, jadi ia vektor. Kita jumlahkan komponennya satu per satu.'),
      ],
      '5.2': [
        npc('Seberapa kuat dorongannya? Dan berapa yang benar-benar searah layar?'),
        vektor('Panjang vektor disebut norm. Bagian yang searah layar disebut proyeksi.'),
      ],
      '5.3': [
        npc('Aku mau memasang tiang yang tegak lurus dek, lalu memetakan jalur dan bidang laut.'),
        vektor('Tegak lurus artinya hasil kali titiknya nol. Lalu kita tulis persamaan garis dan bidangnya.'),
      ],
    },
    thanks: ['Perahu melaju lurus. Terima kasih!', 'Arahnya tepat, awak kapal!', 'Jendela dermaga menyala.'],
    finale: [
      npc('Layar terkembang, dermaga bercahaya!'),
      vektor('Lampu kelima menyala. Tinggal dua!'),
    ],
  },
  {
    chapter: 'bab-6-eigen',
    place: 'Kincir Eigen',
    npc: 'Nenek Poros',
    scene: 'kincir',
    look: { hair: '#e8e8e8', skin: '#d8a27c', shirt: '#7a4aa0', pants: '#4a4a4a', wall: '#8a6a3a', accessory: 'sanggul' },
    intro: 'Saat kincir berputar, ada arah yang hanya memanjang atau memendek, tidak membelok. Itu arah istimewa.',
    ask: {
      '6.1': [
        npc('Nak, saat kincir ini berputar, hampir semua arah ikut berbelok.'),
        vektor('Tapi ada arah istimewa yang cuma memanjang atau memendek. Itu vektor eigen, dan faktor pengalinya nilai eigen.'),
      ],
      '6.2': [
        npc('Cara mencarinya? Dulu Nenek pakai determinan.'),
        vektor('Betul! Selesaikan det(A − λI) = 0 untuk λ, lalu cari vektor eigen untuk tiap λ.'),
      ],
    },
    thanks: ['Kincir berputar halus. Terima kasih, Nak.', 'Satu jendela menyala di rumah Nenek.'],
    finale: [
      npc('Kincirnya berputar lagi. Nenek bangga padamu.'),
      vektor('Lampu keenam menyala. Satu lagi!'),
    ],
  },
  {
    chapter: 'bab-7-transformasi',
    place: 'Panggung Transformasi',
    npc: 'Mbak Putar',
    scene: 'panggung',
    look: { hair: '#1f3a8a', skin: '#e8b996', shirt: '#d94a9a', pants: '#2b2b4a', wall: '#a04a6b', accessory: 'rambut-panjang' },
    intro: 'Tiap gerak tarianku adalah satu matriks. Aku ingin tahu matriks gerak apa pun yang kutarikan.',
    ask: {
      '7.1': [
        npc('Tiap gerak tariku memutar, mencerminkan, atau meregangkan panggung.'),
        vektor('Kalau gerakannya linear, ia bisa ditulis sebagai satu matriks standar.'),
      ],
      '7.2': [
        npc('Untuk penutup, aku mau dua gerakan sekaligus!'),
        vektor('Gabungan gerakan adalah perkalian matriks. Hati-hati, urutannya menentukan hasil.'),
      ],
    },
    thanks: ['Gerakannya mulus. Terima kasih!', 'Panggung makin terang.'],
    finale: [
      npc('Pertunjukan dimulai! Seluruh kampung datang menonton.'),
      vektor('Lampu ketujuh menyala. Menara Grid terang benderang. Kita berhasil!'),
    ],
  },
];

export const worldOf = (chapterId: string): World | undefined => WORLDS.find((w) => w.chapter === chapterId);

/** Percakapan yang tampil di adegan sebuah level, sesuai progres. */
export function linesFor(world: World, lessonId: string | undefined, ids: string[], done: Record<string, true>): Line[] {
  if (!lessonId) return [npc(world.intro)];
  if (!done[lessonId]) return world.ask[lessonId] ?? [npc(world.intro)];
  if (ids.every((id) => done[id])) return world.finale;
  const i = Math.max(0, ids.indexOf(lessonId));
  return [npc(world.thanks[i % world.thanks.length])];
}
