import { motion } from "motion/react";
import { ScrubWords } from "@/components/ui/Words";
import type { Space } from "@/data/site";
import { EASE } from "./shared";

/** Opening statement that lights up word by word, beside a project sheet whose rules draw in. */
export function FactSheet({ s }: { s: Space }) {
  return (
    <section className="wrap grid gap-14 py-[110px] md:py-[150px] lg:grid-cols-[1.05fr_.95fr] lg:gap-20">
      <div>
        <span className="tag">The brief</span>
        <ScrubWords parts={s.intro} className="mt-6 font-h text-[clamp(28px,3.5vw,46px)] leading-[1.15]" />
      </div>
      <dl className="self-end">
        {s.facts.map(([k, v], i) => (
          <motion.div
            key={k}
            className="relative grid grid-cols-[120px_1fr] gap-4 py-[18px] md:grid-cols-[150px_1fr]"
            initial="off"
            whileInView="on"
            viewport={{ once: true, margin: "0px 0px -10% 0px" }}
          >
            <motion.span
              aria-hidden
              className="absolute top-0 left-0 h-px w-full origin-left bg-line"
              variants={{ off: { scaleX: 0 }, on: { scaleX: 1 } }}
              transition={{ duration: 1, delay: i * 0.08, ease: EASE }}
            />
            <motion.dt
              className="text-xs tracking-[0.22em] text-mut uppercase"
              variants={{ off: { opacity: 0, x: -12 }, on: { opacity: 1, x: 0 } }}
              transition={{ duration: 0.6, delay: 0.2 + i * 0.08 }}
            >
              {k}
            </motion.dt>
            <motion.dd
              className="text-[16px] md:text-[17px]"
              variants={{ off: { opacity: 0, y: 14 }, on: { opacity: 1, y: 0 } }}
              transition={{ duration: 0.7, delay: 0.28 + i * 0.08, ease: EASE }}
            >
              {v}
            </motion.dd>
          </motion.div>
        ))}
      </dl>
    </section>
  );
}
