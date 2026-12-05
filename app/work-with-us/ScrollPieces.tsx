"use client";

/* Scroll-linked moments for Work With Us. Each one is driven by how far
   you've scrolled, not by time, so the page unfolds at the reader's pace.
   Everything stays type, a thin line and real photos; with reduced motion
   turned on, each piece shows its finished state and nothing moves. */

import Image from "next/image";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useRef } from "react";

/* 2. The three layers: heading pinned on the left (desktop), pillars on
   the right light up one at a time as they reach the middle of the
   screen, and the thread between them fills in orange. */
export function Pillars({
  heading,
  pillars,
}: {
  heading: React.ReactNode;
  pillars: { name: string; line: string; body: string }[];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 60%", "end 60%"] });
  const fill = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <div className="grid gap-10 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] md:gap-16">
      <div className="md:sticky md:top-32 md:self-start">{heading}</div>
      <div ref={ref} className="relative">
        <span aria-hidden="true" className="absolute left-[5px] top-3 bottom-3 border-l border-dashed border-ink/25" />
        <motion.span
          aria-hidden="true"
          style={{ height: still ? "100%" : fill }}
          className="absolute left-[5px] top-3 w-px bg-tiger-fill"
        />
        <ol className="grid gap-16 md:gap-28 md:py-10">
          {pillars.map((p, i) => (
            <PillarItem key={p.name} p={p} i={i} still={!!still} />
          ))}
        </ol>
      </div>
    </div>
  );
}

function PillarItem({
  p,
  i,
  still,
}: {
  p: { name: string; line: string; body: string };
  i: number;
  still: boolean;
}) {
  const ref = useRef<HTMLLIElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "start 50%"] });
  const opacity = useTransform(scrollYProgress, [0, 1], [0.2, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [24, 0]);
  const dot = useTransform(scrollYProgress, [0.6, 1], ["#d6cbb8", "#E0521C"]);

  return (
    <motion.li ref={ref} style={still ? undefined : { opacity, y }} className="relative pl-10">
      <motion.span
        aria-hidden="true"
        style={{ backgroundColor: still ? "#E0521C" : dot }}
        className="absolute left-0 top-2 h-[11px] w-[11px] rounded-full ring-4 ring-paper"
      />
      <p className="font-mono text-xs uppercase tracking-wideish text-ink/45">0{i + 1}</p>
      <h3 className="mt-2 font-display text-3xl leading-tight text-ink md:text-4xl">{p.name}</h3>
      <p className="mt-2 font-semibold text-tiger-text md:text-lg">{p.line}</p>
      <p className="mt-3 max-w-md text-[15px] leading-relaxed text-ink/70 md:text-base">{p.body}</p>
    </motion.li>
  );
}

/* 3. Connection to growth: the section pins while you scroll; the four
   steps light up in order along a filling line, then the "data, AI and
   automation" bar settles in underneath. */
export function Flow({
  heading,
  steps,
  underneath,
}: {
  heading: React.ReactNode;
  steps: string[];
  underneath: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const n = steps.length;
  const line = useTransform(scrollYProgress, [0.05, 0.75], ["0%", "100%"]);
  const barOpacity = useTransform(scrollYProgress, [0.75, 0.9], [0, 1]);
  const barY = useTransform(scrollYProgress, [0.75, 0.9], [16, 0]);

  return (
    <div ref={ref} className={still ? "" : "relative h-[260vh]"}>
      <div className={still ? "" : "sticky top-0 flex h-svh flex-col justify-center pt-16"}>
        <div className="mx-auto w-full max-w-content px-6 md:px-10">
          {heading}
          <div className="relative mt-10 md:mt-16">
            {/* track + fill: down the left on phones, across on desktop */}
            <span aria-hidden="true" className="absolute left-[5px] top-2 bottom-2 border-l border-dashed border-ink/25 md:left-0 md:right-0 md:top-[5px] md:bottom-auto md:border-l-0 md:border-t" />
            <motion.span
              aria-hidden="true"
              style={still ? { height: "100%" } : { height: line }}
              className="absolute left-[5px] top-2 w-px bg-tiger-fill md:hidden"
            />
            <motion.span
              aria-hidden="true"
              style={still ? { width: "100%" } : { width: line }}
              className="absolute left-0 top-[5px] hidden h-px bg-tiger-fill md:block"
            />
            <ol className="relative grid gap-7 md:grid-cols-4 md:gap-6">
              {steps.map((s, i) => (
                <FlowStep
                  key={s}
                  label={s}
                  i={i}
                  progress={scrollYProgress}
                  from={0.05 + (0.7 * i) / n}
                  still={!!still}
                />
              ))}
            </ol>
          </div>
          <motion.div style={still ? undefined : { opacity: barOpacity, y: barY }} className="mt-10 md:mt-14">
            {underneath}
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function FlowStep({
  label,
  i,
  progress,
  from,
  still,
}: {
  label: string;
  i: number;
  progress: MotionValue<number>;
  from: number;
  still: boolean;
}) {
  const color = useTransform(progress, [from, from + 0.06], ["rgba(21,19,14,0.2)", "rgba(21,19,14,1)"]);
  const dot = useTransform(progress, [from, from + 0.06], ["#d6cbb8", "#E0521C"]);
  return (
    <li className="relative pl-10 md:pl-0 md:pt-10">
      <motion.span
        aria-hidden="true"
        style={{ backgroundColor: still ? "#E0521C" : dot }}
        className="absolute left-0 top-1.5 h-[11px] w-[11px] rounded-full ring-4 ring-paper md:top-0"
      />
      <p className="font-mono text-xs uppercase tracking-wideish text-ink/40">0{i + 1}</p>
      <motion.p
        style={still ? undefined : { color }}
        className="mt-1 font-display text-2xl leading-tight text-ink md:text-[2rem]"
      >
        {label}
      </motion.p>
    </li>
  );
}

/* 4. A line of words that brightens one word at a time as you scroll. */
export function WordReveal({
  items,
  className = "",
}: {
  items: string[];
  className?: string;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 45%"] });
  return (
    <p ref={ref} className={className}>
      {items.map((w, i) => (
        <Word key={w} progress={scrollYProgress} range={[i / items.length, (i + 1) / items.length]} still={!!still}>
          {w}
          {i < items.length - 1 && <span className="text-tiger-text"> · </span>}
        </Word>
      ))}
    </p>
  );
}

function Word({
  children,
  progress,
  range,
  still,
}: {
  children: React.ReactNode;
  progress: MotionValue<number>;
  range: [number, number];
  still: boolean;
}) {
  const opacity = useTransform(progress, range, [0.15, 1]);
  return <motion.span style={still ? undefined : { opacity }}>{children}</motion.span>;
}

/* 5. Real photos from real nights, drifting sideways as you scroll. */
export function PhotoDrift({ photos }: { photos: { src: string; caption: string }[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x = useTransform(scrollYProgress, [0, 1], ["4%", "-38%"]);
  return (
    <div ref={ref} className="overflow-hidden">
      <motion.ul style={still ? undefined : { x }} className="flex w-max gap-4 px-6 md:gap-6 md:px-10">
        {photos.map((p) => (
          <li key={p.src} className="w-[68vw] shrink-0 sm:w-[42vw] lg:w-[30vw]">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl ring-1 ring-ink/10">
              <Image src={p.src} alt={p.caption} fill sizes="(min-width:1024px) 30vw, 68vw" className="object-cover" />
            </div>
            <p className="mt-2 font-mono text-[11px] uppercase tracking-wideish text-ink/45">{p.caption}</p>
          </li>
        ))}
      </motion.ul>
    </div>
  );
}
