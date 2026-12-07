import { useRef } from "react";
import { motion, useTransform } from "motion/react";
import { useJsScroll } from "@/lib/scroll";
import type { Space } from "@/data/site";
import { EASE, EASE_IO, two, useCalm, usePhone } from "./shared";

/**
 * Pinned opening: the photo waits inside an arch doorway under the title,
 * then the doorway opens up to the full screen as you scroll in.
 */
export function SpaceHero({ s, index, total }: { s: Space; index: number; total: number }) {
  const ref = useRef<HTMLElement>(null);
  const phone = usePhone();
  const { scrollYProgress } = useJsScroll({ target: ref, offset: ["start start", "end end"] });
  const { p, reduce } = useCalm(scrollYProgress);

  const side = phone ? 9 : 32;
  const top = phone ? 44 : 40;
  const clip = useTransform(
    p,
    [0, 0.72],
    [`inset(${top}% ${side}% 0% ${side}% round 999px 999px 0px 0px)`, "inset(0% 0% 0% 0% round 0px 0px 0px 0px)"],
  );
  const imgScale = useTransform(p, [0, 1], [1.18, 1]);
  const shade = useTransform(p, [0.35, 0.8], [0, 0.55]);
  const titleY = useTransform(p, [0, 0.6], ["0%", "-45%"]);
  const titleO = useTransform(p, [0.15, 0.55], [1, 0]);
  const leftX = useTransform(p, [0, 0.6], ["0vw", phone ? "-8vw" : "-14vw"]);
  const rightX = useTransform(p, [0, 0.6], ["0vw", phone ? "8vw" : "14vw"]);
  const capO = useTransform(p, [0.7, 0.9], [0, 1]);
  const capY = useTransform(p, [0.7, 0.9], [30, 0]);
  const cueO = useTransform(p, [0, 0.12], [1, 0]);

  return (
    <section ref={ref} className={reduce ? "relative" : "relative h-[210vh] md:h-[240vh]"}>
      <div className="sticky top-0 h-svh overflow-hidden">
        {/* the doorway photo */}
        <motion.div
          className="absolute inset-0"
          initial={{ y: "18%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          transition={{ duration: 1.3, delay: 0.45, ease: EASE_IO }}
        >
          <motion.div className="absolute inset-0 overflow-hidden bg-card" style={{ clipPath: clip }} role="img" aria-label={`${s.title} spaces`}>
            <motion.div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${s.img})`, scale: imgScale }} />
            <motion.div className="absolute inset-0 bg-black" style={{ opacity: shade }} />
          </motion.div>
        </motion.div>

        {/* title above the doorway */}
        <motion.div className="relative z-[1] flex flex-col items-center px-6 pt-[104px] text-center md:pt-[118px]" style={{ y: titleY, opacity: titleO }}>
          <motion.span className="tag" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.7, ease: EASE }}>
            Our spaces · {two(index + 1)} / {two(total)}
          </motion.span>
          <h1 className="mt-4 flex flex-wrap justify-center gap-x-[0.22em] text-[clamp(46px,12.5vw,160px)] leading-[.92]">
            <motion.span style={{ x: leftX }} className="inline-block overflow-hidden pb-[0.08em]">
              <motion.span className="inline-block" initial={{ y: "105%" }} animate={{ y: "0%" }} transition={{ duration: 1, delay: 0.4, ease: EASE }}>
                {s.title}
              </motion.span>
            </motion.span>
            <motion.span style={{ x: rightX }} className="inline-block overflow-hidden pb-[0.08em]">
              <motion.em className="inline-block" initial={{ y: "105%" }} animate={{ y: "0%" }} transition={{ duration: 1, delay: 0.52, ease: EASE }}>
                spaces
              </motion.em>
            </motion.span>
          </h1>
        </motion.div>

        {/* caption once the doorway is fully open */}
        <motion.div className="absolute inset-x-0 bottom-0 z-[1] text-white" style={{ opacity: capO, y: capY }}>
          <div className="wrap flex flex-col gap-3 pb-10 md:flex-row md:items-end md:justify-between md:pb-14">
            <p className="max-w-[460px] font-h text-[clamp(26px,3.4vw,44px)] leading-[1.08]">{s.text}</p>
            <span className="text-sm tracking-[0.2em] text-white/70 uppercase">Scroll to walk through</span>
          </div>
        </motion.div>

        {!reduce && (
          <motion.div className="absolute bottom-6 left-1/2 z-[1] -translate-x-1/2 text-xs tracking-[0.3em] text-white/80 uppercase" style={{ opacity: cueO }}>
            <motion.span className="block" animate={{ y: [0, 6, 0] }} transition={{ duration: 1.6, repeat: Infinity }}>
              Step inside ↓
            </motion.span>
          </motion.div>
        )}
      </div>
    </section>
  );
}
