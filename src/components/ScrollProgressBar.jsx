import { motion, useScroll, useSpring } from "motion/react";
function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 30,
    restDelta: 1e-3
  });
  return <motion.div
    aria-hidden="true"
    style={{ scaleX }}
    className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#b30000] via-[#ff3b3b] to-[#ff7b7b] origin-left z-50 shadow-[0_0_12px_rgba(230,0,0,0.85)]"
  />;
}
export {
  ScrollProgressBar
};
