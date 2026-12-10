import { progress } from '../lib/progressClient';

/**
 * Mengatur jalannya satu pelajaran di browser: menampilkan langkah satu per satu,
 * mengunci tombol "Lanjut" sampai latihan langkah itu benar, dan menandai pelajaran selesai.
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
  const steps = [...stepsBox.querySelectorAll<HTMLElement>('[data-step]')];
  const last = steps.length - 1;
  // ?buka di URL melewati penguncian bab (untuk penulis konten yang menguji pelajaran).
  const bypass = new URLSearchParams(location.search).has('buka');

  if (!bypass && !progress.isLessonUnlocked(lessonId)) {
    stepsBox.hidden = true;
    lockedPanel.hidden = false;
    return;
  }

  const stepDone = (el: HTMLElement): boolean =>
    !el.dataset.ex || Boolean(progress.getState().steps[el.dataset.ex]);
  const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let current = 0;

  function render(): void {
    const complete = progress.isLessonDone(lessonId);
    steps.forEach((el, i) => {
      el.hidden = !(complete || i <= current);
      const btn = el.querySelector<HTMLButtonElement>('[data-next]');
      if (!btn) return;
      btn.hidden = complete || i !== current;
      btn.textContent = i === last ? 'Selesai' : 'Lanjut';
      btn.disabled = !stepDone(el);
    });
    completePanel.hidden = !complete;
    renderToc(complete);
  }

  // Daftar isi: langkah selesai dicentang, langkah sekarang disorot, sisanya terkunci.
  const tocItems = [...document.querySelectorAll<HTMLElement>('[data-toc]')];
  const tocFill = document.getElementById('toc-fill');
  function renderToc(complete: boolean): void {
    tocItems.forEach((li, i) => {
      const state = complete || i < current ? 'done' : i === current ? 'current' : 'locked';
      li.dataset.state = state;
      const btn = li.querySelector('button');
      if (btn) btn.disabled = state === 'locked';
    });
    if (tocFill) tocFill.style.width = `${((complete ? steps.length : current) / Math.max(1, steps.length)) * 100}%`;
  }
  document.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLElement>('[data-goto]');
    if (!btn) return;
    const target = steps[Number(btn.dataset.goto)];
    if (target && !target.hidden) target.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
  });

  stepsBox.addEventListener('click', (e) => {
    if (!(e.target as HTMLElement).closest('[data-next]')) return;
    if (current < last) {
      current += 1;
      render();
      steps[current].scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
      return;
    }
    const award = progress.completeLesson(lessonId);
    awardLine.textContent =
      award.xp > 0
        ? `Bab selesai! Bonus +${award.xp} XP dan lencana baru. Cek di profil.`
        : 'Pelajaran selesai. Lanjut terus!';
    render();
    completePanel.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'center' });
  });

  progress.subscribe(render);
  render();
}
