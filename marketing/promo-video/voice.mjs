// Reads the approved script with Google Cloud Text-to-Speech (Chirp 3 HD).
// Only the lines in script.mjs leave this computer. The key is never printed.
// Usage: node --env-file=<.env.speech> voice.mjs [--samples <folder>]
import { spawnSync } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import ffmpeg from "ffmpeg-static";
import { RATE, concat, silence, split, trim, wavFile } from "./audio-tools.mjs";
import { scenes, voice, words } from "./script.mjs";

const key = process.env.GOOGLE_TTS_KEY;
if (!key) throw new Error("Thiếu GOOGLE_TTS_KEY trong .env.speech.");
const GAP = 0.32; // seconds between two sentences

async function speak(text, name) {
  const response = await fetch(
    "https://texttospeech.googleapis.com/v1/text:synthesize",
    {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        input: { text },
        voice: { languageCode: "vi-VN", name },
        audioConfig: {
          audioEncoding: "LINEAR16",
          sampleRateHertz: RATE,
          speakingRate: voice.rate,
        },
      }),
      signal: AbortSignal.timeout(60_000),
    },
  );
  const body = await response.json();
  if (!response.ok)
    throw new Error(
      `Google TTS ${response.status} ${body.error?.status}: ${body.error?.message}`,
    );
  const wav = Buffer.from(body.audioContent, "base64");
  const from = wav.indexOf("data") + 8;
  const samples = new Int16Array(Math.floor((wav.length - from) / 2));
  for (let i = 0; i < samples.length; i++)
    samples[i] = wav.readInt16LE(from + i * 2);
  return trim(samples);
}

async function writeSamples(folder) {
  await mkdir(folder, { recursive: true });
  await Promise.all(
    voice.samples.map(async ({ name, label }) => {
      const parts = [];
      for (const scene of scenes.slice(0, 2))
        parts.push(await speak(words(scene), name), silence(0.7));
      const file = join(folder, `${label}.mp3`);
      const run = spawnSync(
        ffmpeg,
        [
          "-v",
          "error",
          "-y",
          "-i",
          "-",
          "-af",
          "loudnorm=I=-16:TP=-1.5",
          "-ar",
          "48000",
          "-b:a",
          "192k",
          file,
        ],
        { input: wavFile(concat(parts)) },
      );
      if (run.status !== 0) throw new Error(String(run.stderr));
      console.log(file);
    }),
  );
}

/** One request per sentence, so the reading stays natural across its captions. */
async function readScene(scene, out) {
  const sentences = [[]];
  scene.phrases.forEach((phrase, i) => {
    sentences.at(-1).push(scene.say?.[i] ?? phrase);
    if (/[.?!]$/.test(phrase) && i < scene.phrases.length - 1)
      sentences.push([]);
  });
  const parts = [];
  const phrases = [];
  let clock = 0;
  for (const [n, texts] of sentences.entries()) {
    if (n) {
      parts.push(silence(GAP));
      clock += GAP;
    }
    const samples = await speak(texts.join(" "), voice.name);
    for (const { start, end } of split(samples, texts))
      phrases.push({ start: clock + start, end: clock + end });
    parts.push(samples);
    clock += samples.length / RATE;
  }
  await writeFile(`${out}${scene.id}.wav`, wavFile(concat(parts)));
  return { duration: phrases.at(-1).end, phrases };
}

const samplesAt = process.argv.indexOf("--samples");
if (samplesAt > 0) await writeSamples(resolve(process.argv[samplesAt + 1]));
else {
  const out = new URL("./video/voice/", import.meta.url).pathname;
  await mkdir(out, { recursive: true });
  const takes = Object.fromEntries(
    await Promise.all(
      scenes.map(async (scene) => [scene.id, await readScene(scene, out)]),
    ),
  );
  await writeFile(
    `${out}voice.json`,
    JSON.stringify(
      { voice: voice.name, rate: voice.rate, scenes: takes },
      null,
      2,
    ),
  );
  for (const [id, { duration, phrases }] of Object.entries(takes))
    console.log(
      id,
      duration.toFixed(2),
      phrases
        .map(({ start, end }) => `${start.toFixed(2)}–${end.toFixed(2)}`)
        .join("  "),
    );
}
