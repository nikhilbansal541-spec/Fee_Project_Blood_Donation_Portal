import { useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";
function AnimatedCounter({
  target,
  suffix = "+",
  durationMs = 1100
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });
  const [displayValue, setDisplayValue] = useState(target);
  const currentRef = useRef(0);
  const hasInitialized = useRef(false);

  useEffect(() => {
    if (!isInView) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      currentRef.current = target;
      setDisplayValue(target);
      return;
    }

    const fromVal = hasInitialized.current ? currentRef.current : 0;
    hasInitialized.current = true;
    const start = performance.now();
    let rafId = 0;

    const tick = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const nextVal = Math.round(fromVal + (target - fromVal) * eased);
      currentRef.current = nextVal;
      setDisplayValue(nextVal);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isInView, target, durationMs]);

  return (
    <span ref={ref} className="tabular-nums">
      {displayValue.toLocaleString()}
      {suffix}
    </span>
  );
}
export {
  AnimatedCounter
};
