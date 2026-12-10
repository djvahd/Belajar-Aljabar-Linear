/** Cerita Kampung Matriks: tiap bab punya satu warga yang minta tolong, tiap level satu permintaan. */
export interface World {
  /** id bab di curriculum */
  chapter: string;
  place: string;
  npc: string;
  /** warna sprite warga: rambut, kulit, baju, celana */
  look: { hair: string; skin: string; shirt: string; pants: string; wall: string };
  intro: string;
  /** permintaan warga per id level */
  ask: Record<string, string>;
  /** ucapan terima kasih setelah satu level selesai (dipilih bergantian) */
  thanks: string[];
  finale: string;
}

export const PROLOGUE = [
  'Kampung Matriks gelap gulita. Menara Grid padam karena tujuh lampunya kehilangan angka.',
  'Vektor, rubah penjaga menara, tidak bisa memperbaikinya sendirian.',
  'Bantu tujuh warga memecahkan masalah mereka. Tiap level yang selesai menyalakan satu jendela, tiap dunia menyalakan satu lampu menara.',
] as const;

export const WORLDS: World[] = [
  {
    chapter: 'bab-1-matriks',
    place: 'Pasar Matriks',
    npc: 'Bu Mira',
    look: { hair: '#3a2418', skin: '#e0ac84', shirt: '#d9453d', pants: '#3d4a7a', wall: '#8a5a44' },
    intro: 'Dagangan saya kacau, Vektor! Kalau tersusun rapi dalam baris dan kolom, pasti gampang dicari.',
    ask: {
      '1.1': 'Susun dagangan ke dalam tabel. Berapa baris dan berapa kolom, dan apa isi tiap kotaknya?',
      '1.2': 'Stok dua toko mau digabung, lalu semuanya dilipat tiga untuk pesanan besar.',
      '1.3': 'Harga tiap barang dikali jumlah pesanan pelanggan. Cocokkan baris dengan kolom, ya.',
      '1.4': 'Daftar saya terbalik, baris harus jadi kolom. Bantu putar tabelnya.',
    },
    thanks: ['Rak sudah rapi. Terima kasih, Vektor!', 'Satu jendela rumah menyala!', 'Nah, begini baru enak dilihat.'],
    finale: 'Pasar terang lagi! Lampu menara Dunia 1 menyala.',
  },
  {
    chapter: 'bab-2-obe-invers',
    place: 'Gudang Eselon',
    npc: 'Pak Baris',
    look: { hair: '#8a8a8a', skin: '#d29a72', shirt: '#4d7a4a', pants: '#5b3a29', wall: '#5f6f8f' },
    intro: 'Barang di gudang harus bertangga dari atas ke bawah. Kita pakai tiga jurus: tukar, kalikan, tambahkan baris.',
    ask: {
      '2.1': 'Rapikan susunan sampai membentuk tangga. Satu operasi baris sekali jalan.',
      '2.2': 'Sekarang rapikan lagi, tiap tangga harus bernilai 1 dan kolomnya kosong di sekitarnya.',
      '2.3': 'Aku mau membatalkan semua penyusunan tadi. Carikan kebalikannya, matriks invers.',
    },
    thanks: ['Gudang makin lega. Mantap!', 'Satu jendela menyala lagi.', 'Rapi sekali, terima kasih.'],
    finale: 'Gudang beres! Lampu menara Dunia 2 menyala.',
  },
  {
    chapter: 'bab-3-spl',
    place: 'Warung Sistem',
    npc: 'Mbak Racik',
    look: { hair: '#7a2b4a', skin: '#e8b996', shirt: '#e0a21a', pants: '#2e5a6b', wall: '#a8553a' },
    intro: 'Tiga bumbu, tiga pesanan, takarannya hilang. Kita cari takaran yang cocok untuk semua pesanan sekaligus.',
    ask: {
      '3.1': 'Apakah pesanan ini punya satu takaran yang pas, banyak, atau tidak ada sama sekali?',
      '3.2': 'Hilangkan satu bumbu dari tiap pesanan, satu per satu, sampai angka takarannya terbaca.',
      '3.3': 'Resepnya bisa dibalik. Kalau invers sudah ada, tinggal kalikan dengan hasil pesanan.',
      '3.4': 'Hitung tiap bumbu dengan determinan, lalu periksa apakah resepnya konsisten.',
    },
    thanks: ['Resepnya pas! Terima kasih.', 'Jendela warung menyala!', 'Enak sekali, rasanya tepat.'],
    finale: 'Warung ramai kembali! Lampu menara Dunia 3 menyala.',
  },
  {
    chapter: 'bab-4-determinan',
    place: 'Kebun Determinan',
    npc: 'Pak Ukur',
    look: { hair: '#2b2b2b', skin: '#c98e63', shirt: '#2f7a8f', pants: '#6b5a2e', wall: '#6b4f8f' },
    intro: 'Petak kebun ini harus kuhitung luasnya. Satu angka dari matriks, namanya determinan.',
    ask: {
      '4.1': 'Hitung angkanya pakai ekspansi kofaktor. Pilih baris atau kolom yang banyak nolnya.',
      '4.2': 'Kalau dua baris ditukar atau satu baris dikalikan, apa yang terjadi pada angkanya?',
      '4.3': 'Pakai adjoin dan kofaktor untuk mencari invers petak ini.',
    },
    thanks: ['Ukurannya tepat. Terima kasih!', 'Satu jendela menyala.', 'Kebunku jadi jelas batasnya.'],
    finale: 'Kebun tertata! Lampu menara Dunia 4 menyala.',
  },
  {
    chapter: 'bab-5-vektor',
    place: 'Dermaga Vektor',
    npc: 'Kapten Arah',
    look: { hair: '#c9c9c9', skin: '#c68863', shirt: '#2f4f8f', pants: '#e8e8e8', wall: '#3d7fb8' },
    intro: 'Perahu bergerak karena arah dan jarak. Itulah vektor, dan kita akan menjumlahkan dorongan angin.',
    ask: {
      '5.1': 'Jumlahkan dua dorongan angin dan lihat ke mana perahu bergerak.',
      '5.2': 'Berapa panjang dorongannya? Dan berapa bagian yang searah dengan layar?',
      '5.3': 'Mana arah yang tegak lurus, dan di mana lintasan garis serta bidang ombaknya?',
    },
    thanks: ['Perahu melaju lurus. Terima kasih!', 'Jendela dermaga menyala.', 'Arahnya tepat, awak kapal.'],
    finale: 'Dermaga bercahaya! Lampu menara Dunia 5 menyala.',
  },
  {
    chapter: 'bab-6-eigen',
    place: 'Kincir Eigen',
    npc: 'Nenek Poros',
    look: { hair: '#e8e8e8', skin: '#d8a27c', shirt: '#7a4aa0', pants: '#4a4a4a', wall: '#8a6a3a' },
    intro: 'Saat kincir berputar, ada arah yang hanya memanjang atau memendek, tidak membelok. Itu arah istimewa.',
    ask: {
      '6.1': 'Kenali vektor yang arahnya tidak berubah setelah dikalikan matriks, dan berapa kali ia terulur.',
      '6.2': 'Cari nilai eigen dari persamaan karakteristik, lalu vektor eigen tiap nilainya.',
    },
    thanks: ['Kincir berputar halus. Terima kasih, Nak.', 'Satu jendela menyala di kincir.'],
    finale: 'Kincir berputar lagi! Lampu menara Dunia 6 menyala.',
  },
  {
    chapter: 'bab-7-transformasi',
    place: 'Panggung Transformasi',
    npc: 'Mbak Putar',
    look: { hair: '#1f3a8a', skin: '#e8b996', shirt: '#d94a9a', pants: '#2b2b4a', wall: '#a04a6b' },
    intro: 'Tiap gerak tarianku adalah satu matriks. Aku ingin tahu matriks gerak apa pun yang kutarikan.',
    ask: {
      '7.1': 'Tunjukkan gerakan ini sebagai matriks standar, dan periksa apakah ia benar-benar linear.',
      '7.2': 'Gabungkan dua gerakan jadi satu. Hati-hati, urutan gerak menentukan hasil.',
    },
    thanks: ['Gerakannya mulus. Terima kasih!', 'Panggung makin terang.'],
    finale: 'Pertunjukan dimulai! Lampu terakhir menara menyala.',
  },
];

export const worldOf = (chapterId: string): World | undefined => WORLDS.find((w) => w.chapter === chapterId);
