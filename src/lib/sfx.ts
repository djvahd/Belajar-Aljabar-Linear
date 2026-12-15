/**
 * Efek suara chiptune yang dibuat langsung dengan Web Audio API, tanpa file audio.
 * Semua nada diambil dari C mayor pentatonik dan dijaga di pita yang jelas di speaker HP (sekitar 500 Hz ke atas).
 * Suara hanya diputar sebagai jawaban atas aksi pengguna, dan bisa dibisukan lewat tombol di header.
 */
import { useSyncExternalStore } from 'react';

export type Volume = 'on' | 'low' | 'off';
export type SfxName = 'klik' | 'langkah' | 'benar' | 'salah' | 'koin' | 'bintang' | 'levelup' | 'dunia' | 'petunjuk' | 'pintu' | 'nav' | 'ganti' | 'urung' | 'cekSelesai' | 'lencana';

export const VOLUME_KEY = 'bal-suara';
const VOLUMES: readonly Volume[] = ['on', 'low', 'off'];
export const MASTER: Record<Volume, number> = { on: 1, low: 0.35, off: 0 };

/** Baca pilihan volume tersimpan. Belum pernah memilih: bisu bila pengguna meminta gerak dikurangi. */
export function parseVolume(raw: string | null, reducedMotion: boolean): Volume {
  return VOLUMES.includes(raw as Volume) ? (raw as Volume) : reducedMotion ? 'off' : 'on';
}

/** Urutan tombol: nyala, pelan, mati, lalu kembali nyala. */
export function nextVolume(v: Volume): Volume {
  return VOLUMES[(VOLUMES.indexOf(v) + 1) % VOLUMES.length];
}

/** Satu nada: frekuensi (Hz), mulai dan lama (detik), bentuk gelombang, kekerasan relatif, dan frekuensi akhir bila meluncur. */
export interface Note { f: number; t: number; d: number; w: OscillatorType; v: number; to?: number }

// C mayor pentatonik dari C5 ke atas.
const N = { C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880, C6: 1046.5, D6: 1174.66, E6: 1318.51, G6: 1567.98, A6: 1760, C7: 2093, E7: 2637.02 };
const SCALE = [N.E5, N.G5, N.A5, N.C6, N.D6, N.E6, N.G6, N.A6, N.C7];
/** Motif Vektor: tiga nada naik C, E, G, muncul lagi di momen besar. */
const motif = (base: number, step: number, v: number, w: OscillatorType = 'square'): Note[] =>
  [1, 1.25992, 1.49831].map((r, i) => ({ f: base * r, t: i * step, d: step * 0.9, w, v }));

/** Bentuk dan isi nada tiap efek, sebelum disetarakan kekerasannya. */
function raw(name: SfxName, n = 0): Note[] {
  switch (name) {
    case 'klik':
      return [{ f: N.C6, t: 0, d: 0.04, w: 'square', v: 0.24 }];
    case 'nav':
      return [{ f: N.G5, t: 0, d: 0.035, w: 'triangle', v: 0.2 }];
    case 'langkah':
      return [{ f: SCALE[Math.max(0, n) % SCALE.length], t: 0, d: 0.05, w: 'triangle', v: 0.28 }];
    case 'petunjuk':
      return [
        { f: N.G6, t: 0, d: 0.06, w: 'triangle', v: 0.3 },
        { f: N.C7, t: 0.06, d: 0.12, w: 'triangle', v: 0.24 },
      ];
    case 'benar':
      return [
        { f: N.E6, t: 0, d: 0.07, w: 'square', v: 0.52 },
        { f: N.G6, t: 0.07, d: 0.14, w: 'square', v: 0.52 },
      ];
    case 'salah':
      return [
        { f: N.E5, t: 0, d: 0.09, w: 'triangle', v: 0.45 },
        { f: N.C5, t: 0.09, d: 0.16, w: 'triangle', v: 0.45 },
      ];
    case 'koin':
      return [
        { f: N.G6, t: 0, d: 0.05, w: 'square', v: 0.38 },
        { f: N.C7, t: 0.05, d: 0.16, w: 'square', v: 0.33 },
      ];
    case 'ganti':
      return [
        { f: N.D6, t: 0, d: 0.04, w: 'square', v: 0.28 },
        { f: N.G6, t: 0.04, d: 0.06, w: 'square', v: 0.28 },
      ];
    case 'urung':
      return [{ f: N.G5, to: N.E5, t: 0, d: 0.06, w: 'triangle', v: 0.2 }];
    case 'cekSelesai':
      return [...motif(N.C6, 0.09, 0.6), { f: N.C7, t: 0.3, d: 0.3, w: 'square', v: 0.75 }];
    case 'lencana':
      return [
        { f: N.G6, t: 0, d: 0.07, w: 'square', v: 0.7 },
        { f: N.C7, t: 0.07, d: 0.14, w: 'square', v: 0.85 },
        ...[N.E7, N.C7, N.E7].map((f, i) => ({ f, t: 0.24 + i * 0.05, d: 0.04, w: 'triangle' as const, v: 0.4 })),
      ];
    case 'pintu':
      return [{ f: N.C5, to: N.G6, t: 0, d: 0.16, w: 'square', v: 0.38 }];
    case 'bintang': {
      const tings = [N.C6, N.E6, N.G6].slice(0, Math.min(3, Math.max(1, n)));
      return tings.map((f, i) => ({ f, t: i * 0.14, d: 0.12, w: 'square' as const, v: 0.45 }));
    }
    case 'levelup':
      return [
        ...motif(N.C6, 0.08, 0.7),
        ...[N.C6, N.E6, N.G6, N.C7].map((f, i) => ({ f, t: 0.28 + i * 0.06, d: i === 3 ? 0.35 : 0.06, w: 'square' as const, v: 0.8 })),
      ];
    case 'dunia':
      return [
        ...motif(N.C5, 0.14, 0.7),
        ...motif(N.C6, 0.1, 0.8).map((x) => ({ ...x, t: x.t + 0.5 })),
        { f: N.C7, t: 0.85, d: 0.6, w: 'square', v: 1 },
        { f: N.G6, t: 0.85, d: 0.6, w: 'triangle', v: 0.6 },
      ];
  }
}

/** Kekerasan efektif relatif terhadap gelombang kotak: triangle terdengar sekitar 4,8 dB lebih pelan (RMS 1/akar 3). */
export const WAVE_LOUDNESS: Partial<Record<OscillatorType, number>> = { square: 1, triangle: 1 / Math.sqrt(3) };
const loud = (x: Note) => x.v * (WAVE_LOUDNESS[x.w] ?? 1);

/**
 * Resep efek, disetarakan: nada paling keras di tiap efek dibuat sama kerasnya untuk semua efek,
 * jadi klik dan fanfare sama-sama terdengar jelas. Perbandingan nada di dalam satu efek tetap.
 */
export function recipe(name: SfxName, n = 0): Note[] {
  const notes = raw(name, n);
  const top = Math.max(...notes.map(loud));
  // Target = kekerasan triangle penuh, supaya efek yang hanya triangle tetap muat (v paling besar 1).
  const k = (WAVE_LOUDNESS.triangle ?? 1) / top;
  return notes.map((x) => ({ ...x, v: Math.min(1, x.v * k) }));
}

const BIG: ReadonlySet<SfxName> = new Set(['levelup', 'dunia', 'cekSelesai', 'lencana']);
// Tingkat dasar satu nada. Nada yang bertumpuk di satu resep dijaga jumlahnya di bawah 1 (lihat tes), dan limiter di ujung rantai menahan sisanya.
export const PEAK = 0.8;

function storage(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

function initialVolume(): Volume {
  if (typeof window === 'undefined') return 'on';
  let raw: string | null = null;
  try {
    raw = storage()?.getItem(VOLUME_KEY) ?? null;
  } catch {
    raw = null;
  }
  return parseVolume(raw, window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
}

let volume: Volume | null = null;
const listeners = new Set<() => void>();
let ctx: AudioContext | null = null;
let bus: AudioNode | null = null;
let active: { osc: OscillatorNode; g: GainNode; start: number; end: number }[] = [];
// Selama fanfare dunia berbunyi, suara lain (termasuk naik level) tidak ikut menumpuk.
let duniaUntil = 0;

export function getVolume(): Volume {
  if (volume === null) volume = initialVolume();
  return volume;
}

export function setVolume(v: Volume): void {
  volume = v;
  try {
    storage()?.setItem(VOLUME_KEY, v);
  } catch {
    /* penyimpanan penuh atau diblokir: pilihan berlaku untuk halaman ini saja */
  }
  listeners.forEach((fn) => fn());
}

export function useVolume(): Volume {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    getVolume,
    () => 'on',
  );
}

/**
 * AudioContext dan limiter bersama untuk efek suara dan musik. Dibuat sekali, saat pertama dibutuhkan.
 * Limiter pengaman: suara yang bertumpuk tidak pecah (clipping).
 */
export function getAudio(): { ctx: AudioContext; bus: AudioNode } | null {
  if (typeof window === 'undefined' || !('AudioContext' in window)) return null;
  if (!ctx) {
    ctx = new AudioContext();
    const lim = ctx.createDynamicsCompressor();
    lim.threshold.value = -3;
    lim.knee.value = 0;
    lim.ratio.value = 20;
    lim.attack.value = 0.002;
    lim.release.value = 0.08;
    lim.connect(ctx.destination);
    bus = lim;
  }
  return { ctx, bus: bus! };
}

const sfxListeners = new Set<() => void>();
/** Dipanggil tiap efek berbunyi; musik memakainya untuk mengecil sebentar (ducking). */
export function onSfx(fn: () => void): void {
  sfxListeners.add(fn);
}

/** Putar satu efek. Diam bila dibisukan, di server, atau sebelum pengguna pernah berinteraksi dengan halaman. */
export function play(name: SfxName, opts: { n?: number; delay?: number } = {}): void {
  const master = MASTER[getVolume()];
  if (!master || typeof window === 'undefined' || !('AudioContext' in window)) return;
  const ua = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation;
  if (ua && !ua.hasBeenActive) return;
  try {
    const audio = getAudio();
    if (!audio) return;
    const { ctx, bus } = audio;
    if (ctx.state === 'suspended') void ctx.resume();
    sfxListeners.forEach((fn) => fn());
    const now = ctx.currentTime + 0.005 + (opts.delay ?? 0);
    active = active.filter((a) => a.end > ctx!.currentTime);
    if (name !== 'dunia' && ctx.currentTime < duniaUntil) return;
    // Momen besar memotong suara yang masih berbunyi saat ia mulai, supaya tidak menumpuk.
    if (BIG.has(name)) {
      const cut = active.filter((a) => a.end > now);
      for (const a of cut) {
        const at = Math.max(ctx.currentTime, Math.min(now, a.start));
        a.g.gain.cancelScheduledValues(at);
        a.g.gain.setTargetAtTime(0, at, 0.01);
        a.osc.stop(at + 0.05);
      }
      active = active.filter((a) => !cut.includes(a));
    }
    for (const note of recipe(name, opts.n)) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const start = now + note.t;
      const end = start + note.d;
      osc.type = note.w;
      osc.frequency.setValueAtTime(note.f, start);
      if (note.to) osc.frequency.exponentialRampToValueAtTime(note.to, end);
      const peak = PEAK * note.v * master;
      g.gain.setValueAtTime(0, start);
      g.gain.linearRampToValueAtTime(peak, start + 0.005);
      g.gain.setValueAtTime(peak, Math.max(start + 0.005, end - 0.03));
      g.gain.linearRampToValueAtTime(0, end);
      osc.connect(g).connect(bus);
      osc.start(start);
      osc.stop(end + 0.02);
      active.push({ osc, g, start, end: end + 0.02 });
      if (name === 'dunia') duniaUntil = Math.max(duniaUntil, end);
    }
  } catch {
    /* audio tidak tersedia: situs tetap jalan tanpa suara */
  }
}

/**
 * Suara navigasi: menu header/tab bar dan pintu ke dunia misi. Dipasang sekali per halaman.
 * Diputar saat ditekan, sebelum pindah halaman, karena halaman baru belum boleh bersuara.
 */
export function installNavSounds(): void {
  if (typeof document === 'undefined' || (window as { __balSfx?: boolean }).__balSfx) return;
  (window as { __balSfx?: boolean }).__balSfx = true;
  const handle = (target: EventTarget | null) => {
    const el = target instanceof Element ? target : null;
    if (!el) return;
    if (el.closest('.home-door, a.level')) play('pintu');
    else if (el.closest('.nav a, .tabbar a')) play('nav');
  };
  document.addEventListener('pointerdown', (e) => e.button === 0 && handle(e.target), { capture: true });
  // Klik dari keyboard (Enter pada tautan) tidak didahului pointerdown.
  document.addEventListener('click', (e) => e.detail === 0 && handle(e.target), { capture: true });
}
