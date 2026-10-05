"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { Cta } from "@/components/site/Cta";
import type { SummitMap } from "@/lib/topo";
import s from "./summit.module.css";

type Phase = { id: string; stamp: string; title: string; body: string };
type Row = { id: string; n: string; name: string; kind: string; time: string };

type Props = {
  map: SummitMap;
  phases: Phase[];
  builds: Row[];
  stamp: string;
  lines: readonly string[];
  body: string;
  terms: string[];
  secondary: { label: string; href: string };
};

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The hero: the 72 hours drawn as a mountain. Contours draw in on load, then on
 * desktop the hero pins and scroll is the climb (a Lenis-smoothed GSAP scrub);
 * on a phone the map is scrubbed as it passes. The contours sit in a static
 * layer of their own and only the layer on top moves, so scrolling never
 * repaints the big drawing.
 */
export function SummitHero({ map, phases, builds, stamp, lines, body, terms, secondary }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    gsap.registerPlugin(ScrollTrigger);

    const one = <T extends Element>(sel: string) => root.querySelector<T>(sel) as T;
    const all = <T extends Element>(sel: string) => Array.from(root.querySelectorAll<T>(sel));

    const stage = one<HTMLElement>("[data-stage]");
    const mapWrap = one<HTMLElement>("[data-mapwrap]");
    const hl = one<SVGUseElement>("[data-hl]");
    const contours = all<SVGPathElement>("[data-contour]");
    const routeBase = one<SVGPathElement>("[data-routebase]");
    const walked = one<SVGPathElement>("[data-walked]");
    const camps = all<SVGGElement>("[data-camp]");
    const climber = one<SVGCircleElement>("[data-climber]");
    const pulse = one<SVGCircleElement>("[data-pulse]");
    const readout = one<HTMLElement>("[data-readout]");

    const N = map.route.length - 1;
    const campIndex = map.camps.map((c) => c.index);
    let lastHour = -1;
    let lastLevel = 0;
    let lastPhase = -1;

    /** p in 0..1 along the route: moves the climber and updates the log. */
    const apply = (p: number) => {
      const f = Math.min(1, Math.max(0, p));
      const at = f * N;
      const i0 = Math.floor(at);
      const i1 = Math.min(N, i0 + 1);
      const t = at - i0;
      const x = map.route[i0][0] + (map.route[i1][0] - map.route[i0][0]) * t;
      const y = map.route[i0][1] + (map.route[i1][1] - map.route[i0][1]) * t;
      climber.setAttribute("cx", x.toFixed(1));
      climber.setAttribute("cy", y.toFixed(1));
      walked.style.strokeDashoffset = String(1 - f);

      const hr = Math.round(map.hours[i0] + (map.hours[i1] - map.hours[i0]) * t);
      if (hr !== lastHour) {
        lastHour = hr;
        readout.textContent = `T+${pad(hr)}H`;
      }

      const lv = Math.round(map.levels[i0] + (map.levels[i1] - map.levels[i0]) * t);
      if (lv !== lastLevel) {
        // One re-pointed <use> marks the contour you are standing on; the contour layer itself never repaints.
        hl.setAttribute("href", `#c${lv}`);
        lastLevel = lv;
      }

      const reached = Math.round(at);
      camps.forEach((el, c) => el.classList.toggle(s.reached, reached >= campIndex[c] && c > 0));

      const ph = hr >= 72 ? 5 : hr >= 60 ? 4 : hr >= 24 ? 3 : hr >= 3 ? 2 : f > 0.004 ? 1 : 0;
      if (ph !== lastPhase) {
        lastPhase = ph;
        setPhase(ph);
      }
    };

    /** The fixed header covers the top of the viewport, so the hero pins just under it. */
    const headerPx = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header")) || 68;

    const mm = gsap.matchMedia();
    mm.add({ all: "(min-width: 1px)", desktop: "(min-width: 901px)", reduce: "(prefers-reduced-motion: reduce)" }, (ctx) => {
      const { desktop, reduce } = ctx.conditions as { desktop: boolean; reduce: boolean };

      if (reduce) {
        root.classList.add(s.drawn);
        gsap.set([routeBase, ...camps, climber, pulse], { opacity: 1 });
        apply(1);
        return () => root.classList.remove(s.drawn);
      }

      apply(0);
      const cleanup: Array<() => void> = [];

      // Intro: the mountain draws itself, level by level, then the camps appear.
      const intro = gsap.timeline();
      intro
        .fromTo(contours, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.3, ease: "power2.out", stagger: 0.055 }, 0)
        .to(routeBase, { opacity: 1, duration: 0.8 }, 3.4)
        .to(camps, { opacity: 1, duration: 0.5, stagger: 0.3 }, 3.8)
        .to([climber, pulse], { opacity: 1, duration: 0.4 }, 5)
        .call(() => root.classList.add(s.drawn), [], 5.4);
      cleanup.push(() => {
        intro.kill();
        root.classList.remove(s.drawn);
      });

      // Scroll: on desktop the hero pins and scroll is the climb; on a phone the map is scrubbed as it passes.
      if (desktop) {
        const lenis = new Lenis({ lerp: 0.1 });
        lenis.on("scroll", ScrollTrigger.update);
        const tick = (time: number) => lenis.raf(time * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);
        cleanup.push(() => {
          gsap.ticker.remove(tick);
          lenis.destroy();
        });

        const st = ScrollTrigger.create({
          trigger: stage,
          start: () => `top ${headerPx()}px`,
          end: () => `+=${Math.round(window.innerHeight * 2.4)}`,
          pin: true,
          scrub: 0.5,
          invalidateOnRefresh: true,
          onUpdate: (self) => apply(self.progress),
        });
        cleanup.push(() => st.kill());
      } else {
        // Starts at the top of the page, so the climb begins at base camp; ends when the map has mostly scrolled away.
        const st = ScrollTrigger.create({
          trigger: mapWrap,
          start: 0,
          end: () => mapWrap.offsetTop + mapWrap.offsetHeight - window.innerHeight * 0.25,
          scrub: 0.5,
          invalidateOnRefresh: true,
          onUpdate: (self) => apply(self.progress),
        });
        cleanup.push(() => st.kill());
      }

      return () => cleanup.forEach((fn) => fn());
    });

    return () => mm.revert();
  }, [map]);

  const cur = phases[phase] ?? phases[0];

  return (
    <div ref={rootRef} className={s.root}>
      <section id="top" data-section="top" data-label="72 hours" data-stage className={s.stage} aria-label="Base camp Friday, summit Monday">
        <div data-mapwrap className={s.mapWrap}>
          {/* Layer 1: the contours. Drawn once, then never touched, so the browser keeps it as a static layer. */}
          <svg className={`${s.map} ${s.mapStatic}`} viewBox={`0 0 ${map.w} ${map.h}`} preserveAspectRatio="xMidYMax slice" aria-hidden>
            {map.contours.map((c) => (
              <path
                key={c.k}
                id={`c${c.k}`}
                data-contour
                pathLength={1}
                d={c.d}
                className={`${s.contour} ${c.k % 24 === 0 ? s.i24 : c.k % 6 === 0 ? s.m6 : ""}`}
              />
            ))}
            {map.idxLabels.map((l) => (
              <text key={l.k} className={s.il} x={l.x} y={l.y} textAnchor="middle">
                {l.k}H
              </text>
            ))}
          </svg>
          {/* Layer 2: everything that moves with the climb. */}
          <svg className={s.map} viewBox={`0 0 ${map.w} ${map.h}`} preserveAspectRatio="xMidYMax slice" aria-hidden>
            <use data-hl href="#c1" className={s.hl} />
            <path data-routebase className={s.routeBase} d={map.routeD} />
            <path data-walked className={s.walked} pathLength={1} d={map.routeD} style={{ strokeDasharray: 1, strokeDashoffset: 1 }} />
            {map.camps.map((c) => {
              const base = c.id === "base";
              // Base camp's label sits below its marker, running right: the headline card and route log cover the ground to its left.
              const end = !base && c.left;
              const x = base ? c.at[0] - 6 : end ? c.at[0] - 16 : c.at[0] + 16;
              const ty = base ? c.at[1] + 34 : c.at[1] - 2 + (c.dy ?? 0);
              const sy = base ? c.at[1] + 50 : c.at[1] + 15 + (c.dy ?? 0);
              return (
                <g key={c.id} data-camp className={`${s.camp} ${c.id === "t72" ? s.summit : ""}`}>
                  <circle cx={c.at[0]} cy={c.at[1]} r={c.id === "t72" ? 9 : 7} />
                  <g className={s.ctext}>
                    <text className={s.ct} x={x} y={ty} textAnchor={end ? "end" : "start"}>
                      {c.title}
                    </text>
                    <text className={s.cs} x={x} y={sy} textAnchor={end ? "end" : "start"}>
                      {c.sub}
                    </text>
                  </g>
                </g>
              );
            })}
            <circle data-pulse className={s.pulse} cx={map.summit[0]} cy={map.summit[1]} r={6} />
            <circle data-climber className={s.climber} cx={map.route[0][0]} cy={map.route[0][1]} r={7} />
          </svg>
        </div>

        <div className={s.left}>
          <div className={`cartouche ${s.card}`}>
            <p className={`t-stamp-s text-ink-2 ${s.eye}`}>
              <span className="tri" aria-hidden />
              {stamp}
            </p>
            <h1 className={s.h}>
              {lines.map((line, i) => (
                <span key={line} className={i === lines.length - 1 ? s.em : undefined}>
                  {line}
                </span>
              ))}
            </h1>
            <p className={`t-body-l ${s.p}`}>{body}</p>
            <div className={s.cta}>
              <Cta location="hero" size="lg" full />
              <a href={secondary.href} className={s.sec}>
                {secondary.label}
              </a>
            </div>
            <ul className={`t-stamp-s ${s.terms}`} aria-label="Terms">
              {terms.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>

          <aside className={s.panel} aria-label="Route log">
            <p className={`t-stamp-s ${s.pk}`}>
              <span>Elevation = hours</span>
              <span>Scroll to climb</span>
            </p>
            <div className={s.pgrid}>
              <span className={s.pr} data-readout>
                T+00H
              </span>
              <div>
                <p className={`t-stamp-s ${s.pstamp}`}>{cur.stamp}</p>
                <p className={s.pt}>{cur.title}</p>
                <p className={s.pb}>{cur.body}</p>
              </div>
            </div>
            <ul className={s.steps} aria-hidden>
              {phases.map((p, i) => (
                <li key={p.id} data-on={i <= phase} />
              ))}
            </ul>
          </aside>
        </div>

        <ol className={s.idx}>
          <li className={`t-stamp-s ${s.idxHead}`}>Past ascents</li>
          {builds.map((b) => (
            <li key={b.id}>
              <a href={`#work-${b.id}`}>
                <span className={`t-stamp-s ${s.idxN}`}>Nº {b.n}</span>
                <b className={s.idxName}>{b.name}</b>
                <em className={s.idxKind}>
                  {b.kind} · {b.time}
                </em>
              </a>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
