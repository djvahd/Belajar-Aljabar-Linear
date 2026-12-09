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
  }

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
