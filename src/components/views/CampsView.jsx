import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Calendar, Clock, MapPin, PlusCircle, Tent } from "lucide-react";
function CampsView({ camps, onBookCamp, onOpenHostCamp }) {
  const [cityFilter, setCityFilter] = useState("all");
  const cities = ["all", ...Array.from(new Set(camps.map((c) => c.city)))];
  const visibleCamps = cityFilter === "all" ? camps : camps.filter((c) => c.city === cityFilter);
  return <div className="space-y-8 pb-6">
      <motion.section
    initial={{ opacity: 0, y: 14 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
    className="text-center pt-4"
  >
        <p className="text-xs font-bold tracking-wider uppercase text-[#ff5252] mb-2">
          Voluntary Blood Drives
        </p>
        <h1 className="text-[clamp(2rem,4.5vw,3.5rem)] font-extrabold tracking-tight text-white mb-2">
          Donation <span className="text-[#e60000]">Camps.</span>
        </h1>
        <p className="text-sm sm:text-base text-[#8b95a5] max-w-xl mx-auto">
          Reserve a priority slot at upcoming blood drives organized with certified hospital partners.
        </p>
      </motion.section>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <div className="flex items-center justify-center gap-2 flex-wrap">
          {cities.map((city) => {
    const isActive = cityFilter === city;
    return <button
      key={city}
      type="button"
      onClick={() => setCityFilter(city)}
      className={`relative px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${isActive ? "text-white" : "text-[#9ca3af] hover:text-white"}`}
    >
                {isActive && <motion.span
      layoutId="campCityTab"
      transition={{ type: "spring", stiffness: 420, damping: 32 }}
      className="absolute inset-0 rounded-lg bg-[#e60000]"
    />}
                {!isActive && <span className="absolute inset-0 rounded-lg bg-[#12161f] border border-[#1e2533] -z-10" />}
                <span className="relative z-10">
                  {city === "all" ? "All Cities" : city}
                </span>
              </button>;
  })}
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.985 }}
          onClick={onOpenHostCamp}
          className="btn-sheen px-4 py-2 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
          Organize a Blood Camp
        </motion.button>
      </div>

      {
    /* Interactive Live Camp Radar Map */
  }
      <div className="bg-[#12161f] border border-[#1e2533] rounded-2xl p-5 relative overflow-hidden">
        <div className="flex items-center justify-between gap-2 mb-3 relative z-10">
          <h2 className="text-xs font-bold tracking-wider uppercase text-white">
            Interactive Regional Drive Pins
          </h2>
          <span className="text-xs text-[#8b95a5]">Click any pin to reserve your slot</span>
        </div>
        <div
    aria-hidden="true"
    className="absolute inset-0 top-10 opacity-20 pointer-events-none"
    style={{
      backgroundImage: "radial-gradient(#4b5563 1px, transparent 1px)",
      backgroundSize: "20px 20px"
    }}
  />
        <div className="relative h-36 w-full">
          {visibleCamps.map((camp, idx) => <motion.button
            key={camp.id}
            type="button"
            whileTap={{ scale: 0.985 }}
            onClick={() => onBookCamp(camp)}
    style={{ top: camp.coordinates.top, left: camp.coordinates.left }}
    className="absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-2 bg-[#06080c] hover:bg-[#e60000] border border-[#2a3345] hover:border-[#e60000] px-3 py-1.5 rounded-lg text-xs font-semibold text-white whitespace-nowrap transition-colors duration-150 cursor-pointer shadow-lg"
  >
              <span className="relative flex items-center justify-center w-2.5 h-2.5" aria-hidden="true">
                <span
    className="absolute inset-0 rounded-full bg-[#ff4747] animate-radar"
    style={{ animationDelay: `${idx * 0.55}s` }}
  />
                <span className="relative w-2 h-2 rounded-full bg-[#ff4747]" />
              </span>
              <span>{camp.city}: {camp.date}</span>
            </motion.button>)}
        </div>
      </div>

      <motion.section
    layout
    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
  >
        <AnimatePresence mode="popLayout">
          {visibleCamps.map((camp, idx) => {
    const remaining = Math.max(0, camp.totalSlots - camp.bookedSlots);
    const fillPct = Math.round(camp.bookedSlots / camp.totalSlots * 100);
    return <motion.article
      key={camp.id}
      layout
      initial={{ opacity: 0, y: 16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.93 }}
      transition={{
        type: "spring",
        stiffness: 320,
        damping: 26,
        delay: idx * 0.05
      }}
      className="card-glow bg-[#12161f] border border-[#1e2533] hover:border-[#e60000]/55 rounded-2xl p-6 flex flex-col justify-between"
    >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div className="w-11 h-11 rounded-xl bg-[#e60000]/12 border border-[#e60000]/30 flex items-center justify-center text-[#e60000]">
                      <Tent className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <span className="text-xs font-semibold text-emerald-400 tabular-nums">
                      {remaining} slots open
                    </span>
                  </div>

                  <h2 className="text-lg font-bold text-white mb-1">{camp.title}</h2>
                  <p className="text-xs text-[#8b95a5] mb-4">{camp.organizer}</p>

                  <div className="space-y-2 text-xs text-[#d1d5db] mb-5">
                    <p className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-[#ff5252] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{camp.address}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-[#ff5252] shrink-0" aria-hidden="true" />
                      <span>{camp.date}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-[#ff5252] shrink-0" aria-hidden="true" />
                      <span>{camp.timeRange}</span>
                    </p>
                  </div>

                  <div className="mb-5">
                    <div className="flex justify-between text-[11px] text-[#8b95a5] mb-1.5 tabular-nums">
                      <span>Registered Donors</span>
                      <span>
                        {camp.bookedSlots} / {camp.totalSlots}
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-[#06080c] border border-[#1e2533] overflow-hidden">
                      <motion.div
      initial={{ width: 0 }}
      animate={{ width: `${fillPct}%` }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="h-full bg-[#e60000] rounded-full"
    />
                    </div>
                  </div>
                </div>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.985 }}
                  disabled={remaining === 0}
                  onClick={() => onBookCamp(camp)}
      className="btn-sheen w-full h-11 rounded-lg bg-[#e60000] hover:bg-[#c40000] disabled:bg-[#2a3345] disabled:text-[#8b95a5] text-white text-sm font-bold transition-colors cursor-pointer"
    >
                  {remaining === 0 ? "Camp Full" : "Reserve Free Slot"}
                </motion.button>
              </motion.article>;
  })}
        </AnimatePresence>
      </motion.section>
    </div>;
}
export {
  CampsView
};
