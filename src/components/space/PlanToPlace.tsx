import { useRef } from "react";
import { motion, useTransform, type MotionValue } from "motion/react";
import { useJsScroll } from "@/lib/scroll";
import type { Space } from "@/data/site";
import { useCalm, usePhone } from "./shared";

/* ---------- blueprint drawings (viewBox 0 0 400 300) ---------- */
type Shape =
  | { k: "rect"; x: number; y: number; w: number; h: number; rx?: number; a?: 1 }
  | { k: "line"; x1: number; y1: number; x2: number; y2: number; a?: 1 }
  | { k: "circle"; cx: number; cy: number; r: number; a?: 1 }
  | { k: "path"; d: string; a?: 1 };

const walls: Shape[] = [{ k: "rect", x: 20, y: 20, w: 360, h: 260 }];
const chairs = (cx: number, cy: number, n: number, r: number): Shape[] =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return { k: "circle", cx: cx + Math.cos(a) * r, cy: cy + Math.sin(a) * r, r: 5 } as Shape;
  });

const PLANS: Record<Space["plan"], Shape[]> = {
  office: [
    ...walls,
    { k: "line", x1: 250, y1: 20, x2: 250, y2: 150 },
    { k: "line", x1: 250, y1: 150, x2: 380, y2: 150 },
    { k: "path", d: "M250 150 A28 28 0 0 0 278 122" },
    { k: "rect", x: 280, y: 60, w: 70, h: 44, rx: 6, a: 1 },
    ...chairs(315, 82, 8, 36),
    ...[0, 1, 2].flatMap((r) => [0, 1].map((c) => ({ k: "rect", x: 44 + c * 92, y: 44 + r * 54, w: 78, h: 30, rx: 3 }) as Shape)),
    { k: "path", d: "M60 250 Q120 205 180 250", a: 1 },
    { k: "line", x1: 160, y1: 280, x2: 210, y2: 280 },
    { k: "path", d: "M210 280 A50 50 0 0 0 160 230" },
    { k: "circle", cx: 350, cy: 250, r: 12 },
    { k: "circle", cx: 310, cy: 250, r: 12 },
  ],
  home: [
    ...walls,
    { k: "line", x1: 200, y1: 20, x2: 200, y2: 160 },
    { k: "line", x1: 20, y1: 160, x2: 150, y2: 160 },
    { k: "line", x1: 290, y1: 160, x2: 380, y2: 160 },
    { k: "path", d: "M150 160 A30 30 0 0 1 180 130" },
    { k: "rect", x: 50, y: 40, w: 90, h: 70, rx: 4, a: 1 },
    { k: "line", x1: 50, y1: 60, x2: 140, y2: 60 },
    { k: "path", d: "M230 40 L360 40 L360 64 L254 64 L254 130 L230 130 Z" },
    { k: "circle", cx: 310, cy: 105, r: 18, a: 1 },
    ...chairs(310, 105, 4, 28),
    { k: "path", d: "M60 200 L170 200 L170 222 L82 222 L82 262 L60 262 Z", a: 1 },
    { k: "rect", x: 105, y: 236, w: 44, h: 26, rx: 4 },
    { k: "rect", x: 300, y: 190, w: 64, h: 70, rx: 4 },
    { k: "circle", cx: 332, cy: 225, r: 14 },
  ],
  build: [
    { k: "line", x1: 10, y1: 270, x2: 390, y2: 270 },
    { k: "rect", x: 70, y: 70, w: 260, h: 200 },
    { k: "line", x1: 60, y1: 70, x2: 340, y2: 70, a: 1 },
    { k: "line", x1: 70, y1: 170, x2: 330, y2: 170 },
    ...[70, 157, 243, 330].map((x) => ({ k: "line", x1: x, y1: 70, x2: x, y2: 270 }) as Shape),
    ...[0, 1].flatMap((r) => [0, 1, 2].map((c) => ({ k: "rect", x: 92 + c * 86, y: 92 + r * 100, w: 42, h: 52, rx: 2 }) as Shape)),
    { k: "path", d: "M178 270 L178 214 A22 22 0 0 1 222 214 L222 270", a: 1 },
    { k: "path", d: "M150 270 L120 300 M250 270 L280 300" },
    { k: "line", x1: 40, y1: 70, x2: 40, y2: 270, a: 1 },
    { k: "line", x1: 34, y1: 70, x2: 46, y2: 70, a: 1 },
    { k: "line", x1: 34, y1: 270, x2: 46, y2: 270, a: 1 },
  ],
};

function Stroke({ s, p, range }: { s: Shape; p: MotionValue<number>; range: [number, number] }) {
  const pathLength = useTransform(p, range, [0, 1]);
  const opacity = useTransform(p, [range[0], range[0] + 0.01], [0, 1]);
  const props = {
    style: { pathLength, opacity },
    fill: "none",
    stroke: s.a ? "var(--pink)" : "currentColor",
    strokeWidth: s.a ? 1.5 : 1,
  };
  if (s.k === "rect") return <motion.rect x={s.x} y={s.y} width={s.w} height={s.h} rx={s.rx} {...props} />;
  if (s.k === "line") return <motion.line x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} {...props} />;
  if (s.k === "circle") return <motion.circle cx={s.cx} cy={s.cy} r={s.r} {...props} />;
  return <motion.path d={s.d} {...props} />;
}

const LABELS: Record<Space["plan"], string[]> = {
  office: ["Workstations", "Meeting", "Reception"],
  home: ["Bedroom", "Kitchen & dining", "Living"],
  build: ["Elevation", "Slab +3.2m", "Entrance"],
};

/**
 * Pinned scene: a blueprint draws itself line by line, then the finished
 * room wipes up through it. "Plan" turns into "Place" as it happens.
 */
export function PlanToPlace({ s }: { s: Space }) {
  const ref = useRef<HTMLElement>(null);
  const phone = usePhone();
  const { scrollYProgress } = useJsScroll({ target: ref, offset: ["start start", "end end"] });
  const { p, reduce } = useCalm(scrollYProgress);
  const shapes = PLANS[s.plan];
  const n = shapes.length;

  const photoClip = useTransform(p, [0.55, 0.88], ["inset(100% 0% 0% 0%)", "inset(0% 0% 0% 0%)"]);
  const photoScale = useTransform(p, [0.52, 1], [1.15, 1]);
  const planO = useTransform(p, [0.8, 0.95], [1, 0.0]);
  const labelO = useTransform(p, [0.4, 0.5, 0.8, 0.9], [0, 1, 1, 0]);
  const planWord = useTransform(p, [0.55, 0.7], [1, 0]);
  const placeWord = useTransform(p, [0.55, 0.7], [0, 1]);
  const bar = useTransform(p, [0, 0.9], [0, 1]);

  return (
    <section ref={ref} className={reduce ? "relative py-24" : "relative h-[260vh] md:h-[300vh]"}>
      <div className={reduce ? "" : "sticky top-0 flex h-svh items-center overflow-hidden"}>
        <div className="wrap grid w-full items-center gap-8 lg:grid-cols-[.7fr_1.3fr] lg:gap-14">
          <div>
            <span className="tag">From plan to place</span>
            <h2 className="mt-4 text-[clamp(40px,6vw,84px)] leading-[.95]">
              <span className="relative inline-grid">
                <motion.span className="[grid-area:1/1]" style={{ opacity: planWord }}>
                  Plan
                </motion.span>
                <motion.em className="[grid-area:1/1]" style={{ opacity: placeWord }}>
                  Place
                </motion.em>
              </span>
            </h2>
            <p className="mt-5 hidden max-w-[340px] text-mut md:block">
              Every space starts as lines on paper. We draw it, measure it twice, then build it exactly as drawn.
            </p>
            <div className="mt-8 hidden h-px w-[220px] bg-line md:block">
              <motion.div className="h-px origin-left bg-pink" style={{ scaleX: bar }} />
            </div>
          </div>

          <div className="relative mx-auto aspect-[4/5] w-full max-w-[460px] overflow-hidden rounded-[24px] border border-line bg-card md:aspect-[4/3] md:max-w-none">
            {/* blueprint grid */}
            <div
              aria-hidden
              className="absolute inset-0 opacity-60"
              style={{
                backgroundImage:
                  "linear-gradient(var(--line) 1px, transparent 1px), linear-gradient(90deg, var(--line) 1px, transparent 1px)",
                backgroundSize: phone ? "22px 22px" : "32px 32px",
              }}
            />
            <motion.svg
              viewBox="0 0 400 300"
              preserveAspectRatio="xMidYMid meet"
              className="absolute inset-[6%] h-[88%] w-[88%] text-fg/75"
              style={{ opacity: planO }}
              aria-hidden
            >
              {shapes.map((sh, i) => {
                const a = (i / n) * 0.34;
                return <Stroke key={i} s={sh} p={p} range={[a, a + 0.1]} />;
              })}
            </motion.svg>
            <motion.div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-5 text-[11px] tracking-[0.2em] text-mut uppercase md:p-7" style={{ opacity: labelO }}>
              <div className="flex justify-between">
                <span>{LABELS[s.plan][0]}</span>
                <span>{LABELS[s.plan][1]}</span>
              </div>
              <div className="flex justify-between">
                <span>{LABELS[s.plan][2]}</span>
                <span>Scale 1:100</span>
              </div>
            </motion.div>

            {/* the finished room wipes up through the drawing */}
            <motion.div className="absolute inset-0 overflow-hidden" style={{ clipPath: photoClip }} role="img" aria-label={`Finished ${s.title.toLowerCase()} space`}>
              {s.planImg ? (
                <motion.div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${s.planImg})`, scale: photoScale }} />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[linear-gradient(135deg,var(--card),color-mix(in_srgb,var(--card)_70%,var(--mut)))] text-mut">
                  <svg viewBox="0 0 40 48" className="h-12 w-10 opacity-70" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden>
                    <path d="M4 46V20a16 16 0 0 1 32 0v26Z" />
                    <path d="M4 46h32" />
                  </svg>
                  <span className="text-xs tracking-[0.22em] uppercase">Photo coming soon</span>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
