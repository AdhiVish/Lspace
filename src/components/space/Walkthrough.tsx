import { useRef } from "react";
import { motion, useTransform, type MotionValue } from "motion/react";
import type { Space, SpaceShot } from "@/data/site";
import { useJsScroll } from "@/lib/scroll";
import { two, useCalm, usePhone } from "./shared";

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

/* ---------- corridor: frames along a 3D gallery wall ---------- */
function CorridorFrame({ shot, i, pos, phone }: { shot: SpaceShot; i: number; pos: MotionValue<number>; phone: boolean }) {
  const d = useTransform(pos, (v) => i - v);
  const step = phone ? 74 : 34; // vw between frames
  const x = useTransform(d, (v) => `${v * step}vw`);
  const rotateY = useTransform(d, (v) => Math.max(-58, Math.min(58, -v * 42)));
  const z = useTransform(d, (v) => -Math.min(Math.abs(v), 2.2) * 260);
  const opacity = useTransform(d, (v) => Math.max(0, 1 - Math.max(0, Math.abs(v) - 1.6) * 0.8));
  const shade = useTransform(d, (v) => Math.min(0.65, Math.abs(v) * 0.38));
  return (
    <motion.figure className="absolute top-1/2 left-1/2" style={{ x, z, rotateY, opacity, translateX: "-50%", translateY: "-54%" }}>
      <div
        className="relative aspect-[3/4] w-[min(60vw,300px)] overflow-hidden rounded-[999px_999px_14px_14px] bg-card md:w-[min(26vw,360px)]"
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

/**
 * The numbered photo story of the space: the photos hang in arches along a 3D
 * gallery corridor with a glossy floor, and scrolling walks you down it.
 */
export function Walkthrough({ s }: { s: Space }) {
  return (
    <section className="pt-[60px] md:pt-[100px]">
      <div className="wrap flex items-end justify-between gap-6">
        <div>
          <span className="tag">The walkthrough</span>
          <h2 className="mt-4 text-[clamp(38px,5.4vw,72px)]">
            Room by <em>room</em>
          </h2>
        </div>
        <span className="pb-2 text-sm tracking-[0.2em] text-mut uppercase">{two(s.shots.length)} frames</span>
      </div>
      <Corridor s={s} />
    </section>
  );
}
