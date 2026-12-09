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
