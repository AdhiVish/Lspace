import { useRef } from "react";
import { motion, useTransform, type MotionValue } from "motion/react";
import { useJsScroll } from "@/lib/scroll";
import { BUILD_STEPS } from "@/data/site";
import { two, useCalm } from "./shared";

function Step({ i, p, t, d }: { i: number; p: MotionValue<number>; t: string; d: string }) {
  const at = (i + 0.5) / BUILD_STEPS.length;
  const on = useTransform(p, [at - 0.12, at], [0, 1]);
  const dim = useTransform(on, [0, 1], [0.35, 1]);
  const glow = useTransform(on, [0, 1], ["0 0 0 0 rgba(232,51,127,0)", "0 0 0 6px rgba(232,51,127,.18)"]);
  return (
    <motion.li className="relative pt-10 md:pt-12" style={{ opacity: dim }}>
      <motion.span
        aria-hidden
        className="absolute top-[-6px] left-[-30.5px] h-3 w-3 overflow-hidden rounded-full border border-pink bg-bg md:left-0"
        style={{ boxShadow: glow }}
      >
        <motion.span className="absolute inset-0 bg-pink" style={{ opacity: on }} />
      </motion.span>
      <span className="font-h text-[15px] text-pink">{two(i + 1)}</span>
      <h3 className="mt-2 text-[clamp(22px,2.2vw,28px)]">{t}</h3>
      <p className="mt-2 max-w-[260px] text-[15px] text-mut">{d}</p>
    </motion.li>
  );
}

/** How the job runs: a line lights up across the four steps as you scroll past. */
export function BuildSteps() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useJsScroll({ target: ref, offset: ["start 75%", "end 55%"] });
  const { p } = useCalm(scrollYProgress);
  return (
    <section ref={ref} className="wrap py-[100px] md:py-[140px]">
      <span className="tag">How we build it</span>
      <h2 className="mt-4 mb-14 max-w-[640px] text-[clamp(34px,4.6vw,60px)]">
        One team, from first <em>sketch</em> to handover
      </h2>
      <div className="relative">
        <div className="absolute top-0 left-0 hidden h-px w-full bg-line md:block">
          <motion.div className="h-px origin-left bg-pink" style={{ scaleX: p }} />
        </div>
        <ol className="grid gap-10 border-l border-line pl-6 md:grid-cols-4 md:gap-8 md:border-l-0 md:pl-0">
          {BUILD_STEPS.map((s, i) => (
            <Step key={s.t} i={i} p={p} t={s.t} d={s.d} />
          ))}
        </ol>
      </div>
    </section>
  );
}
