import { hero, sprint } from "@/lib/content";
import { buildSummit } from "@/lib/topo";
import { builds } from "@/lib/work";
import { SummitHero } from "./SummitHero";

/** The hero: the sprint drawn as a mountain, with the route log in the sprint's own words. */
export function Hero() {
  const map = buildSummit();
  const [before, run] = sprint.groups;
  const byId = Object.fromEntries([...before.steps, ...run.steps].map((s) => [s.id, s]));

  // Six stops on the climb.
  const phases = [
    { id: "base", stamp: "Before the clock", title: "Base camp", body: byId.scope.body },
    { id: "start", stamp: byId.start.stamp, title: byId.start.title, body: byId.start.body },
    { id: "foundations", stamp: byId.foundations.stamp, title: byId.foundations.title, body: byId.foundations.body },
    { id: "build", stamp: byId.build.stamp, title: byId.build.title, body: byId.build.body },
    { id: "ship", stamp: byId.ship.stamp, title: byId.ship.title, body: byId.ship.body },
    { id: "handover", stamp: byId.handover.stamp, title: byId.handover.title, body: byId.handover.body },
  ];

  return (
    <SummitHero
      map={map}
      phases={phases}
      builds={builds.map((b, i) => ({ id: b.id, n: String(i + 1).padStart(2, "0"), name: b.name, kind: b.kind, time: b.time }))}
      stamp={hero.stamp}
      lines={hero.lines}
      body={hero.body}
      terms={[...hero.terms]}
      secondary={hero.secondary}
    />
  );
}
