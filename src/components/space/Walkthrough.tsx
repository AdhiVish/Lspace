import { useRef, type ReactElement } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import type { Space, SpaceShot } from "@/data/site";
import { useJsScroll } from "@/lib/scroll";
import { EASE, EASE_IO, two, useCalm, usePhone } from "./shared";

type Shape = "wide" | "arch" | "land" | "tall";

/**
 * Animation experiments for the walkthrough (pick one, then delete the rest):
 *   ?fx=frame     current: photo opens out of a soft frame (default)
 *   ?fx=doorway   pinned: zoom through an arch doorway in each photo into the next room
 *   ?fx=corridor  pinned: photos hang along a 3D gallery corridor; scroll walks down it
 *   ?fx=tiles     photo lays itself like floor tiles, flipping in diagonally
 *   ?fx=curtain   draped curtains sweep open to reveal the room
 */
export type Fx = "frame" | "doorway" | "corridor" | "tiles" | "curtain";
export const FX: Fx[] = ["frame", "doorway", "corridor", "tiles", "curtain"];
function useFx(): Fx {
  const v = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("fx") : null;
  return (FX as string[]).includes(v ?? "") ? (v as Fx) : "frame";
}

const ROUND: Record<Shape, string> = { arch: "999px 999px 20px 20px", wide: "20px", land: "20px", tall: "20px" };
const ASPECT: Record<Shape, string> = { wide: "aspect-[4/5] md:aspect-[16/8]", arch: "aspect-[3/4]", land: "aspect-[4/3]", tall: "aspect-[4/5]" };

function Placeholder({ note, small }: { note?: string; small?: boolean }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[linear-gradient(135deg,var(--card),color-mix(in_srgb,var(--card)_70%,var(--mut)))] text-mut">
      <svg viewBox="0 0 40 48" className={small ? "h-8 w-7 opacity-70" : "h-12 w-10 opacity-70"} fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden>
        <path d="M4 46V20a16 16 0 0 1 32 0v26Z" />
        <path d="M4 46h32" />
      </svg>
      {!small && <span className="text-xs tracking-[0.22em] uppercase">{note ?? "Photo coming soon"}</span>}
    </div>
  );
}

function Photo({ shot, y, small }: { shot: SpaceShot; y?: MotionValue<string>; small?: boolean }) {
  if (!shot.img) return <Placeholder note={shot.note} small={small} />;
  return (
    <motion.div
      className="absolute inset-[-8%_0] bg-cover transition-transform duration-[1.4s] ease-out group-hover:scale-[1.06]"
      style={{ backgroundImage: `url(${shot.img})`, backgroundPosition: shot.pos ?? "center", y }}
      role="img"
      aria-label={shot.caption}
    />
  );
}

/* ---------- F. tiles: the photo is laid tile by tile ---------- */
const TC = 6;
const TR = 7;
function Tiles({ shot }: { shot: SpaceShot }) {
  return (
    <div className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${TC},1fr)`, gridTemplateRows: `repeat(${TR},1fr)`, perspective: 900 }}>
      {Array.from({ length: TC * TR }, (_, k) => {
        const c = k % TC;
        const r = Math.floor(k / TC);
        return (
          <motion.div
            key={k}
            className="relative overflow-hidden"
            style={{ backfaceVisibility: "hidden" }}
            variants={{ off: { rotateY: -92, opacity: 0 }, on: { rotateY: 0, opacity: 1 } }}
            transition={{ duration: 0.75, delay: (c + r) * 0.055, ease: EASE_IO }}
          >
            {shot.img ? (
              <div
                className="absolute bg-cover"
                style={{
                  width: `${TC * 100}%`,
                  height: `${TR * 100}%`,
                  left: `${-c * 100}%`,
                  top: `${-r * 100}%`,
                  backgroundImage: `url(${shot.img})`,
                  backgroundPosition: shot.pos ?? "center",
                }}
              />
            ) : (
              <div className="absolute inset-0 bg-[color-mix(in_srgb,var(--card)_85%,var(--mut))]" />
            )}
            <div className="absolute inset-0 shadow-[inset_0_0_0_.5px_rgba(0,0,0,.25)]" />
          </motion.div>
        );
      })}
      {!shot.img && (
        <div className="pointer-events-none absolute inset-0">
          <Placeholder />
        </div>
      )}
    </div>
  );
}

/* ---------- G. curtain: two draped panels gather to the sides ---------- */
const FOLDS =
  "repeating-linear-gradient(90deg, rgba(0,0,0,.28) 0 3%, rgba(255,255,255,.10) 6%, rgba(0,0,0,.18) 9%, rgba(255,255,255,.06) 12%), linear-gradient(180deg,#d9cbb3,#b8a68a)";
function Curtain() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
      {[-1, 1].map((side) => (
        <motion.div
          key={side}
          className="absolute top-0 h-full w-[51%]"
          style={{ [side < 0 ? "left" : "right"]: 0, background: FOLDS, transformOrigin: side < 0 ? "0% 0%" : "100% 0%", boxShadow: "0 0 40px rgba(0,0,0,.35)" }}
          variants={{
            off: { scaleX: 1, skewY: 0, x: "0%" },
            on: { scaleX: 0.14, skewY: side * -3, x: `${side * 4}%` },
          }}
          transition={{ duration: 1.5, delay: 0.2, ease: [0.65, 0, 0.2, 1] }}
        />
      ))}
      {/* curtain rod */}
      <div className="absolute inset-x-0 top-0 h-[6px] bg-[linear-gradient(180deg,#3a342c,#1c1915)]" />
    </div>
  );
}

/** One photo in the editorial layout, with the chosen entrance. */
function Frame({ shot, n, shape, fx, className = "" }: { shot: SpaceShot; n: number; shape: Shape; fx: Fx; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-7%", "7%"]);
  const round = ROUND[shape];

  const enter =
    fx === "frame"
      ? {
          initial: { clipPath: `inset(14% 10% 14% 10% round ${round})`, opacity: 0.4 },
          whileInView: { clipPath: `inset(0% 0% 0% 0% round ${round})`, opacity: 1 },
          transition: { duration: 1.25, ease: EASE_IO },
        }
      : { initial: "off", whileInView: "on" };

  return (
    <figure ref={ref} className={className}>
      <motion.div
        className={`group relative isolate overflow-hidden bg-card ${ASPECT[shape]}`}
        style={{ borderRadius: round }}
        viewport={{ once: true, margin: "0px 0px -15% 0px" }}
        {...enter}
      >
        {fx === "tiles" ? (
          <Tiles shot={shot} />
        ) : fx === "curtain" ? (
          <motion.div className="absolute inset-0" variants={{ off: { scale: 1.12 }, on: { scale: 1 } }} transition={{ duration: 1.8, ease: EASE }}>
            <Photo shot={shot} y={y} />
          </motion.div>
        ) : (
          <Photo shot={shot} y={y} />
        )}
        {fx === "curtain" && <Curtain />}
      </motion.div>
      <figcaption className="mt-3 flex items-baseline gap-3 text-[14px]">
        <span className="font-h text-pink">{two(n)}</span>
        <span className="text-mut">{shot.caption}</span>
      </figcaption>
    </figure>
  );
}

/* ---------- D. doorway: zoom through an arch in each room into the next ---------- */
const DOOR_FROM = "inset(36% 38% 22% 38% round 999px 999px 0px 0px)";
const DOOR_TO = "inset(0% 0% 0% 0% round 0px 0px 0px 0px)";

function DoorLayer({ shot, i, n, p }: { shot: SpaceShot; i: number; n: number; p: MotionValue<number> }) {
  const seg = 1 / (n - 1 || 1);
  const a = (i - 1) * seg; // this room's doorway opens over [a, a+seg]
  const clip = useTransform(p, [a, a + seg], i === 0 ? [DOOR_TO, DOOR_TO] : [DOOR_FROM, DOOR_TO]);
  const inScale = useTransform(p, [a, a + seg], i === 0 ? [1, 1] : [1.5, 1]);
  // once the next doorway opens, this room is "walked through": zooms past and darkens
  const outScale = useTransform(p, [i * seg, (i + 1) * seg], [1, 2.4]);
  const dim = useTransform(p, [i * seg, (i + 1) * seg], [0, 0.6]);
  const scale = useTransform([inScale, outScale], ([a1, b1]: number[]) => a1 * b1);
  const ring = useTransform(p, [a, a + seg * 0.08, a + seg * 0.25], i === 0 ? [0, 0, 0] : [1, 1, 0]);
  // only the very next room shows its doorway; later rooms stay hidden until then
  const visible = useTransform(p, [a - 0.01, a], i <= 1 ? [1, 1] : [0, 1]);
  return (
    <motion.div className="absolute inset-0" style={{ clipPath: clip, zIndex: i, opacity: visible }}>
      <motion.div className="absolute inset-0" style={{ scale, transformOrigin: "50% 62%" }}>
        <Photo shot={shot} />
      </motion.div>
      <motion.div className="absolute inset-0 bg-black" style={{ opacity: dim }} />
      {/* soft pink doorframe while it is still a small arch */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute rounded-[999px_999px_0_0] border-2 border-pink/70"
        style={{ opacity: ring, inset: "36% 38% 22% 38%" }}
      />
    </motion.div>
  );
}

function DoorCaption({ shot, i, n, p }: { shot: SpaceShot; i: number; n: number; p: MotionValue<number> }) {
  const seg = 1 / (n - 1 || 1);
  const show = i === 0 ? -1 : (i - 1) * seg + seg * 0.6;
  const hide = i === n - 1 ? 2 : i * seg + seg * 0.6;
  const opacity = useTransform(p, [show, show + 0.03, hide - 0.03, hide], [0, 1, 1, 0]);
  const y = useTransform(p, [show, show + 0.05], [26, 0]);
  return (
    <motion.div className="[grid-area:1/1]" style={{ opacity, y }}>
      <span className="font-h text-[clamp(64px,10vw,150px)] leading-none text-pink/85">{two(i + 1)}</span>
      <p className="mt-2 font-h text-[clamp(22px,2.6vw,36px)] leading-[1.1]">{shot.caption}</p>
    </motion.div>
  );
}

function Doorway({ s }: { s: Space }) {
  const ref = useRef<HTMLDivElement>(null);
  const phone = usePhone();
  const { scrollYProgress } = useJsScroll({ target: ref, offset: ["start start", "end end"] });
  const { p } = useCalm(scrollYProgress);
  // walking through a placeholder breaks the illusion: use real photos when there are at least two
  const real = s.shots.filter((x) => x.img);
  const shots = real.length >= 2 ? real : s.shots;
  const n = shots.length;
  return (
    <div ref={ref} className="relative" style={{ height: `${(n - 1) * (phone ? 70 : 85) + 100}vh` }}>
      <div className="sticky top-0 h-svh overflow-hidden">
        <div className="wrap grid h-full items-center gap-6 pt-[84px] pb-6 md:grid-cols-[.75fr_1.25fr]">
          <div className="order-2 grid md:order-1">
            {shots.map((sh, i) => (
              <DoorCaption key={i} shot={sh} i={i} n={n} p={p} />
            ))}
          </div>
          <div className="relative order-1 mx-auto aspect-[3/4] h-[min(66svh,124vw)] overflow-hidden rounded-[999px_999px_24px_24px] bg-card md:order-2 md:h-[min(78svh,62vw)]">
            {shots.map((sh, i) => (
              <DoorLayer key={i} shot={sh} i={i} n={n} p={p} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- E. corridor: frames along a 3D gallery wall ---------- */
function CorridorFrame({ shot, i, pos, phone }: { shot: SpaceShot; i: number; pos: MotionValue<number>; phone: boolean }) {
  const d = useTransform(pos, (v) => i - v);
  const step = phone ? 62 : 34; // vw between frames
  const x = useTransform(d, (v) => `${v * step}vw`);
  const rotateY = useTransform(d, (v) => Math.max(-58, Math.min(58, -v * 42)));
  const z = useTransform(d, (v) => -Math.min(Math.abs(v), 2.2) * 260);
  const opacity = useTransform(d, (v) => Math.max(0, 1 - Math.max(0, Math.abs(v) - 1.6) * 0.8));
  const shade = useTransform(d, (v) => Math.min(0.65, Math.abs(v) * 0.38));
  return (
    <motion.figure className="absolute top-1/2 left-1/2" style={{ x, z, rotateY, opacity, translateX: "-50%", translateY: "-54%" }}>
      <div
        className="relative aspect-[3/4] w-[min(64vw,300px)] overflow-hidden rounded-[999px_999px_14px_14px] bg-card md:w-[min(26vw,360px)]"
        style={{ WebkitBoxReflect: "below 14px linear-gradient(transparent 62%, rgba(255,255,255,.22))" } as React.CSSProperties}
      >
        <Photo shot={shot} />
        <motion.div className="absolute inset-0 bg-black" style={{ opacity: shade }} />
      </div>
      <figcaption className="mt-4 flex items-baseline justify-center gap-3 text-[14px]">
        <span className="font-h text-pink">{two(i + 1)}</span>
        <span className="text-mut">{shot.caption}</span>
      </figcaption>
    </motion.figure>
  );
}

function Corridor({ s }: { s: Space }) {
  const ref = useRef<HTMLDivElement>(null);
  const phone = usePhone();
  const { scrollYProgress } = useJsScroll({ target: ref, offset: ["start start", "end end"] });
  const { p } = useCalm(scrollYProgress);
  const n = s.shots.length;
  const pos = useTransform(p, [0, 1], [0, n - 1]);
  const floorX = useTransform(p, [0, 1], ["0%", "-30%"]);
  return (
    <div ref={ref} className="relative" style={{ height: `${n * (phone ? 55 : 60)}vh` }}>
      <div className="sticky top-0 h-svh overflow-hidden" style={{ perspective: phone ? 900 : 1400 }}>
        {/* glossy floor + skirting line */}
        <div aria-hidden className="absolute inset-x-0 top-[66%] bottom-0 bg-[linear-gradient(180deg,color-mix(in_srgb,var(--card)_80%,transparent),transparent)]" />
        <motion.div
          aria-hidden
          className="absolute inset-x-[-20%] top-[66%] h-px bg-line"
          style={{ x: floorX }}
        />
        <div className="absolute inset-0" style={{ transformStyle: "preserve-3d" }}>
          {s.shots.map((sh, i) => (
            <CorridorFrame key={i} shot={sh} i={i} pos={pos} phone={phone} />
          ))}
        </div>
      </div>
    </div>
  );
}

/** The numbered photo story of the space. */
export function Walkthrough({ s }: { s: Space }) {
  const fx = useFx();
  const shots = s.shots;
  const pinned = fx === "doorway" || fx === "corridor";
  const blocks: ReactElement[] = [];
  let i = 0;
  let b = 0;
  while (!pinned && i < shots.length) {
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
      {fx === "doorway" ? <Doorway s={s} /> : fx === "corridor" ? <Corridor s={s} /> : <div className="wrap flex flex-col gap-16 md:gap-28">{blocks}</div>}
      {import.meta.env.DEV && <FxSwitcher current={fx} />}
    </section>
  );
}

/** Dev-only pill to flip between the experiments. */
function FxSwitcher({ current }: { current: Fx }) {
  const label: Record<Fx, string> = { frame: "Current", doorway: "D · Doorway", corridor: "E · Corridor", tiles: "F · Tiles", curtain: "G · Curtain" };
  return (
    <div className="fixed right-4 bottom-4 z-[60] flex flex-wrap justify-end gap-1 rounded-full border border-line bg-bg/85 p-1 text-[13px] backdrop-blur-md">
      {FX.map((f) => (
        <a key={f} href={`?fx=${f}`} className={`rounded-full px-3 py-1.5 ${f === current ? "bg-pink text-white" : "text-mut hover:text-fg"}`}>
          {label[f]}
        </a>
      ))}
    </div>
  );
}
