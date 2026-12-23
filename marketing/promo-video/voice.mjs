// Reads the approved script with Azure AI Speech, one take per scene.
// Only the lines in script.mjs leave this computer. The key is never printed.
import sdk from "microsoft-cognitiveservices-speech-sdk";
import { mkdir, writeFile } from "node:fs/promises";
import { scenes, voice, words } from "./script.mjs";

const { AZURE_SPEECH_KEY: key, AZURE_SPEECH_REGION: region } = process.env;
if (!key || !region)
  throw new Error(
    "Thiếu AZURE_SPEECH_KEY hoặc AZURE_SPEECH_REGION trong .env.speech.",
  );
const out = new URL("./video/voice/", import.meta.url).pathname;
await mkdir(out, { recursive: true });
const escape = (text) =>
  text.replace(
    /[&<>]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c],
  );
const letters = (text) =>
  text
    .normalize("NFC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "");

async function speak(text, name) {
  const config = sdk.SpeechConfig.fromSubscription(key, region);
  config.speechSynthesisOutputFormat =
    sdk.SpeechSynthesisOutputFormat.Riff48Khz16BitMonoPcm;
  const synthesizer = new sdk.SpeechSynthesizer(config, null);
  const spoken = [];
  synthesizer.wordBoundary = (_, event) => {
    if (event.boundaryType === sdk.SpeechSynthesisBoundaryType.Word)
      spoken.push({
        text: event.text,
        start: event.audioOffset / 1e7,
        end: (event.audioOffset + event.duration) / 1e7,
      });
  };
  const ssml = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="vi-VN"><voice name="${name}"><prosody rate="${voice.rate}">${escape(text)}</prosody></voice></speak>`;
  const result = await new Promise((resolve, reject) =>
    synthesizer.speakSsmlAsync(ssml, resolve, reject),
  );
  synthesizer.close();
  if (result.reason !== sdk.ResultReason.SynthesizingAudioCompleted)
    throw new Error(`Azure không tạo được giọng: ${result.errorDetails}`);
  return { audio: Buffer.from(result.audioData), spoken };
}

/** Gives each caption the time of its own first and last word. */
export function align(phrases, spoken) {
  let index = 0;
  return phrases.map((phrase) => {
    const wanted = letters(phrase),
      first = spoken[index];
    let read = "",
      last = first;
    while (index < spoken.length && read.length < wanted.length) {
      last = spoken[index++];
      read += letters(last.text);
    }
    if (!first || read !== wanted)
      throw new Error(`Lời đọc không khớp phụ đề: "${phrase}" / "${read}"`);
    return { start: first.start, end: last.end };
  });
}

const takes = {};
for (const scene of scenes) {
  const { audio, spoken } = await speak(words(scene), voice.name);
  await writeFile(`${out}${scene.id}.wav`, audio);
  const phrases = align(
    scene.phrases.map((phrase, i) => scene.say?.[i] ?? phrase),
    spoken,
  );
  takes[scene.id] = { duration: phrases.at(-1).end, phrases };
  console.log(scene.id, takes[scene.id].duration.toFixed(2));
}
await writeFile(
  `${out}voice.json`,
  JSON.stringify(
    { voice: voice.name, rate: voice.rate, scenes: takes },
    null,
    2,
  ),
);
const sample = await speak(
  scenes.slice(0, 2).map(words).join(" "),
  voice.alternative,
);
await writeFile(`${out}sample-male.wav`, sample.audio);
