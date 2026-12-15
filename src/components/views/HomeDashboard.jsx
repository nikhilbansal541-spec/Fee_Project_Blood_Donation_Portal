import { lazy, Suspense, useState } from "react";
import { motion } from "motion/react";
import {
  Activity,
  CheckCircle2,
  ClipboardCheck,
  Command,
  FileText,
  HandHeart,
  HeartHandshake,
  MapPin,
  PhoneCall,
  Search,
  Share2,
  Tent,
  UserPlus,
  Users
} from "lucide-react";
import { AnimatedCounter } from "../AnimatedCounter";
import { BloodBanksSection } from "../BloodBanksSection";
import { BloodCompatibilitySection } from "../BloodCompatibilitySection";
import { BloodComponentExplorer } from "../BloodComponentExplorer";
import { CityDemandRadar } from "../CityDemandRadar";
import { CommunityStoriesSection } from "../CommunityStoriesSection";
import { DonationGallerySection } from "../DonationGallerySection";
import { SpotlightCard } from "../SpotlightCard";
import { HospitalLocatorModule } from "../locator/HospitalLocatorModule";

const HeroBloodDropCanvas = lazy(() =>
  import("../three/HeroBloodDropCanvas").then((m) => ({ default: m.HeroBloodDropCanvas }))
);

const STORY_STEPS = [
  { num: "01", title: "One Donor", desc: "A decision to help someone in need." },
  { num: "02", title: "One Donation", desc: "A single unit carries genuine hope." },
  { num: "03", title: "One Life", desc: "A second chance when minutes matter." },
  { num: "04", title: "Be The Reason", desc: "Someone in your city is waiting." }
];
const heroContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 }
  }
};
const heroItem = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] }
  }
};
const cardGridContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.08 }
  }
};
const cardItem = {
  hidden: { opacity: 0, y: 18, scale: 0.98 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 300, damping: 24 }
  }
};
function HomeDashboard({
  onNavigate,
  onOpenPortalTab,
  onOpenLocator,
  apiKeyAvailable = true,
  onFindDonorsByGroup,
  onSelectCity,
  onRequestBlood,
  onRequestAtHospital,
  onRequestComponent,
  onCopyUrgentAppeal,
  onTrackRequest,
  onRegisterDonor,
  onEmergencySOS,
  onOpenEligibility,
  onOpenSearch,
  onSelectCamp,
  onVolunteerForRequest,
  onFulfillRequest,
  onSubmitFeedback,
  camps,
  donors,
  requests,
  bloodBanks,
  feedbackList,
  galleryImages
}) {
  const [urgencyFilter, setUrgencyFilter] = useState("All");
  const totalDisplayedDonors = 8912 + donors.length;
  const quickActions = [
    {
      title: "Request Blood",
      desc: "Broadcast an urgent request for medical emergencies.",
      icon: FileText,
      action: onRequestBlood
    },
    {
      title: "Find Donors",
      desc: "Filter verified community donors by blood group and city.",
      icon: Users,
      action: () => onNavigate("donors")
    },
    {
      title: "Eligibility Check",
      desc: "Take a 60-second screening check before you donate.",
      icon: ClipboardCheck,
      action: onOpenEligibility
    },
    {
      title: "Donation Camps",
      desc: "View scheduled voluntary drives and reserve a free slot.",
      icon: Tent,
      action: () => onNavigate("camps")
    }
  ];
  const stats = [
    {
      label: "Registered Donors",
      target: totalDisplayedDonors,
      view: "donors"
    },
    {
      label: "Donations",
      target: 12450,
      view: "services"
    },
    {
      label: "Lives Saved",
      target: 300,
      view: "about"
    },
    {
      label: "Active Camps",
      target: 320,
      view: "camps"
    }
  ];
  const urgentRequests = requests.filter((req) => {
    if (urgencyFilter === "Fulfilled") return req.status === "fulfilled";
    if (urgencyFilter === "Critical") return req.urgency === "Critical" && req.status !== "fulfilled";
    if (urgencyFilter === "Urgent") return req.urgency === "Urgent" && req.status !== "fulfilled";
    return true;
  }).slice(0, 6);
  return <div className="space-y-9">
      {
    /* Hero Split */
  }
      <section className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch pt-2">
        {
    /* Floating crimson micro-particles */
  }
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <span
    className="absolute left-[12%] bottom-6 w-1.5 h-1.5 rounded-full bg-[#ff4d4d] animate-particle"
    style={{ animationDelay: "0s" }}
  />
          <span
    className="absolute left-[28%] bottom-2 w-2 h-2 rounded-full bg-[#e60000] animate-particle"
    style={{ animationDelay: "1.8s" }}
  />
          <span
    className="absolute left-[44%] bottom-4 w-1 h-1 rounded-full bg-[#ff7b7b] animate-particle"
    style={{ animationDelay: "3.4s" }}
  />
        </div>

        <motion.div
    variants={heroContainer}
    initial="hidden"
    animate="show"
    className="lg:col-span-6 flex flex-col justify-center relative z-10"
  >
          <motion.p
    variants={heroItem}
    className="text-xs font-bold tracking-wider uppercase text-[#ff5252] mb-3"
  >
            24/7 Emergency Blood Network
          </motion.p>
          <motion.h1
    variants={heroItem}
    className="text-[clamp(2.25rem,4.5vw,3.75rem)] font-extrabold leading-[1.06] tracking-tight text-white mb-4 max-w-xl text-balance"
  >
            Save Blood. <span className="text-crimson-shimmer">Save Lives.</span>
          </motion.h1>
          <motion.p
    variants={heroItem}
    className="text-[15px] sm:text-base text-[#9ca3af] leading-relaxed mb-7 max-w-lg"
  >
            Connecting voluntary blood donors, patients, and healthcare centers across your city.
            Broadcast an emergency request, verify compatibility, or connect with local donors directly.
          </motion.p>

          <motion.div variants={heroItem} className="flex flex-wrap items-center gap-3">
            <motion.button
              type="button"
              whileTap={{ scale: 0.985 }}
              onClick={onRequestBlood}
              className="btn-sheen btn-3d-red crimson-glow-soft px-6 py-3 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer"
            >
              <HeartHandshake className="w-4 h-4 animate-heartbeat" aria-hidden="true" />
              Request Blood
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.985 }}
              onClick={() => onNavigate("donors")}
              className="px-5 py-3 rounded-lg bg-[#12161f] hover:bg-[#181d29] border border-[#252e40] text-white text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
              Find Donors
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.985 }}
              onClick={onEmergencySOS}
              className="px-5 py-3 rounded-lg bg-[#180b0d] hover:bg-[#e60000] border border-[#e60000]/50 text-[#ff6b6b] hover:text-white text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer"
            >
              <PhoneCall className="w-4 h-4" aria-hidden="true" />
              24/7 SOS
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.985 }}
              onClick={onOpenSearch}
              title="Quick Search (Ctrl+K / Cmd+K)"
              className="px-3.5 py-3 rounded-lg bg-[#0c1017] hover:bg-[#181d29] border border-[#1e2533] text-[#9ca3af] hover:text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer"
            >
              <Command className="w-3.5 h-3.5 text-[#ff5252]" aria-hidden="true" />
              <span>Quick Search</span>
              <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono-tabular bg-[#12161f] border border-[#252e40] rounded text-[#9ca3af]">
                Ctrl+K
              </kbd>
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.985 }}
              onClick={() => onOpenPortalTab ? onOpenPortalTab("analytics") : onNavigate("portal")}
              className="px-3.5 py-3 rounded-lg bg-[#0c1017] hover:bg-[#181d29] border border-[#1e2533] hover:border-[#e60000]/55 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer"
            >
              <Activity className="w-3.5 h-3.5 text-[#ff5252]" aria-hidden="true" />
              <span>Portal Hub</span>
            </motion.button>
          </motion.div>
        </motion.div>

        {
    /* Hero Story Card */
  }
        <div className="lg:col-span-6">
          <motion.div
    initial={{ opacity: 0, x: 24, scale: 0.98 }}
    animate={{ opacity: 1, x: 0, scale: 1 }}
    transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
    className="hero-3d-frame h-full bg-[#12161f] border border-[#252e40] hover:border-[#e60000]/55 rounded-2xl overflow-hidden grid grid-cols-1 sm:grid-cols-2 items-stretch transition-colors"
  >
            <div className="bg-[#090c12] p-5 sm:p-6 flex flex-col justify-between gap-4 border-b sm:border-b-0 sm:border-r border-[#1e2533]">
              {STORY_STEPS.map((step, index) => (
                <motion.div
                  key={step.num}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.18 + index * 0.08, duration: 0.35 }}
                  className={`${index !== 0 ? "pt-3 border-t border-[#1a202c]" : ""}`}
                >
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono-tabular text-xs font-bold text-[#e60000]">
                      {step.num}.
                    </span>
                    <h2 className="text-sm font-bold text-white">{step.title}</h2>
                  </div>
                  <p className="text-xs text-[#8b95a5] mt-1">{step.desc}</p>
                </motion.div>
              ))}
            </div>

            <div className="relative min-h-[260px] flex flex-col justify-end p-5 bg-gradient-to-br from-[#1f090d] via-[#10131b] to-[#06080c] overflow-hidden group">
              {(() => {
                const heroSvgFallback = (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 320 260"
                    className="absolute inset-0 w-full h-full opacity-95 pointer-events-none transition-transform duration-500 ease-out group-hover:scale-105"
                    preserveAspectRatio="xMidYMid slice"
                  >
                    <defs>
                      <radialGradient id="storyGlow" cx="55%" cy="35%" r="55%">
                        <stop offset="0%" stopColor="#e60000" stopOpacity="0.48" />
                        <stop offset="100%" stopColor="#06080c" stopOpacity="0" />
                      </radialGradient>
                      <linearGradient id="dropBody" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#ff4d4d" />
                        <stop offset="55%" stopColor="#cc0000" />
                        <stop offset="100%" stopColor="#4d0000" />
                      </linearGradient>
                    </defs>
                    <rect width="320" height="260" fill="url(#storyGlow)" />
                    <g stroke="#2a161b" strokeWidth="1" opacity="0.6">
                      <line x1="0" y1="65" x2="320" y2="65" />
                      <line x1="0" y1="130" x2="320" y2="130" />
                      <line x1="80" y1="0" x2="80" y2="260" />
                      <line x1="160" y1="0" x2="160" y2="260" />
                      <line x1="240" y1="0" x2="240" y2="260" />
                    </g>
                    <path
                      d="M0 132 L78 132 L92 104 L108 156 L124 88 L140 144 L154 132 L320 132"
                      fill="none"
                      stroke="#ff4d4d"
                      strokeWidth="2.5"
                      className="animate-ecg"
                    />
                    <g className="animate-float-drop">
                      <path
                        d="M160 26 C160 26 112 86 112 120 A48 48 0 0 0 208 120 C208 86 160 26 160 26 Z"
                        fill="url(#dropBody)"
                        opacity="0.95"
                      />
                      <path
                        d="M142 102 C136 112 136 126 144 136"
                        fill="none"
                        stroke="#ffffff"
                        strokeOpacity="0.45"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                    </g>
                  </svg>
                );

                return (
                  <Suspense fallback={heroSvgFallback}>
                    <HeroBloodDropCanvas fallback={heroSvgFallback} />
                  </Suspense>
                );
              })()}

              <div className="pointer-events-none relative z-10 mb-auto flex justify-end">
                <span className="text-[10px] font-mono-tabular font-semibold tracking-wide text-[#ff9a9a] bg-[#06080c]/88 border border-[#2a1f24] px-2 py-0.5 rounded-md">
                  3D · Tap to Pulse
                </span>
              </div>

              <div className="relative z-10 bg-[#06080c]/92 border border-[#2a1f24] rounded-xl p-4 text-center shadow-xl">
                <p className="text-base font-extrabold text-white leading-snug mb-3">
                  Small Act. Big Impact.
                </p>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.985 }}
                  onClick={onRegisterDonor}
                  className="btn-sheen btn-3d-red w-full py-2.5 px-4 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors duration-150 cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                  Join as Donor
                </motion.button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {
    /* Row 1: Spotlight Quick Action Cards */
  }
      <motion.section
    aria-label="Quick actions"
    variants={cardGridContainer}
    initial="hidden"
    whileInView="show"
    viewport={{ once: true, amount: 0.15 }}
    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
  >
        {quickActions.map((item) => {
    const Icon = item.icon;
    return <motion.div key={item.title} variants={cardItem}>
              <SpotlightCard
      onClick={item.action}
      className="group h-full bg-[#12161f] hover:bg-[#181d29] border border-[#1e2533] hover:border-[#e60000]/60 rounded-xl p-5 cursor-pointer flex flex-col gap-2"
    >
                <Icon
      className="w-6 h-6 text-[#ff5252] transition-transform duration-200 group-hover:scale-110"
      aria-hidden="true"
    />
                <h3 className="text-base font-bold text-white">{item.title}</h3>
                <p className="text-xs text-[#8b95a5]">{item.desc}</p>
              </SpotlightCard>
            </motion.div>;
  })}
      </motion.section>

      {
    /* Row 2: Impact Metrics & Interactive Radar Camp Map */
  }
      <motion.section
    aria-label="Network overview and camp map"
    variants={cardGridContainer}
    initial="hidden"
    whileInView="show"
    viewport={{ once: true, amount: 0.15 }}
    className="grid grid-cols-2 lg:grid-cols-6 gap-4"
  >
        {stats.map((stat) => <motion.div key={stat.label} variants={cardItem}>
            <SpotlightCard
    onClick={() => onNavigate(stat.view)}
    className="h-full bg-[#12161f] hover:bg-[#181d29] border border-[#1e2533] hover:border-[#e60000]/50 rounded-xl p-5 text-center cursor-pointer flex flex-col justify-center"
  >
              <p className="text-xs font-semibold text-[#8b95a5] mb-1">{stat.label}</p>
              <p className="text-2xl font-extrabold text-white tabular-nums">
                <AnimatedCounter target={stat.target} />
              </p>
            </SpotlightCard>
          </motion.div>)}

        {
    /* Interactive Camp Locations Map with Radar Pings */
  }
        <motion.div
    variants={cardItem}
    className="col-span-2 bg-[#12161f] border border-[#1e2533] rounded-xl p-4 relative min-h-[156px] overflow-hidden"
  >
          <div className="flex items-center justify-between mb-2 relative z-10">
            <h3 className="text-xs font-bold tracking-wider uppercase text-white">
              Camp Locations
            </h3>
            <button
    type="button"
    onClick={() => onNavigate("camps")}
    className="text-xs font-semibold text-[#ff5252] hover:underline cursor-pointer"
  >
              View All
            </button>
          </div>

          <div
    aria-hidden="true"
    className="absolute inset-0 top-9 opacity-25 pointer-events-none"
    style={{
      backgroundImage: "radial-gradient(#4b5563 1px, transparent 1px)",
      backgroundSize: "18px 18px"
    }}
  />

          <div className="relative h-24 w-full">
            {camps.map((camp, idx) => <motion.button
    key={camp.id}
    type="button"
    whileTap={{ scale: 0.985 }}
    onClick={() => onSelectCamp(camp)}
    style={{ top: camp.coordinates.top, left: camp.coordinates.left }}
    className="absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 bg-[#06080c] hover:bg-[#e60000] border border-[#2a3345] hover:border-[#e60000] px-2.5 py-1 rounded-md text-[11px] font-semibold text-white whitespace-nowrap transition-colors duration-150 cursor-pointer shadow-md"
  >
                <span className="relative flex items-center justify-center w-2.5 h-2.5" aria-hidden="true">
                  <span
    className="absolute inset-0 rounded-full bg-[#ff4747] animate-radar"
    style={{ animationDelay: `${idx * 0.55}s` }}
  />
                  <span className="relative w-2 h-2 rounded-full bg-[#ff4747]" />
                </span>
                <span>{camp.countdownLabel}</span>
              </motion.button>)}
          </div>
        </motion.div>
      </motion.section>

      {
    /* Interactive Blood Compatibility & Live Stock Explorer */
  }
      <BloodCompatibilitySection
    donors={donors}
    onFindDonorsByGroup={onFindDonorsByGroup}
  />

      {
    /* Whole Blood vs. Targeted Component Lab Explorer */
  }
      <BloodComponentExplorer onRequestComponent={onRequestComponent} />

      {
    /* Urgent Blood Requests Live Board */
  }
      <section aria-label="Active blood requests" className="space-y-4 pb-2">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-wider uppercase text-[#ff5252] mb-1">
              Active Emergency Dispatch
            </p>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">
              Urgent Requests Near You
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1 bg-[#12161f] border border-[#1e2533] p-1 rounded-xl">
              {["All", "Critical", "Urgent", "Fulfilled"].map((tab) => {
    const active = urgencyFilter === tab;
    return <button
      key={tab}
      type="button"
      onClick={() => setUrgencyFilter(tab)}
      className={`relative px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${active ? "text-white" : "text-[#9ca3af] hover:text-white"}`}
    >
                    {active && <motion.span
      layoutId="urgentFilterTab"
      transition={{ type: "spring", stiffness: 420, damping: 32 }}
      className="absolute inset-0 rounded-lg bg-[#e60000]"
    />}
                    <span className="relative z-10">{tab}</span>
                  </button>;
  })}
            </div>

            <button
    type="button"
    onClick={onTrackRequest}
    className="px-4 py-2 rounded-lg bg-[#12161f] hover:bg-[#181d29] border border-[#1e2533] text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer"
  >
              <MapPin className="w-3.5 h-3.5 text-[#ff5252]" aria-hidden="true" />
              Track All ({requests.length})
            </button>
            <button
    type="button"
    onClick={onRequestBlood}
    className="btn-sheen px-4 py-2 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-xs font-bold text-white cursor-pointer"
  >
              + Post Request
            </button>
          </div>
        </div>

        {urgentRequests.length === 0 ? <div className="bg-[#12161f] border border-[#1e2533] rounded-2xl p-8 text-center">
            <p className="text-sm font-bold text-white mb-1">
              No requests in &ldquo;{urgencyFilter}&rdquo; filter
            </p>
            <p className="text-xs text-[#8b95a5]">
              Switch back to All to inspect active broadcasts across the city.
            </p>
          </div> : <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {urgentRequests.map((req) => {
    const isFulfilled = req.status === "fulfilled";
    return <SpotlightCard
      key={req.id}
      className="bg-[#12161f] border border-[#1e2533] hover:border-[#e60000]/55 rounded-2xl p-5 flex flex-col justify-between"
    >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="font-mono-tabular text-xs font-bold text-[#ff5252]">
                        {req.id} · {req.urgency}
                      </span>
                      <span className="blood-badge-glow font-mono-tabular text-sm font-extrabold text-white bg-[#e60000] px-2.5 py-0.5 rounded-md">
                        {req.bloodGroup}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-white mb-1">
                      {req.patientName}
                    </h3>
                    <p className="text-xs text-[#9ca3af] mb-1">
                      {req.hospital}, {req.city}
                    </p>
                    <p className="text-xs text-[#8b95a5] tabular-nums mb-4">
                      {req.component ?? "Whole Blood"} · {req.units} unit{req.units > 1 ? "s" : ""} · {req.matchedDonorsCount} responding · {req.timestamp}
                    </p>
                  </div>

                  {isFulfilled ? <div className="pt-3 border-t border-[#1e2533] flex items-center justify-between gap-2 text-xs font-bold text-emerald-400">
                      <span className="inline-flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        Request Fulfilled
                      </span>
                    </div> : <div className="pt-3 border-t border-[#1e2533] flex items-center gap-2">
                      <button
      type="button"
      onClick={() => onVolunteerForRequest(req.id)}
      className="btn-sheen flex-1 h-9 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
    >
                        <HandHeart className="w-3.5 h-3.5" aria-hidden="true" />
                        Volunteer
                      </button>
                      <button
      type="button"
      onClick={() => onCopyUrgentAppeal(req)}
      title="Copy SOS Appeal to Share"
      aria-label={`Share appeal for ${req.patientName}`}
      className="h-9 px-2.5 rounded-lg bg-[#090c12] hover:bg-[#181d29] border border-[#1e2533] text-xs font-semibold text-[#d1d5db] inline-flex items-center gap-1 cursor-pointer"
    >
                        <Share2 className="w-3.5 h-3.5 text-[#ff5252]" aria-hidden="true" />
                      </button>
                      <button
      type="button"
      onClick={() => onFulfillRequest(req.id)}
      className="h-9 px-3 rounded-lg bg-[#090c12] hover:bg-[#181d29] border border-[#1e2533] text-xs font-semibold text-[#d1d5db] cursor-pointer"
    >
                        Done
                      </button>
                    </div>}
                </SpotlightCard>;
  })}
          </div>}
      </section>

      {
    /* Regional City Readiness Radar */
  }
      <CityDemandRadar
    donors={donors}
    requests={requests}
    camps={camps}
    onSelectCity={onSelectCity}
  />

      {
    /* Live Google Maps Hospital & Blood Bank Locator */
  }
      <HospitalLocatorModule
    compactIntro
    onRequestAtHospital={onRequestAtHospital}
    onBookDonationSlot={() => onOpenPortalTab ? onOpenPortalTab("appointments") : onNavigate("portal")}
    onEmergencySOS={onEmergencySOS}
    apiKeyAvailable={apiKeyAvailable}
  />

      {
    /* Regional Verified Blood Banks Directory */
  }
      <BloodBanksSection
    bloodBanks={bloodBanks}
    donors={donors}
    onRequestAtHospital={onRequestAtHospital}
    onBookAtBank={() => onOpenPortalTab ? onOpenPortalTab("appointments") : onNavigate("portal")}
  />

      {
    /* Community Impact Stories & Verified Reviews */
  }
      <CommunityStoriesSection
    feedbackList={feedbackList}
    onSubmitFeedback={onSubmitFeedback}
  />

      {
    /* Field Operations & Community Photo Gallery */
  }
      <DonationGallerySection photos={galleryImages} />
    </div>;
}
export {
  HomeDashboard
};
