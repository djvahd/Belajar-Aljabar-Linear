import { useEffect, useMemo, useRef, useState } from 'react';
import { parseNumber } from '../lib/checker';
import { applyRowOp, isRef, isRref, toFraction, type Matrix, type RowOp } from '../lib/matrix';
import { missionStates } from '../lib/adventure';
import type { Mission } from '../lib/missions';
import HitungPanel, { type Result } from './HitungPanel';
import HintButton from './HintButton';
import PixelIcon from './PixelIcon';
import { play } from '../lib/sfx';
import { progress, useProgress } from '../lib/progressClient';
import { worldOf } from '../lib/story';
import NpcSprite from './NpcSprite';
import { Rich } from './Rich';
import WorldStage from './WorldStage';
import SoundToggle from './SoundToggle';
import MusicToggle from './MusicToggle';

export type { Mission } from '../lib/missions';

type Kind = RowOp['type'];
/** Blok di program: operasi dengan pengali yang masih berupa teks ketikan. */
interface Block {
  key: number;
  type: Kind;
  i: number;
  j: number;
  k: string;
}

const PALETTE: { type: Kind; name: string; note: string }[] = [
  { type: 'add', name: 'TAMBAH', note: 'baris + k × baris lain' },
  { type: 'scale', name: 'KALI', note: 'kali satu baris' },
  { type: 'swap', name: 'TUKAR', note: 'tukar dua baris' },
];
const STEP_MS = 650;
const nameOf = (t: Kind) => PALETTE.find((p) => p.type === t)!.name;

/** Ubah blok menjadi operasi baris, atau pesan kesalahan bila isinya tidak sah. */
function toOp(b: Block): RowOp | string {
  if (b.type === 'swap') return b.i === b.j ? 'TUKAR butuh dua baris yang berbeda.' : { type: 'swap', i: b.i, j: b.j };
  const k = parseNumber(b.k);
  if (k === null) return `Pengali "${b.k}" bukan angka.`;
  if (b.type === 'scale') return k === 0 ? 'KALI dengan 0 menghapus baris; pakai angka selain 0.' : { type: 'scale', i: b.i, k };
  return b.i === b.j ? 'TAMBAH butuh baris lain sebagai sumber.' : { type: 'add', i: b.i, j: b.j, k };
}

function Board({ m, bar, hot }: { m: Matrix; bar?: number; hot: number[] }) {
  return (
    <table className="wb-matrix" aria-label="Matriks pesanan">
      <tbody>
        {m.map((row, r) => (
          <tr key={r} data-hot={hot.includes(r) || undefined}>
            <th scope="row">B{r + 1}</th>
            {row.map((v, c) => (
              <td key={c} data-bar={c === bar ? 'true' : undefined}>
                {toFraction(v)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Papan misi hitung: matriks dan vektor soal berdampingan dengan labelnya. */
function Shows({ mission }: { mission: Mission }) {
  if (mission.kind !== 'hitung') return null;
  if (mission.show.length === 0) return <p className="wb-shows-empty">{mission.title}</p>;
  return (
    <div className="wb-shows">
      {mission.show.map((s, k) => (
        <figure key={k}>
          <figcaption>
            <Rich text={s.label} />
          </figcaption>
          <table className="wb-matrix">
            <tbody>
              {s.m.map((row, r) => (
                <tr key={r}>
                  {row.map((v, c) => (
                    <td key={c}>{toFraction(v)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </figure>
      ))}
    </div>
  );
}

type Run = { at: number; states: Matrix[]; error?: { block: number; text: string } };

/**
 * Latihan bergaya workbench (seperti Hyper Sheets): kiri misi dan program blok OBE, kanan dunia yang bereaksi.
 * Jalankan menerapkan blok satu per satu ke papan di adegan; misi beres bila matriks mencapai bentuk tujuan.
 */
export default function Workbench({
  chapterId,
  lessonId,
  lessonTitle,
  missions,
  nextHref,
  nextLabel,
  materiHref,
  playable,
}: {
  chapterId: string;
  lessonId: string;
  lessonTitle: string;
  missions: Mission[];
  nextHref: string;
  nextLabel: string;
  materiHref: string;
  /** Id misi yang punya isi, untuk menentukan urutan buka. */
  playable: string[];
}) {
  const state = useProgress();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const world = worldOf(chapterId);
  const solved = (m: Mission) => Boolean(state.steps[m.id]);
  const firstOpen = Math.max(0, missions.findIndex((m) => !solved(m)));
  const [mi, setMi] = useState(firstOpen);
  const mission = missions[mi];
  const [programs, setPrograms] = useState<Record<string, Block[]>>({});
  const program = programs[mission.id] ?? [];
  const [run, setRun] = useState<Run | null>(null);
  const [result, setResult] = useState<Result>(null);
  const [tries, setTries] = useState(0);
  const [hint, setHint] = useState(false);
  const [award, setAward] = useState<string | null>(null);
  const nextKey = useRef(1);
  const timer = useRef<number | undefined>(undefined);
  const reduced = useMemo(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
  const rows = mission.kind === 'obe' ? mission.start.length : 0;
  const running = run !== null && run.at < run.states.length - 1 && !run.error;
  const allSolved = missions.every(solved);
  // Setelah jawaban benar, jawabannya dikunci dan tombol utama jadi jalan ke misi berikutnya.
  const done = Boolean(result?.ok);
  const frozen = running || done;
  const nextMi = mi < missions.length - 1 ? mi + 1 : missions.findIndex((m) => !solved(m));

  const setProgram = (p: Block[]) => {
    setPrograms((all) => ({ ...all, [mission.id]: p }));
    setRun(null);
    setResult(null);
  };
  const addBlock = (type: Kind) => {
    play('klik');
    setProgram([...program, { key: nextKey.current++, type, i: type === 'add' ? Math.min(1, rows - 1) : 0, j: type === 'add' ? 0 : 1, k: type === 'add' ? '-1' : '1' }]);
  };
  const editBlock = (key: number, patch: Partial<Block>) => setProgram(program.map((b) => (b.key === key ? { ...b, ...patch } : b)));

  const pick = (i: number) => {
    play('ganti');
    window.clearTimeout(timer.current);
    setMi(i);
    setRun(null);
    setResult(null);
    setTries(0);
    setHint(false);
  };

  function start(): void {
    if (mission.kind !== 'obe' || program.length === 0 || frozen) return;
    const states: Matrix[] = [mission.start];
    let error: Run['error'];
    for (let b = 0; b < program.length; b++) {
      const op = toOp(program[b]);
      if (typeof op === 'string') {
        error = { block: b, text: op };
        break;
      }
      states.push(applyRowOp(states[states.length - 1], op));
    }
    play('klik');
    setTries((t) => t + 1);
    setResult(null);
    setRun({ at: 0, states, error });
  }

  // Saat dibuka, langsung ke misi pertama yang belum beres (progres baru terbaca setelah hidrasi).
  useEffect(() => {
    const steps = progress.getState().steps;
    const i = missions.findIndex((m) => !steps[m.id]);
    if (i > 0) setMi(i);
  }, []);

  // Jalankan blok satu per satu, lalu nilai hasil akhirnya.
  useEffect(() => {
    if (!run || mission.kind !== 'obe') return;
    if (run.at < run.states.length - 1) {
      timer.current = window.setTimeout(() => {
        if (!reduced) play('langkah', { n: run.at });
        setRun({ ...run, at: run.at + 1 });
      }, reduced ? 0 : STEP_MS);
      return () => window.clearTimeout(timer.current);
    }
    if (result) return;
    if (run.error) {
      setResult({ ok: false, text: `Blok ${run.error.block + 1}: ${run.error.text}`, stars: 0 });
      return;
    }
    const final = run.states[run.states.length - 1];
    const ok = mission.goal === 'rref' ? isRref(final) : isRef(final);
    if (!ok) {
      setResult({
        ok: false,
        text:
          mission.goal === 'rref'
            ? 'Belum eselon baris tereduksi: tiap 1 utama harus jadi satu-satunya angka bukan nol di kolomnya.'
            : 'Belum berbentuk tangga: angka di bawah tiap 1 utama harus nol.',
        stars: 0,
      });
      return;
    }
    const n = program.length;
    const stars = n <= mission.target ? 3 : n <= mission.target + 2 ? 2 : 1;
    progress.awardStep(mission.id, tries <= 1);
    setResult({
      ok: true,
      text: n <= mission.target ? `Beres dengan ${n} blok, pas target!` : `Beres dengan ${n} blok. Target ${mission.target} blok, coba lebih ringkas?`,
      stars,
    });
  }, [run, result]);

  // Hasil misi (Jalankan atau isian jawaban): ting sebanyak bintang, atau nada turun bila belum tepat.
  useEffect(() => {
    if (result) play(result.ok ? 'bintang' : 'salah', { n: result.stars });
  }, [result]);

  // Semua misi beres: level selesai.
  useEffect(() => {
    if (!allSolved || award !== null || state.lessons[lessonId]) return;
    const res = progress.completeLesson(lessonId);
    play('dunia', { delay: 0.5 });
    setAward(res.xp > 0 ? `Dunia selesai! Bonus +${res.xp} XP dan lencana baru.` : 'Lampu jendela warga menyala.');
  }, [allSolved]);

  // H untuk petunjuk, Ctrl+Enter untuk menjalankan.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest('input, select, textarea');
      if (!typing && e.key.toLowerCase() === 'h' && mission.hint) setHint((h) => {
        if (!h) play('petunjuk');
        return !h;
      });
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) start();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // Status kunci baru dihitung setelah terpasang di browser: server tidak tahu progres pemain, jadi tampilan awalnya harus sama dengan server.
  const locked = mounted && missionStates(playable, state.lessons)[lessonId] === 'locked' && !new URLSearchParams(location.search).has('buka');
  if (locked) {
    return (
      <div className="card lesson-panel wb-locked">
        <PixelIcon name="lock" size={32} />
        <p>Misi {lessonId} masih terkunci. Selesaikan misi sebelumnya di Petualangan dulu ya.</p>
        <a className="btn btn-primary wb-locked-map" href="/petualangan/">
          <PixelIcon name="flag" size={18} />
          Ke peta Petualangan
        </a>
        <p className="muted">
          Materinya tetap bisa dibaca kapan saja: <a href={materiHref}>baca materi {lessonId}</a>.
        </p>
      </div>
    );
  }

  const shown = mission.kind === 'obe' ? (run ? run.states[run.at] : mission.start) : null;
  const activeBlock = run && run.at > 0 ? run.at - 1 : running ? 0 : -1;
  const hotOp = run && run.at > 0 ? toOp(program[run.at - 1]) : null;
  const hot = hotOp && typeof hotOp !== 'string' ? (hotOp.type === 'swap' ? [hotOp.i, hotOp.j] : [hotOp.i]) : [];
  // Vektor maju sepertiga jalan untuk setiap misi yang benar, dan baru sampai di dekat warga setelah semua misi selesai.
  // Selama program berjalan ia sudah melangkah sedikit menuju langkah berikutnya.
  const doneCount = missions.filter((m) => solved(m) || (m === mission && result?.ok)).length;
  const stepping = run && !solved(mission) && !result?.ok ? (run.at / Math.max(1, run.states.length - 1)) * 0.5 : 0;
  const vektorAt = mounted ? Math.min(1, (doneCount + stepping) / missions.length) : 0;
  const rowOpts = Array.from({ length: rows }, (_, r) => r);

  return (
    <div className="wb">
      <header className="wb-hud">
        <a className="wb-back" href="/petualangan/" aria-label="Kembali ke peta Petualangan">
          ‹
        </a>
        {world && (
          <span className="wb-thumb">
            <NpcSprite look={world.look} size={36} crop="head" />
          </span>
        )}
        <div className="wb-title">
          <b>{world?.place ?? 'Latihan'}</b>
          <small>
            Misi {lessonId} · {lessonTitle}
          </small>
        </div>
        <label className="wb-pick">
          <span className="sr-only">Pilih misi</span>
          <select value={mi} onChange={(e) => pick(Number(e.target.value))}>
            {missions.map((m, i) => (
              <option key={m.id} value={i} disabled={i > 0 && !solved(missions[i - 1]) && !solved(m)}>
                Misi {i + 1} / {missions.length}
                {solved(m) ? ' ✓' : ''}
              </option>
            ))}
          </select>
        </label>
        <div className="wb-segs" aria-hidden="true">
          {missions.map((m, i) => (
            <i key={m.id} data-on={solved(m)} data-cur={i === mi} />
          ))}
        </div>
        <a className="wb-read" href={materiHref} aria-label="Baca materi">
          <PixelIcon name="book" size={16} />
          <span>Baca materi</span>
        </a>
        <span className="wb-xp">★ {state.xp}</span>
        {/* Header situs disembunyikan di halaman misi, jadi tombol suara dan musik ada di sini. */}
        <span className="wb-audio">
          <SoundToggle />
          <MusicToggle />
        </span>
      </header>

      <div className="wb-body">
        <section className="wb-panel" aria-label="Misi">
          <p className="wb-topic">{mission.kind === 'hitung' ? mission.topic : mission.goal === 'rref' ? 'Gauss-Jordan' : 'Eliminasi Gauss'}</p>
          <h2 className="wb-mission">{mission.title}</h2>
          <p className="wb-story">
            <Rich text={mission.story} />
          </p>
          {mission.kind === 'hitung' ? (
            <HitungPanel key={mission.id} mission={mission} solved={solved(mission)} locked={done} onResult={setResult} />
          ) : (
          <>
          <p className="wb-goal">
            Tujuan: ubah matriks pesanan ke <b>{mission.goal === 'rref' ? 'eselon baris tereduksi' : 'eselon baris (bentuk tangga)'}</b>.
          </p>

          <div className="wb-prog-head">
            <b>Program</b>
            <button type="button" className="btn btn-small" disabled={!program.length || frozen} onClick={() => {
              play('urung');
              setProgram(program.slice(0, -1));
            }}>
              <PixelIcon name="undo" size={14} />
              Urungkan
            </button>
            <button type="button" className="btn btn-small" disabled={!program.length || frozen} onClick={() => {
              play('urung');
              setProgram([]);
            }}>
              <PixelIcon name="reset" size={14} />
              Kosongkan
            </button>
          </div>
          {program.length === 0 && <p className="wb-empty">Belum ada blok. Ketuk blok di bawah, satu per satu, untuk menyusun langkah OBE.</p>}
          <ol className="wb-program">
            {program.map((b, n) => (
              <li
                key={b.key}
                data-type={b.type}
                data-active={n === activeBlock || undefined}
                data-error={run?.error?.block === n || undefined}
              >
                <span className="wb-chip">{nameOf(b.type)}</span>
                <select aria-label="Baris tujuan" value={b.i} disabled={frozen} onChange={(e) => editBlock(b.key, { i: Number(e.target.value) })}>
                  {rowOpts.map((r) => (
                    <option key={r} value={r}>
                      B{r + 1}
                    </option>
                  ))}
                </select>
                {b.type === 'swap' && <span>↔</span>}
                {b.type === 'scale' && <span>×</span>}
                {b.type === 'add' && <span>+</span>}
                {b.type !== 'swap' && (
                  <input aria-label="Pengali" value={b.k} disabled={frozen} inputMode="decimal" onChange={(e) => editBlock(b.key, { k: e.target.value })} />
                )}
                {b.type !== 'scale' && (
                  <>
                    {b.type === 'add' && <span>×</span>}
                    <select aria-label="Baris sumber" value={b.j} disabled={frozen} onChange={(e) => editBlock(b.key, { j: Number(e.target.value) })}>
                      {rowOpts.map((r) => (
                        <option key={r} value={r}>
                          B{r + 1}
                        </option>
                      ))}
                    </select>
                  </>
                )}
                <button type="button" className="wb-del" aria-label="Hapus blok" disabled={frozen} onClick={() => setProgram(program.filter((x) => x.key !== b.key))}>
                  ×
                </button>
              </li>
            ))}
          </ol>
          <button type="button" className="wb-drop" disabled={frozen} onClick={() => addBlock('add')}>
            + taruh di sini
          </button>
          </>
          )}

          {hint && mission.hint && (
            <p className="wb-hint">
              <Rich text={mission.hint} />
            </p>
          )}
          {result && (
            <p className="wb-result" data-ok={result.ok} role="status">
              {result.ok && <span className="wb-stars">{'★'.repeat(result.stars) + '☆'.repeat(3 - result.stars)}</span>}
              {result.text}
            </p>
          )}
          {allSolved && (
            <div className="wb-done">
              <b>Semua misi beres!</b> {award ?? 'Misi ini sudah selesai.'}
              {!done && (
                <a className="btn btn-primary" href={nextHref}>
                  {nextLabel}
                </a>
              )}
            </div>
          )}
        </section>

        <section className="wb-world" aria-label="Dunia">
          <WorldStage chapterId={chapterId} vektorAt={vektorAt} happy={Boolean(result?.ok)} sad={result?.ok === false} idea={hint && Boolean(mission.hint)}>
            <div className="story-board wb-board">
              {shown ? (
                <Board m={shown} bar={mission.kind === 'obe' ? mission.bar : undefined} hot={hot} />
              ) : (
                <Shows mission={mission} />
              )}
            </div>
          </WorldStage>
        </section>
      </div>

      <footer className="wb-foot">
        {mission.kind === 'obe' && (
        <div className="wb-palette" aria-label="Blok OBE">
          {PALETTE.map((p) => (
            <button key={p.type} type="button" className="wb-block" data-type={p.type} disabled={frozen} onClick={() => addBlock(p.type)}>
              <b>{p.name}</b>
              <small>{p.note}</small>
            </button>
          ))}
        </div>
        )}
        <div className="wb-actions">
          <HintButton shown={hint} onChange={setHint} disabled={!mission.hint} />
          {done ? (
            allSolved || nextMi < 0 ? (
              <a className="btn btn-primary wb-run" href={nextHref}>
                {nextLabel}
                <PixelIcon name="next" size={16} />
              </a>
            ) : (
              <button type="button" className="btn btn-primary wb-run" onClick={() => pick(nextMi)}>
                Misi berikutnya
                <PixelIcon name="next" size={16} />
              </button>
            )
          ) : mission.kind === 'obe' ? (
            <>
              <span className="wb-count">
                {program.length} blok, target {mission.target}
              </span>
              <button type="button" className="btn btn-primary wb-run" disabled={!program.length || running} onClick={start}>
                <PixelIcon name="play" size={16} />
                {running ? 'Berjalan…' : 'Jalankan'}
                <kbd>Ctrl Enter</kbd>
              </button>
            </>
          ) : (
            <button type="submit" form="wb-answer" className="btn btn-primary wb-run">
              <PixelIcon name="check" size={16} />
              Periksa
              <kbd>Enter</kbd>
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
