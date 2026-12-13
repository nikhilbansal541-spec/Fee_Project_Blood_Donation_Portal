import { useMemo } from "react";
import { motion } from "motion/react";
import { ArrowUpRight, MapPin } from "lucide-react";
import { SpotlightCard } from "./SpotlightCard";
function CityDemandRadar({
  donors,
  requests,
  camps,
  onSelectCity
}) {
  const cityMetrics = useMemo(() => {
    const citySet = /* @__PURE__ */ new Set([
      ...donors.map((d) => d.city),
      ...requests.map((r) => r.city),
      ...camps.map((c) => c.city)
    ]);
    return Array.from(citySet).map((city) => {
      const activeDonors = donors.filter((d) => d.city === city && d.available).length;
      const openRequests = requests.filter(
        (r) => r.city === city && r.status !== "fulfilled"
      ).length;
      const cityCamps = camps.filter((c) => c.city === city).length;
      const coverage = Math.min(100, Math.max(20, activeDonors * 30));
      return {
        city,
        activeDonors,
        openRequests,
        cityCamps,
        coverage
      };
    }).slice(0, 4);
  }, [donors, requests, camps]);
  return <section aria-label="Regional city readiness radar" className="space-y-4">
      <div>
        <p className="text-xs font-bold tracking-wider uppercase text-[#ff5252] mb-1">
          Regional Coverage Radar
        </p>
        <h2 className="text-xl sm:text-2xl font-extrabold text-white">
          City-Wise Donor Readiness &amp; Demand
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cityMetrics.map((item) => <SpotlightCard
    key={item.city}
    onClick={() => onSelectCity(item.city)}
    className="group bg-[#12161f] hover:bg-[#181d29] border border-[#1e2533] hover:border-[#e60000]/55 rounded-2xl p-5 cursor-pointer flex flex-col justify-between"
  >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-sm font-extrabold text-white inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#ff5252]" aria-hidden="true" />
                  {item.city}
                </span>
                <ArrowUpRight
    className="w-4 h-4 text-[#8b95a5] group-hover:text-white transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
    aria-hidden="true"
  />
              </div>

              <div className="space-y-1 text-xs text-[#9ca3af] tabular-nums mb-4">
                <p>
                  <strong className="text-white">{item.activeDonors}</strong> active donors ready
                </p>
                <p>
                  <strong className="text-[#ff5252]">{item.openRequests}</strong> open SOS requests ·{" "}
                  <strong className="text-white">{item.cityCamps}</strong> active camp{item.cityCamps === 1 ? "" : "s"}
                </p>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-[#8b95a5] mb-1 tabular-nums">
                <span>Network Coverage</span>
                <span className="font-mono-tabular text-white font-bold">{item.coverage}%</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-[#06080c] overflow-hidden">
                <motion.div
    initial={{ width: 0 }}
    whileInView={{ width: `${item.coverage}%` }}
    viewport={{ once: true }}
    transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
    className="h-full rounded-full bg-gradient-to-r from-[#b30000] to-[#ff4d4d]"
  />
              </div>
            </div>
          </SpotlightCard>)}
      </div>
    </section>;
}
export {
  CityDemandRadar
};
