import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { Building2, CalendarCheck, Clock, MapPin, Phone, ShieldCheck } from "lucide-react";
import { REGIONAL_BLOOD_BANKS } from "../data/bloodBanks";
import { SpotlightCard } from "./SpotlightCard";
function BloodBanksSection({
  bloodBanks = REGIONAL_BLOOD_BANKS,
  donors = [],
  onRequestAtHospital,
  onBookAtBank
}) {
  const [cityFilter, setCityFilter] = useState("all");
  const [maxDistanceKm, setMaxDistanceKm] = useState(100);
  const [selectedBankId, setSelectedBankId] = useState(null);
  const cities = useMemo(
    () => ["all", ...Array.from(new Set(bloodBanks.map((b) => b.city)))],
    [bloodBanks]
  );
  const visibleBanks = useMemo(
    () => bloodBanks.filter(
      (b) => (cityFilter === "all" || b.city === cityFilter) && b.distanceKm <= maxDistanceKm && (!selectedBankId || b.id === selectedBankId)
    ),
    [bloodBanks, cityFilter, maxDistanceKm, selectedBankId]
  );
  const cityDonorDensity = useMemo(() => {
    const counts = {};
    for (const d of donors) {
      if (d.discoverable !== false && d.available) {
        counts[d.city] = (counts[d.city] || 0) + 1;
      }
    }
    return counts;
  }, [donors]);
  return <section aria-label="Regional blood banks and discovery map" className="space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-wider uppercase text-[#ff5252] mb-1">
            Hospital &amp; Blood Bank Network
          </p>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white">
            Verified Blood Banks, Map Markers &amp; Live Units
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-[#12161f] border border-[#1e2533] px-3 py-1.5 rounded-xl text-xs">
            <span className="text-[#8b95a5] whitespace-nowrap">Radius:</span>
            <input
    type="range"
    min={5}
    max={100}
    step={5}
    value={maxDistanceKm}
    onChange={(e) => {
      setMaxDistanceKm(Number(e.target.value));
      setSelectedBankId(null);
    }}
    aria-label="Filter blood banks by maximum distance in km"
    className="w-24 accent-[#e60000] cursor-pointer"
  />
            <span className="font-mono-tabular font-bold text-white w-14 text-right">
              ≤ {maxDistanceKm} km
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5 bg-[#12161f] border border-[#1e2533] p-1 rounded-xl">
            {cities.map((city) => {
    const isActive = cityFilter === city;
    return <button
      key={city}
      type="button"
      onClick={() => {
        setCityFilter(city);
        setSelectedBankId(null);
      }}
      className={`relative px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${isActive ? "text-white" : "text-[#9ca3af] hover:text-white"}`}
    >
                  {isActive && <motion.span
      layoutId="bloodBankCityTab"
      transition={{ type: "spring", stiffness: 420, damping: 32 }}
      className="absolute inset-0 rounded-lg bg-[#e60000]"
    />}
                  <span className="relative z-10">
                    {city === "all" ? "All Cities" : city}
                  </span>
                </button>;
  })}
          </div>
        </div>
      </div>

      {
    /* Interactive Approximate Regional Map */
  }
      <div className="bg-[#12161f] border border-[#1e2533] rounded-2xl p-5 relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3 relative z-10">
          <div className="flex items-center gap-2 text-xs">
            <MapPin className="w-4 h-4 text-[#e60000]" aria-hidden="true" />
            <span className="font-bold text-white">
              Nearby Verified Centers &amp; Approximate Donor Clusters
            </span>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-[#8b95a5]">
            <span>Approximate city zones only (private addresses protected)</span>
            {selectedBankId && <button
    type="button"
    onClick={() => setSelectedBankId(null)}
    className="text-[#ff5252] font-bold hover:underline cursor-pointer"
  >
                Show All Pins
              </button>}
          </div>
        </div>

        <div
    aria-hidden="true"
    className="absolute inset-0 top-10 opacity-20 pointer-events-none"
    style={{
      backgroundImage: "radial-gradient(#4b5563 1px, transparent 1px)",
      backgroundSize: "20px 20px"
    }}
  />

        <div className="relative h-40 w-full rounded-xl bg-[#090c12]/80 border border-[#1e2533] overflow-hidden">
          {bloodBanks.filter((b) => b.distanceKm <= maxDistanceKm).map((bank, idx) => {
    const isSelected = selectedBankId === bank.id;
    const clusterCount = cityDonorDensity[bank.city] ?? 0;
    return <motion.button
      key={bank.id}
      type="button"
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.96 }}
      onClick={() => setSelectedBankId(isSelected ? null : bank.id)}
      style={{ top: bank.coordinates.top, left: bank.coordinates.left }}
      className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap border transition-colors cursor-pointer shadow-lg ${isSelected ? "bg-[#e60000] border-[#ff5252] text-white z-20" : "bg-[#06080c]/95 hover:bg-[#181d29] border-[#2a3345] text-white z-10"}`}
    >
                  <span className="relative flex items-center justify-center w-2.5 h-2.5" aria-hidden="true">
                    <span
      className="absolute inset-0 rounded-full bg-[#ff4747] animate-radar"
      style={{ animationDelay: `${idx * 0.5}s` }}
    />
                    <span className="relative w-2 h-2 rounded-full bg-[#ff4747]" />
                  </span>
                  <span>
                    {bank.city} · {bank.distanceKm} km
                  </span>
                  {clusterCount > 0 && <span className="font-mono-tabular text-[10px] text-emerald-300">
                      ({clusterCount} donors)
                    </span>}
                </motion.button>;
  })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visibleBanks.map((bank) => {
    const entries = Object.entries(bank.unitsAvailable);
    return <SpotlightCard
      key={bank.id}
      className="bg-[#12161f] border border-[#1e2533] hover:border-[#e60000]/55 rounded-2xl p-5 flex flex-col justify-between"
    >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#e60000]/12 border border-[#e60000]/30 flex items-center justify-center text-[#e60000] shrink-0">
                      <Building2 className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white flex items-center gap-1.5">
                        {bank.name}
                        {bank.verified && <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" aria-label="Verified Blood Bank" />}
                      </h3>
                      <p className="text-xs text-[#8b95a5] flex items-center gap-1.5 mt-0.5">
                        <MapPin className="w-3.5 h-3.5 text-[#ff5252]" aria-hidden="true" />
                        {bank.address} · <span className="tabular-nums">{bank.distanceKm} km away</span>
                      </p>
                    </div>
                  </div>

                  {bank.open24x7 && <span className="text-[11px] font-semibold text-emerald-400 inline-flex items-center gap-1 whitespace-nowrap">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      24/7 Open
                    </span>}
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 my-4">
                  {entries.map(([group, units]) => <div
      key={group}
      className="bg-[#090c12] border border-[#1e2533] rounded-lg py-2 px-2 text-center"
    >
                      <span className="block font-mono-tabular text-xs font-extrabold text-[#ff5252]">
                        {group}
                      </span>
                      <span className="block font-mono-tabular text-xs font-bold text-white mt-0.5">
                        {units} u
                      </span>
                    </div>)}
                </div>
              </div>

              <div className="pt-3 border-t border-[#1e2533] flex flex-wrap items-center justify-between gap-2">
                <a
      href={`tel:${bank.phone.replace(/\s+/g, "")}`}
      className="h-9 px-3 rounded-lg bg-[#090c12] hover:bg-[#181d29] border border-[#1e2533] text-xs font-semibold text-white inline-flex items-center gap-1.5"
    >
                  <Phone className="w-3.5 h-3.5 text-[#ff5252]" aria-hidden="true" />
                  <span className="font-mono-tabular">{bank.phone}</span>
                </a>

                <div className="flex items-center gap-2">
                  {onBookAtBank && <button
      type="button"
      onClick={() => onBookAtBank(bank)}
      className="h-9 px-3 rounded-lg bg-[#090c12] hover:bg-[#181d29] border border-[#1e2533] hover:border-[#e60000]/60 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
    >
                      <CalendarCheck className="w-3.5 h-3.5 text-[#ff5252]" aria-hidden="true" />
                      Book Slot
                    </button>}
                  <button
      type="button"
      onClick={() => onRequestAtHospital(bank.name, bank.city)}
      className="btn-sheen h-9 px-3.5 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
    >
                    <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    Request Here
                  </button>
                </div>
              </div>
            </SpotlightCard>;
  })}
      </div>
    </section>;
}
export {
  BloodBanksSection
};
