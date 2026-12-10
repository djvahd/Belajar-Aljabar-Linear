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

/** Pelajaran sebelum pelajaran ini (lintas bab), atau undefined bila ini yang pertama. */
export const prevLessonBefore = (
  lessonId: string,
): { chapter: Chapter; lesson: Lesson } | undefined => {
  const all = flatLessons();
  const i = all.findIndex((x) => x.lesson.id === lessonId);
  return i > 0 ? all[i - 1] : undefined;
};
