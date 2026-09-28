#!/usr/bin/env node
/**
 * The launch film's music bed: a license-free placeholder synthesised from the
 * film's own timing (motion/timing.json), so each scene gets its own chord and
 * every cut lands on a beat. After Murmur's film bed (scripts/make-film-bed.mjs there).
 *
 *   npm run motion:bed        # writes motion/public/audio/bed.mp3
 *
 * Swap in a licensed track any time: keep the path, or pass --no-music to render silent.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "..");
const timing = JSON.parse(fs.readFileSync(path.join(here, "timing.json"), "utf8"));
const out = path.join(here, "public", "audio", "bed.mp3");

const SR = 44100;
const beat = 60 / timing.bpm;
const scenes = [];
let beats = 0;
for (const s of timing.scenes) {
  scenes.push({ id: s.id, b0: beats, beats: s.beats });
  beats += s.beats;
}
const total = beats * beat;
const N = Math.ceil((total + 0.6) * SR);
const L = new Float32Array(N);
const R = new Float32Array(N);

// Seeded noise so the bed renders identically every time.
let seed = 0x737a3030;
const noise = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
  return (((x ^ (x >>> 14)) >>> 0) / 4294967296) * 2 - 1;
};

const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const sec = (b) => b * beat;
const idx = (t) => Math.max(0, Math.min(N - 1, Math.round(t * SR)));

// One chord per scene (MIDI). Home is C: bright on the open, a lift through the tour, home on the end card.
const HARMONY = {
  hook: { pad: [48, 52, 55, 59, 62], bass: 36 },
  hero: { pad: [45, 48, 52, 55, 59], bass: 33 },
  gap: { pad: [53, 57, 60, 64, 67], bass: 41 },
  sprint: { pad: [55, 59, 62, 67, 69], bass: 43 },
  work: { pad: [52, 55, 59, 62, 64], bass: 40 },
  scope: { pad: [53, 57, 60, 64, 67], bass: 41 },
  book: { pad: [50, 53, 57, 60, 64], bass: 38 },
  theme: { pad: [57, 60, 64, 67, 69], bass: 45 },
  brand: { pad: [55, 60, 62, 67, 71], bass: 43 },
  end: { pad: [48, 52, 55, 59, 62, 67], bass: 36 },
};

/* ---------- voices ---------- */

function pad(t0, t1, notes, gain) {
  const a = 0.03;
  const r = 0.18;
  for (const [n, note] of notes.entries()) {
    for (const [side, cents] of [
      [L, -7],
      [R, 7],
    ]) {
      const f = hz(note) * 2 ** (cents / 1200);
      const start = idx(t0);
      const end = idx(t1 + r);
      const phase0 = (n * 0.37 + (cents > 0 ? 0.5 : 0)) * Math.PI;
      for (let i = start; i < end; i++) {
        const t = i / SR - t0;
        const env = Math.min(1, t / a) * (i / SR > t1 ? Math.max(0, 1 - (i / SR - t1) / r) : 1);
        let v = 0;
        for (let k = 1; k <= 6; k++) v += Math.sin(2 * Math.PI * f * k * t + phase0 * k) / k ** 1.7;
        side[i] += v * env * gain;
      }
    }
  }
}

function bass(t0, t1, note, gain) {
  const f = hz(note);
  for (let i = idx(t0); i < idx(t1 + 0.06); i++) {
    const t = i / SR - t0;
    const env = Math.min(1, t / 0.01) * (i / SR > t1 ? Math.max(0, 1 - (i / SR - t1) / 0.06) : 1);
    const v = Math.sin(2 * Math.PI * f * t) + 0.35 * Math.sin(4 * Math.PI * f * t) + 0.12 * Math.sin(6 * Math.PI * f * t);
    L[i] += v * env * gain;
    R[i] += v * env * gain;
  }
}

function bell(t0, note, gain, pan) {
  const f = hz(note);
  for (let i = idx(t0); i < idx(t0 + 0.9); i++) {
    const t = i / SR - t0;
    const env = Math.min(1, t / 0.003) * Math.exp(-t / 0.17);
    const v = Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(4 * Math.PI * f * t) * Math.exp(-t / 0.05) + 0.1 * Math.sin(2 * Math.PI * f * 3.01 * t);
    L[i] += v * env * gain * (1 - pan);
    R[i] += v * env * gain * pan;
  }
}

const kicks = [];
function kick(t0, gain) {
  kicks.push(t0);
  for (let i = idx(t0); i < idx(t0 + 0.45); i++) {
    const t = i / SR - t0;
    const ph = 2 * Math.PI * (48 * t + 95 * 0.028 * (1 - Math.exp(-t / 0.028)));
    const v = Math.sin(ph) * Math.exp(-t / 0.2) + (t < 0.004 ? noise() * 0.3 * (1 - t / 0.004) : 0);
    L[i] += v * gain;
    R[i] += v * gain;
  }
}

function hat(t0, gain, len = 0.03) {
  let prev = 0;
  for (let i = idx(t0); i < idx(t0 + len * 5); i++) {
    const t = i / SR - t0;
    const n = noise();
    const hp = n - prev;
    prev = n;
    const v = hp * Math.exp(-t / len);
    L[i] += v * gain * 0.9;
    R[i] += v * gain;
  }
}

/** A stamp landing: a short, dry thud with a paper slap on top. */
function stamp(t0, gain) {
  for (let i = idx(t0); i < idx(t0 + 0.18); i++) {
    const t = i / SR - t0;
    const v = Math.sin(2 * Math.PI * 110 * t) * Math.exp(-t / 0.04) + noise() * 0.5 * Math.exp(-t / 0.012);
    L[i] += v * gain;
    R[i] += v * gain;
  }
}

function boom(t0, gain) {
  for (let i = idx(t0); i < idx(t0 + 1.6); i++) {
    const t = i / SR - t0;
    const v = Math.sin(2 * Math.PI * (44 * t + 30 * 0.06 * (1 - Math.exp(-t / 0.06)))) * Math.exp(-t / 0.55);
    L[i] += v * gain;
    R[i] += v * gain;
  }
}

function riser(t0, t1, gain) {
  let prev = 0;
  for (let i = idx(t0); i < idx(t1); i++) {
    const p = (i / SR - t0) / (t1 - t0);
    const n = noise();
    const hp = n - prev;
    prev = n;
    L[i] += hp * gain * p ** 2.2;
    R[i] += hp * gain * p ** 2.2 * 0.9;
  }
}

/* ---------- arrangement ---------- */

const byId = Object.fromEntries(scenes.map((s) => [s.id, s]));
const endBeat = byId.end.b0;

for (const s of scenes) {
  const h = HARMONY[s.id];
  const t0 = sec(s.b0);
  const t1 = sec(s.b0 + s.beats);
  const last = s.id === "end";
  pad(t0, last ? total + 0.3 : t1, h.pad, last ? 0.05 : 0.034);
  bass(t0, last ? total : t1, h.bass, s.id === "hook" ? 0.14 : 0.2);
  const tones = h.pad.map((n) => n + 12);
  const order = [0, 2, 4, 3, 1, 3, 4, 2];
  for (let k = 0; k < s.beats * 2; k++) {
    if ((s.id === "hook" || last) && k % 2) continue;
    if (last && k > 4) break;
    bell(t0 + k * (beat / 2), tones[order[k % order.length] % tones.length], s.id === "hook" ? 0.05 : 0.07, k % 2 ? 0.7 : 0.3);
  }
  // Every scene opens with a stamp's thud: the cut is a print landing.
  if (s.id !== "hook") stamp(t0, 0.18);
}

boom(0, 0.35);
stamp(0, 0.2);

for (let b = byId.hero.b0; b < endBeat; b++) {
  kick(sec(b), 0.5);
  if (b >= byId.gap.b0) hat(sec(b + 0.5), 0.05);
}
riser(sec(endBeat - 2), sec(endBeat), 0.12);
kick(sec(endBeat), 0.62);
boom(sec(endBeat), 0.4);

/* ---------- mix ---------- */

const duck = new Float32Array(N).fill(1);
for (const k of kicks) {
  for (let i = idx(k); i < idx(k + 0.4); i++) duck[i] = Math.min(duck[i], 1 - 0.32 * Math.exp(-(i / SR - k) / 0.11));
}
const a = 1 - Math.exp((-2 * Math.PI * 7000) / SR);
let yl = 0;
let yr = 0;
let peak = 0;
for (let i = 0; i < N; i++) {
  yl += a * (L[i] * duck[i] - yl);
  yr += a * (R[i] * duck[i] - yr);
  L[i] = Math.tanh(yl * 1.1);
  R[i] = Math.tanh(yr * 1.1);
  peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
}
const norm = 0.89 / peak;
const fadeOut = idx(total - 0.9);
for (let i = 0; i < N; i++) {
  const fin = Math.min(1, i / (SR * 0.004));
  const fout = i > fadeOut ? Math.max(0, 1 - (i - fadeOut) / (N - fadeOut)) : 1;
  L[i] *= norm * fin * fout;
  R[i] *= norm * fin * fout;
}

/* ---------- write ---------- */

const wav = Buffer.alloc(44 + N * 4);
wav.write("RIFF", 0);
wav.writeUInt32LE(36 + N * 4, 4);
wav.write("WAVEfmt ", 8);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(2, 22);
wav.writeUInt32LE(SR, 24);
wav.writeUInt32LE(SR * 4, 28);
wav.writeUInt16LE(4, 32);
wav.writeUInt16LE(16, 34);
wav.write("data", 36);
wav.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) {
  wav.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i])) * 32767), 44 + i * 4);
  wav.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i])) * 32767), 46 + i * 4);
}
const tmp = path.join(os.tmpdir(), "sprintzero-bed.wav");
fs.writeFileSync(tmp, wav);
fs.mkdirSync(path.dirname(out), { recursive: true });
execFileSync("npx", ["remotion", "ffmpeg", "-y", "-loglevel", "error", "-i", tmp, "-c:a", "libmp3lame", "-b:a", "192k", out], {
  cwd: root,
  stdio: "inherit",
  shell: process.platform === "win32",
});
fs.rmSync(tmp);
console.log(`✓ ${path.relative(root, out)} (${total.toFixed(2)} s, ${timing.bpm} BPM)`);
