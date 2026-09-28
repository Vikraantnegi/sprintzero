import { Composition, staticFile } from "remotion";
import { loadFonts } from "./kit/fonts";
import { FPS, TOTAL } from "./kit/timing";
import { LAYOUT, type Captures, type FilmProps, type Fmt } from "./kit/types";
import { Launch } from "./launch/Launch";

loadFonts();

/** Captures are read at render time from public/captures/index.json (written by motion:capture). */
async function withCaptures(props: FilmProps) {
  try {
    const res = await fetch(staticFile("captures/index.json"));
    const caps = (await res.json()) as Captures;
    return { props: { ...props, caps } };
  } catch {
    return { props: { ...props, caps: null } };
  }
}

const formats: { id: string; fmt: Fmt }[] = [
  { id: "Launch-16x9", fmt: "desktop" },
  { id: "Launch-9x16", fmt: "mobile" },
];

export function Root() {
  return (
    <>
      {formats.map(({ id, fmt }) => (
        <Composition
          key={id}
          id={id}
          component={Launch}
          durationInFrames={TOTAL}
          fps={FPS}
          width={LAYOUT[fmt].W}
          height={LAYOUT[fmt].H}
          defaultProps={{ fmt, caps: null, music: true } satisfies FilmProps}
          calculateMetadata={({ props }) => withCaptures(props)}
        />
      ))}
    </>
  );
}
