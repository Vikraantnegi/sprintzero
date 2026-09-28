import timing from "../../timing.json";

/** Scene lengths come from motion/timing.json, which the music bed reads too: cuts land on beats. */
export const FPS = timing.fps;
export const BEAT = Math.round((60 / timing.bpm) * FPS);

export type SceneId = (typeof timing.scenes)[number]["id"];

export const SCENES = (() => {
  let at = 0;
  return timing.scenes.map((s) => {
    const scene = { id: s.id as SceneId, from: at, frames: s.beats * BEAT };
    at += scene.frames;
    return scene;
  });
})();

export const TOTAL = SCENES.reduce((n, s) => n + s.frames, 0);

/** Frames for a number of beats. */
export const beats = (n: number) => Math.round(n * BEAT);
