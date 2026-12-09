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
