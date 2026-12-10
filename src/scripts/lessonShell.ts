import { progress } from '../lib/progressClient';

type Mode = 'pengantar' | 'materi' | 'latihan';
const MODES: Mode[] = ['pengantar', 'materi', 'latihan'];

/**
 * Mengatur satu pelajaran di browser dalam tiga mode, seperti Hyper Sheets:
 * - Pengantar: adegan dan dialog bertahap (diatur komponen StoryScene).
 * - Materi: semua bagian bacaan dalam satu halaman, daftar isi mengikuti posisi gulir.
 * - Latihan: soal satu per layar; tombol Lanjut terkunci sampai jawabannya benar, soal terakhir menandai level selesai.
 * Tanpa JavaScript semua bagian tetap tampil berurutan.
 */
const root = document.querySelector<HTMLElement>('[data-lesson]');
if (root) init(root);

function init(root: HTMLElement): void {
  document.documentElement.classList.add('js');

  const lessonId = root.dataset.lesson ?? '';
  const stepsBox = root.querySelector<HTMLElement>('#steps')!;
  const lockedPanel = root.querySelector<HTMLElement>('#locked')!;
  const completePanel = root.querySelector<HTMLElement>('#complete')!;
  const awardLine = root.querySelector<HTMLElement>('#award')!;
  const tabs = root.querySelector<HTMLElement>('.mode-tabs')!;
  const toc = root.querySelector<HTMLElement>('.toc')!;
  const tocTitle = root.querySelector<HTMLElement>('#toc-title')!;
  const tocList = root.querySelector<HTMLElement>('#toc-list')!;
  const tocFill = root.querySelector<HTMLElement>('#toc-fill')!;
  const panes = [...root.querySelectorAll<HTMLElement>('[data-pane]')];
  const all = [...stepsBox.querySelectorAll<HTMLElement>('[data-step]')];
  const reading = all.filter((s) => !s.dataset.ex);
  const quiz = all.filter((s) => s.dataset.ex);
  const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scrollTo = (el: Element, block: ScrollLogicalPosition = 'start') =>
    el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block });
  // ?buka di URL melewati penguncian bab (untuk penulis konten yang menguji pelajaran).
  const params = new URLSearchParams(location.search);

  if (!params.has('buka') && !progress.isLessonUnlocked(lessonId)) {
    for (const p of panes) p.hidden = true;
    stepsBox.hidden = true;
    lockedPanel.hidden = false;
    return;
  }
  tabs.hidden = false;

  const stepDone = (el: HTMLElement): boolean => !el.dataset.ex || Boolean(progress.getState().steps[el.dataset.ex]);
  const titleOf = (el: HTMLElement): string => el.querySelector('h2')?.textContent?.trim() ?? '';
  const quizLast = quiz.length - 1;
  // current: soal terjauh yang sudah dibuka (lanjut dari soal pertama yang belum benar). view: soal yang tampil.
  let current = quiz.every(stepDone) ? Math.max(0, quizLast) : Math.max(0, quiz.findIndex((s) => !stepDone(s)));
  let view = current;
  let mode: Mode = 'materi';
  // Materi: bagian yang sedang dibaca.
  let readingAt = 0;

  // ---------- Daftar isi ----------
  function buildToc(): void {
    const list = mode === 'latihan' ? quiz : reading;
    tocTitle.textContent = mode === 'latihan' ? 'Soal' : 'Daftar isi';
    tocList.replaceChildren(
      ...list.map((el, i) => {
        const li = document.createElement('li');
        li.dataset.toc = String(i);
        const b = document.createElement('button');
        b.type = 'button';
        b.dataset.goto = String(i);
        b.textContent = titleOf(el);
        li.append(b);
        return li;
      }),
    );
  }

  function renderToc(): void {
    const items = [...tocList.querySelectorAll<HTMLElement>('[data-toc]')];
    if (mode === 'latihan') {
      const complete = progress.isLessonDone(lessonId);
      items.forEach((li, i) => {
        const state = i === view ? 'current' : complete || stepDone(quiz[i]) ? 'done' : i <= current ? 'open' : 'locked';
        li.dataset.state = state;
        li.querySelector('button')!.disabled = state === 'locked';
      });
      const solved = quiz.filter(stepDone).length;
      tocFill.style.width = `${(solved / Math.max(1, quiz.length)) * 100}%`;
    } else {
      items.forEach((li, i) => {
        li.dataset.state = i === readingAt ? 'current' : i < readingAt ? 'done' : 'open';
        li.querySelector('button')!.disabled = false;
      });
      tocFill.style.width = `${((readingAt + 1) / Math.max(1, reading.length)) * 100}%`;
    }
  }

  // Bagian yang sedang dibaca = bagian terakhir yang judulnya sudah lewat sepertiga atas layar.
  function trackReading(): void {
    if (mode !== 'materi') return;
    const line = window.innerHeight / 3;
    let at = 0;
    reading.forEach((el, i) => {
      if (el.getBoundingClientRect().top < line) at = i;
    });
    if (at !== readingAt) {
      readingAt = at;
      renderToc();
    }
  }
  window.addEventListener('scroll', trackReading, { passive: true });

  // ---------- Tampilan per mode ----------
  function render(): void {
    const complete = progress.isLessonDone(lessonId);
    root.dataset.mode = mode;
    for (const b of tabs.querySelectorAll<HTMLButtonElement>('[data-mode]')) {
      b.setAttribute('aria-pressed', String(b.dataset.mode === mode));
    }
    for (const p of panes) p.hidden = p.dataset.pane !== mode;
    stepsBox.hidden = mode === 'pengantar';
    toc.hidden = mode === 'pengantar';
    if (mode === 'materi') {
      for (const el of all) el.hidden = Boolean(el.dataset.ex);
    } else if (mode === 'latihan') {
      for (const el of all) el.hidden = el !== quiz[view];
      quiz.forEach((el, i) => {
        const next = el.querySelector<HTMLButtonElement>('[data-next]');
        const prev = el.querySelector<HTMLButtonElement>('[data-prev]');
        if (prev) prev.hidden = i === 0;
        if (!next) return;
        next.hidden = complete && i === quizLast;
        next.textContent = i === quizLast ? 'Selesai' : 'Soal berikutnya';
        next.disabled = !stepDone(el);
      });
    }
    completePanel.hidden = !(mode === 'latihan' && complete && view === quizLast);
    renderToc();
  }

  function setMode(m: Mode, scroll = true): void {
    if (m === 'latihan' && quiz.length === 0) m = 'materi';
    mode = m;
    buildToc();
    readingAt = 0;
    render();
    const url = new URL(location.href);
    url.searchParams.set('mode', m);
    history.replaceState(null, '', url);
    if (scroll) scrollTo(tabs);
  }

  function showQuiz(i: number): void {
    view = i;
    render();
    scrollTo(tabs);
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
    if (!b) return;
    const i = Number(b.dataset.goto);
    if (mode === 'latihan') {
      if (i <= current || stepDone(quiz[i])) showQuiz(i);
    } else {
      scrollTo(reading[i]);
    }
  });

  stepsBox.addEventListener('click', (e) => {
    if (mode !== 'latihan') return;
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
    const award = progress.completeLesson(lessonId);
    awardLine.textContent =
      award.xp > 0 ? `Bab selesai! Bonus +${award.xp} XP dan lencana baru. Cek di profil.` : 'Pelajaran selesai. Lanjut terus!';
    render();
    scrollTo(completePanel, 'center');
  });

  progress.subscribe(render);

  // Mode awal: dari ?mode=, lalu Pengantar untuk level baru, Materi untuk level yang sudah selesai.
  const asked = params.get('mode') as Mode | null;
  const start: Mode = asked && MODES.includes(asked) ? asked : progress.isLessonDone(lessonId) ? 'materi' : 'pengantar';
  setMode(start, false);
}
