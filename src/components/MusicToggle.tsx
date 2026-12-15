import { setMusicOn, useMusicOn } from '../lib/music';
import PixelIcon from './PixelIcon';

/** Tombol musik latar: nyala atau mati, terpisah dari efek suara. Pilihannya disimpan di perangkat. */
export default function MusicToggle({ className = 'chip' }: { className?: string }) {
  const on = useMusicOn();
  return (
    <button
      type="button"
      className={`${className} sound-toggle`}
      aria-pressed={on}
      aria-label={on ? 'Musik nyala. Tekan untuk mematikan.' : 'Musik mati. Tekan untuk menyalakan.'}
      title={on ? 'Musik: nyala' : 'Musik: mati'}
      onClick={() => setMusicOn(!on)}
    >
      <PixelIcon name={on ? 'music' : 'musicOff'} size={16} />
    </button>
  );
}
