import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Activity, Award, CheckCircle2, HeartPulse, ShieldAlert } from "lucide-react";
import { SpotlightCard } from "./SpotlightCard";
const DEFAULT_VITALS = {
  hemoglobin: 13.8,
  weightKg: 66,
  pulseBpm: 74,
  daysSinceLast: 112,
  myDonations: 3
};
const MILESTONES = [
  { name: "First Drop", min: 1 },
  { name: "Silver Lifesaver", min: 3 },
  { name: "Crimson Hero", min: 5 },
  { name: "Platinum Guardian", min: 10 }
];
function DonorVitalsSection() {
  const [vitals, setVitals] = useState(() => {
    try {
      const saved = localStorage.getItem("bloodcare_vitals");
      return saved ? JSON.parse(saved) : DEFAULT_VITALS;
    } catch {
      return DEFAULT_VITALS;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem("bloodcare_vitals", JSON.stringify(vitals));
    } catch {
    }
  }, [vitals]);
  const checks = [
    {
      label: "Hemoglobin >= 12.5 g/dL",
      value: `${vitals.hemoglobin.toFixed(1)} g/dL`,
      passed: vitals.hemoglobin >= 12.5
    },
    {
      label: "Weight >= 50 kg",
      value: `${vitals.weightKg} kg`,
      passed: vitals.weightKg >= 50
    },
    {
      label: "Resting Pulse 60\u2013100 bpm",
      value: `${vitals.pulseBpm} bpm`,
      passed: vitals.pulseBpm >= 60 && vitals.pulseBpm <= 100
    },
    {
      label: "Recovery Interval >= 90 days",
      value: `${vitals.daysSinceLast} days`,
      passed: vitals.daysSinceLast >= 90
    }
  ];
  const passedCount = checks.filter((c) => c.passed).length;
  const readinessPct = Math.round(passedCount / checks.length * 100);
  const allReady = passedCount === checks.length;
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference - readinessPct / 100 * circumference;
  return <section aria-label="Personal vitals readiness and donor milestones">
      <SpotlightCard className="bg-[#12161f] border border-[#1e2533] rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <p className="text-xs font-bold tracking-wider uppercase text-[#ff5252] mb-1.5">
              Personal Donor Health Studio
            </p>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">
              Pre-Donation Vitals Check &amp; Milestone Tier
            </h2>
          </div>
          <span className="text-xs text-[#8b95a5]">Saved automatically on this device</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {
    /* Vitals Sliders */
  }
          <div className="lg:col-span-6 bg-[#090c12] border border-[#1e2533] rounded-xl p-5 space-y-4">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <span className="text-[#d1d5db]">Hemoglobin Level</span>
                <span className="font-mono-tabular text-[#ff5252] font-bold">
                  {vitals.hemoglobin.toFixed(1)} g/dL
                </span>
              </div>
              <input
    type="range"
    min={9.5}
    max={17.5}
    step={0.1}
    value={vitals.hemoglobin}
    onChange={(e) => setVitals((v) => ({ ...v, hemoglobin: Number(e.target.value) }))}
    aria-label="Hemoglobin level in g/dL"
    className="w-full accent-[#e60000] cursor-pointer"
  />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <span className="text-[#d1d5db]">Body Weight</span>
                <span className="font-mono-tabular text-[#ff5252] font-bold">
                  {vitals.weightKg} kg
                </span>
              </div>
              <input
    type="range"
    min={40}
    max={110}
    step={1}
    value={vitals.weightKg}
    onChange={(e) => setVitals((v) => ({ ...v, weightKg: Number(e.target.value) }))}
    aria-label="Body weight in kg"
    className="w-full accent-[#e60000] cursor-pointer"
  />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <span className="text-[#d1d5db]">Resting Pulse</span>
                <span className="font-mono-tabular text-[#ff5252] font-bold">
                  {vitals.pulseBpm} bpm
                </span>
              </div>
              <input
    type="range"
    min={45}
    max={120}
    step={1}
    value={vitals.pulseBpm}
    onChange={(e) => setVitals((v) => ({ ...v, pulseBpm: Number(e.target.value) }))}
    aria-label="Resting pulse in beats per minute"
    className="w-full accent-[#e60000] cursor-pointer"
  />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <span className="text-[#d1d5db]">Days Since Last Donation</span>
                <span className="font-mono-tabular text-[#ff5252] font-bold">
                  {vitals.daysSinceLast} days
                </span>
              </div>
              <input
    type="range"
    min={0}
    max={180}
    step={1}
    value={vitals.daysSinceLast}
    onChange={(e) => setVitals((v) => ({ ...v, daysSinceLast: Number(e.target.value) }))}
    aria-label="Days since last donation"
    className="w-full accent-[#e60000] cursor-pointer"
  />
            </div>
          </div>

          {
    /* Circular Readiness Ring & Milestones */
  }
          <div className="lg:col-span-6 flex flex-col justify-between gap-4">
            <div className="bg-[#090c12] border border-[#1e2533] rounded-xl p-5 flex flex-col sm:flex-row items-center gap-5">
              <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
                <svg className="w-28 h-28 -rotate-90" viewBox="0 0 108 108" aria-hidden="true">
                  <circle
    cx="54"
    cy="54"
    r={radius}
    fill="none"
    stroke="var(--border-color)"
    strokeWidth="7"
  />
                  <motion.circle
    cx="54"
    cy="54"
    r={radius}
    fill="none"
    stroke={allReady ? "#10b981" : "#e60000"}
    strokeWidth="7"
    strokeLinecap="round"
    strokeDasharray={circumference}
    animate={{ strokeDashoffset: strokeOffset }}
    transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
  />
                </svg>
                <div className="absolute text-center">
                  <span className="block font-mono-tabular text-xl font-extrabold text-white">
                    {passedCount}/4
                  </span>
                  <span className="text-[10px] text-[#8b95a5] font-semibold">Checks</span>
                </div>
              </div>

              <div className="flex-1 space-y-2 w-full">
                <div className="flex items-center gap-2">
                  {allReady ? <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" /> : <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />}
                  <h3 className="text-sm font-extrabold text-white">
                    {allReady ? "Cleared for Voluntary Donation" : "Hold \u2014 Check Thresholds"}
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
                  {checks.map((c) => <div
    key={c.label}
    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg border ${c.passed ? "bg-emerald-500/8 border-emerald-500/25 text-emerald-300" : "bg-[#e60000]/10 border-[#e60000]/35 text-[#ff8585]"}`}
  >
                      <span className="truncate mr-2">{c.label}</span>
                      <span className="font-mono-tabular font-bold shrink-0">{c.value}</span>
                    </div>)}
                </div>
              </div>
            </div>

            {
    /* Milestone Progress */
  }
            <div className="bg-[#090c12] border border-[#1e2533] rounded-xl p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-white inline-flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-amber-400" aria-hidden="true" />
                  My Donation Milestones
                </span>
                <div className="flex items-center gap-2">
                  <button
    type="button"
    onClick={() => setVitals((v) => ({ ...v, myDonations: Math.max(0, v.myDonations - 1) }))}
    className="w-7 h-7 rounded-md bg-[#12161f] border border-[#1e2533] text-xs font-bold text-white hover:border-[#e60000] cursor-pointer"
    aria-label="Decrease logged donations"
  >
                    -
                  </button>
                  <span className="font-mono-tabular text-xs font-extrabold text-white px-1">
                    {vitals.myDonations} logged
                  </span>
                  <button
    type="button"
    onClick={() => setVitals((v) => ({ ...v, myDonations: Math.min(30, v.myDonations + 1) }))}
    className="w-7 h-7 rounded-md bg-[#12161f] border border-[#1e2533] text-xs font-bold text-white hover:border-[#e60000] cursor-pointer"
    aria-label="Increase logged donations"
  >
                    +
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {MILESTONES.map((m) => {
    const unlocked = vitals.myDonations >= m.min;
    return <div
      key={m.name}
      className={`p-2.5 rounded-lg border text-center transition-colors ${unlocked ? "bg-[#e60000]/14 border-[#e60000]/50 text-white" : "bg-[#12161f] border-[#1e2533] text-[#6b7280]"}`}
    >
                      <span className="block text-[11px] font-bold truncate">{m.name}</span>
                      <span className="font-mono-tabular text-[10px] block mt-0.5">
                        {m.min}+ donations
                      </span>
                    </div>;
  })}
              </div>

              <p className="text-[11px] text-[#8b95a5] flex items-center gap-1.5">
                {vitals.myDonations > 0 ? <HeartPulse className="w-3.5 h-3.5 text-[#ff5252]" aria-hidden="true" /> : <Activity className="w-3.5 h-3.5 text-[#8b95a5]" aria-hidden="true" />}
                Estimated lives supported: <strong className="text-white tabular-nums">{vitals.myDonations * 3}</strong> patients.
              </p>
            </div>
          </div>
        </div>
      </SpotlightCard>
    </section>;
}
export {
  DonorVitalsSection
};
