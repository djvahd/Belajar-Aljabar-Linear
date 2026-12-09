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
