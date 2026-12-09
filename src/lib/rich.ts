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
