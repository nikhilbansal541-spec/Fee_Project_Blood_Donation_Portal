import { motion } from "motion/react";
import { ArrowLeft, Droplet, MapPin, Siren } from "lucide-react";
import { HospitalLocatorModule } from "../locator/HospitalLocatorModule";

export function HospitalLocatorView({
  initialCategory = "all",
  onNavigate,
  onRequestAtHospital,
  onBookDonationSlot,
  onEmergencySOS,
  apiKeyAvailable = true
}) {
  return (
    <div className="space-y-6 pb-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-wrap items-center justify-between gap-3 pt-2"
      >
        <button
          type="button"
          onClick={() => onNavigate("home")}
          className="px-3.5 py-2 rounded-lg bg-[#12161f] hover:bg-[#181d29] border border-[#1e2533] text-xs font-semibold text-[#d1d5db] hover:text-white inline-flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          Back to Dashboard
        </button>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="px-2.5 py-1 rounded-md bg-[#12161f] border border-[#1e2533] text-[#8b95a5] inline-flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#ff5252]" aria-hidden="true" />
            Live Google Places &amp; Routes
          </span>
          <button
            type="button"
            onClick={() => onNavigate("donors")}
            className="px-3 py-1.5 rounded-lg bg-[#12161f] hover:bg-[#181d29] border border-[#1e2533] text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Droplet className="w-3.5 h-3.5 text-[#ff5252]" aria-hidden="true" />
            Browse Donors
          </button>
          <button
            type="button"
            onClick={onEmergencySOS}
            className="px-3 py-1.5 rounded-lg bg-[#180b0d] hover:bg-[#e60000] border border-[#e60000]/50 text-[#ff6b6b] hover:text-white font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Siren className="w-3.5 h-3.5" aria-hidden="true" />
            24/7 Helpline
          </button>
        </div>
      </motion.div>

      <HospitalLocatorModule
        initialCategory={initialCategory}
        onRequestAtHospital={onRequestAtHospital}
        onBookDonationSlot={onBookDonationSlot}
        onEmergencySOS={onEmergencySOS}
        apiKeyAvailable={apiKeyAvailable}
      />
    </div>
  );
}
