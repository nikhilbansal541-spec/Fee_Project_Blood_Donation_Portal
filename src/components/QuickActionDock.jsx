import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Activity,
  ChevronDown,
  ClipboardCheck,
  Droplet,
  Home,
  Images,
  Search,
  Siren,
  Tent,
  Users
} from "lucide-react";
function QuickActionDock({
  currentView,
  unreadNotifications = 0,
  onNavigate,
  onOpenSearch,
  onRequestBlood,
  onOpenEligibility,
  onEmergencySOS
}) {
  const [collapsed, setCollapsed] = useState(false);
  const items = [
    {
      id: "home",
      label: "Home",
      icon: Home,
      active: currentView === "home",
      onClick: () => onNavigate("home")
    },
    {
      id: "donors",
      label: "Donors",
      icon: Users,
      active: currentView === "donors",
      onClick: () => onNavigate("donors")
    },
    {
      id: "camps",
      label: "Camps",
      icon: Tent,
      active: currentView === "camps",
      onClick: () => onNavigate("camps")
    },
    {
      id: "gallery",
      label: "Gallery",
      icon: Images,
      active: currentView === "gallery",
      onClick: () => onNavigate("gallery")
    },
    {
      id: "portal",
      label: "Portal Hub",
      icon: Activity,
      active: currentView === "portal",
      badge: unreadNotifications,
      onClick: () => onNavigate("portal")
    },
    {
      id: "eligibility",
      label: "Eligibility",
      icon: ClipboardCheck,
      active: false,
      onClick: onOpenEligibility
    },
    {
      id: "search",
      label: "Search",
      icon: Search,
      active: false,
      onClick: onOpenSearch
    }
  ];
  return <div className="hidden md:flex fixed bottom-5 left-1/2 -translate-x-1/2 z-30 items-center justify-center pointer-events-none">
      <AnimatePresence mode="wait">
        {collapsed ? <motion.button
    key="dock-expand"
    type="button"
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: 12 }}
    whileHover={{ scale: 1.05 }}
    whileTap={{ scale: 0.96 }}
    onClick={() => setCollapsed(false)}
    className="pointer-events-auto px-4 py-2 rounded-full bg-[#12161f]/95 border border-[#252e40] hover:border-[#e60000]/60 text-xs font-bold text-[#d1d5db] hover:text-white shadow-[0_14px_36px_rgba(0,0,0,0.65)] backdrop-blur-xl cursor-pointer inline-flex items-center gap-2"
  >
            <Droplet className="w-3.5 h-3.5 text-[#e60000] fill-[#e60000]" aria-hidden="true" />
            Quick Dock
          </motion.button> : <motion.nav
    key="dock-bar"
    aria-label="Quick app bar"
    initial={{ opacity: 0, y: 20, scale: 0.96 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    exit={{ opacity: 0, y: 16, scale: 0.96 }}
    transition={{ type: "spring", stiffness: 360, damping: 28 }}
    className="pointer-events-auto flex items-center gap-1 lg:gap-1.5 px-2 lg:px-2.5 py-2 rounded-2xl bg-[#0c1018]/92 border border-[#252e40] shadow-[0_20px_50px_rgba(0,0,0,0.75)] backdrop-blur-xl max-w-[96vw]"
  >
            {items.map((item) => {
    const Icon = item.icon;
    return <motion.button
      key={item.id}
      type="button"
      whileHover={{ y: -3, scale: 1.04 }}
      whileTap={{ scale: 0.95 }}
      onClick={item.onClick}
      className={`relative px-2.5 lg:px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${item.active ? "bg-[#e60000]/18 text-white border border-[#e60000]/45" : "text-[#9ca3af] hover:text-white hover:bg-[#181d29]"}`}
    >
                  <Icon
      className={`w-3.5 h-3.5 ${item.active ? "text-[#ff5252]" : ""}`}
      aria-hidden="true"
    />
                  <span>{item.label}</span>
                  {typeof item.badge === "number" && item.badge > 0 && <span className="font-mono-tabular text-[10px] font-extrabold px-1.5 rounded bg-[#e60000] text-white">
                      {item.badge}
                    </span>}
                </motion.button>;
  })}

            <span className="h-5 w-[1px] bg-[#1e2533] mx-0.5" aria-hidden="true" />

            <motion.button
    type="button"
    whileHover={{ y: -3, scale: 1.04 }}
    whileTap={{ scale: 0.95 }}
    onClick={onRequestBlood}
    className="btn-sheen px-3.5 py-2 rounded-xl bg-[#e60000] hover:bg-[#c40000] text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer shadow-[0_6px_18px_rgba(230,0,0,0.4)]"
  >
              <Droplet className="w-3.5 h-3.5 fill-white" aria-hidden="true" />
              Request Blood
            </motion.button>

            <motion.button
    type="button"
    whileHover={{ y: -3, scale: 1.04 }}
    whileTap={{ scale: 0.95 }}
    onClick={onEmergencySOS}
    className="px-3 py-2 rounded-xl bg-[#180b0d] hover:bg-[#e60000] border border-[#e60000]/45 text-[#ff6b6b] hover:text-white text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
  >
              <Siren className="w-3.5 h-3.5" aria-hidden="true" />
              SOS
            </motion.button>

            <button
    type="button"
    title="Minimize Quick Dock"
    aria-label="Minimize Quick Dock"
    onClick={() => setCollapsed(true)}
    className="w-7 h-8 rounded-lg flex items-center justify-center text-[#6b7280] hover:text-white hover:bg-[#181d29] cursor-pointer"
  >
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </motion.nav>}
      </AnimatePresence>
    </div>;
}
export {
  QuickActionDock
};
