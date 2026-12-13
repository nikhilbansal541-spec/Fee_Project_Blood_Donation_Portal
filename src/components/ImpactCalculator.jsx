import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { Calendar, Droplet, HeartPulse, Scale } from "lucide-react";
import { SpotlightCard } from "./SpotlightCard";
function ImpactCalculator() {
  const [donationsPerYear, setDonationsPerYear] = useState(3);
  const [years, setYears] = useState(2);
  const [lastDonatedDate, setLastDonatedDate] = useState("2026-09-15");
  const totalDonations = donationsPerYear * years;
  const livesImpacted = totalDonations * 3;
  const litersDonated = (totalDonations * 0.45).toFixed(2);
  const eligibilityInfo = useMemo(() => {
    const parsed = new Date(lastDonatedDate);
    if (Number.isNaN(parsed.getTime())) {
      return { nextDateText: "Select a valid date", readyNow: true, daysLeft: 0 };
    }
    const nextDate = new Date(parsed);
    nextDate.setDate(nextDate.getDate() + 90);
    const today = /* @__PURE__ */ new Date("2026-12-12T00:00:00");
    const diffDays = Math.ceil((nextDate.getTime() - today.getTime()) / (1e3 * 60 * 60 * 24));
    return {
      nextDateText: nextDate.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
      }),
      readyNow: diffDays <= 0,
      daysLeft: Math.max(0, diffDays)
    };
  }, [lastDonatedDate]);
  return <SpotlightCard className="bg-[#12161f] border border-[#1e2533] rounded-2xl p-6 sm:p-8">
      <div className="mb-6">
        <p className="text-xs font-bold tracking-wider uppercase text-[#ff5252] mb-1.5">
          Interactive Impact &amp; Schedule Planner
        </p>
        <h2 className="text-xl sm:text-2xl font-extrabold text-white">
          Calculate Your Lifesaving Impact
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {
    /* Sliders & Date Picker */
  }
        <div className="lg:col-span-6 bg-[#090c12] border border-[#1e2533] rounded-xl p-5 space-y-5">
          <div>
            <div className="flex justify-between text-xs font-semibold mb-2">
              <span className="text-[#d1d5db]">Donations per year</span>
              <span className="font-mono-tabular text-[#ff5252] font-bold">
                {donationsPerYear} / year
              </span>
            </div>
            <input
    type="range"
    min={1}
    max={4}
    value={donationsPerYear}
    onChange={(e) => setDonationsPerYear(Number(e.target.value))}
    aria-label="Donations per year"
    className="w-full accent-[#e60000] cursor-pointer"
  />
            <div className="flex justify-between text-[10px] text-[#6b7280] mt-1 tabular-nums">
              <span>1x</span>
              <span>2x</span>
              <span>3x</span>
              <span>4x (Max safe annual)</span>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-2">
              <span className="text-[#d1d5db]">Commitment horizon</span>
              <span className="font-mono-tabular text-[#ff5252] font-bold">
                {years} year{years > 1 ? "s" : ""}
              </span>
            </div>
            <input
    type="range"
    min={1}
    max={10}
    value={years}
    onChange={(e) => setYears(Number(e.target.value))}
    aria-label="Commitment horizon in years"
    className="w-full accent-[#e60000] cursor-pointer"
  />
          </div>

          <div className="pt-3 border-t border-[#1e2533]">
            <label htmlFor="lastDonationInput" className="block text-xs font-semibold text-[#d1d5db] mb-2">
              Last Donation Date (90-Day Recovery Calculator)
            </label>
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <input
    id="lastDonationInput"
    type="date"
    value={lastDonatedDate}
    onChange={(e) => setLastDonatedDate(e.target.value)}
    className="h-10 px-3 rounded-lg bg-[#06080c] border border-[#1e2533] focus:border-[#e60000] text-xs text-white outline-none"
  />
              <div className="text-xs">
                {eligibilityInfo.readyNow ? <span className="text-emerald-400 font-bold">
                    Eligible now (since {eligibilityInfo.nextDateText})
                  </span> : <span className="text-amber-400 font-semibold tabular-nums">
                    Next eligible: {eligibilityInfo.nextDateText} ({eligibilityInfo.daysLeft}d left)
                  </span>}
              </div>
            </div>
          </div>
        </div>

        {
    /* Live Output Cards */
  }
        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <motion.div
    key={`total-${totalDonations}`}
    initial={{ scale: 0.96 }}
    animate={{ scale: 1 }}
    className="bg-[#090c12] border border-[#1e2533] rounded-xl p-5 flex flex-col justify-between"
  >
            <Droplet className="w-6 h-6 text-[#e60000] fill-[#e60000] mb-3" aria-hidden="true" />
            <div>
              <p className="text-xs text-[#8b95a5] mb-1">Total Donations</p>
              <p className="font-mono-tabular text-3xl font-extrabold text-white">
                {totalDonations}
              </p>
            </div>
          </motion.div>

          <motion.div
    key={`lives-${livesImpacted}`}
    initial={{ scale: 0.96 }}
    animate={{ scale: 1 }}
    className="bg-gradient-to-b from-[#e60000]/18 to-[#090c12] border border-[#e60000]/45 rounded-xl p-5 flex flex-col justify-between"
  >
            <HeartPulse className="w-6 h-6 text-[#ff5252] mb-3" aria-hidden="true" />
            <div>
              <p className="text-xs text-[#d1d5db] mb-1">Lives Potentially Saved</p>
              <p className="font-mono-tabular text-3xl font-extrabold text-[#ff5252]">
                {livesImpacted}
              </p>
            </div>
          </motion.div>

          <motion.div
    key={`liters-${litersDonated}`}
    initial={{ scale: 0.96 }}
    animate={{ scale: 1 }}
    className="bg-[#090c12] border border-[#1e2533] rounded-xl p-5 flex flex-col justify-between"
  >
            <Scale className="w-6 h-6 text-emerald-400 mb-3" aria-hidden="true" />
            <div>
              <p className="text-xs text-[#8b95a5] mb-1">Blood Volume</p>
              <p className="font-mono-tabular text-3xl font-extrabold text-white">
                {litersDonated}L
              </p>
            </div>
          </motion.div>

          <div className="sm:col-span-3 bg-[#090c12] border border-[#1e2533] rounded-xl p-4 flex items-center gap-3 text-xs text-[#9ca3af]">
            <Calendar className="w-4 h-4 text-[#ff5252] shrink-0" aria-hidden="true" />
            <span>
              Each whole-blood donation (450 mL) is separated into red cells, plasma, and platelets—supporting up to 3 different patients.
            </span>
          </div>
        </div>
      </div>
    </SpotlightCard>;
}
export {
  ImpactCalculator
};
