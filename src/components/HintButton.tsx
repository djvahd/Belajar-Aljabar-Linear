import { HINT_MAX, openHint, useHintState } from '../lib/hints';
import PixelIcon from './PixelIcon';

/** Tombol petunjuk seragam untuk latihan dan misi: ikon lampu, sisa jatah, dan tombol pintas H. */
export default function HintButton({ id, shown, onChange, disabled }: { id: string; shown: boolean; onChange: (show: boolean) => void; disabled?: boolean }) {
  const { left, opened } = useHintState(id);
  const empty = !opened && left === 0;
  return (
    <button
      type="button"
      className="btn hint-btn"
      aria-pressed={shown}
      disabled={disabled || empty}
      title={empty ? 'Jatah petunjuk di halaman ini sudah habis' : undefined}
      onClick={() => onChange(shown ? false : openHint(id))}
    >
      <PixelIcon name="bulb" size={16} />
      {shown ? 'Tutup petunjuk' : 'Petunjuk'}
      {!opened && (
        <span className="hint-left">
          {left}/{HINT_MAX}
        </span>
      )}
      <kbd>H</kbd>
    </button>
  );
}
