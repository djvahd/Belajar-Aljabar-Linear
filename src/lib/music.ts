/**
 * Lagu tema chiptune yang dibuat langsung dengan Web Audio API, tanpa file audio.
 * Satu lagu 16 bar di C mayor (melodi pentatonik, motif Vektor C-E-G), dengan tiga aransemen:
 * utama (Beranda), tenang (peta Petualangan), pelan (halaman misi); halaman lain hening.
 * Pergantian aransemen dan menuju hening memakai fade. Posisi lagu disimpan di sessionStorage
 * supaya berlanjut setelah pindah halaman. Tombol bisu musik memutus langsung, tanpa fade.
 */
import { useSyncExternalStore } from 'react';
import { getAudio, onSfx } from './sfx';

export type Version = 'utama' | 'tenang' | 'pelan' | 'hening';
export type Layer = 'melodi' | 'arpeggio' | 'bass' | 'hihat';

export const MUSIC_KEY = 'bal-musik';
export const POS_KEY = 'bal-musik-posisi';

/** Aransemen untuk satu halaman, dari path-nya. */
export function versionFor(pathname: string): Version {
  const p = pathname.endsWith('/') ? pathname : `${pathname}/`;
  if (p === '/') return 'utama';
  if (p === '/petualangan/') return 'tenang';
  if (/^\/petualangan\/[^/]+\/[^/]+\/$/.test(p)) return 'pelan';
  return 'hening';
}

/** Kekerasan tiap lapisan per aransemen (0 = tidak bunyi), dan kekerasan keseluruhan. */
export const MIX: Record<Version, { master: number; layers: Record<Layer, number> }> = {
  utama: { master: 1, layers: { melodi: 1, arpeggio: 1, bass: 1, hihat: 1 } },
  tenang: { master: 0.85, layers: { melodi: 0.75, arpeggio: 0.7, bass: 0.9, hihat: 0 } },
  pelan: { master: 0.6, layers: { melodi: 0, arpeggio: 0.6, bass: 0.75, hihat: 0 } },
  hening: { master: 0, layers: { melodi: 0, arpeggio: 0, bass: 0, hihat: 0 } },
};

/** Puncak tiap lapisan pada kekerasan 1. Jumlahnya jauh di bawah efek suara besar (0,55). */
export const LAYER_PEAK: Record<Layer, number> = { melodi: 0.07, arpeggio: 0.05, bass: 0.11, hihat: 0.025 };

export const BPM = 96;
/** Satu langkah = seperenambelas not. */
export const STEP = 60 / BPM / 4;
export const STEPS_PER_BAR = 16;

const NOTE: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** Frekuensi dari nama nada seperti "C5" atau "A3". */
export function freq(name: string): number {
  const m = /^([A-G])(\d)$/.exec(name);
  if (!m) throw new Error(`Nada tidak dikenal: ${name}`);
  const midi = 12 * (Number(m[2]) + 1) + NOTE[m[1]];
  return 440 * 2 ** ((midi - 69) / 12);
}

const CHORDS: Record<string, string[]> = {
  C: ['C', 'E', 'G'],
  Am: ['A', 'C', 'E'],
  F: ['F', 'A', 'C'],
  G: ['G', 'B', 'D'],
  Em: ['E', 'G', 'B'],
};
/** Akor per bar: bagian A (motif) lalu bagian B (lebih lega). */
export const PROGRESSION = ['C', 'Am', 'F', 'G', 'C', 'Am', 'F', 'G', 'F', 'G', 'Em', 'Am', 'F', 'G', 'C', 'C'];

/** Melodi per bar, "nada-panjang" dalam langkah; "r" berarti jeda. Tiap bar berjumlah 16 langkah. */
export const MELODY = [
  'C5-2 E5-2 G5-4 r-2 A5-2 G5-4',
  'E5-4 C5-2 D5-2 E5-8',
  'A5-2 G5-2 A5-4 C6-4 A5-4',
  'G5-6 D5-2 E5-2 G5-2 D5-4',
  'C5-2 E5-2 G5-4 r-2 C6-2 A5-4',
  'G5-4 E5-2 G5-2 A5-8',
  'C6-2 A5-2 G5-4 E5-4 D5-4',
  'D5-4 E5-4 G5-8',
  'A5-8 G5-4 E5-4',
  'D5-8 r-4 G5-4',
  'E5-4 G5-4 A5-4 G5-4',
  'E5-12 r-4',
  'C6-4 A5-4 G5-4 A5-4',
  'G5-8 D6-4 C6-4',
  'C6-4 G5-4 E5-4 G5-4',
  'C5-2 E5-2 G5-2 C6-10',
];

export interface MusicNote { layer: Layer; step: number; len: number; f: number; v: number }

/** Susun seluruh lagu menjadi daftar nada berurutan langkah. */
export function compose(): MusicNote[] {
  const notes: MusicNote[] = [];
  MELODY.forEach((bar, b) => {
    let s = b * STEPS_PER_BAR;
    for (const tok of bar.split(' ')) {
      const [name, len] = tok.split('-');
      if (name !== 'r') notes.push({ layer: 'melodi', step: s, len: Number(len), f: freq(name), v: 1 });
      s += Number(len);
    }
  });
  PROGRESSION.forEach((ch, b) => {
    const tones = CHORDS[ch];
    const base = b * STEPS_PER_BAR;
    // Bass: akar di ketukan 1 dan 3, kuint di ketukan 4.
    const root = freq(`${tones[0]}3`);
    const fifth = freq(`${CHORDS[ch][2]}3`);
    notes.push({ layer: 'bass', step: base, len: 6, f: root, v: 1 });
    notes.push({ layer: 'bass', step: base + 8, len: 4, f: root, v: 0.9 });
    notes.push({ layer: 'bass', step: base + 12, len: 3, f: fifth, v: 0.8 });
    // Arpeggio: nada akor naik-turun tiap seperdelapan.
    const order = [0, 1, 2, 1, 0, 1, 2, 1];
    order.forEach((t, i) => notes.push({ layer: 'arpeggio', step: base + i * 2, len: 1, f: freq(`${tones[t]}5`), v: i % 4 === 0 ? 1 : 0.7 }));
    // Hi-hat di ketukan lemah.
    for (const s of [2, 6, 10, 14]) notes.push({ layer: 'hihat', step: base + s, len: 1, f: 0, v: 1 });
  });
  return notes.sort((a, b) => a.step - b.step);
}

export const LOOP_STEPS = PROGRESSION.length * STEPS_PER_BAR;

/** Posisi lagu yang dilanjutkan: posisi tersimpan ditambah waktu yang berlalu sejak disimpan. Terlalu lama: mulai dari awal. */
export function resumePosition(saved: { pos: number; at: number } | null, nowMs: number): number {
  if (!saved || !Number.isFinite(saved.pos) || !Number.isFinite(saved.at)) return 0;
  const elapsed = (nowMs - saved.at) / 1000;
  if (elapsed < 0 || elapsed > 30 * 60) return 0;
  const pos = saved.pos + elapsed / STEP;
  return ((pos % LOOP_STEPS) + LOOP_STEPS) % LOOP_STEPS;
}

/** Pilihan musik tersimpan. Belum pernah memilih: nyala, kecuali pengguna meminta gerak dikurangi. */
export function parseMusicOn(raw: string | null, reducedMotion: boolean): boolean {
  return raw === 'on' ? true : raw === 'off' ? false : !reducedMotion;
}

// ---------------------------------------------------------------- mesin pemutar (khusus browser)

const SONG = compose();
const FADE_IN = 1.2;
const FADE_NAV = 0.25;

let musicOn: boolean | null = null;
const listeners = new Set<() => void>();
let started = false;
let version: Version = 'hening';
let master: GainNode | null = null;
let duck: GainNode | null = null;
const layerGain = {} as Record<Layer, GainNode>;
let noise: AudioBuffer | null = null;
let startTime = 0;
let nextIndex = 0;
let nextLoop = 0;
let timer = 0;

function store(kind: 'local' | 'session'): Storage | null {
  try {
    return typeof window === 'undefined' ? null : kind === 'local' ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

export function getMusicOn(): boolean {
  if (musicOn === null) {
    let raw: string | null = null;
    try {
      raw = store('local')?.getItem(MUSIC_KEY) ?? null;
    } catch {
      raw = null;
    }
    const reduced = typeof window !== 'undefined' && (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
    musicOn = parseMusicOn(raw, reduced);
  }
  return musicOn;
}

export function useMusicOn(): boolean {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    getMusicOn,
    () => false,
  );
}

/** Nyalakan atau bisukan musik. Bisu memutus langsung; nyala masuk pelan (fade in). */
export function setMusicOn(on: boolean): void {
  musicOn = on;
  try {
    store('local')?.setItem(MUSIC_KEY, on ? 'on' : 'off');
  } catch {
    /* tidak tersimpan: berlaku untuk halaman ini saja */
  }
  listeners.forEach((fn) => fn());
  if (on) begin(FADE_IN);
  else cut();
}

function position(ctx: AudioContext): number {
  return (((ctx.currentTime - startTime) / STEP) % LOOP_STEPS + LOOP_STEPS) % LOOP_STEPS;
}

function savePosition(): void {
  const audio = started ? getAudio() : null;
  if (!audio) return;
  try {
    store('session')?.setItem(POS_KEY, JSON.stringify({ pos: position(audio.ctx), at: Date.now() }));
  } catch {
    /* abaikan */
  }
}

function readPosition(): { pos: number; at: number } | null {
  try {
    const raw = store('session')?.getItem(POS_KEY);
    return raw ? (JSON.parse(raw) as { pos: number; at: number }) : null;
  } catch {
    return null;
  }
}

function graph(ctx: AudioContext, bus: AudioNode): void {
  if (master) return;
  master = ctx.createGain();
  master.gain.value = 0;
  duck = ctx.createGain();
  master.connect(duck).connect(bus);
  for (const l of ['melodi', 'arpeggio', 'bass', 'hihat'] as Layer[]) {
    layerGain[l] = ctx.createGain();
    layerGain[l].gain.value = MIX[version].layers[l];
    layerGain[l].connect(master);
  }
  noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.05), ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  // Musik mengecil sebentar tiap efek suara berbunyi, supaya efeknya tetap jelas.
  onSfx(() => {
    if (!duck) return;
    const t = ctx.currentTime;
    duck.gain.cancelScheduledValues(t);
    duck.gain.setTargetAtTime(0.4, t, 0.02);
    duck.gain.setTargetAtTime(1, t + 0.35, 0.25);
  });
}

function playNote(ctx: AudioContext, n: MusicNote, at: number): void {
  const g = ctx.createGain();
  const peak = LAYER_PEAK[n.layer] * n.v;
  const dur = n.len * STEP;
  g.connect(layerGain[n.layer]);
  if (n.layer === 'hihat') {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 6000;
    g.gain.setValueAtTime(peak, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.04);
    src.connect(hp).connect(g);
    src.start(at);
    src.stop(at + 0.05);
    return;
  }
  const osc = ctx.createOscillator();
  osc.type = n.layer === 'melodi' ? 'square' : 'triangle';
  osc.frequency.setValueAtTime(n.f, at);
  const end = at + dur * (n.layer === 'arpeggio' ? 0.8 : 0.92);
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(peak, at + 0.008);
  g.gain.setTargetAtTime(peak * 0.6, at + 0.05, 0.1);
  g.gain.setValueAtTime(peak * 0.6, Math.max(at + 0.01, end - 0.03));
  g.gain.linearRampToValueAtTime(0, end);
  osc.connect(g);
  osc.start(at);
  osc.stop(end + 0.02);
}

/** Jadwalkan nada yang jatuh dalam 0,15 detik ke depan. */
function tick(): void {
  const audio = getAudio();
  if (!audio || !master) return;
  const { ctx } = audio;
  const horizon = ctx.currentTime + 0.15;
  for (;;) {
    const n = SONG[nextIndex];
    const at = startTime + (nextLoop * LOOP_STEPS + n.step) * STEP;
    if (at > horizon) break;
    if (at >= ctx.currentTime - 0.01 && MIX[version].layers[n.layer] > 0) playNote(ctx, n, Math.max(at, ctx.currentTime));
    nextIndex++;
    if (nextIndex >= SONG.length) {
      nextIndex = 0;
      nextLoop++;
    }
  }
}

/** Mulai (atau lanjutkan) lagu dari posisi tersimpan, masuk dengan fade. */
function begin(fade: number): void {
  if (!getMusicOn() || version === 'hening') return;
  const audio = getAudio();
  if (!audio) return;
  const { ctx, bus } = audio;
  if (ctx.state === 'suspended') void ctx.resume();
  graph(ctx, bus);
  if (!started) {
    const pos = resumePosition(readPosition(), Date.now());
    startTime = ctx.currentTime + 0.05 - pos * STEP;
    nextLoop = 0;
    nextIndex = SONG.findIndex((n) => n.step >= pos);
    if (nextIndex < 0) {
      nextIndex = 0;
      nextLoop = 1;
    }
    started = true;
    window.clearInterval(timer);
    timer = window.setInterval(tick, 40);
  }
  const t = ctx.currentTime;
  master!.gain.cancelScheduledValues(t);
  master!.gain.setValueAtTime(master!.gain.value, t);
  master!.gain.linearRampToValueAtTime(MIX[version].master, t + fade);
  tick();
}

/** Bisu dari tombol: putus langsung, tanpa fade. */
function cut(): void {
  const audio = getAudio();
  if (!audio || !master) return;
  savePosition();
  const t = audio.ctx.currentTime;
  master.gain.cancelScheduledValues(t);
  master.gain.setValueAtTime(0, t);
  window.clearInterval(timer);
  started = false;
}

/** Fade ke tingkat tertentu dalam `sec` detik (dipakai sebelum pindah halaman). */
function fadeTo(level: number, sec: number): void {
  const audio = getAudio();
  if (!audio || !master || !started) return;
  const t = audio.ctx.currentTime;
  master.gain.cancelScheduledValues(t);
  master.gain.setValueAtTime(master.gain.value, t);
  master.gain.linearRampToValueAtTime(level, t + sec);
}

/**
 * Pasang musik untuk halaman ini. Dipanggil sekali per halaman (dari HUD).
 * Bila konteks audio boleh langsung jalan (sudah ada interaksi di situs ini), lagu berlanjut dengan fade in;
 * kalau belum, lagu menunggu klik atau tombol pertama.
 */
export function installMusic(): void {
  if (typeof window === 'undefined' || (window as { __balMusik?: boolean }).__balMusik) return;
  (window as { __balMusik?: boolean }).__balMusik = true;
  version = versionFor(location.pathname);

  const tryStart = () => {
    if (!getMusicOn() || version === 'hening') return;
    const audio = getAudio();
    if (!audio) return;
    if (audio.ctx.state === 'running') begin(started ? FADE_NAV : 0.8);
    else void audio.ctx.resume().then(() => begin(0.8)).catch(() => {});
  };

  // Lanjutan dari halaman sebelumnya dalam sesi yang sama: coba langsung. Kunjungan pertama: tunggu interaksi.
  const ua = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation;
  if (readPosition() || ua?.hasBeenActive) {
    const audio = version !== 'hening' && getMusicOn() ? getAudio() : null;
    if (audio?.ctx.state === 'running') begin(0.8);
  }
  const onGesture = () => {
    if (!started) tryStart();
  };
  // Mouse memberi izin audio saat ditekan (pointerdown); sentuhan baru saat dilepas (pointerup/touchend).
  for (const type of ['pointerdown', 'pointerup', 'touchend', 'keydown']) window.addEventListener(type, onGesture, { capture: true });

  // Sebelum pindah halaman: simpan posisi dan mulai fade out, supaya tidak putus mendadak.
  document.addEventListener(
    'pointerdown',
    (e) => {
      const a = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>('a[href]') : null;
      if (!a || e.button !== 0 || a.target === '_blank' || a.origin !== location.origin || !started) return;
      savePosition();
      const target = versionFor(a.pathname);
      fadeTo(target === 'hening' ? 0 : MIX[version].master * 0.3, FADE_NAV);
      // Ternyata tidak pindah (mis. batal menekan): kembalikan.
      window.setTimeout(() => {
        if (document.visibilityState === 'visible') fadeTo(MIX[version].master, 0.4);
      }, 1500);
    },
    { capture: true },
  );
  window.addEventListener('pagehide', savePosition);

  // Tab disembunyikan: berhenti; kembali terlihat: lanjut dengan fade in.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      if (started) {
        savePosition();
        fadeTo(0, 0.1);
        window.clearInterval(timer);
        started = false;
      }
    } else if (getMusicOn() && version !== 'hening') {
      const audio = getAudio();
      if (audio?.ctx.state === 'running') begin(FADE_IN);
    }
  });
}
