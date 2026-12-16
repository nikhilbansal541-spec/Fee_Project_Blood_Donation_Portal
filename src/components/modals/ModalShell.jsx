import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
function ModalShell({
  isOpen,
  onClose,
  ariaLabel,
  maxWidthClass = "max-w-md",
  children
}) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);
  return <AnimatePresence>
      {isOpen && <motion.div
    role="dialog"
    aria-modal="true"
    aria-label={ariaLabel}
    onClick={onClose}
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.18 }}
    className="fixed inset-0 z-50 bg-black/55 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
  >
          <motion.div
    onClick={(e) => e.stopPropagation()}
    initial={{ opacity: 0, scale: 0.94, y: 16 }}
    animate={{ opacity: 1, scale: 1, y: 0 }}
    exit={{ opacity: 0, scale: 0.95, y: 12 }}
    transition={{ type: "spring", stiffness: 360, damping: 28 }}
    className={`w-full ${maxWidthClass} bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl p-6 text-[var(--text-main)] max-h-[90vh] overflow-y-auto shadow-[0_24px_80px_rgba(0,0,0,0.28)] dark:shadow-[0_24px_80px_rgba(0,0,0,0.85)]`}
  >
            {children}
          </motion.div>
        </motion.div>}
    </AnimatePresence>;
}
export {
  ModalShell
};
