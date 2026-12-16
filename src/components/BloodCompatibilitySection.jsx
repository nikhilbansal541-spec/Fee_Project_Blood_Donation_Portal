import { lazy, Suspense, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ArrowUpRight, Box, Droplet, Info, ShieldCheck } from "lucide-react";
import { BLOOD_GROUPS } from "../data/initialData";
import { PLASMA_COMPATIBILITY, RBC_COMPATIBILITY } from "../utils/matching";
import { SpotlightCard } from "./SpotlightCard";

const BloodStock3DVisualizer = lazy(() =>
  import("./three/BloodStock3DVisualizer").then((m) => ({ default: m.BloodStock3DVisualizer }))
);
const ROLE_SUMMARIES = {
  "O-": "Universal Red Cell Donor",
  "O+": "Most Needed High-Demand Type",
  "A-": "Universal Platelet Support",
  "A+": "Common Surgical Support Group",
  "B-": "Rare Regional Reserve Group",
  "B+": "Core Community Donor Group",
  "AB-": "Universal Plasma Donor (Rh-)",
  "AB+": "Universal Plasma Donor / RBC Recipient"
};
function BloodCompatibilitySection({
  donors,
  onFindDonorsByGroup
}) {
  const [selected, setSelected] = useState("O+");
  const [componentMode, setComponentMode] = useState("rbc");
  const [stockViewMode, setStockViewMode] = useState("3d");
  const countsByGroup = useMemo(() => {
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
      if (d.available && d.discoverable !== false) {
        map[d.bloodGroup] = (map[d.bloodGroup] || 0) + 1;
      }
    }
    return map;
  }, [donors]);
  const compat = componentMode === "rbc" ? RBC_COMPATIBILITY[selected] : PLASMA_COMPATIBILITY[selected];
  const availableCount = countsByGroup[selected];
  const totalAvailableDonors = Object.values(countsByGroup).reduce((sum, n) => sum + n, 0);
  const selectedPct = totalAvailableDonors > 0 ? Math.round((availableCount / totalAvailableDonors) * 100) : 0;
  const maxCount = Math.max(1, ...Object.values(countsByGroup));
  const stockOrder = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
  return <section aria-label="Blood compatibility explorer" className="pt-2">
      <SpotlightCard className="bg-[#12161f] border border-[#1e2533] rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold tracking-wider uppercase text-[#ff5252] mb-1.5">
              Medically Reviewed Reference &amp; Live Stock
            </p>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">
              Check Compatibility &amp; Available Donors
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {
    /* RBC vs Plasma component switch */
  }
            <div className="flex items-center gap-1 bg-[#06080c] border border-[#1e2533] p-1 rounded-xl">
              <button
    type="button"
    onClick={() => setComponentMode("rbc")}
    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${componentMode === "rbc" ? "bg-[#181d29] text-white" : "text-[#9ca3af] hover:text-white"}`}
  >
                Red Cells (RBC)
              </button>
              <button
    type="button"
    onClick={() => setComponentMode("plasma")}
    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${componentMode === "plasma" ? "bg-[#181d29] text-white" : "text-[#9ca3af] hover:text-white"}`}
  >
                Plasma (FFP)
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 bg-[#06080c] border border-[#1e2533] p-1.5 rounded-xl">
              {BLOOD_GROUPS.map((bg) => {
    const isSelected = selected === bg;
    return <button
      key={bg}
      type="button"
      onClick={() => setSelected(bg)}
      className={`relative px-3 py-1.5 rounded-lg font-mono-tabular text-xs font-bold transition-colors cursor-pointer ${isSelected ? "on-dark text-white" : "text-[#9ca3af] hover:text-white"}`}
    >
                    {isSelected && <motion.span
      layoutId="compatBloodTab"
      transition={{ type: "spring", stiffness: 420, damping: 32 }}
      className="absolute inset-0 rounded-lg bg-[#e60000] shadow-[0_0_16px_rgba(230,0,0,0.5)]"
    />}
                    <span className="relative z-10">{bg}</span>
                  </button>;
  })}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {
    /* Compatibility Matrix Details */
  }
          <div className="lg:col-span-7 bg-[#090c12] border border-[#1e2533] rounded-xl p-5 flex flex-col justify-between">
            <AnimatePresence mode="wait">
              <motion.div
    key={`${selected}-${componentMode}`}
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -8 }}
    transition={{ duration: 0.2 }}
    className="space-y-5"
  >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#1e2533]">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-[#e60000]/15 border border-[#e60000]/45 flex items-center justify-center font-mono-tabular text-lg font-extrabold text-[#ff5252]">
                      {selected}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white">
                        {ROLE_SUMMARIES[selected]} · {componentMode === "rbc" ? "Red Cells" : "Plasma"}
                      </p>
                      <p className="text-xs text-[#8b95a5] tabular-nums">
                        {availableCount} active verified donor{availableCount === 1 ? "" : "s"} ready now
                      </p>
                    </div>
                  </div>

                  <button
    type="button"
    onClick={() => onFindDonorsByGroup(selected)}
    className="btn-sheen px-4 py-2 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
  >
                    Find {selected} Donors
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-bold text-emerald-400 mb-2 flex items-center gap-1.5">
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      Can Donate {componentMode === "rbc" ? "RBC" : "Plasma"} To ({compat.donateTo.length})
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {compat.donateTo.map((bg) => <span
    key={bg}
    className="font-mono-tabular text-xs font-bold px-2.5 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-emerald-300"
  >
                          {bg}
                        </span>)}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-bold text-[#ff6b6b] mb-2 flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      Can Receive {componentMode === "rbc" ? "RBC" : "Plasma"} From ({compat.receiveFrom.length})
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {compat.receiveFrom.map((bg) => <span
    key={bg}
    className="font-mono-tabular text-xs font-bold px-2.5 py-1 rounded-md bg-[#e60000]/12 border border-[#e60000]/35 text-[#ff8585]"
  >
                          {bg}
                        </span>)}
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            <p className="mt-5 pt-3 border-t border-[#1e2533] text-[11px] text-[#8b95a5] flex items-start gap-2">
              <Info className="w-3.5 h-3.5 text-[#ff5252] shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Educational reference only — never a medical authorization. Actual transfusions require laboratory typing, antibody screening, and crossmatching by qualified clinical staff.
              </span>
            </p>
          </div>

          {/* Live Network Blood Vial Inventory (3D Stage + 2D Vials Toggle) */}
          <div className="lg:col-span-5 bg-[#090c12] border border-[#1e2533] rounded-xl p-5 flex flex-col justify-between gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <Droplet className="w-3.5 h-3.5 text-[#e60000] fill-[#e60000] animate-heartbeat" aria-hidden="true" />
                Active Donor Stock by Group
              </span>

              <div className="flex items-center gap-1 bg-[#12161f] border border-[#1e2533] p-0.5 rounded-lg text-[11px]">
                <button
                  type="button"
                  onClick={() => setStockViewMode("3d")}
                  className={`px-2 py-1 rounded-md font-bold inline-flex items-center gap-1 cursor-pointer transition-colors ${stockViewMode === "3d" ? "bg-[#e60000] text-white" : "text-[#8b95a5] hover:text-white"}`}
                >
                  <Box className="w-3 h-3" aria-hidden="true" />
                  3D Stage
                </button>
                <button
                  type="button"
                  onClick={() => setStockViewMode("2d")}
                  className={`px-2 py-1 rounded-md font-bold cursor-pointer transition-colors ${stockViewMode === "2d" ? "bg-[#e60000] text-white" : "text-[#8b95a5] hover:text-white"}`}
                >
                  2D Vials
                </button>
              </div>
            </div>

            {(() => {
              const vials2D = (
                <div className="grid grid-cols-8 gap-2 items-end h-36 pt-2">
                  {BLOOD_GROUPS.map((bg) => {
                    const count = countsByGroup[bg];
                    const pct = Math.max(18, Math.round((count / maxCount) * 100));
                    const isSelected = selected === bg;
                    return (
                      <button
                        key={bg}
                        type="button"
                        onClick={() => setSelected(bg)}
                        className="flex flex-col items-center gap-1.5 h-full justify-end group cursor-pointer"
                      >
                        <span className="font-mono-tabular text-[10px] font-bold text-[#9ca3af] group-hover:text-white">
                          {count}
                        </span>
                        <div
                          className={`w-full max-w-[26px] h-20 rounded-md bg-[#12161f] border overflow-hidden flex flex-col justify-end transition-colors ${isSelected ? "border-[#e60000] shadow-[0_0_12px_rgba(230,0,0,0.45)]" : "border-[#1e2533] group-hover:border-[#e60000]/60"}`}
                        >
                          <motion.div
                            initial={{ height: 0 }}
                            animate={{ height: `${pct}%` }}
                            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                            className={`w-full rounded-t-sm ${isSelected ? "bg-gradient-to-t from-[#990000] to-[#ff3b3b]" : "bg-gradient-to-t from-[#660000] to-[#cc0000]"}`}
                          />
                        </div>
                        <span
                          className={`font-mono-tabular text-[10px] font-bold ${isSelected ? "text-[#ff5252]" : "text-[#8b95a5]"}`}
                        >
                          {bg}
                        </span>
                      </button>
                    );
                  })}
                </div>
              );

              if (stockViewMode === "2d") {
                return vials2D;
              }

              const stockItems = stockOrder.map((bg) => ({
                label: bg,
                primaryVal: countsByGroup[bg] || 0
              }));

              return (
                <Suspense fallback={vials2D}>
                  <BloodStock3DVisualizer
                    items={stockItems}
                    primaryLabel="Donors"
                    selectedLabel={selected}
                    onSelectLabel={setSelected}
                    heightClass="h-[225px]"
                    fallback={vials2D}
                  />
                </Suspense>
              );
            })()}

            <p className="text-[11px] text-[#8b95a5] flex items-center justify-between">
              <span>Click any column or label to inspect donor share</span>
              <span className="font-mono-tabular font-bold text-[#ff5252]">
                {selected}: {availableCount} ready ({selectedPct}%)
              </span>
            </p>
          </div>
        </div>
      </SpotlightCard>
    </section>;
}
export {
  BloodCompatibilitySection
};
