// Renders both cuts, mixes voice, music and effects, and writes the delivery files.
// Usage: node render.mjs [output folder] [--draft]
import { spawnSync } from "node:child_process";
import { copyFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ffmpeg from "ffmpeg-static";
import ffprobe from "@ffprobe-installer/ffprobe";
import { buildTimeline } from "./timeline.mjs";

const here = fileURLToPath(new URL(".", import.meta.url));
const args = process.argv.slice(2),
  draft = args.includes("--draft");
const out = resolve(
  args.find((arg) => !arg.startsWith("--")) ??
    join(here, "../../artifacts/promo-video"),
);
const work = join(here, "video/render");
await mkdir(out, { recursive: true });
await mkdir(work, { recursive: true });
const run = (command, list, options = {}) => {
  const result = spawnSync(command, list, {
    encoding: "utf8",
    maxBuffer: 1 << 28,
    ...options,
  });
  if (result.status !== 0)
    throw new Error(
      `${command} ${list[0]}: ${(result.stderr || result.stdout || "").slice(-3000)}`,
    );
  return result;
};
const timeline = buildTimeline();
const audio = join(here, "video/audio"),
  voice = join(here, "video/voice");
const length = String(timeline.duration);

// Voice: each take starts exactly where the picture expects it.
if (timeline.hasVoice) {
  const inputs = timeline.scenes.flatMap(({ id }) => [
    "-i",
    join(voice, `${id}.wav`),
  ]);
  const delays = timeline.scenes
    .map(
      ({ voiceAt }, i) =>
        `[${i}]aresample=48000,highpass=f=70,adelay=${Math.round(voiceAt * 1000)}:all=1[v${i}]`,
    )
    .join(";");
  run(ffmpeg, [
    "-v",
    "error",
    "-y",
    ...inputs,
    "-filter_complex",
    `${delays};${timeline.scenes.map((_, i) => `[v${i}]`).join("")}amix=inputs=${timeline.scenes.length}:normalize=0,apad,atrim=0:${length},loudnorm=I=-17:TP=-2:LRA=9,aresample=48000,aformat=channel_layouts=stereo[a]`,
    "-map",
    "[a]",
    join(work, "voice.wav"),
  ]);
}
const mix = timeline.hasVoice
  ? {
      inputs: ["voice.wav"].map((f) => join(work, f)),
      graph: `[0]asplit[say][key];[1]volume=0.5[m];[m][key]sidechaincompress=threshold=0.02:ratio=5:attack=60:release=550[bed];[2]volume=0.75[fx];[say][bed][fx]amix=inputs=3:normalize=0[a]`,
    }
  : {
      inputs: [],
      graph: `[0]volume=0.7[m];[1]volume=0.75[fx];[m][fx]amix=inputs=2:normalize=0[a]`,
    };
const sources = [
  ...mix.inputs,
  join(audio, "music.wav"),
  join(audio, "effects.wav"),
].flatMap((file) => ["-i", file]);
run(ffmpeg, [
  "-v",
  "error",
  "-y",
  ...sources,
  "-filter_complex",
  mix.graph,
  "-map",
  "[a]",
  "-t",
  length,
  "-c:a",
  "pcm_s24le",
  join(work, "mix.wav"),
]);
const loudness = (file) => {
  const report = run(ffmpeg, [
    "-hide_banner",
    "-nostats",
    "-i",
    file,
    "-af",
    "ebur128=peak=true:framelog=quiet",
    "-f",
    "null",
    "-",
  ]).stderr;
  return {
    integrated: Number(
      report
        .match(/I:\s+(-?[\d.]+) LUFS/g)
        .at(-1)
        .match(/-?[\d.]+/)[0],
    ),
    peak: Number(
      report
        .match(/Peak:\s+(-?[\d.]+)/g)
        .at(-1)
        .match(/-?[\d.]+/)[0],
    ),
  };
};
const target = timeline.hasVoice ? -14 : -16;
const gain = target - loudness(join(work, "mix.wav")).integrated;
run(ffmpeg, [
  "-v",
  "error",
  "-y",
  "-i",
  join(work, "mix.wav"),
  "-af",
  `volume=${gain.toFixed(2)}dB,alimiter=limit=0.8:level=false`,
  "-ar",
  "48000",
  join(work, "master.wav"),
]);

const environment = {
  ...process.env,
  HYPERFRAMES_NO_TELEMETRY: "1",
  DO_NOT_TRACK: "1",
  HYPERFRAMES_NO_UPDATE_CHECK: "1",
  HYPERFRAMES_FFMPEG_PATH: ffmpeg,
  HYPERFRAMES_FFPROBE_PATH: ffprobe.path,
  PATH: [join(here, "node_modules/.bin"), process.env.PATH].join(":"),
};
const suffix = timeline.hasVoice ? "" : "-nhap-chua-co-giong";
const cuts = [
  ["financial-manager-16x9", true],
  ["financial-manager-16x9-no-sub", false],
];
for (const [name, subtitles] of draft ? cuts.slice(0, 1) : cuts) {
  const silent = join(work, `${name}.mp4`),
    began = Date.now();
  run(
    join(here, "node_modules/.bin/hyperframes"),
    [
      "render",
      join(here, "video"),
      "--quality",
      draft ? "looks" : "delivery",
      "--variables",
      JSON.stringify({ captions: subtitles }),
      "--strict-variables",
      "-o",
      silent,
    ],
    { env: environment },
  );
  const final = join(out, `${name}${suffix}.mp4`);
  run(ffmpeg, [
    "-v",
    "error",
    "-y",
    "-i",
    silent,
    "-i",
    join(work, "master.wav"),
    "-map",
    "0:v",
    "-map",
    "1:a",
    "-c:v",
    "copy",
    "-c:a",
    "aac",
    "-b:a",
    "256k",
    "-movflags",
    "+faststart",
    "-shortest",
    final,
  ]);
  const info = JSON.parse(
    run(ffprobe.path, [
      "-v",
      "error",
      "-show_entries",
      "stream=codec_name,width,height,avg_frame_rate:format=duration,size",
      "-of",
      "json",
      final,
    ]).stdout,
  );
  console.log(
    final,
    JSON.stringify(info),
    loudness(final),
    `${Math.round((Date.now() - began) / 1000)}s`,
  );
}
await copyFile(
  join(here, "video/financial-manager-vi.srt"),
  join(out, "financial-manager-vi.srt"),
);
await copyFile(join(audio, "music.wav"), join(out, "music.wav"));
await copyFile(join(audio, "effects.wav"), join(out, "effects.wav"));
if (timeline.hasVoice)
  await copyFile(join(work, "voice.wav"), join(out, "voice.wav"));
if (existsSync(join(voice, "sample-male.wav")))
  await copyFile(join(voice, "sample-male.wav"), join(out, "sample-male.wav"));
run(ffmpeg, [
  "-v",
  "error",
  "-y",
  "-ss",
  String(timeline.duration - 0.6),
  "-i",
  join(work, `${cuts[draft ? 0 : 1][0]}.mp4`),
  "-frames:v",
  "1",
  join(out, "thumbnail.png"),
]);
