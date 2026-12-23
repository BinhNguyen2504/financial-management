// An original bed and effects, synthesised from scratch: no samples, no third-party rights.
// Replace video/audio/music.wav with a licensed track at any time and run render.mjs again.
import { mkdir, writeFile } from "node:fs/promises";
import { buildTimeline } from "./timeline.mjs";

const rate = 48_000;
const timeline = buildTimeline();
const { by, events } = timeline;
const total = Math.ceil((timeline.duration + 0.05) * rate);
let seed = 20261223;
const noise = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 2 ** 31 - 1;
};
const track = () => [new Float32Array(total), new Float32Array(total)];
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
const add = ([left, right], at, samples, gain = 1, pan = 0) => {
  const start = Math.round(at * rate),
    l = gain * Math.cos(((pan + 1) * Math.PI) / 4),
    r = gain * Math.sin(((pan + 1) * Math.PI) / 4);
  for (let i = 0; i < samples.length && start + i < total; i++)
    if (start + i >= 0) {
      left[start + i] += samples[i] * l;
      right[start + i] += samples[i] * r;
    }
};
const make = (seconds, fn) =>
  Float32Array.from({ length: Math.round(seconds * rate) }, (_, i) =>
    fn(i / rate, i),
  );

// Instruments
const keys = (midi, seconds = 1.8, bright = 1) => {
  const f = hz(midi);
  return make(seconds, (t) => {
    const env =
      Math.min(1, t / 0.004) *
      Math.exp(-t * (2.1 + f / 900)) *
      Math.min(1, (seconds - t) / 0.05);
    const mod =
      Math.sin(2 * Math.PI * f * 2 * t) * 0.9 * bright * Math.exp(-t * 7);
    return (
      env *
      (Math.sin(2 * Math.PI * f * t + mod) +
        0.18 * Math.sin(2 * Math.PI * f * 4.003 * t) * Math.exp(-t * 14))
    );
  });
};
const pad = (midi, seconds) => {
  const f = hz(midi);
  return make(seconds, (t) => {
    const env = Math.min(1, t / 0.9) * Math.min(1, (seconds - t) / 0.9);
    let v = 0;
    for (const d of [-0.0022, 0, 0.0025])
      v +=
        Math.sin(2 * Math.PI * f * (1 + d) * t) +
        0.28 * Math.sin(4 * Math.PI * f * (1 + d) * t + 1) +
        0.1 * Math.sin(6 * Math.PI * f * (1 + d) * t + 2);
    return (env * v) / 3;
  });
};
const bass = (midi, seconds) => {
  const f = hz(midi);
  return make(
    seconds,
    (t) =>
      Math.min(1, t / 0.012) *
      Math.exp(-t * 1.5) *
      Math.min(1, (seconds - t) / 0.06) *
      (Math.sin(2 * Math.PI * f * t) +
        0.35 * Math.sin(4 * Math.PI * f * t) +
        0.12 * Math.sin(6 * Math.PI * f * t)),
  );
};
const kick = () =>
  make(
    0.26,
    (t) =>
      Math.exp(-t * 17) *
      Math.sin(2 * Math.PI * (48 * t + 4.2 * (1 - Math.exp(-t * 28)))),
  );
const shaker = () => {
  let last = 0;
  return make(0.07, (t) => {
    const n = noise(),
      high = n - last;
    last = n;
    return high * Math.min(1, t / 0.012) * Math.exp(-t * 62);
  });
};
const click = (pitch = 1) => {
  let low = 0;
  return make(0.05, (t) => {
    low += (noise() - low) * 0.45;
    return (
      low * Math.exp(-t * 210) +
      0.5 * Math.exp(-t * 130) * Math.sin(2 * Math.PI * 1750 * pitch * t)
    );
  });
};
const tick = (pitch) => {
  let low = 0;
  return make(0.035, (t) => {
    low += (noise() - low) * 0.3;
    return (
      low * Math.exp(-t * 190) +
      0.22 * Math.exp(-t * 170) * Math.sin(2 * Math.PI * 950 * pitch * t)
    );
  });
};
const pop = (pitch) =>
  make(
    0.13,
    (t) =>
      Math.min(1, t / 0.003) *
      Math.exp(-t * 33) *
      Math.sin(2 * Math.PI * pitch * (t + 0.9 * t * t)),
  );
const coin = () =>
  make(
    1.1,
    (t) =>
      (Math.exp(-t * 5) * Math.sin(2 * Math.PI * 1976 * t) +
        (t > 0.07
          ? Math.exp(-(t - 0.07) * 4.2) *
            Math.sin(2 * Math.PI * 2637 * (t - 0.07))
          : 0)) *
      Math.min(1, t / 0.002),
  );
const whoosh = (seconds) => {
  let a = 0,
    b = 0;
  return make(seconds, (t) => {
    const x = t / seconds,
      c = 0.02 + 0.2 * Math.sin(Math.PI * x) ** 2;
    const n = noise();
    a += (n - a) * c;
    b += (a - b) * c;
    return (a - b) * Math.sin(Math.PI * x) ** 2;
  });
};

// Arrangement: 96 BPM in D major; each scene decides how much of the band plays.
const beat = 60 / 96,
  bar = beat * 4;
const chords = [
  { root: 38, notes: [62, 66, 69, 73] },
  { root: 37, notes: [61, 64, 69, 71] },
  { root: 35, notes: [59, 62, 66, 69] },
  { root: 43, notes: [59, 62, 66, 71] },
];
const last = events.slogan;
const energy = (t) =>
  t < by.brand.start
    ? { arp: 0.45, pad: 0.35, bass: 0, drums: 0 }
    : t < by.jars.start
      ? { arp: 0.7, pad: 0.6, bass: 0.5, drums: 0 }
      : t < by.overview.start
        ? { arp: 0.85, pad: 0.6, bass: 0.8, drums: 0.7 }
        : t < by.fund.start
          ? { arp: 1, pad: 0.75, bass: 0.9, drums: 0.9 }
          : t < by.goal.start
            ? { arp: 0.5, pad: 1, bass: 0.55, drums: 0 }
            : t < by.report.start
              ? { arp: 0.85, pad: 0.9, bass: 0.8, drums: 0.6 }
              : { arp: 1, pad: 1, bass: 1, drums: 1 };
const music = track(),
  effects = track();
const pattern = [0, 2, 1, 3, 2, 1, 3, 2];
for (let n = 0; n * bar < last - 0.2; n++) {
  const start = n * bar,
    chord = chords[n % 4],
    length = Math.min(bar, last - start);
  for (const [i, note] of chord.notes.entries())
    add(
      music,
      start - 0.15,
      pad(note - 12, length + 0.9),
      0.05 * energy(start + 0.1).pad,
      (i - 1.5) / 3,
    );
  for (let s = 0; s < 8; s++) {
    const t = start + (s * beat) / 2;
    if (t > last - 0.1) break;
    const e = energy(t);
    if (e.arp < 0.5 && s % 2) continue;
    add(
      music,
      t,
      keys(
        chord.notes[pattern[s]] + (s === 3 && n % 2 ? 12 : 0),
        1.8,
        0.6 + 0.4 * e.arp,
      ),
      (s % 4 ? 0.1 : 0.14) * e.arp,
      s % 2 ? 0.35 : -0.3,
    );
    if (e.drums) add(music, t, shaker(), (s % 2 ? 0.075 : 0.04) * e.drums, 0.2);
  }
  for (const b of [0, 2.5]) {
    const t = start + b * beat,
      e = energy(t);
    if (e.bass && t < last - 0.3)
      add(music, t, bass(chord.root, Math.min(1.4, last - t)), 0.2 * e.bass);
  }
  for (const b of [0, 2]) {
    const t = start + b * beat,
      e = energy(t);
    if (e.drums && t < last - 0.1) add(music, t, kick(), 0.3 * e.drums);
  }
}
// The slogan lands on a resolved chord that rings out to the end.
const ring = timeline.duration - last;
for (const [i, note] of [50, 57, 62, 66, 69, 74].entries()) {
  add(music, last + i * 0.035, keys(note, 5, 0.9), 0.15, (i - 2.5) / 4);
  add(music, last, pad(note - 12, ring), 0.05, (2.5 - i) / 4);
}
add(music, last, bass(38, 3), 0.24);
for (const [i, note] of [69, 74, 78, 81].entries())
  add(
    music,
    events.cta + (i * beat) / 2,
    keys(note, 2.4, 0.7),
    0.085,
    i % 2 ? 0.3 : -0.3,
  );

// Every effect belongs to something visible.
add(effects, events.number, coin(), 0.1);
events.leave.forEach((t, i) =>
  add(effects, t, pop(520 - i * 60), 0.16, -0.4 + i * 0.27),
);
events.into.forEach((t, i) =>
  add(effects, t + 0.42, pop(430 + i * 70), 0.15, 0.3 - i * 0.2),
);
add(effects, events.coin + 0.38, coin(), 0.13);
add(effects, by.jars.start - 0.1, whoosh(0.7), 0.34);
add(effects, events.press, click(), 0.5);
events.rows.forEach((t, i) =>
  add(
    effects,
    t,
    keys([74, 76, 78, 81, 86][i], 1.2, 0.8),
    0.12,
    -0.3 + i * 0.15,
  ),
);
add(effects, events.open, click(1.05), 0.5);
events.keys.forEach((t, i) =>
  add(effects, t, tick([1, 1.12, 0.94, 1.06, 0.98][i]), 0.6, 0.1),
);
add(effects, events.save, click(0.95), 0.5);
add(effects, events.save + 0.32, keys(81, 0.9, 0.6), 0.09);
for (const id of ["overview", "fund", "goal", "report"])
  add(effects, by[id].start - 0.2, whoosh(0.5), 0.15);
events.numbers.forEach((t, i) => add(effects, t, pop(600 + i * 90), 0.1));
add(effects, by.close.start - 0.25, whoosh(0.8), 0.34);

/** A small room, so dry tones do not sound pasted on. */
function reverb([left, right], amount) {
  const wet = [left, right].map((input, side) => {
    const sum = new Float32Array(total);
    for (const [delay, feedback] of [
      [1487, 0.78],
      [1601, 0.77],
      [1867, 0.75],
      [2053, 0.74],
    ]) {
      const size = delay + side * 23,
        line = new Float32Array(size);
      let damp = 0;
      for (let i = 0; i < total; i++) {
        const out = line[i % size];
        damp += (out - damp) * 0.42;
        line[i % size] = input[i] + damp * feedback;
        sum[i] += out / 4;
      }
    }
    for (const size of [556, 225]) {
      const line = new Float32Array(size);
      for (let i = 0; i < total; i++) {
        const old = line[i % size],
          value = sum[i] + old * 0.5;
        line[i % size] = value;
        sum[i] = old - value * 0.5;
      }
    }
    return sum;
  });
  return [left, right].map((dry, side) =>
    dry.map((v, i) => v + wet[side][i] * amount),
  );
}
function wav([left, right], peak) {
  let max = 0;
  for (const c of [left, right])
    for (const v of c) max = Math.max(max, Math.abs(v));
  const fade = 1.2 * rate,
    data = Buffer.alloc(44 + total * 4);
  data.write("RIFF", 0);
  data.writeUInt32LE(36 + total * 4, 4);
  data.write("WAVEfmt ", 8);
  data.writeUInt32LE(16, 16);
  data.writeUInt16LE(1, 20);
  data.writeUInt16LE(2, 22);
  data.writeUInt32LE(rate, 24);
  data.writeUInt32LE(rate * 4, 28);
  data.writeUInt16LE(4, 32);
  data.writeUInt16LE(16, 34);
  data.write("data", 36);
  data.writeUInt32LE(total * 4, 40);
  for (let i = 0; i < total; i++) {
    const g = (peak / max) * Math.min(1, (total - i) / fade);
    data.writeInt16LE(Math.round(left[i] * g * 32767), 44 + i * 4);
    data.writeInt16LE(Math.round(right[i] * g * 32767), 46 + i * 4);
  }
  return data;
}
const out = new URL("./video/audio/", import.meta.url);
await mkdir(out, { recursive: true });
await writeFile(new URL("music.wav", out), wav(reverb(music, 0.3), 0.7));
await writeFile(new URL("effects.wav", out), wav(reverb(effects, 0.16), 0.6));
console.log("Nhạc và tiếng động:", timeline.duration, "giây");
