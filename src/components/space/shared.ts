import { useEffect, useState } from "react";
import { useMotionValue, useReducedMotion, type MotionValue } from "motion/react";

export const EASE = [0.2, 0.7, 0.2, 1] as const;
export const EASE_IO = [0.7, 0, 0.2, 1] as const;

/** True below the md breakpoint (phones). */
export function usePhone() {
  const q = "(max-width: 767px)";
  const [phone, setPhone] = useState(() => typeof window !== "undefined" && window.matchMedia(q).matches);
  useEffect(() => {
    const m = window.matchMedia(q);
    const on = () => setPhone(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return phone;
}

/** Scroll progress, or a fixed "finished" value when the visitor prefers reduced motion. */
export function useCalm(p: MotionValue<number>) {
  const reduce = useReducedMotion();
  const done = useMotionValue(1);
  return { p: reduce ? done : p, reduce: !!reduce };
}

export const two = (n: number) => String(n).padStart(2, "0");
