import PixelIcon from './PixelIcon';
import { play } from '../lib/sfx';

/** Tombol petunjuk seragam untuk latihan dan misi: ikon lampu dan tombol pintas H. */
export default function HintButton({ shown, onChange, disabled }: { shown: boolean; onChange: (show: boolean) => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      className="btn hint-btn"
      aria-pressed={shown}
      disabled={disabled}
      onClick={() => {
        if (!shown) play('petunjuk');
        onChange(!shown);
      }}
    >
      <PixelIcon name="bulb" size={16} />
      Petunjuk
      <kbd>H</kbd>
    </button>
  );
}
