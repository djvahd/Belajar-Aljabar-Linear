import { nextVolume, play, setVolume, useVolume, type Volume } from '../lib/sfx';
import PixelIcon, { type IconName } from './PixelIcon';

const VIEW: Record<Volume, { icon: IconName; label: string }> = {
  on: { icon: 'sound', label: 'nyala' },
  low: { icon: 'soundLow', label: 'pelan' },
  off: { icon: 'mute', label: 'mati' },
};

/** Tombol suara di HUD: nyala, pelan, mati. Pilihannya disimpan di perangkat. */
export default function SoundToggle({ className = 'chip' }: { className?: string }) {
  const volume = useVolume();
  const { icon, label } = VIEW[volume];
  return (
    <button
      type="button"
      className={`${className} sound-toggle`}
      aria-label={`Suara ${label}. Tekan untuk ganti.`}
      title={`Suara: ${label}`}
      onClick={() => {
        const next = nextVolume(volume);
        setVolume(next);
        play('klik');
      }}
    >
      <PixelIcon name={icon} size={16} />
    </button>
  );
}
