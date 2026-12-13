import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { ArrowUpRight, Check, ShieldAlert, X } from "lucide-react";
import { BLOOD_GROUPS } from "../data/initialData";
import { SpotlightCard } from "./SpotlightCard";
const CAN_DONATE = {
  "O-": ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
  "O+": ["O+", "A+", "B+", "AB+"],
  "A-": ["A-", "A+", "AB-", "AB+"],
  "A+": ["A+", "AB+"],
  "B-": ["B-", "B+", "AB-", "AB+"],
  "B+": ["B+", "AB+"],
  "AB-": ["AB-", "AB+"],
  "AB+": ["AB+"]
};
const RARE_GROUPS = [
  { group: "O-", label: "Universal Donor", target: 4 },
  { group: "AB-", label: "Rarest Type", target: 3 },
  { group: "B-", label: "Critical Reserve", target: 3 },
  { group: "A-", label: "Surgical Backup", target: 3 }
];
function BloodMatrixGrid({ donors, onFindDonorsByGroup }) {
  const [focusDonor, setFocusDonor] = useState("O-");
  const [focusRecipient, setFocusRecipient] = useState("AB+");
  const counts = useMemo(() => {
    const map = {
      "A+": 0,
      "A-": 0,
      "B+": 0,
      "B-": 0,
      "O+": 0,
      "O-": 0,
      "AB+": 0,
      "AB-": 0
    };
    for (const d of donors) {
      if (d.available) map[d.bloodGroup] += 1;
    }
    return map;
  }, [donors]);
  const isFocusedCompatible = CAN_DONATE[focusDonor].includes(focusRecipient);
  return <section aria-label="Full 8 by 8 blood compatibility matrix">
      <SpotlightCard className="bg-[#12161f] border border-[#1e2533] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-wider uppercase text-[#ff5252] mb-1.5">
              Clinical Cross-Match Reference
            </p>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">
              8×8 Donor-to-Recipient Matrix &amp; Rare Reserves
            </h2>
          </div>

          <div className="bg-[#090c12] border border-[#1e2533] rounded-xl px-4 py-2.5 flex flex-wrap items-center gap-3 text-xs">
            <span className="text-[#9ca3af]">
              Selected Match:{" "}
              <strong className="font-mono-tabular text-white">{focusDonor}</strong> →{" "}
              <strong className="font-mono-tabular text-white">{focusRecipient}</strong>
            </span>
            <span
    className={`font-bold ${isFocusedCompatible ? "text-emerald-400" : "text-[#ff5252]"}`}
  >
              {isFocusedCompatible ? "Compatible RBC Match" : "Incompatible"}
            </span>
            <button
    type="button"
    onClick={() => onFindDonorsByGroup(focusDonor)}
    className="text-[#ff5252] hover:underline font-bold inline-flex items-center gap-1 cursor-pointer"
  >
              Find {focusDonor}
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {
    /* 8x8 Interactive Matrix */
  }
          <div className="xl:col-span-8 bg-[#090c12] border border-[#1e2533] rounded-xl p-4 overflow-x-auto">
            <table className="w-full min-w-[460px] border-collapse text-center">
              <thead>
                <tr>
                  <th className="p-2 text-left text-[11px] font-semibold text-[#8b95a5]">
                    Donor \ Recipient
                  </th>
                  {BLOOD_GROUPS.map((rec) => <th
    key={rec}
    className={`p-2 font-mono-tabular text-xs font-extrabold transition-colors ${focusRecipient === rec ? "text-[#ff5252]" : "text-[#d1d5db]"}`}
  >
                      {rec}
                    </th>)}
                </tr>
              </thead>
              <tbody>
                {BLOOD_GROUPS.map((donor) => <tr key={donor}>
                    <th
    scope="row"
    className={`p-2 text-left font-mono-tabular text-xs font-extrabold transition-colors ${focusDonor === donor ? "text-[#ff5252]" : "text-[#d1d5db]"}`}
  >
                      {donor}
                    </th>
                    {BLOOD_GROUPS.map((rec) => {
    const ok = CAN_DONATE[donor].includes(rec);
    const isRowOrCol = focusDonor === donor || focusRecipient === rec;
    const isExact = focusDonor === donor && focusRecipient === rec;
    return <td key={rec} className="p-1">
                          <motion.button
      type="button"
      whileHover={{ scale: 1.12 }}
      whileTap={{ scale: 0.94 }}
      onMouseEnter={() => {
        setFocusDonor(donor);
        setFocusRecipient(rec);
      }}
      onClick={() => {
        setFocusDonor(donor);
        setFocusRecipient(rec);
      }}
      aria-label={`${donor} donor to ${rec} recipient: ${ok ? "Compatible" : "Not compatible"}`}
      className={`w-full h-8 rounded-md flex items-center justify-center transition-colors cursor-pointer ${isExact ? ok ? "bg-emerald-500 text-[#06080c] shadow-[0_0_16px_rgba(16,185,129,0.55)]" : "bg-[#e60000] text-white shadow-[0_0_16px_rgba(230,0,0,0.55)]" : ok ? isRowOrCol ? "bg-emerald-500/25 border border-emerald-500/50 text-emerald-300" : "bg-emerald-500/12 border border-emerald-500/25 text-emerald-400" : isRowOrCol ? "bg-[#181d29] border border-[#252e40] text-[#4b5563]" : "bg-[#0d1118] border border-[#161c28] text-[#374151]"}`}
    >
                            {ok ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : <X className="w-3 h-3 opacity-50" aria-hidden="true" />}
                          </motion.button>
                        </td>;
  })}
                  </tr>)}
              </tbody>
            </table>
          </div>

          {
    /* Rare Blood Group Circular SVG Gauges */
  }
          <div className="xl:col-span-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-white inline-flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-[#ff5252]" aria-hidden="true" />
                Rare Type Reserves
              </span>
              <span className="text-[#8b95a5]">Active vs. target</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {RARE_GROUPS.map((item) => {
    const count = counts[item.group];
    const pct = Math.min(100, Math.round(count / item.target * 100));
    const radius = 22;
    const circumference = 2 * Math.PI * radius;
    const dashOffset = circumference - pct / 100 * circumference;
    return <button
      key={item.group}
      type="button"
      onClick={() => onFindDonorsByGroup(item.group)}
      className="bg-[#090c12] hover:bg-[#181d29] border border-[#1e2533] hover:border-[#e60000]/55 rounded-xl p-3.5 text-left flex items-center gap-3 transition-colors cursor-pointer"
    >
                    <div className="relative w-14 h-14 shrink-0 flex items-center justify-center">
                      <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56" aria-hidden="true">
                        <circle
      cx="28"
      cy="28"
      r={radius}
      fill="none"
      stroke="#1e2533"
      strokeWidth="4"
    />
                        <motion.circle
      cx="28"
      cy="28"
      r={radius}
      fill="none"
      stroke={count === 0 ? "#e60000" : "#ff5252"}
      strokeWidth="4"
      strokeLinecap="round"
      strokeDasharray={circumference}
      initial={{ strokeDashoffset: circumference }}
      whileInView={{ strokeDashoffset: dashOffset }}
      viewport={{ once: true }}
      transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
    />
                      </svg>
                      <span className="absolute font-mono-tabular text-xs font-extrabold text-white">
                        {item.group}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">{item.label}</p>
                      <p className="font-mono-tabular text-[11px] text-[#8b95a5] mt-0.5">
                        {count} / {item.target} ready
                      </p>
                    </div>
                  </button>;
  })}
            </div>
          </div>
        </div>
      </SpotlightCard>
    </section>;
}
export {
  BloodMatrixGrid
};
