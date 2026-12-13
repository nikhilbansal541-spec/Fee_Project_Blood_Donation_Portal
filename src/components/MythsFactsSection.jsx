import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, ChevronDown, HelpCircle } from "lucide-react";
const FAQS = [
  {
    q: "Does donating blood hurt or make you weak?",
    myth: "Myth: Donating blood leaves you weak for weeks.",
    fact: "You only feel a brief pinch for a second. Your body replaces the donated fluid within 24\u201348 hours and red blood cells within a few weeks\u2014most donors resume normal work the same day."
  },
  {
    q: "Can I catch an infection while donating blood?",
    myth: "Myth: Reused needles can spread infections during camps.",
    fact: "Never. Every certified blood bank and BloodCare drive opens a brand-new, sterile, single-use collection needle and bag for each donor, then safely disposes of it immediately."
  },
  {
    q: "Can I donate if I have a tattoo or take regular vitamins?",
    myth: "Myth: Tattoos permanently disqualify you from donating.",
    fact: "In India, you can safely donate blood after a waiting period of 6 months following a tattoo or piercing from a licensed studio. Standard daily multivitamins do not disqualify you."
  },
  {
    q: "What should I eat and drink before coming to donate?",
    myth: "Myth: You should fast on an empty stomach before donating.",
    fact: "Always eat a light, iron-rich meal 2\u20133 hours before donating and drink plenty of water. Avoid heavy fatty meals or alcohol for 24 hours prior."
  }
];
function MythsFactsSection() {
  const [openIndex, setOpenIndex] = useState(0);
  return <section aria-label="Myths vs Facts" className="bg-[#12161f]/70 border border-[#1e2533] rounded-2xl p-6 sm:p-8">
      <div className="mb-6">
        <p className="text-xs font-bold tracking-wider uppercase text-[#ff5252] mb-1.5">
          Donor Awareness
        </p>
        <h2 className="text-xl sm:text-2xl font-extrabold text-white">
          Myths vs. Medical Facts
        </h2>
      </div>

      <div className="space-y-3">
        {FAQS.map((item, idx) => {
    const isOpen = openIndex === idx;
    return <div
      key={item.q}
      className="bg-[#090c12] border border-[#1e2533] rounded-xl overflow-hidden"
    >
              <button
      type="button"
      aria-expanded={isOpen}
      onClick={() => setOpenIndex(isOpen ? null : idx)}
      className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-[#12161f]/80 transition-colors"
    >
                <div className="flex items-center gap-3">
                  <HelpCircle className="w-4 h-4 text-[#ff5252] shrink-0" aria-hidden="true" />
                  <span className="text-sm font-bold text-white">{item.q}</span>
                </div>
                <ChevronDown
      className={`w-4 h-4 text-[#8b95a5] shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180 text-white" : ""}`}
      aria-hidden="true"
    />
              </button>

              <AnimatePresence initial={false}>
                {isOpen && <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
      className="overflow-hidden"
    >
                    <div className="px-5 pb-4 pt-1 border-t border-[#1e2533]/80 space-y-2 text-xs leading-relaxed">
                      <p className="text-[#ff8585] font-semibold">{item.myth}</p>
                      <p className="text-[#d1d5db] flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{item.fact}</span>
                      </p>
                    </div>
                  </motion.div>}
              </AnimatePresence>
            </div>;
  })}
      </div>
    </section>;
}
export {
  MythsFactsSection
};
