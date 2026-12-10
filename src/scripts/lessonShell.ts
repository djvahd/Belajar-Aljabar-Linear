import { progress } from '../lib/progressClient';

type Mode = 'materi' | 'cek';
const MODES: Mode[] = ['materi', 'cek'];

/**
 * Mengatur satu materi Pustaka di browser dalam dua mode:
 * - Materi: bacaan saja, digulir; daftar isi mengikuti posisi gulir. Tidak pernah terkunci.
 * - Cek Pemahaman: opsional; soal dari materi satu per halaman, tiap soal benar memberi XP.
 * Cek Pemahaman tampil layar penuh tanpa menu situs. Petualangan (game) ada di halaman sendiri.
 * Tanpa JavaScript semua bagian tetap tampil berurutan.
 */
const root = document.querySelector<HTMLElement>('[data-lesson]');
if (root) init(root);

function init(root: HTMLElement): void {
  document.documentElement.classList.add('js');

  const lessonId = root.dataset.lesson ?? '';
  const stepsBox = root.querySelector<HTMLElement>('#steps')!;
  const completePanel = root.querySelector<HTMLElement>('#complete')!;
  const awardLine = root.querySelector<HTMLElement>('#award')!;
  const tabs = root.querySelector<HTMLElement>('.mode-tabs')!;
  const toc = root.querySelector<HTMLElement>('.toc')!;
  const tocList = root.querySelector<HTMLElement>('#toc-list')!;
  const tocFill = root.querySelector<HTMLElement>('#toc-fill')!;
  const quizSegs = root.querySelector<HTMLElement>('#quiz-segs')!;
  const quizCount = root.querySelector<HTMLElement>('#quiz-count')!;
  const panes = [...root.querySelectorAll<HTMLElement>('[data-pane]')];
  const all = [...stepsBox.querySelectorAll<HTMLElement>('[data-step]')];
  const reading = all.filter((s) => !s.dataset.ex);
  const quiz = all.filter((s) => s.dataset.ex);
  const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const params = new URLSearchParams(location.search);
  tabs.hidden = false;
  progress.markRead(lessonId, false);

  const stepDone = (el: HTMLElement): boolean => !el.dataset.ex || Boolean(progress.getState().steps[el.dataset.ex]);
  const quizLast = quiz.length - 1;
  // current: soal terjauh yang sudah dibuka (lanjut dari soal pertama yang belum benar). view: soal yang tampil.
  let current = quiz.every(stepDone) ? Math.max(0, quizLast) : Math.max(0, quiz.findIndex((s) => !stepDone(s)));
  let view = current;
  let finished = false;
  let mode: Mode = 'materi';
  let readingAt = 0;

  // ---------- Daftar isi materi ----------
  tocList.replaceChildren(
    ...reading.map((el, i) => {
      const li = document.createElement('li');
      li.dataset.toc = String(i);
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.goto = String(i);
      b.textContent = el.querySelector('h2')?.textContent?.trim() ?? '';
      li.append(b);
      return li;
    }),
  );
  function renderToc(): void {
    tocList.querySelectorAll<HTMLElement>('[data-toc]').forEach((li, i) => {
      li.dataset.state = i === readingAt ? 'current' : i < readingAt ? 'done' : 'open';
    });
    tocFill.style.width = `${((readingAt + 1) / Math.max(1, reading.length)) * 100}%`;
  }
  // Bagian yang sedang dibaca = bagian terakhir yang judulnya sudah lewat sepertiga atas layar.
  window.addEventListener(
    'scroll',
    () => {
      if (mode !== 'materi') return;
      let at = 0;
      reading.forEach((el, i) => {
        if (el.getBoundingClientRect().top < window.innerHeight / 3) at = i;
      });
      if (at !== readingAt) {
        readingAt = at;
        renderToc();
      }
      // Sampai di bawah halaman = materi selesai dibaca.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80) progress.markRead(lessonId, true);
    },
    { passive: true },
  );

  // ---------- Bilah atas latihan ----------
  quizSegs.replaceChildren(...quiz.map(() => document.createElement('i')));
  function renderQuizBar(): void {
    [...quizSegs.children].forEach((seg, i) => {
      (seg as HTMLElement).dataset.on = String(finished || stepDone(quiz[i]) || i <= view);
    });
    quizCount.textContent = finished ? 'Selesai' : `Cek pemahaman · ${view + 1} dari ${quiz.length}`;
  }

  // ---------- Tampilan per mode ----------
  function render(): void {
    const immersive = mode !== 'materi';
    document.body.classList.toggle('immersive', immersive);
    root.dataset.mode = mode;
    for (const b of tabs.querySelectorAll<HTMLButtonElement>('[data-mode]')) {
      b.setAttribute('aria-pressed', String(b.dataset.mode === mode));
    }
    for (const p of panes) p.hidden = p.dataset.pane !== mode;
    toc.hidden = mode !== 'materi';
    stepsBox.hidden = mode === 'cek' && finished;
    if (mode === 'materi') {
      for (const el of all) el.hidden = Boolean(el.dataset.ex);
    } else {
      for (const el of all) el.hidden = el !== quiz[view];
      quiz.forEach((el, i) => {
        const next = el.querySelector<HTMLButtonElement>('[data-next]');
        const prev = el.querySelector<HTMLButtonElement>('[data-prev]');
        if (prev) prev.hidden = i === 0;
        if (!next) return;
        next.textContent = i === quizLast ? 'Selesai' : 'Soal berikutnya';
        next.disabled = !stepDone(el);
      });
      renderQuizBar();
    }
    completePanel.hidden = !(mode === 'cek' && finished);
    renderToc();
  }

  function setMode(m: Mode): void {
    if (m === 'cek' && quiz.length === 0) m = 'materi';
    mode = m;
    if (m === 'cek') finished = false;
    readingAt = 0;
    render();
    const url = new URL(location.href);
    url.searchParams.set('mode', m);
    history.replaceState(null, '', url);
    window.scrollTo({ top: 0 });
  }

  function showQuiz(i: number): void {
    view = i;
    render();
    window.scrollTo({ top: 0 });
  }

  // ---------- Kejadian ----------
  tabs.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-mode]');
    if (b) setMode(b.dataset.mode as Mode);
  });
  root.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-mode-go]');
    if (b) setMode(b.dataset.modeGo as Mode);
  });
  window.addEventListener('lesson:mode', (e) => setMode((e as CustomEvent<Mode>).detail));

  tocList.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-goto]');
    if (b) reading[Number(b.dataset.goto)].scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
  });

  stepsBox.addEventListener('click', (e) => {
    if (mode !== 'cek') return;
    const target = e.target as HTMLElement;
    if (target.closest('[data-prev]')) {
      if (view > 0) showQuiz(view - 1);
      return;
    }
    if (!target.closest('[data-next]')) return;
    if (view < quizLast) {
      if (view === current) current += 1;
      showQuiz(view + 1);
      return;
    }
    const steps = progress.getState().steps;
    const firstTry = quiz.filter((el) => steps[el.dataset.ex!]?.firstTry).length;
    awardLine.textContent = `${firstTry} dari ${quiz.length} soal benar di percobaan pertama. XP-nya sudah masuk.`;
    finished = true;
    render();
    window.scrollTo({ top: 0 });
  });

  progress.subscribe(render);

  // Mode awal: dari ?mode=, selain itu Materi.
  const asked = params.get('mode') as Mode | null;
  setMode(asked && MODES.includes(asked) ? asked : 'materi');
}
