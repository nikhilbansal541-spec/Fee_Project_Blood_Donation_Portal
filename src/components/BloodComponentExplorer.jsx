import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Clock, Droplet, ShieldCheck, Thermometer } from "lucide-react";
import { BLOOD_COMPONENTS } from "../data/initialData";
import { SpotlightCard } from "./SpotlightCard";
const COMPONENT_DATA = {
  "Whole Blood": {
    title: "Whole Blood (Standard Unit)",
    code: "WB-450",
    shelfLife: "35 days",
    storageTemp: "2\xB0C to 6\xB0C",
    donorInterval: "Every 90 days",
    sessionTime: "10\u201312 mins",
    fluidFrom: "#7f1d1d",
    fluidTo: "#ef4444",
    accentText: "text-[#ff5252]",
    fillLevel: 82,
    clinicalUses: ["Severe Trauma & Hemorrhage", "Emergency Obstetrics", "Exchange Transfusion"],
    summary: "Contains red cells, white cells, platelets, and plasma together. Ideal for acute blood loss or separation into three targeted hospital components."
  },
  "Red Cells (PRBC)": {
    title: "Packed Red Blood Cells",
    code: "PRBC-300",
    shelfLife: "42 days",
    storageTemp: "2\xB0C to 6\xB0C",
    donorInterval: "Every 90 days",
    sessionTime: "10\u201315 mins",
    fluidFrom: "#6b0f0f",
    fluidTo: "#dc2626",
    accentText: "text-[#ff5252]",
    fillLevel: 72,
    clinicalUses: ["Major Cardiac & Orthopedic Surgery", "Severe Chronic Anemia", "Thalassemia Care"],
    summary: "Concentrated oxygen-carrying erythrocytes with plasma removed. Restores hemoglobin capacity quickly without overloading circulatory volume."
  },
  "Platelets (SDP)": {
    title: "Single Donor Platelets (Apheresis)",
    code: "SDP-250",
    shelfLife: "5 days",
    storageTemp: "20\xB0C to 24\xB0C (Agitated)",
    donorInterval: "Every 14 days",
    sessionTime: "60\u201375 mins",
    fluidFrom: "#b45309",
    fluidTo: "#fbbf24",
    accentText: "text-amber-400",
    fillLevel: 58,
    clinicalUses: ["Dengue & Thrombocytopenia", "Leukemia & Chemotherapy", "Bone Marrow Recovery"],
    summary: "Collected via automated apheresis so red cells return directly to the donor. One SDP session matches the yield of 6\u20138 random whole-blood bags."
  },
  "Plasma (FFP)": {
    title: "Fresh Frozen Plasma",
    code: "FFP-220",
    shelfLife: "365 days",
    storageTemp: "-30\xB0C Deep Freeze",
    donorInterval: "Every 28 days",
    sessionTime: "45 mins",
    fluidFrom: "#a16207",
    fluidTo: "#fde047",
    accentText: "text-yellow-300",
    fillLevel: 66,
    clinicalUses: ["Critical Burn Stabilization", "Liver Failure & Clotting", "Massive Transfusion Protocols"],
    summary: "Rich in clotting factors and essential proteins. AB donors are universal plasma donors whose units are compatible with any emergency patient."
  }
};
function BloodComponentExplorer({ onRequestComponent }) {
  const [selected, setSelected] = useState("Whole Blood");
  const info = COMPONENT_DATA[selected];
  return <section aria-label="Blood component explorer">
      <SpotlightCard className="bg-[#12161f] border border-[#1e2533] rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold tracking-wider uppercase text-[#ff5252] mb-1.5">
              Component Separation &amp; Apheresis
            </p>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">
              Whole Blood vs. Targeted Components
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5 bg-[#06080c] border border-[#1e2533] p-1.5 rounded-xl">
            {BLOOD_COMPONENTS.map((comp) => {
    const isSelected = selected === comp;
    return <button
      key={comp}
      type="button"
      onClick={() => setSelected(comp)}
      className={`relative px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${isSelected ? "on-dark text-white" : "text-[#9ca3af] hover:text-white"}`}
    >
                  {isSelected && <motion.span
      layoutId="componentExplorerTab"
      transition={{ type: "spring", stiffness: 420, damping: 32 }}
      className="absolute inset-0 rounded-lg bg-[#e60000] shadow-[0_0_16px_rgba(230,0,0,0.45)]"
    />}
                  <span className="relative z-10">{comp}</span>
                </button>;
  })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
    key={selected}
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    transition={{ duration: 0.22 }}
    className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
  >
            {
    /* Left: Animated Medical Blood Bag Specimen Visual */
  }
            <div className="lg:col-span-4 bg-[#090c12] border border-[#1e2533] rounded-xl p-5 flex flex-col items-center justify-between">
              <div className="w-full flex items-center justify-between text-xs text-[#8b95a5] mb-3">
                <span className="font-mono-tabular font-bold text-white">{info.code}</span>
                <span className="inline-flex items-center gap-1 font-mono-tabular">
                  <Thermometer className="w-3.5 h-3.5 text-[#ff5252]" aria-hidden="true" />
                  {info.storageTemp}
                </span>
              </div>

              <div className="relative w-36 h-44 my-2 flex items-center justify-center">
                <svg viewBox="0 0 140 180" className="w-full h-full drop-shadow-[0_10px_28px_rgba(0,0,0,0.65)]" aria-hidden="true">
                  <defs>
                    <linearGradient id={`bagFluid-${info.code}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={info.fluidTo} />
                      <stop offset="100%" stopColor={info.fluidFrom} />
                    </linearGradient>
                    <clipPath id={`bagClip-${info.code}`}>
                      <rect x="24" y="34" width="92" height="122" rx="18" />
                    </clipPath>
                  </defs>

                  {
    /* Top sterile ports */
  }
                  <rect x="44" y="14" width="12" height="20" rx="3" fill="#1e2533" />
                  <rect x="84" y="14" width="12" height="20" rx="3" fill="#1e2533" />
                  <circle cx="70" cy="24" r="5" fill="#06080c" stroke="#334155" strokeWidth="2" />

                  {
    /* Bag outer casing */
  }
                  <rect
    x="22"
    y="32"
    width="96"
    height="126"
    rx="20"
    fill="#0d111a"
    stroke="#334155"
    strokeWidth="2"
  />

                  {
    /* Animated Fluid Fill */
  }
                  <g clipPath={`url(#bagClip-${info.code})`}>
                    <motion.rect
    initial={{ y: 160, height: 0 }}
    animate={{
      y: 34 + 122 * (100 - info.fillLevel) / 100,
      height: 122 * info.fillLevel / 100 + 8
    }}
    transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
    x="20"
    width="100"
    fill={`url(#bagFluid-${info.code})`}
    opacity="0.92"
  />
                  </g>

                  {
    /* Label Sticker on bag */
  }
                  <rect x="34" y="66" width="72" height="54" rx="6" fill="#06080c" fillOpacity="0.88" stroke="#252e40" strokeWidth="1" />
                  <text x="70" y="88" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                    {info.code}
                  </text>
                  <text x="70" y="106" textAnchor="middle" fill="#9ca3af" fontSize="8" fontFamily="Plus Jakarta Sans, sans-serif">
                    STERILE VERIFIED
                  </text>
                </svg>
              </div>

              <button
    type="button"
    onClick={() => onRequestComponent(selected)}
    className="btn-sheen w-full h-10 mt-2 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
  >
                Request {selected}
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            {
    /* Right: Clinical Specifications & Indications */
  }
            <div className="lg:col-span-8 bg-[#090c12] border border-[#1e2533] rounded-xl p-5 sm:p-6 flex flex-col justify-between space-y-5">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <h3 className="text-lg sm:text-xl font-extrabold text-white">{info.title}</h3>
                  <span className={`font-mono-tabular text-xs font-bold ${info.accentText}`}>
                    Shelf Life: {info.shelfLife}
                  </span>
                </div>
                <p className="text-sm text-[#9ca3af] leading-relaxed">{info.summary}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-[#12161f] border border-[#1e2533] rounded-xl p-3.5">
                  <p className="text-[11px] text-[#8b95a5] mb-1 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#ff5252]" aria-hidden="true" />
                    Donation Time
                  </p>
                  <p className="font-mono-tabular text-sm font-bold text-white">{info.sessionTime}</p>
                </div>

                <div className="bg-[#12161f] border border-[#1e2533] rounded-xl p-3.5">
                  <p className="text-[11px] text-[#8b95a5] mb-1 flex items-center gap-1">
                    <Droplet className="w-3.5 h-3.5 text-[#ff5252]" aria-hidden="true" />
                    Donor Frequency
                  </p>
                  <p className="font-mono-tabular text-sm font-bold text-white">{info.donorInterval}</p>
                </div>

                <div className="bg-[#12161f] border border-[#1e2533] rounded-xl p-3.5">
                  <p className="text-[11px] text-[#8b95a5] mb-1 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                    Cold Storage
                  </p>
                  <p className="font-mono-tabular text-sm font-bold text-white truncate">{info.storageTemp}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-[#1e2533]">
                <p className="text-xs font-bold text-white mb-2">Primary Clinical Uses</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs text-[#d1d5db]">
                  {info.clinicalUses.map((use) => <div key={use} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#e60000] mt-1.5 shrink-0" aria-hidden="true" />
                      <span>{use}</span>
                    </div>)}
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </SpotlightCard>
    </section>;
}
export {
  BloodComponentExplorer
};
