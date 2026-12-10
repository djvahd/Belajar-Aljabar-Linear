import { useCallback, useEffect, useRef, useState } from 'react';
import PixelIcon from './PixelIcon';
import VektorFace, { type Crop, type Mood } from './VektorFace';

const QUIPS = [
  'Halo! Aku Vektor!',
  'Matriks itu cuma tabel angka, kok.',
  'Pelan-pelan juga sampai.',
  'Hihi, geli!',
  'Salah itu bagian dari belajar.',
  'Coba kerjakan satu level lagi?',
  'Determinan nol? Awas, tidak punya invers!',
  'Minum dulu, jangan lupa istirahat.',
];

const DIZZY_AT = 5; // jumlah colekan dalam jendela waktu
const DIZZY_WINDOW = 2500;
const SLEEP_AFTER = 20000;

interface Props {
  mood?: Mood;
  size?: number;
  crop?: Crop;
  /** Ucapan yang muncul sebentar saat maskot tampil. */
  greeting?: string;
  quips?: readonly string[];
  /** Maskot tertidur bila halaman didiamkan 20 detik. */
  idleSleep?: boolean;
}

/** Maskot yang bisa dicolek (klik, sentuh, atau Enter/Spasi), punya gelembung ucapan, dan bisa tertidur. */
export default function Mascot({ mood = 'semangat', size = 104, crop = 'full', greeting, quips = QUIPS, idleSleep = false }: Props) {
  const [override, setOverride] = useState<Mood | null>(null);
  const [bubble, setBubble] = useState<string | null>(null);
  const [poke, setPoke] = useState(0);
  const [hearts, setHearts] = useState<number[]>([]);
  const pokes = useRef<number[]>([]);
  const sleeping = useRef(false);
  const bubbleTimer = useRef<number>(0);
  const moodTimer = useRef<number>(0);
  const lastQuip = useRef(-1);

  const say = useCallback((text: string, ms = 3200) => {
    setBubble(text);
    window.clearTimeout(bubbleTimer.current);
    bubbleTimer.current = window.setTimeout(() => setBubble(null), ms);
  }, []);

  const wake = useCallback(() => {
    if (!sleeping.current) return;
    sleeping.current = false;
    setOverride(null);
    say('Hah? Aku ketiduran…', 2400);
  }, [say]);

  // Sapaan awal, dan jadwal tidur bila halaman didiamkan.
  useEffect(() => {
    if (greeting) say(greeting, 4200);
    if (!idleSleep) return;
    let timer = 0;
    const arm = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        sleeping.current = true;
        window.clearTimeout(moodTimer.current);
        setOverride('tidur');
        say('Zzz…', 60000);
      }, SLEEP_AFTER);
    };
    const onActivity = () => {
      wake();
      arm();
    };
    const events = ['pointermove', 'pointerdown', 'keydown', 'scroll'] as const;
    events.forEach((e) => window.addEventListener(e, onActivity, { passive: true }));
    arm();
    return () => {
      window.clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, onActivity));
    };
  }, [greeting, idleSleep, say, wake]);

  useEffect(
    () => () => {
      window.clearTimeout(bubbleTimer.current);
      window.clearTimeout(moodTimer.current);
    },
    [],
  );

  const onPoke = () => {
    if (sleeping.current) {
      wake();
      return;
    }
    const now = Date.now();
    pokes.current = [...pokes.current.filter((t) => now - t < DIZZY_WINDOW), now];
    setPoke((n) => n + 1);

    if (pokes.current.length >= DIZZY_AT) {
      pokes.current = [];
      setOverride('pusing');
      say('Pusing… aduh!', 2400);
      window.clearTimeout(moodTimer.current);
      moodTimer.current = window.setTimeout(() => !sleeping.current && setOverride(null), 2400);
      return;
    }

    const id = now + Math.random();
    setHearts((h) => [...h, id]);
    window.setTimeout(() => setHearts((h) => h.filter((x) => x !== id)), 950);

    let i = Math.floor(Math.random() * quips.length);
    if (i === lastQuip.current) i = (i + 1) % quips.length;
    lastQuip.current = i;
    say(quips[i]);
    setOverride('senang');
    window.clearTimeout(moodTimer.current);
    moodTimer.current = window.setTimeout(() => !sleeping.current && setOverride(null), 1200);
  };

  return (
    <div className="mascot-wrap">
      <span className="bubble" role="status" data-show={bubble ? 'true' : 'false'}>
        {bubble}
      </span>
      <button type="button" className="mascot" onClick={onPoke} aria-label="Colek Vektor">
        <VektorFace mood={override ?? mood} size={size} crop={crop} title="" poke={poke} />
        {hearts.map((id) => (
          <span key={id} className="heart" style={{ left: `${30 + ((id * 7919) % 40)}%` }} aria-hidden="true">
            <PixelIcon name="heart" size={20} className="c-heart" />
          </span>
        ))}
      </button>
    </div>
  );
}
