import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Activity, FlaskConical, HeartPulse, Layers, Timer } from "lucide-react";
import { SpotlightCard } from "./SpotlightCard";
const STAGES = [
  {
    num: "01",
    title: "Registration & Mini-Health Check",
    duration: "10 mins",
    icon: Activity,
    summary: "Before donating, a medical specialist checks your hemoglobin, blood pressure, pulse, and temperature to guarantee donation is completely safe for you.",
    highlights: [
      "Sterile single-use collection kit opened in front of you",
      "450 mL whole blood collected comfortably in 8\u201310 minutes",
      "Complimentary refreshments and post-donation rest"
    ]
  },
  {
    num: "02",
    title: "Laboratory Screening & Typing",
    duration: "6\u201312 hours",
    icon: FlaskConical,
    summary: "Every unit is typed (ABO + Rh) and screened across multi-stage infectious disease protocols to ensure hospital-grade safety for every recipient.",
    highlights: [
      "Automated blood group & Rh cross-matching",
      "Comprehensive safety screening before dispatch approval",
      "Digital barcode tracking from donor chair to hospital"
    ]
  },
  {
    num: "03",
    title: "Component Separation",
    duration: "1 unit \u2192 3 components",
    icon: Layers,
    summary: "High-speed centrifugation divides one donation into Red Blood Cells, Platelets, and Fresh Frozen Plasma\u2014helping up to 3 distinct patients.",
    highlights: [
      "Red Cells support trauma, surgery, and severe anemia",
      "Platelets aid oncology and dengue recovery patients",
      "Plasma stabilizes burn victims and clotting disorders"
    ]
  },
  {
    num: "04",
    title: "Cold-Chain Dispatch & Transfusion",
    duration: "24/7 rapid response",
    icon: HeartPulse,
    summary: "Verified units are stored in temperature-monitored medical chambers and dispatched rapidly when a matching hospital emergency request arrives.",
    highlights: [
      "Continuous 2\xB0C\u20136\xB0C cold-chain integrity for red cells",
      "Direct hospital coordination through BloodCare dispatchers",
      "Real-time status tracking for patient families"
    ]
  }
];
function BloodJourneySection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const stage = STAGES[activeIndex];
  const StageIcon = stage.icon;
  return <SpotlightCard className="bg-[#12161f] border border-[#1e2533] rounded-2xl p-6 sm:p-8">
      <div className="mb-6">
        <p className="text-xs font-bold tracking-wider uppercase text-[#ff5252] mb-1.5">
          Inside Every Donation
        </p>
        <h2 className="text-xl sm:text-2xl font-extrabold text-white">
          How One Donation Saves Three Lives
        </h2>
      </div>

      {
    /* Stage Selector Tabs */
  }
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 mb-6">
        {STAGES.map((item, idx) => {
    const isActive = idx === activeIndex;
    return <button
      key={item.num}
      type="button"
      onClick={() => setActiveIndex(idx)}
      className={`relative text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${isActive ? "border-[#e60000] bg-[#e60000]/12 text-white" : "border-[#1e2533] bg-[#090c12] hover:border-[#374151] text-[#9ca3af] hover:text-white"}`}
    >
              <span className="font-mono-tabular text-xs font-bold text-[#ff5252] block mb-1">
                Step {item.num}
              </span>
              <span className="text-xs sm:text-sm font-bold block leading-snug">
                {item.title}
              </span>
            </button>;
  })}
      </div>

      {
    /* Stage Details */
  }
      <div className="bg-[#090c12] border border-[#1e2533] rounded-xl p-5 sm:p-6">
        <AnimatePresence mode="wait">
          <motion.div
    key={stage.num}
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    transition={{ duration: 0.22 }}
    className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
  >
            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#e60000]/15 border border-[#e60000]/35 flex items-center justify-center text-[#ff5252]">
                  <StageIcon className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-white">{stage.title}</h3>
                  <p className="text-xs text-[#8b95a5] inline-flex items-center gap-1">
                    <Timer className="w-3.5 h-3.5 text-[#ff5252]" aria-hidden="true" />
                    Typical window: {stage.duration}
                  </p>
                </div>
              </div>
              <p className="text-sm text-[#d1d5db] leading-relaxed">{stage.summary}</p>
            </div>

            <ul className="lg:col-span-5 space-y-2.5 border-t lg:border-t-0 lg:border-l border-[#1e2533] pt-4 lg:pt-0 lg:pl-6">
              {stage.highlights.map((point) => <li
    key={point}
    className="text-xs text-[#9ca3af] flex items-start gap-2 leading-relaxed"
  >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#e60000] mt-1.5 shrink-0" aria-hidden="true" />
                  <span>{point}</span>
                </li>)}
            </ul>
          </motion.div>
        </AnimatePresence>
      </div>
    </SpotlightCard>;
}
export {
  BloodJourneySection
};
