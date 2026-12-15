import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, Calendar, CheckCircle2, ClipboardCheck, RotateCcw, X } from "lucide-react";
import { ModalShell } from "./ModalShell";
const QUESTIONS = [
  {
    id: "age",
    prompt: "Are you between 18 and 65 years old?",
    hint: "Standard voluntary blood donation age requirement."
  },
  {
    id: "weight",
    prompt: "Is your body weight at least 50 kg (110 lbs)?",
    hint: "Ensures safe blood volume recovery after donation."
  },
  {
    id: "interval",
    prompt: "Has it been at least 90 days since your last whole-blood donation?",
    hint: "Allows iron and hemoglobin levels to replenish completely."
  },
  {
    id: "health",
    prompt: "Are you feeling healthy today (no fever, infection, or recent antibiotics)?",
    hint: "Protects both donor recovery and patient safety."
  }
];
function EligibilityCheckerModal({
  isOpen,
  onClose,
  onProceedToRegister
}) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [lastDonationDate, setLastDonationDate] = useState("");
  const handleClose = () => {
    setStep(0);
    setAnswers([]);
    onClose();
  };
  const handleAnswer = (yes) => {
    const next = [...answers, yes];
    setAnswers(next);
    setStep((prev) => prev + 1);
  };
  const handleReset = () => {
    setStep(0);
    setAnswers([]);
  };
  const nextEligibleDateLabel = (() => {
    if (!lastDonationDate) return null;
    const d = new Date(lastDonationDate);
    if (Number.isNaN(d.getTime())) return null;
    d.setDate(d.getDate() + 90);
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  })();
  const isComplete = step >= QUESTIONS.length;
  const isEligible = isComplete && answers.every(Boolean);
  const progressPct = Math.round(Math.min(step, QUESTIONS.length) / QUESTIONS.length * 100);
  return <ModalShell
    isOpen={isOpen}
    onClose={handleClose}
    ariaLabel="Donor Eligibility Checker"
    maxWidthClass="max-w-md"
  >
      <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#1e2533]">
        <div className="flex items-center gap-2.5">
          <ClipboardCheck className="w-5 h-5 text-[#e60000]" aria-hidden="true" />
          <h2 className="text-lg font-extrabold">Preliminary Eligibility Tracker</h2>
        </div>
        <button
    type="button"
    aria-label="Close modal"
    onClick={handleClose}
    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#8b95a5] hover:text-white hover:bg-[#181d29] cursor-pointer"
  >
          <X className="w-5 h-5" />
        </button>
      </div>

      {
    /* Optional Last Donation Date Calculator */
  }
      <div className="mb-4 bg-[#090c12] border border-[#1e2533] rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <label htmlFor="eligLastDate" className="text-xs font-semibold text-[#d1d5db] flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 text-[#ff5252]" aria-hidden="true" />
          Last Donation Date (Optional):
        </label>
        <input
    id="eligLastDate"
    type="date"
    value={lastDonationDate}
    onChange={(e) => setLastDonationDate(e.target.value)}
    className="h-9 px-2.5 rounded-lg bg-[#12161f] border border-[#1e2533] text-xs text-white outline-none"
  />
      </div>
      {nextEligibleDateLabel && <p className="text-xs text-[#9ca3af] mb-4 px-1">
          Estimated Next Review Window (90-day rule):{" "}
          <strong className="text-white tabular-nums">{nextEligibleDateLabel}</strong>
        </p>}

      {
    /* Progress Bar */
  }
      <div className="mb-5">
        <div className="flex justify-between text-[11px] font-semibold text-[#8b95a5] mb-1.5 tabular-nums">
          <span>
            {isComplete ? "Preliminary Assessment Complete" : `Question ${step + 1} of ${QUESTIONS.length}`}
          </span>
          <span>{progressPct}%</span>
        </div>
        <div className="w-full h-2 rounded-full bg-[#06080c] border border-[#1e2533] overflow-hidden">
          <motion.div
    animate={{ width: `${progressPct}%` }}
    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
    className="h-full bg-[#e60000] rounded-full"
  />
        </div>
      </div>

      <AnimatePresence mode="wait">
        {!isComplete ? <motion.div
    key={QUESTIONS[step].id}
    initial={{ opacity: 0, x: 16 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: -16 }}
    transition={{ duration: 0.2 }}
    className="space-y-5"
  >
            <div className="bg-[#090c12] border border-[#1e2533] rounded-xl p-5">
              <p className="text-base font-bold text-white leading-snug mb-2">
                {QUESTIONS[step].prompt}
              </p>
              <p className="text-xs text-[#8b95a5]">{QUESTIONS[step].hint}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <motion.button
    type="button"
    whileTap={{ scale: 0.985 }}
    onClick={() => handleAnswer(true)}
    className="btn-sheen h-11 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-sm font-bold cursor-pointer"
  >
                Yes
              </motion.button>
              <motion.button
    type="button"
    whileTap={{ scale: 0.985 }}
    onClick={() => handleAnswer(false)}
    className="h-11 rounded-lg bg-[#181d29] hover:bg-[#22293a] border border-[#252e40] text-white text-sm font-bold cursor-pointer"
  >
                No
              </motion.button>
            </div>
          </motion.div> : <motion.div
    key="result"
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ type: "spring", stiffness: 320, damping: 24 }}
    className="space-y-4"
  >
            {isEligible ? <div className="bg-emerald-500/10 border border-emerald-500/35 rounded-xl p-5 text-center space-y-2.5">
                <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" aria-hidden="true" />
                <h3 className="text-lg font-extrabold text-white">Preliminary Check Passed</h3>
                <p className="text-xs text-[#d1d5db] leading-relaxed">
                  You meet the preliminary screening thresholds. Final medical screening and hemoglobin testing will be performed by qualified clinical staff on-site.
                </p>
              </div> : <div className="bg-amber-500/10 border border-amber-500/35 rounded-xl p-5 text-center space-y-2.5">
                <AlertCircle className="w-10 h-10 text-amber-400 mx-auto" aria-hidden="true" />
                <h3 className="text-lg font-extrabold text-white">Recommended Deferral</h3>
                <p className="text-xs text-[#d1d5db] leading-relaxed">
                  Based on your responses, please wait until recovery thresholds are met or consult blood bank medical staff for review.
                </p>
              </div>}

            <p className="text-[11px] text-[#8b95a5] text-center leading-relaxed">
              Disclaimer: Informational guide only — does not constitute medical clearance.
            </p>

            <div className="flex gap-3">
              <button
    type="button"
    onClick={handleReset}
    className="h-11 px-4 rounded-lg bg-[#181d29] hover:bg-[#22293a] border border-[#252e40] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
  >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Retake
              </button>
              {isEligible ? <button
    type="button"
    onClick={() => {
      handleClose();
      onProceedToRegister();
    }}
    className="btn-sheen flex-1 h-11 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-sm font-bold cursor-pointer"
  >
                  Register as Donor
                </button> : <button
    type="button"
    onClick={handleClose}
    className="flex-1 h-11 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-sm font-bold cursor-pointer"
  >
                  Got It
                </button>}
            </div>
          </motion.div>}
      </AnimatePresence>
    </ModalShell>;
}
export {
  EligibilityCheckerModal
};
