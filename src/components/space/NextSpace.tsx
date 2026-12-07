import { motion } from "motion/react";
import { Link } from "react-router-dom";
import type { Space } from "@/data/site";
import { EASE } from "./shared";

/** Big link to the next space; its arch photo opens wider on hover. */
export function NextSpace({ next, n, total }: { next: Space; n: number; total: number }) {
  return (
    <section className="wrap pb-[110px] md:pb-[150px]">
      <div className="mb-8 h-px w-full bg-line" />
      <Link to={`/spaces/${next.slug}`} className="group grid items-center gap-8 md:grid-cols-[1fr_auto]">
        <div>
          <span className="tag">
            Next space · {String(n).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </span>
          <motion.h2
            className="mt-4 text-[clamp(52px,10vw,150px)] leading-[.9] transition-transform duration-700 ease-out group-hover:translate-x-3"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, ease: EASE }}
          >
            {next.title} <em>&rarr;</em>
          </motion.h2>
        </div>
        <div className="relative h-[260px] w-full overflow-hidden rounded-[999px_999px_20px_20px] transition-[width,height] duration-700 ease-out md:h-[300px] md:w-[210px] md:group-hover:h-[340px] md:group-hover:w-[300px]">
          <div
            className="absolute inset-0 bg-cover bg-center transition-transform duration-[1.2s] group-hover:scale-110"
            style={{ backgroundImage: `url(${next.img})` }}
            role="img"
            aria-label={`${next.title} spaces`}
          />
        </div>
      </Link>
    </section>
  );
}
