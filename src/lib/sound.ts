/**
 * Efectos de sonido sintetizados con Web Audio: cero archivos, cero latencia.
 * Cada efecto es una pequeña envolvente de osciladores.
 */
let ctx: AudioContext | null = null;
const KEY = "geogame:muted";

export function isMuted() {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

export function setMuted(m: boolean) {
  try {
    localStorage.setItem(KEY, m ? "1" : "0");
  } catch {}
}

function audio() {
  if (typeof window === "undefined" || isMuted()) return null;
  ctx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq: number, { at = 0, dur = 0.12, type = "sine" as OscillatorType, vol = 0.18, slideTo }: { at?: number; dur?: number; type?: OscillatorType; vol?: number; slideTo?: number } = {}) {
  const a = audio();
  if (!a) return;
  const t0 = a.currentTime + at;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(a.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

// Escala pentatónica: los combos suben de tono y siempre suenan bien.
const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];

export const sfx = {
  start() {
    tone(392, { dur: 0.1, type: "triangle" });
    tone(523.25, { at: 0.09, dur: 0.1, type: "triangle" });
    tone(783.99, { at: 0.18, dur: 0.18, type: "triangle" });
  },
  hit(combo = 1) {
    const f = PENTA[Math.min(combo - 1, PENTA.length - 1)];
    tone(f, { dur: 0.09, type: "triangle", vol: 0.2 });
    tone(f * 1.5, { at: 0.06, dur: 0.14, type: "sine", vol: 0.12 });
  },
  miss() {
    tone(220, { dur: 0.18, type: "square", vol: 0.06, slideTo: 140 });
  },
  dup() {
    tone(440, { dur: 0.06, type: "sine", vol: 0.08 });
  },
  tick() {
    tone(1200, { dur: 0.04, type: "square", vol: 0.04 });
  },
  pick() {
    tone(900, { dur: 0.03, type: "sine", vol: 0.05 });
  },
  perfect() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, { at: i * 0.08, dur: 0.22, type: "triangle", vol: 0.18 }));
  },
  end() {
    tone(392, { dur: 0.16, type: "triangle" });
    tone(329.63, { at: 0.14, dur: 0.16, type: "triangle" });
    tone(261.63, { at: 0.28, dur: 0.3, type: "triangle" });
  },
};
