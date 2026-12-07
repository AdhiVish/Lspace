import { useRef, type ReactElement } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import type { Space, SpaceShot } from "@/data/site";
import { EASE_IO, two } from "./shared";

type Shape = "wide" | "arch" | "land" | "tall";

/** One photo: opens out of a soft frame when it arrives, then drifts slowly inside it. */
function Frame({ shot, n, shape, className = "" }: { shot: SpaceShot; n: number; shape: Shape; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-7%", "7%"]);
  const round = shape === "arch" ? "999px 999px 20px 20px" : "20px";
  const aspect = { wide: "aspect-[4/5] md:aspect-[16/8]", arch: "aspect-[3/4]", land: "aspect-[4/3]", tall: "aspect-[4/5]" }[shape];

  return (
    <figure ref={ref} className={className}>
      <motion.div
        className={`group relative overflow-hidden bg-card ${aspect}`}
        style={{ borderRadius: round }}
        initial={{ clipPath: `inset(14% 10% 14% 10% round ${round})`, opacity: 0.4 }}
        whileInView={{ clipPath: `inset(0% 0% 0% 0% round ${round})`, opacity: 1 }}
        viewport={{ once: true, margin: "0px 0px -12% 0px" }}
        transition={{ duration: 1.25, ease: EASE_IO }}
      >
        {shot.img ? (
          <motion.div
            className="absolute inset-[-8%_0] bg-cover transition-transform duration-[1.4s] ease-out group-hover:scale-[1.06]"
            style={{ backgroundImage: `url(${shot.img})`, backgroundPosition: shot.pos ?? "center", y }}
            role="img"
            aria-label={shot.caption}
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[linear-gradient(135deg,var(--card),color-mix(in_srgb,var(--card)_70%,var(--mut)))] text-mut">
            <svg viewBox="0 0 40 48" className="h-12 w-10 opacity-70" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden>
              <path d="M4 46V20a16 16 0 0 1 32 0v26Z" />
              <path d="M4 46h32" />
            </svg>
            <span className="text-xs tracking-[0.22em] uppercase">{shot.note ?? "Photo coming soon"}</span>
          </div>
        )}
      </motion.div>
      <figcaption className="mt-3 flex items-baseline gap-3 text-[14px]">
        <span className="font-h text-pink">{two(n)}</span>
        <span className="text-mut">{shot.caption}</span>
      </figcaption>
    </figure>
  );
}

/** The numbered photo story of the space, laid out like an editorial spread. */
export function Walkthrough({ s }: { s: Space }) {
  const shots = s.shots;
  const blocks: ReactElement[] = [];
  let i = 0;
  let b = 0;
  while (i < shots.length) {
    const kind = b % 3;
    if (kind === 0) {
      blocks.push(<Frame key={i} shot={shots[i]} n={i + 1} shape="wide" />);
      i += 1;
    } else if (kind === 1 && i + 1 < shots.length) {
      blocks.push(
        <div key={i} className="grid gap-10 md:grid-cols-[.8fr_1.2fr] md:gap-16">
          <Frame shot={shots[i]} n={i + 1} shape="arch" />
          <Frame shot={shots[i + 1]} n={i + 2} shape="land" className="md:mt-[22vh]" />
        </div>,
      );
      i += 2;
    } else {
      const shot = shots[i];
      blocks.push(
        <div key={i} className="grid items-end gap-8 md:grid-cols-[1.25fr_.75fr] md:gap-16">
          <Frame shot={shot} n={i + 1} shape="tall" />
          <motion.div
            className="pb-10"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -15% 0px" }}
            transition={{ duration: 0.9 }}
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
      <div className="wrap flex flex-col gap-16 md:gap-28">{blocks}</div>
    </section>
  );
}
