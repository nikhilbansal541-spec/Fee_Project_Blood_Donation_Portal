import { motion } from "motion/react";
import {
  Activity,
  ArrowRight,
  CalendarCheck,
  ClipboardCheck,
  Droplet,
  HeartPulse,
  MapPin,
  Package,
  Route,
  Search,
  ShieldCheck,
  Tent,
  Truck,
  UserPlus,
  Zap
} from "lucide-react";
import { BloodJourneySection } from "../BloodJourneySection";
import { BloodMatrixGrid } from "../BloodMatrixGrid";
import { CareAndRecoverySection } from "../CareAndRecoverySection";
import { MythsFactsSection } from "../MythsFactsSection";
import { SpotlightCard } from "../SpotlightCard";
const gridVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 }
  }
};
const cardVariants = {
  hidden: { opacity: 0, y: 18, scale: 0.98 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 300, damping: 24 }
  }
};
function ServicesView({
  donors,
  onNavigate,
  onOpenPortalTab,
  onOpenLocator,
  onFindDonorsByGroup,
  onRequestBlood,
  onTrackRequest,
  onRegisterDonor,
  onEmergencySOS,
  onOpenEligibility
}) {
  const services = [
    {
      id: "locator",
      title: "Hospital & Blood Bank Locator",
      desc: "Explore nearby hospitals, blood banks, trauma centers, and donation hubs on an interactive Google Map with directions.",
      cta: "Open Live Map",
      icon: MapPin,
      action: () => onOpenLocator ? onOpenLocator("all") : onNavigate("locator")
    },
    {
      id: "request",
      title: "Request Blood",
      desc: "Send an emergency request and notify verified donors and hospitals in your city without delay.",
      cta: "Create Request",
      icon: Droplet,
      action: onRequestBlood
    },
    {
      id: "find",
      title: "Find Donors",
      desc: "Connect with compatible, active donors filtered by blood type, city, area, and verification.",
      cta: "Browse Donors",
      icon: Search,
      action: () => onNavigate("donors")
    },
    {
      id: "track",
      title: "Track Requests",
      desc: "Stay updated on request progress, smart donor matches, and verification status.",
      cta: "Open Tracker",
      icon: Route,
      action: onTrackRequest
    },
    {
      id: "appointments",
      title: "Book Appointment",
      desc: "Reserve a scheduled donation slot at a verified blood bank and earn a verified certificate.",
      cta: "Book Slot",
      icon: CalendarCheck,
      action: () => onOpenPortalTab ? onOpenPortalTab("appointments") : onNavigate("portal")
    },
    {
      id: "inventory",
      title: "Blood Bank Inventory",
      desc: "Inspect component-wise units, expiry tracking, low-stock alerts, and batch verification.",
      cta: "Open Inventory",
      icon: Package,
      action: () => onOpenPortalTab ? onOpenPortalTab("inventory") : onNavigate("portal")
    },
    {
      id: "analytics",
      title: "Analytics & Admin Hub",
      desc: "Explore monthly donation trends, smart donor matching, audit logs, and CSV exports.",
      cta: "Open Hub",
      icon: Activity,
      action: () => onOpenPortalTab ? onOpenPortalTab("analytics") : onNavigate("portal")
    },
    {
      id: "eligibility",
      title: "Eligibility Check",
      desc: "Complete a 60-second screening check with 90-day next review date guidance.",
      cta: "Start Check",
      icon: ClipboardCheck,
      action: onOpenEligibility
    },
    {
      id: "camps",
      title: "Donation Camps",
      desc: "Discover upcoming voluntary donation drives and reserve a free health screening slot.",
      cta: "View Camps",
      icon: Tent,
      action: () => onNavigate("camps")
    },
    {
      id: "sos",
      title: "Emergency Support",
      desc: "24/7 dedicated hospital hotline for acute trauma, emergency surgeries, and blood bank coordination.",
      cta: "24/7 Hotline",
      icon: Truck,
      action: onEmergencySOS
    }
  ];
  return <div className="space-y-12 pb-6">
      <motion.section
    initial={{ opacity: 0, y: 14 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
    className="text-center pt-4"
  >
        <p className="text-xs font-bold tracking-wider uppercase text-[#ff5252] mb-2">
          Our Services
        </p>
        <h1 className="text-[clamp(2rem,4.5vw,3.5rem)] font-extrabold tracking-tight text-white mb-3">
          How We Can <span className="text-crimson-shimmer">Help.</span>
        </h1>
        <p className="text-sm sm:text-base text-[#8b95a5] max-w-xl mx-auto leading-relaxed">
          Whether you are ready to donate, book an appointment, manage hospital inventory, or find urgent support, BloodCare gives you a clear place to begin.
        </p>
      </motion.section>

      <motion.section
    variants={gridVariants}
    initial="hidden"
    animate="show"
    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
  >
        {services.map((service) => {
    const Icon = service.icon;
    return <motion.div key={service.id} variants={cardVariants}>
              <SpotlightCard
      onClick={service.action}
      className="group h-full bg-[#12161f] hover:bg-[#181d29] border border-[#1e2533] hover:border-[#e60000]/65 rounded-2xl p-7 text-left flex flex-col justify-between cursor-pointer"
    >
                <div>
                  <div className="w-12 h-12 rounded-xl bg-[#e60000]/12 border border-[#e60000]/30 flex items-center justify-center text-[#e60000] mb-5 transition-transform duration-200 group-hover:scale-110">
                    <Icon className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <h2 className="text-lg font-extrabold text-white mb-2">{service.title}</h2>
                  <p className="text-sm text-[#8b95a5] leading-relaxed">{service.desc}</p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-[#ff5252]">
                  {service.cta}
                  <ArrowRight
      className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1.5"
      aria-hidden="true"
    />
                </span>
              </SpotlightCard>
            </motion.div>;
  })}
      </motion.section>

      <motion.section
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.2 }}
    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
    className="bg-[#12161f]/60 border border-[#1e2533] rounded-2xl p-7 sm:p-10 text-center"
  >
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-2">
          Why Choose BloodCare?
        </h2>
        <p className="text-sm text-[#8b95a5] mb-8">
          Making blood donation and emergency blood requests simple for everyone.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-left">
          <SpotlightCard className="bg-[#12161f] border border-[#1e2533] hover:border-[#e60000]/50 rounded-xl p-6">
            <Zap className="w-7 h-7 text-[#e60000] mb-3" aria-hidden="true" />
            <h3 className="text-base font-bold text-white mb-1.5">Quick &amp; Simple</h3>
            <p className="text-sm text-[#8b95a5] leading-relaxed">
              Find compatible donors and broadcast urgent blood requests in under a minute.
            </p>
          </SpotlightCard>

          <SpotlightCard className="bg-[#12161f] border border-[#1e2533] hover:border-[#e60000]/50 rounded-xl p-6">
            <ShieldCheck className="w-7 h-7 text-[#e60000] mb-3" aria-hidden="true" />
            <h3 className="text-base font-bold text-white mb-1.5">Trusted Community</h3>
            <p className="text-sm text-[#8b95a5] leading-relaxed">
              Direct verification of blood groups and voluntary donors reduces delays and confusion.
            </p>
          </SpotlightCard>

          <SpotlightCard className="bg-[#12161f] border border-[#1e2533] hover:border-[#e60000]/50 rounded-xl p-6">
            <HeartPulse className="w-7 h-7 text-[#e60000] mb-3" aria-hidden="true" />
            <h3 className="text-base font-bold text-white mb-1.5">Save Lives</h3>
            <p className="text-sm text-[#8b95a5] leading-relaxed">
              Every single blood donation can support up to three patients in critical recovery.
            </p>
          </SpotlightCard>
        </div>
      </motion.section>

      <BloodJourneySection />

      <BloodMatrixGrid
    donors={donors}
    onFindDonorsByGroup={onFindDonorsByGroup}
  />

      <CareAndRecoverySection />

      <MythsFactsSection />

      <motion.section
    initial={{ opacity: 0, y: 16 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.25 }}
    transition={{ duration: 0.45 }}
    className="rounded-2xl border border-[#e60000]/35 bg-gradient-to-r from-[#e60000]/18 via-[#12161f] to-[#12161f] p-7 sm:p-9 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6"
  >
        <div>
          <p className="text-xs font-bold tracking-wider uppercase text-[#ff5252] mb-1">
            Ready to Help?
          </p>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white mb-1">
            One donation can change everything.
          </h2>
          <p className="text-sm text-[#8b95a5]">
            Register today and be the reason someone gets another tomorrow.
          </p>
        </div>
        <motion.button
          type="button"
          whileTap={{ scale: 0.985 }}
          onClick={onRegisterDonor}
          className="btn-sheen px-6 py-3 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-2"
        >
          <UserPlus className="w-4 h-4" aria-hidden="true" />
          Register as a Donor
        </motion.button>
      </motion.section>
    </div>;
}
export {
  ServicesView
};
