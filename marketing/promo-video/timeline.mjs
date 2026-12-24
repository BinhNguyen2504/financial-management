// One clock for picture, captions, voice, music and effects.
// Measured voice timings are used when they exist; until then they are estimated.
import { existsSync, readFileSync } from "node:fs";
import { scenes } from "./script.mjs";

const measured = new URL("./video/voice/voice.json", import.meta.url);
const round = (value) => Math.round(value * 1000) / 1000;

function estimate(scene) {
  let at = 0;
  const phrases = scene.phrases.map((text) => {
    const start = at;
    const pauses = (text.slice(0, -1).match(/[,.:?]/g) ?? []).length * 0.22;
    at += text.split(/\s+/).length / 4 + pauses;
    const end = at;
    at += 0.35;
    return { start, end };
  });
  return { duration: at - 0.35, phrases };
}

export function buildTimeline() {
  const hasVoice = existsSync(measured);
  const recorded = hasVoice
    ? JSON.parse(readFileSync(measured, "utf8")).scenes
    : {};
  let clock = 0;
  const list = scenes.map((scene) => {
    const take = recorded[scene.id] ?? estimate(scene);
    const start = clock;
    const tail = scene.id === "close" ? 2.4 : 0.6;
    const duration = Math.max(
      scene.seconds,
      Math.ceil((scene.lead + take.duration + tail) * 30) / 30,
    );
    clock = round(clock + duration);
    return {
      id: scene.id,
      title: scene.title,
      start,
      duration: round(duration),
      end: clock,
      voiceAt: round(start + scene.lead),
      phrases: scene.phrases.map((text, i) => ({
        text,
        start: round(start + scene.lead + take.phrases[i].start),
        end: round(start + scene.lead + take.phrases[i].end),
      })),
    };
  });
  const by = Object.fromEntries(list.map((scene) => [scene.id, scene]));
  const at = (id, phrase) => by[id].phrases[phrase].start;
  const { hook, brand, jars, spend, close } = by;

  // Moments the picture and the sound share.
  const press = Math.max(at("jars", 2) + 0.15, jars.start + 4);
  const open = at("spend", 1) + 0.35;
  const type = open + 0.75;
  const events = {
    number: hook.start + 0.35,
    leave: [0, 1, 2, 3].map((i) => round(at("hook", 1) - 0.25 + i * 0.5)),
    question: round(Math.min(at("hook", 1) + 2.05, hook.end - 2)),
    into: [0, 1, 2, 3].map((i) => round(brand.start + 0.45 + i * 0.16)),
    coin: brand.start + 1.35,
    wordmark: round(brand.start + 1.6),
    tagline: at("brand", 1),
    press: round(press),
    rows: [0, 1, 2, 3, 4].map((i) => round(press + 0.3 + i * 0.26)),
    open: round(open),
    keys: [0, 1, 2, 3, 4].map((i) => round(type + i * 0.17)),
    result: round(Math.max(at("spend", 2), type + 1)),
    save: round(Math.max(at("spend", 2) + 1.7, type + 2.6)),
    attention: at("overview", 2),
    months: round(at("fund", 1) + 0.9),
    plant: round(at("fund", 2) - 0.1),
    goal: at("goal", 1),
    numbers: [0, 1, 2].map((i) =>
      round(
        at("report", 1) +
          i * ((by.report.phrases[1].end - at("report", 1)) / 3),
      ),
    ),
    logo: close.start + 0.3,
    slogan: at("close", 0),
    cta: at("close", 2),
  };
  return { fps: 30, hasVoice, duration: clock, scenes: list, by, events };
}

const stamp = (seconds) => {
  const ms = Math.round(seconds * 1000);
  const part = (value, size = 2) => String(value).padStart(size, "0");
  return `${part(Math.floor(ms / 3_600_000))}:${part(Math.floor(ms / 60_000) % 60)}:${part(Math.floor(ms / 1000) % 60)},${part(ms % 1000, 3)}`;
};
/** Captions stay a moment after the last word, but never into the next one. */
export function captions(timeline) {
  const all = timeline.scenes.flatMap((scene) =>
    scene.phrases.map((phrase) => ({ ...phrase, limit: scene.end })),
  );
  return all.map(({ text, start, end, limit }, i) => ({
    text,
    start,
    end: round(
      Math.min(
        Math.max(end + 0.35, start + 1),
        all[i + 1]?.start ?? limit,
        limit,
      ),
    ),
  }));
}
export const srt = (timeline) =>
  captions(timeline)
    .map(
      ({ text, start, end }, i) =>
        `${i + 1}\n${stamp(start)} --> ${stamp(end)}\n${text}\n`,
    )
    .join("\n");
