import { useRef, type ReactElement } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import type { Space, SpaceShot } from "@/data/site";
import { useJsScroll } from "@/lib/scroll";
import { EASE, EASE_IO, two, useCalm, usePhone } from "./shared";

type Shape = "wide" | "arch" | "land" | "tall";

/**
 * Animation experiments for the walkthrough (pick one, then delete the rest):
 *   ?fx=frame   current: photo opens out of a soft frame (default)
 *   ?fx=blinds  photo opens through horizontal slats, like zebra blinds
 *   ?fx=stack   pinned deck: each photo slides up over the last
 *   ?fx=lights  photo starts "lights off" and warms up as it reaches the centre
 */
export type Fx = "frame" | "blinds" | "stack" | "lights";
export const FX: Fx[] = ["frame", "blinds", "stack", "lights"];
function useFx(): Fx {
  const v = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("fx") : null;
  return (FX as string[]).includes(v ?? "") ? (v as Fx) : "frame";
}

const ROUND: Record<Shape, string> = { arch: "999px 999px 20px 20px", wide: "20px", land: "20px", tall: "20px" };
const ASPECT: Record<Shape, string> = { wide: "aspect-[4/5] md:aspect-[16/8]", arch: "aspect-[3/4]", land: "aspect-[4/3]", tall: "aspect-[4/5]" };

function Placeholder({ note }: { note?: string }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[linear-gradient(135deg,var(--card),color-mix(in_srgb,var(--card)_70%,var(--mut)))] text-mut">
      <svg viewBox="0 0 40 48" className="h-12 w-10 opacity-70" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden>
        <path d="M4 46V20a16 16 0 0 1 32 0v26Z" />
        <path d="M4 46h32" />
      </svg>
      <span className="text-xs tracking-[0.22em] uppercase">{note ?? "Photo coming soon"}</span>
    </div>
  );
}

function Photo({ shot, y }: { shot: SpaceShot; y?: MotionValue<string> }) {
  if (!shot.img) return <Placeholder note={shot.note} />;
  return (
    <motion.div
      className="absolute inset-[-8%_0] bg-cover transition-transform duration-[1.4s] ease-out group-hover:scale-[1.06]"
      style={{ backgroundImage: `url(${shot.img})`, backgroundPosition: shot.pos ?? "center", y }}
      role="img"
      aria-label={shot.caption}
    />
  );
}

/* ---------- A. blinds: slats flip open top to bottom ---------- */
const SLATS = 8;
function Blinds() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-[1] flex flex-col" style={{ perspective: 900 }}>
      {Array.from({ length: SLATS }, (_, i) => (
        <motion.div
          key={i}
          className="w-full flex-1 origin-top bg-bg"
          variants={{ off: { scaleY: 1.02, rotateX: 0 }, on: { scaleY: 0, rotateX: -70 } }}
          transition={{ duration: 0.9, delay: 0.15 + i * 0.07, ease: EASE_IO }}
        />
      ))}
    </div>
  );
}

/* ---------- C. lights: dark & grey until it reaches the centre ---------- */
function useLights(ref: React.RefObject<HTMLElement | null>) {
  const { scrollYProgress } = useJsScroll({ target: ref, offset: ["start end", "center 55%"] });
  const filter = useTransform(scrollYProgress, [0, 0.55, 1], ["brightness(.22) saturate(0)", "brightness(.45) saturate(.2)", "brightness(1) saturate(1)"]);
  const glowO = useTransform(scrollYProgress, [0.6, 0.85, 1], [0, 0.85, 0.25]);
  const glowX = useTransform(scrollYProgress, [0.6, 1], ["-30%", "30%"]);
  return { filter, glowO, glowX };
}

/** One photo with the chosen entrance, then a slow drift inside its frame. */
function Frame({ shot, n, shape, fx, className = "" }: { shot: SpaceShot; n: number; shape: Shape; fx: Fx; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-7%", "7%"]);
  const lights = useLights(ref);
  const round = ROUND[shape];

  const enter =
    fx === "frame"
      ? {
          initial: { clipPath: `inset(14% 10% 14% 10% round ${round})`, opacity: 0.4 },
          whileInView: { clipPath: `inset(0% 0% 0% 0% round ${round})`, opacity: 1 },
          transition: { duration: 1.25, ease: EASE_IO },
        }
      : fx === "blinds"
        ? { initial: "off", whileInView: "on" }
        : {};

  return (
    <figure ref={ref} className={className}>
      <motion.div
        className={`group relative isolate overflow-hidden bg-card ${ASPECT[shape]}`}
        style={{ borderRadius: round }}
        viewport={{ once: true, margin: "0px 0px -12% 0px" }}
        {...enter}
      >
        {fx === "lights" ? (
          <motion.div className="absolute inset-0" style={{ filter: lights.filter }}>
            <Photo shot={shot} y={y} />
          </motion.div>
        ) : (
          <Photo shot={shot} y={y} />
        )}
        {fx === "lights" && (
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-0 mix-blend-soft-light"
            style={{ opacity: lights.glowO, x: lights.glowX, background: "radial-gradient(60% 70% at 50% 35%, #ffd48a, transparent 70%)" }}
          />
        )}
        {fx === "blinds" && <Blinds />}
      </motion.div>
      <figcaption className="mt-3 flex items-baseline gap-3 text-[14px]">
        <span className="font-h text-pink">{two(n)}</span>
        <span className="text-mut">{shot.caption}</span>
      </figcaption>
    </figure>
  );
}

/* ---------- B. stack: pinned deck ---------- */
function StackCard({ shot, i, n, p, phone }: { shot: SpaceShot; i: number; n: number; p: MotionValue<number>; phone: boolean }) {
  const seg = 1 / n;
  const start = (i - 1) * seg;
  const y = useTransform(p, [Math.max(0, start), start + seg * 0.8], i === 0 ? ["0%", "0%"] : ["110%", "0%"]);
  const rot = useTransform(p, [Math.max(0, start), start + seg * 0.8], i === 0 ? [0, 0] : [i % 2 ? 6 : -6, i % 2 ? -1.5 : 1.5]);
  // later cards push this one back
  const back = useTransform(p, [i * seg, (i + 1) * seg], [1, 0.9]);
  const dim = useTransform(p, [i * seg, (i + 1) * seg], [0, 0.55]);
  const shape: Shape = i % 3 === 1 ? "arch" : "tall";
  const round = ROUND[shape];
  return (
    <motion.div className="absolute inset-0 flex items-center justify-center" style={{ y, zIndex: i }}>
      <motion.div
        className={`group relative w-[min(78vw,420px)] overflow-hidden bg-card shadow-[0_30px_80px_rgba(0,0,0,.45)] md:w-[min(34vw,460px)] ${phone ? "aspect-[4/5]" : ASPECT[shape]}`}
        style={{ borderRadius: round, scale: back, rotate: rot }}
      >
        <Photo shot={shot} />
        <motion.div className="absolute inset-0 bg-black" style={{ opacity: dim }} />
        <span className="absolute top-4 left-4 rounded-full bg-black/45 px-3 py-1 text-xs text-white backdrop-blur-md">
          {two(i + 1)} / {two(n)}
        </span>
      </motion.div>
    </motion.div>
  );
}

function StackCaption({ shot, i, n, p }: { shot: SpaceShot; i: number; n: number; p: MotionValue<number> }) {
  const seg = 1 / n;
  const a = i === 0 ? -1 : (i - 1) * seg + seg * 0.5;
  const b = i === n - 1 ? 2 : i * seg + seg * 0.5;
  const opacity = useTransform(p, [a, a + 0.04, b - 0.04, b], [0, 1, 1, 0]);
  const y = useTransform(p, [a, a + 0.06], [24, 0]);
  return (
    <motion.div className="[grid-area:1/1]" style={{ opacity, y }}>
      <span className="font-h text-[clamp(72px,11vw,170px)] leading-none text-pink/85">{two(i + 1)}</span>
      <p className="mt-3 font-h text-[clamp(24px,2.8vw,38px)] leading-[1.1]">{shot.caption}</p>
    </motion.div>
  );
}

function Stack({ s }: { s: Space }) {
  const ref = useRef<HTMLDivElement>(null);
  const phone = usePhone();
  const { scrollYProgress } = useJsScroll({ target: ref, offset: ["start start", "end end"] });
  const { p } = useCalm(scrollYProgress);
  const n = s.shots.length;
  const bar = useTransform(p, [0, 1], [0, 1]);
  return (
    <div ref={ref} style={{ height: `${n * (phone ? 75 : 85)}vh` }} className="relative">
      <div className="sticky top-0 h-svh overflow-hidden">
        <div className="wrap grid h-full items-center gap-6 pt-[80px] md:grid-cols-[.8fr_1.2fr]">
          <div className="hidden md:block">
            <div className="grid">
              {s.shots.map((sh, i) => (
                <StackCaption key={i} shot={sh} i={i} n={n} p={p} />
              ))}
            </div>
            <div className="mt-10 h-px w-[220px] bg-line">
              <motion.div className="h-px origin-left bg-pink" style={{ scaleX: bar }} />
            </div>
          </div>
          <div className="relative h-[72svh] md:h-[80svh]">
            {s.shots.map((sh, i) => (
              <StackCard key={i} shot={sh} i={i} n={n} p={p} phone={phone} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** The numbered photo story of the space, laid out like an editorial spread. */
export function Walkthrough({ s }: { s: Space }) {
  const fx = useFx();
  const shots = s.shots;
  const blocks: ReactElement[] = [];
  let i = 0;
  let b = 0;
  while (fx !== "stack" && i < shots.length) {
    const kind = b % 3;
    if (kind === 0) {
      blocks.push(<Frame key={i} fx={fx} shot={shots[i]} n={i + 1} shape="wide" />);
      i += 1;
    } else if (kind === 1 && i + 1 < shots.length) {
      blocks.push(
        <div key={i} className="grid gap-10 md:grid-cols-[.8fr_1.2fr] md:gap-16">
          <Frame fx={fx} shot={shots[i]} n={i + 1} shape="arch" />
          <Frame fx={fx} shot={shots[i + 1]} n={i + 2} shape="land" className="md:mt-[22vh]" />
        </div>,
      );
      i += 2;
    } else {
      const shot = shots[i];
      blocks.push(
        <div key={i} className="grid items-end gap-8 md:grid-cols-[1.25fr_.75fr] md:gap-16">
          <Frame fx={fx} shot={shot} n={i + 1} shape="tall" />
          <motion.div
            className="pb-10"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -15% 0px" }}
            transition={{ duration: 0.9, ease: EASE }}
          >
            <span className="font-h text-[clamp(70px,10vw,140px)] leading-none text-pink/80">{two(i + 1)}</span>
            <p className="mt-4 font-h text-[clamp(24px,2.6vw,34px)] leading-[1.15]">{shot.caption}</p>
            <p className="mt-3 max-w-[300px] text-mut">Designed, built and finished by our own team.</p>
          </motion.div>
        </div>,
      );
      i += 1;
    }
    b += 1;
  }

  return (
    <section className="py-[60px] md:py-[100px]">
      <div className="wrap mb-12 flex items-end justify-between gap-6 md:mb-20">
        <div>
          <span className="tag">The walkthrough</span>
          <h2 className="mt-4 text-[clamp(38px,5.4vw,72px)]">
            Room by <em>room</em>
          </h2>
        </div>
        <span className="pb-2 text-sm tracking-[0.2em] text-mut uppercase">{two(shots.length)} frames</span>
      </div>
      {fx === "stack" ? <Stack s={s} /> : <div className="wrap flex flex-col gap-16 md:gap-28">{blocks}</div>}
      {import.meta.env.DEV && <FxSwitcher current={fx} />}
    </section>
  );
}

/** Dev-only pill to flip between the experiments. */
function FxSwitcher({ current }: { current: Fx }) {
  const label: Record<Fx, string> = { frame: "Current", blinds: "A · Blinds", stack: "B · Stack", lights: "C · Lights on" };
  return (
    <div className="fixed right-4 bottom-4 z-[60] flex gap-1 rounded-full border border-line bg-bg/85 p-1 text-[13px] backdrop-blur-md">
      {FX.map((f) => (
        <a
          key={f}
          href={`?fx=${f}`}
          className={`rounded-full px-3 py-1.5 ${f === current ? "bg-pink text-white" : "text-mut hover:text-fg"}`}
        >
          {label[f]}
        </a>
      ))}
    </div>
  );
}
