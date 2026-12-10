import { missionsFor, type Mission } from './missions';
import { flatLessons } from './curriculum';

/** Hanya untuk dipakai saat build (halaman .astro): materi yang sudah ditulis dan misi Petualangannya. */
interface Fm {
  frontmatter?: Record<string, unknown>;
}
const modules = import.meta.glob('/src/content/lessons/**/*.mdx', { eager: true }) as Record<string, Fm>;

const pathOf = (chapterId: string, slug: string) => `/src/content/lessons/${chapterId}/${slug}.mdx`;

export const hasLesson = (chapterId: string, slug: string): boolean => Boolean(modules[pathOf(chapterId, slug)]);

/** Misi hanya untuk subbab yang materinya sudah ditulis. */
export const missionsOf = (chapterId: string, slug: string): Mission[] => {
  if (!hasLesson(chapterId, slug)) return [];
  const found = flatLessons().find(({ chapter, lesson }) => chapter.id === chapterId && lesson.slug === slug);
  return found ? missionsFor(found.lesson.id) : [];
};

/** Id subbab yang punya misi Petualangan, berurutan. */
export const playableIds = (): string[] =>
  flatLessons()
    .filter(({ chapter, lesson }) => missionsOf(chapter.id, lesson.slug).length > 0)
    .map(({ lesson }) => lesson.id);
