import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, Clock, HeartPulse, ShieldCheck, Utensils } from "lucide-react";
import { SpotlightCard } from "./SpotlightCard";
const CARE_GUIDE = {
  before: {
    title: "Before You Donate (24 Hours Prior)",
    subtitle: "Simple preparation ensures a fast, comfortable 10-minute donation.",
    points: [
      "Drink 500 mL of water or oral hydration 1\u20132 hours before your slot.",
      "Eat a balanced, iron-rich meal (spinach, lentils, dates, eggs, or oats) avoiding heavy greasy food.",
      "Get at least 6\u20137 hours of restful sleep and carry a valid government photo ID.",
      "Avoid alcohol for 24 hours prior and wear a short-sleeved or loose-cuff shirt."
    ]
  },
  during: {
    title: "During Your Clinic or Camp Visit",
    subtitle: "Every collection uses brand-new, sealed single-use medical kits.",
    points: [
      "5-minute mini-check: hemoglobin test, blood pressure, temperature, and pulse verification.",
      "Relax comfortably in the donor chair while 450 mL is collected in 8\u201310 minutes.",
      "Squeeze the stress ball gently every few seconds to keep circulation steady.",
      "Notify the nurse immediately if you feel lightheaded\u2014reclining restores comfort quickly."
    ]
  },
  after: {
    title: "Post-Donation Aftercare",
    subtitle: "Your body starts replenishing fluid volume within minutes.",
    points: [
      "Rest for 10\u201315 minutes in the refreshment lounge with juice and light snacks.",
      "Keep the sterile bandage strip on for at least 4\u20136 hours and keep the area clean.",
      "Drink extra fluids over the next 24 hours and skip heavy gym lifting for the day.",
      "If you notice any delayed discomfort or bruise, apply a cool compress and contact our helpline."
    ]
  }
};
const RECOVERY_TIMELINE = [
  {
    window: "0\u20132 Hours",
    milestone: "Circulatory Volume Stabilizes",
    detail: "Hydration and light refreshments restore initial blood volume smoothly."
  },
  {
    window: "24 Hours",
    milestone: "Plasma 100% Replenished",
    detail: "Your liver and bloodstream fully regenerate plasma proteins and fluid balance."
  },
  {
    window: "4\u20136 Weeks",
    milestone: "Red Blood Cells Restored",
    detail: "Bone marrow completes fresh red blood cell production and hemoglobin recovery."
  },
  {
    window: "90 Days",
    milestone: "Ready to Save Lives Again",
    detail: "Mandatory recovery interval ends\u2014you are cleared for your next whole-blood gift."
  }
];
function CareAndRecoverySection() {
  const [tab, setTab] = useState("before");
  const current = CARE_GUIDE[tab];
  return <section aria-label="Donor care and recovery guide">
      <SpotlightCard className="bg-[#12161f] border border-[#1e2533] rounded-2xl p-6 sm:p-8 space-y-7">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-wider uppercase text-[#ff5252] mb-1.5">
              Donor Wellness &amp; Physiology
            </p>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">
              Donation Care Guide &amp; Recovery Timeline
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5 bg-[#06080c] border border-[#1e2533] p-1 rounded-xl">
            {[
    { id: "before", label: "Before Donation", icon: Utensils },
    { id: "during", label: "During Visit", icon: ShieldCheck },
    { id: "after", label: "Aftercare", icon: HeartPulse }
  ].map((item) => {
    const Icon = item.icon;
    const isActive = tab === item.id;
    return <button
      key={item.id}
      type="button"
      onClick={() => setTab(item.id)}
      className={`relative px-3.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${isActive ? "text-white" : "text-[#9ca3af] hover:text-white"}`}
    >
                  {isActive && <motion.span
      layoutId="careGuideTab"
      transition={{ type: "spring", stiffness: 420, damping: 32 }}
      className="absolute inset-0 rounded-lg bg-[#e60000]"
    />}
                  <Icon className="w-3.5 h-3.5 relative z-10" aria-hidden="true" />
                  <span className="relative z-10">{item.label}</span>
                </button>;
  })}
          </div>
        </div>

        {
    /* Interactive Care Checklist */
  }
        <div className="bg-[#090c12] border border-[#1e2533] rounded-xl p-5 sm:p-6">
          <AnimatePresence mode="wait">
            <motion.div
    key={tab}
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -8 }}
    transition={{ duration: 0.2 }}
    className="space-y-4"
  >
              <div>
                <h3 className="text-base sm:text-lg font-bold text-white">{current.title}</h3>
                <p className="text-xs text-[#8b95a5] mt-0.5">{current.subtitle}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {current.points.map((point) => <div
    key={point}
    className="bg-[#12161f] border border-[#1e2533] rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-[#d1d5db] leading-relaxed"
  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{point}</span>
                  </div>)}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {
    /* 24-Hour to 90-Day Body Recovery Timeline */
  }
        <div>
          <p className="text-xs font-bold text-white mb-3 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#ff5252]" aria-hidden="true" />
            How Your Body Replenishes After Donating 1 Unit (450 mL)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {RECOVERY_TIMELINE.map((step, idx) => <div
    key={step.window}
    className="bg-[#090c12] border border-[#1e2533] rounded-xl p-4 flex flex-col justify-between"
  >
                <div>
                  <span className="font-mono-tabular text-xs font-extrabold text-[#ff5252] block mb-1">
                    0{idx + 1}. {step.window}
                  </span>
                  <h4 className="text-sm font-bold text-white mb-1">{step.milestone}</h4>
                  <p className="text-xs text-[#8b95a5] leading-relaxed">{step.detail}</p>
                </div>
              </div>)}
          </div>
        </div>
      </SpotlightCard>
    </section>;
}
export {
  CareAndRecoverySection
};
