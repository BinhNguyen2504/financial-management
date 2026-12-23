// Small helpers for mono 16-bit speech: find the words, cut the silence, write a WAV file.
export const RATE = 24000; // samples per second, the native rate of the voices
const FRAME = RATE / 100;

/** For every 10 ms: is someone speaking? `floor` is a share of the loudest moment. */
function voiced(samples, floor) {
  const levels = [];
  for (let at = 0; at + FRAME <= samples.length; at += FRAME) {
    let sum = 0;
    for (let i = at; i < at + FRAME; i++) sum += samples[i] ** 2;
    levels.push(Math.sqrt(sum / FRAME));
  }
  const limit = Math.max(...levels) * floor;
  return levels.map((level) => level > limit);
}

export function trim(samples) {
  const on = voiced(samples, 0.02);
  const first = on.indexOf(true);
  const last = on.lastIndexOf(true);
  return samples.slice(
    Math.max(0, first - 2) * FRAME,
    Math.min(on.length, last + 6) * FRAME,
  );
}

/** Times each caption of one spoken sentence by the pause nearest to where its text ends. */
export function split(samples, phrases) {
  const on = voiced(samples, 0.06); // a breath between two clauses is still a pause
  const total = samples.length / RATE;
  const pauses = [];
  for (let i = 0; i < on.length; i++) {
    if (on[i]) continue;
    const from = i;
    while (i < on.length && !on[i]) i++;
    if (i - from >= 7 && from > 0 && i < on.length)
      pauses.push({ from: from / 100, to: i / 100 });
  }
  const all = phrases.join("").length;
  const result = [];
  let start = 0;
  let read = 0;
  phrases.forEach((phrase, i) => {
    read += phrase.length;
    if (i === phrases.length - 1) return result.push({ start, end: total });
    const guess = (read / all) * total;
    // A longer pause is worth more than an exact position.
    const cost = ({ from, to }) => Math.abs(from - guess) - (to - from) * 2;
    const pause = pauses
      .filter(({ from }) => from > start + 0.3 && Math.abs(from - guess) < 0.9)
      .sort((a, b) => cost(a) - cost(b))[0];
    if (!pause) throw new Error(`Không tìm thấy chỗ ngắt sau "${phrase}"`);
    result.push({ start, end: pause.from });
    start = pause.to;
  });
  return result;
}

export const silence = (seconds) => new Int16Array(Math.round(RATE * seconds));

export function concat(parts) {
  const all = new Int16Array(parts.reduce((sum, part) => sum + part.length, 0));
  let at = 0;
  for (const part of parts) {
    all.set(part, at);
    at += part.length;
  }
  return all;
}

export function wavFile(samples) {
  const head = Buffer.alloc(44);
  const bytes = samples.length * 2;
  head.write("RIFF", 0);
  head.writeUInt32LE(36 + bytes, 4);
  head.write("WAVEfmt ", 8);
  head.writeUInt32LE(16, 16);
  head.writeUInt16LE(1, 20);
  head.writeUInt16LE(1, 22);
  head.writeUInt32LE(RATE, 24);
  head.writeUInt32LE(RATE * 2, 28);
  head.writeUInt16LE(2, 32);
  head.writeUInt16LE(16, 34);
  head.write("data", 36);
  head.writeUInt32LE(bytes, 40);
  return Buffer.concat([
    head,
    Buffer.from(samples.buffer, samples.byteOffset, bytes),
  ]);
}
