import { motion } from "motion/react";
import { Award, CreditCard, MapPin } from "lucide-react";
import { SpotlightCard } from "./SpotlightCard";
function DonorLeaderboardSection({
  donors,
  onViewDonorCard
}) {
  const topDonors = [...donors].sort((a, b) => b.donationsCount - a.donationsCount).slice(0, 4);
  const maxDonations = Math.max(1, topDonors[0]?.donationsCount ?? 1);
  return <section aria-label="Top community donors" className="bg-[#12161f]/70 border border-[#1e2533] rounded-2xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <p className="text-xs font-bold tracking-wider uppercase text-[#ff5252] mb-1">
            Community Lifesavers
          </p>
          <h2 className="text-lg sm:text-xl font-extrabold text-white">
            Most Active Verified Donors
          </h2>
        </div>
        <span className="text-xs text-[#8b95a5]">Click any donor to view Digital ID Pass</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {topDonors.map((donor, idx) => {
    const pct = Math.round(donor.donationsCount / maxDonations * 100);
    return <SpotlightCard
      key={donor.id}
      onClick={() => onViewDonorCard(donor)}
      className="bg-[#090c12] border border-[#1e2533] hover:border-[#e60000]/60 rounded-xl p-4 cursor-pointer flex flex-col justify-between"
    >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center gap-1 font-mono-tabular text-xs font-bold text-amber-400">
                    <Award className="w-4 h-4" aria-hidden="true" />#{idx + 1}
                  </span>
                  <span className="font-mono-tabular text-xs font-extrabold text-white bg-[#e60000] px-2 py-0.5 rounded">
                    {donor.bloodGroup}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-white mb-0.5">{donor.name}</h3>
                <p className="text-xs text-[#8b95a5] flex items-center gap-1 mb-3">
                  <MapPin className="w-3 h-3 text-[#ff5252]" aria-hidden="true" />
                  {donor.city}
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between text-[11px] text-[#9ca3af] mb-1.5 tabular-nums">
                  <span>{donor.donationsCount} donations</span>
                  <span className="inline-flex items-center gap-1 text-[#ff5252] font-semibold">
                    <CreditCard className="w-3 h-3" aria-hidden="true" />
                    Pass
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-[#12161f] overflow-hidden">
                  <motion.div
      initial={{ width: 0 }}
      whileInView={{ width: `${pct}%` }}
      viewport={{ once: true }}
      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
      className="h-full bg-gradient-to-r from-[#b30000] to-[#ff4d4d] rounded-full"
    />
                </div>
              </div>
            </SpotlightCard>;
  })}
      </div>
    </section>;
}
export {
  DonorLeaderboardSection
};
