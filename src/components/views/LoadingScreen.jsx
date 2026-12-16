import { lazy, Suspense, useEffect, useState } from "react";
import { motion } from "motion/react";
import { Droplet } from "lucide-react";

const LoadingBloodDrop3D = lazy(() =>
  import("../three/LoadingBloodDrop3D").then((m) => ({ default: m.LoadingBloodDrop3D }))
);

function LoadingScreen({ onComplete }) {
  const [percentage, setPercentage] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => {
      setPercentage((prev) => {
        if (prev >= 100) {
          window.clearInterval(timer);
          return 100;
        }
        return Math.min(100, prev + 4);
      });
    }, 28);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    if (percentage >= 100) {
      const doneTimeout = window.setTimeout(() => {
        onComplete();
      }, 240);
      return () => window.clearTimeout(doneTimeout);
    }
  }, [percentage, onComplete]);
  let statusMessage = "Connecting Emergency Grid...";
  if (percentage < 30) {
    statusMessage = "Preparing donor compatibility index...";
  } else if (percentage < 65) {
    statusMessage = "Connecting Verified Donors & Hospitals...";
  } else if (percentage < 95) {
    statusMessage = "Synchronizing Regional Blood Drives...";
  } else {
    statusMessage = "Emergency Network Ready";
  }
  return <motion.div
    role="dialog"
    aria-modal="true"
    aria-label="Loading BloodCare platform"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0, scale: 1.03 }}
    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
    className="fixed inset-0 z-50 bg-[var(--bg-main)] text-[var(--text-main)] flex flex-col items-center justify-center px-4"
  >
      <div
    aria-hidden="true"
    className="pointer-events-none fixed w-[480px] h-[480px] rounded-full bg-[#e60000]/15 blur-[130px] animate-orb"
  />

      <motion.div
    initial={{ opacity: 0, y: 18, scale: 0.96 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    transition={{ type: "spring", stiffness: 300, damping: 24 }}
    className="relative z-10 w-full max-w-[440px] bg-[var(--bg-card)] border border-[var(--border-color)] rounded-3xl p-8 text-center shadow-[0_24px_64px_rgba(15,23,42,0.12)] dark:shadow-[0_24px_80px_rgba(0,0,0,0.85)]"
  >
        {/* 3D Blood Drop Showcase with SVG Liquid Beaker Fallback */}
        <div className="mb-4">
          {(() => {
            const loaderSvgFallback = (
              <div className="relative h-40 w-full flex flex-col items-center justify-between">
                <div className="relative w-3.5 h-6 rounded-t-sm rounded-b bg-gradient-to-b from-gray-500 via-gray-400 to-gray-600 z-10">
                  <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-1 h-1.5 bg-gray-400 rounded-b-sm" />
                </div>

                <div className="absolute top-7 left-1/2 w-[22px] h-[30px] animate-drop-fall pointer-events-none z-20">
                  <svg viewBox="0 0 24 32" className="w-full h-full fill-[#e60000] drop-shadow-[0_0_12px_rgba(230,0,0,0.9)]">
                    <path d="M12 0 C12 0 3 14 3 22 C3 27.5 7 32 12 32 C17 32 21 27.5 21 22 C21 14 12 0 12 0 Z" />
                  </svg>
                </div>

                <div className="relative w-[84px] h-[100px] border-2 border-[#e60000]/45 rounded-t-md rounded-b-[18px] bg-[var(--bg-secondary)] overflow-hidden flex flex-col justify-end shadow-[0_0_24px_rgba(230,0,0,0.24)] z-10">
                  <div className="absolute top-1/2 left-1/2 w-7 h-7 rounded-full border-2 border-[#ff4d4d] opacity-0 animate-ripple pointer-events-none" />
                  <div
                    className="w-full bg-gradient-to-t from-[#750000] via-[#cc0000] to-[#ff1a1a] transition-all duration-100 relative overflow-hidden"
                    style={{ height: `${Math.max(15, percentage)}%` }}
                  >
                    <div className="absolute -top-1.5 left-0 w-[200%] h-3 flex animate-wave opacity-75">
                      <svg viewBox="0 0 120 12" preserveAspectRatio="none" className="w-1/2 h-full fill-[#ff6b6b]">
                        <path d="M0,6 Q15,0 30,6 T60,6 T90,6 T120,6 L120,12 L0,12 Z" />
                      </svg>
                      <svg viewBox="0 0 120 12" preserveAspectRatio="none" className="w-1/2 h-full fill-[#ff6b6b]">
                        <path d="M0,6 Q15,0 30,6 T60,6 T90,6 T120,6 L120,12 L0,12 Z" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            );

            return (
              <Suspense fallback={loaderSvgFallback}>
                <LoadingBloodDrop3D percentage={percentage} fallback={loaderSvgFallback} />
              </Suspense>
            );
          })()}
        </div>

        <h1 className="text-3xl font-extrabold tracking-tight mb-1">
          Blood<span className="text-[#e60000]">Care</span>
        </h1>
        <p className="text-xs text-[#8b95a5] mb-6">
          Every drop. Every donor. Every life.
        </p>

        <div className="w-full mb-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#d1d5db] mb-2">
            <span>{statusMessage}</span>
            <span className="font-mono-tabular text-[#e60000] font-bold">{percentage}%</span>
          </div>
          <div className="w-full h-2.5 bg-[#06080c] border border-[#1e2533] rounded-full overflow-hidden p-0.5">
            <div
    className="h-full rounded-full bg-gradient-to-r from-[#b30000] via-[#e60000] to-[#ff4d4d] transition-all duration-100 shadow-[0_0_12px_rgba(230,0,0,0.8)]"
    style={{ width: `${percentage}%` }}
  />
          </div>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.985 }}
          onClick={onComplete}
    className="btn-sheen crimson-glow-soft w-full h-11 rounded-xl bg-[#e60000] hover:bg-[#c40000] text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer shadow-[0_8px_24px_rgba(230,0,0,0.35)]"
  >
          <Droplet className="w-4 h-4 fill-current animate-heartbeat" aria-hidden="true" />
          Launch Platform
        </motion.button>
      </motion.div>

      <p className="mt-8 text-xs font-semibold text-[#6b7280] tracking-wide">
        24/7 Emergency Blood Dispatch Network
      </p>
    </motion.div>;
}
export {
  LoadingScreen
};
