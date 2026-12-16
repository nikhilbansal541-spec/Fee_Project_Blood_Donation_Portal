import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Droplet,
  Home,
  Images,
  LayoutGrid,
  MapPin,
  Search,
  Siren,
  Tent,
  Users,
  X
} from "lucide-react";

function QuickActionDock({
  currentView,
  unreadNotifications = 0,
  onNavigate,
  onOpenLocator,
  onOpenSearch,
  onRequestBlood,
  onOpenEligibility,
  onEmergencySOS
}) {
  const [desktopOpen, setDesktopOpen] = useState(false);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  useEffect(() => {
    if (!desktopOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setDesktopOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [desktopOpen]);

  const navItems = [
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
    }
  ];

  const toolItems = [
    {
      id: "locator",
      label: "Hospital & Blood Bank Map",
      icon: MapPin,
      onClick: () => (onOpenLocator ? onOpenLocator("all") : onNavigate("locator"))
    },
    {
      id: "eligibility",
      label: "Eligibility Check",
      icon: ClipboardCheck,
      onClick: onOpenEligibility
    },
    {
      id: "search",
      label: "Quick Search",
      shortcut: "Ctrl+K",
      icon: Search,
      onClick: onOpenSearch
    }
  ];

  const mobileSecondaryItems = [
    {
      id: "locator",
      label: "Hospital Map",
      icon: MapPin,
      active: currentView === "locator",
      onClick: () => (onOpenLocator ? onOpenLocator("all") : onNavigate("locator"))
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

  const isMoreActive = currentView === "camps" || currentView === "gallery" || currentView === "locator";

  const handleDesktopAction = (action, keepOpen = false) => {
    if (!keepOpen) setDesktopOpen(false);
    action();
  };

  const handleMobileAction = (action) => {
    setMobileSheetOpen(false);
    action();
  };

  return (
    <>
      {/* Desktop / Laptop Edge Handle + Sliding Quick Dock Window */}
      <div className="hidden md:block print:hidden">
        {/* Right-edge trigger tab when sliding window is closed */}
        <AnimatePresence>
          {!desktopOpen && (
            <motion.button
              key="desktop-dock-handle"
              type="button"
              aria-label="Open Quick Dock sliding window"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 24 }}
              whileTap={{ scale: 0.985 }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
              onClick={() => setDesktopOpen(true)}
              className="fixed right-0 top-1/2 -translate-y-1/2 z-40 group flex flex-col items-center gap-2.5 px-2.5 py-4 rounded-l-2xl border border-r-0 border-[var(--border-strong)] hover:border-[#e60000]/70 bg-[var(--bg-drawer)] backdrop-blur-xl shadow-[-8px_12px_28px_rgba(0,0,0,0.16)] dark:shadow-[-10px_14px_34px_rgba(0,0,0,0.72),inset_1px_1px_0_rgba(255,255,255,0.08)] cursor-pointer"
            >
              <ChevronLeft
                className="w-4 h-4 text-[#ff5252] transition-transform duration-200 group-hover:-translate-x-0.5"
                aria-hidden="true"
              />
              <Droplet
                className="w-4 h-4 text-[#e60000] fill-[#e60000] drop-shadow-[0_0_8px_rgba(230,0,0,0.75)]"
                aria-hidden="true"
              />
              <span
                className="text-[11px] font-bold tracking-wider uppercase text-[var(--text-body)] group-hover:text-[var(--text-main)] whitespace-nowrap"
                style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
              >
                Quick Dock
              </span>
              {unreadNotifications > 0 && (
                <span className="font-mono-tabular min-w-[20px] h-5 px-1 rounded-full bg-[#e60000] text-white text-[10px] font-extrabold flex items-center justify-center shadow-[0_0_12px_rgba(230,0,0,0.65)]">
                  {unreadNotifications}
                </span>
              )}
            </motion.button>
          )}
        </AnimatePresence>

        {/* Sliding Window Drawer */}
        <AnimatePresence>
          {desktopOpen && (
            <div className="fixed inset-0 z-40 pointer-events-none">
              <motion.button
                type="button"
                aria-label="Close Quick Dock sliding window"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setDesktopOpen(false)}
                className="pointer-events-auto fixed inset-0 bg-black/30 backdrop-blur-[1px]"
              />

              <motion.aside
                key="desktop-dock-window"
                role="dialog"
                aria-label="Quick Dock sliding window"
                initial={{ x: "105%", opacity: 0.4 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: "105%", opacity: 0.4 }}
                transition={{ type: "spring", stiffness: 330, damping: 30 }}
                className="pointer-events-auto fixed right-0 top-1/2 -translate-y-1/2 w-[308px] max-h-[86vh] overflow-y-auto rounded-l-3xl border border-r-0 border-[var(--border-strong)] bg-[var(--bg-drawer)] backdrop-blur-2xl shadow-[-18px_18px_48px_rgba(0,0,0,0.22)] dark:shadow-[-26px_22px_65px_rgba(0,0,0,0.86),inset_1px_1px_0_rgba(255,255,255,0.09)] p-4 flex flex-col gap-3.5"
              >
                {/* Sliding Window Header */}
                <div className="flex items-center justify-between pb-2.5 border-b border-[var(--border-color)]">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-[#e60000]/15 border border-[#e60000]/40 flex items-center justify-center">
                      <Droplet className="w-4 h-4 text-[#e60000] fill-[#e60000]" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-sm font-extrabold text-[var(--text-main)] leading-tight">Quick Dock</p>
                      <p className="text-[11px] text-[var(--text-secondary)]">Instant Navigation &amp; SOS</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="Slide Quick Dock closed"
                    onClick={() => setDesktopOpen(false)}
                    className="w-8 h-8 rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] hover:border-[#e60000]/55 text-[var(--text-secondary)] hover:text-[var(--text-main)] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                {/* Primary Pages */}
                <nav aria-label="Quick navigation" className="grid grid-cols-2 gap-2">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <motion.button
                        key={item.id}
                        type="button"
                        whileTap={{ scale: 0.985 }}
                        onClick={() => handleDesktopAction(item.onClick)}
                        className={`relative px-3 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
                          item.id === "portal" ? "col-span-2 justify-between" : ""
                        } ${
                          item.active
                            ? "bg-[#e60000]/15 border-[#e60000]/55 text-[var(--text-main)]"
                            : "bg-[var(--bg-secondary)] border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-main)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-card-hover)]"
                        }`}
                      >
                        <span className="inline-flex items-center gap-2 min-w-0">
                          <Icon
                            className={`w-4 h-4 shrink-0 ${item.active ? "text-[#ff5252]" : ""}`}
                            aria-hidden="true"
                          />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {typeof item.badge === "number" && item.badge > 0 && (
                          <span className="font-mono-tabular text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-[#e60000] text-white shrink-0">
                            {item.badge}
                          </span>
                        )}
                      </motion.button>
                    );
                  })}
                </nav>

                {/* Quick Tools */}
                <div className="space-y-1.5 pt-1 border-t border-[#1e2533]">
                  {toolItems.map((tool) => {
                    const Icon = tool.icon;
                    return (
                      <motion.button
                        key={tool.id}
                        type="button"
                        whileTap={{ scale: 0.985 }}
                        onClick={() => handleDesktopAction(tool.onClick)}
                        className="w-full px-3 py-2.5 rounded-xl bg-[var(--bg-secondary)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-color)] hover:border-[var(--border-strong)] text-xs font-semibold text-[var(--text-body)] hover:text-[var(--text-main)] flex items-center justify-between transition-colors cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-2">
                          <Icon className="w-4 h-4 text-[#ff5252]" aria-hidden="true" />
                          <span>{tool.label}</span>
                        </span>
                        {tool.shortcut && (
                          <kbd className="px-1.5 py-0.5 text-[10px] font-mono-tabular bg-[var(--bg-card)] border border-[var(--border-strong)] rounded text-[var(--text-secondary)]">
                            {tool.shortcut}
                          </kbd>
                        )}
                      </motion.button>
                    );
                  })}
                </div>

                {/* Urgent Actions */}
                <div className="space-y-2 pt-1 border-t border-[#1e2533]">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.985 }}
                    onClick={() => handleDesktopAction(onRequestBlood)}
                    className="btn-sheen btn-3d-red w-full px-4 py-2.5 rounded-xl bg-[#e60000] hover:bg-[#c40000] text-white text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Droplet className="w-4 h-4 fill-white" aria-hidden="true" />
                    <span>Request Blood</span>
                  </motion.button>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.985 }}
                    onClick={() => handleDesktopAction(onEmergencySOS)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#180b0d] hover:bg-[#e60000] border border-[#e60000]/50 text-[#ff6b6b] hover:text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
                  >
                    <Siren className="w-4 h-4" aria-hidden="true" />
                    <span>24/7 Emergency SOS</span>
                  </motion.button>
                </div>
              </motion.aside>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile Quick Actions Sheet */}
      <AnimatePresence>
        {mobileSheetOpen && (
          <div className="md:hidden fixed inset-0 z-30 print:hidden">
            <motion.button
              type="button"
              aria-label="Close Quick Dock drawer"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setMobileSheetOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            />
            <motion.div
              role="dialog"
              aria-label="Quick Dock actions"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              transition={{ type: "spring", stiffness: 380, damping: 32 }}
              className="fixed left-3 right-3 bottom-[68px] z-40 rounded-3xl bg-[var(--bg-drawer)] border border-[var(--border-strong)] p-4 shadow-[0_-12px_40px_rgba(0,0,0,0.22)] dark:shadow-[0_-12px_40px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Droplet className="w-4 h-4 text-[#e60000] fill-[#e60000]" aria-hidden="true" />
                  <span className="text-xs font-bold text-[var(--text-main)] tracking-tight">Quick Dock</span>
                </div>
                <button
                  type="button"
                  aria-label="Close Quick Dock"
                  onClick={() => setMobileSheetOpen(false)}
                  className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center rounded-xl text-[#8b95a5] hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5 mb-3">
                {mobileSecondaryItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleMobileAction(item.onClick)}
                      className={`min-h-[46px] px-3 py-2.5 rounded-2xl border text-xs font-semibold flex items-center gap-2.5 transition-colors cursor-pointer active:scale-[0.985] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] ${
                        item.active
                          ? "bg-[#e60000]/18 border-[#e60000]/50 text-white"
                          : "bg-[#12161f] border-[#1e2533] text-[#d1d5db] hover:text-white hover:border-[#2a3345]"
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 shrink-0 ${item.active ? "text-[#ff5252]" : "text-[#9ca3af]"}`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => handleMobileAction(onEmergencySOS)}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#180b0d] hover:bg-[#e60000] border border-[#e60000]/50 text-[#ff6b6b] hover:text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer active:scale-[0.985]"
              >
                <Siren className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Emergency SOS Helpline</span>
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile Fixed Bottom Tab Bar */}
      <nav
        aria-label="Mobile quick dock"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-[var(--border-color)] bg-[var(--bg-nav-scrolled)] backdrop-blur-xl shadow-[0_-8px_24px_rgba(0,0,0,0.12)] dark:shadow-[0_-10px_32px_rgba(0,0,0,0.7)] pb-[env(safe-area-inset-bottom)] print:hidden"
      >
        <div className="grid grid-cols-5 items-center h-[58px] px-1">
          <button
            type="button"
            onClick={() => handleMobileAction(() => onNavigate("home"))}
            className={`relative min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer active:scale-[0.985] ${
              currentView === "home" ? "text-white" : "text-[#8b95a5] hover:text-white"
            }`}
          >
            <Home
              className={`w-5 h-5 ${currentView === "home" ? "text-[#ff5252]" : ""}`}
              aria-hidden="true"
            />
            <span className="text-[10px] font-semibold tracking-tight whitespace-nowrap">
              Home
            </span>
            {currentView === "home" && (
              <span
                aria-hidden="true"
                className="absolute top-1 w-4 h-0.5 rounded-full bg-[#e60000]"
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => handleMobileAction(() => onNavigate("donors"))}
            className={`relative min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer active:scale-[0.985] ${
              currentView === "donors" ? "text-white" : "text-[#8b95a5] hover:text-white"
            }`}
          >
            <Users
              className={`w-5 h-5 ${currentView === "donors" ? "text-[#ff5252]" : ""}`}
              aria-hidden="true"
            />
            <span className="text-[10px] font-semibold tracking-tight whitespace-nowrap">
              Donors
            </span>
            {currentView === "donors" && (
              <span
                aria-hidden="true"
                className="absolute top-1 w-4 h-0.5 rounded-full bg-[#e60000]"
              />
            )}
          </button>

          <div className="flex items-center justify-center">
            <button
              type="button"
              onClick={() => handleMobileAction(onRequestBlood)}
              className="btn-sheen btn-3d-red min-h-[44px] px-3 py-1.5 rounded-xl bg-[#e60000] hover:bg-[#c40000] text-white flex flex-col items-center justify-center gap-0.5 cursor-pointer active:scale-[0.985]"
            >
              <Droplet className="w-4 h-4 fill-white" aria-hidden="true" />
              <span className="text-[10px] font-bold tracking-tight whitespace-nowrap">
                Request
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => handleMobileAction(() => onNavigate("portal"))}
            className={`relative min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer active:scale-[0.985] ${
              currentView === "portal" ? "text-white" : "text-[#8b95a5] hover:text-white"
            }`}
          >
            <div className="relative">
              <Activity
                className={`w-5 h-5 ${currentView === "portal" ? "text-[#ff5252]" : ""}`}
                aria-hidden="true"
              />
              {unreadNotifications > 0 && (
                <span className="font-mono-tabular absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#e60000] text-white text-[9px] font-extrabold flex items-center justify-center leading-none">
                  {unreadNotifications}
                </span>
              )}
            </div>
            <span className="text-[10px] font-semibold tracking-tight whitespace-nowrap">
              Portal
            </span>
            {currentView === "portal" && (
              <span
                aria-hidden="true"
                className="absolute top-1 w-4 h-0.5 rounded-full bg-[#e60000]"
              />
            )}
          </button>

          <button
            type="button"
            aria-expanded={mobileSheetOpen}
            onClick={() => setMobileSheetOpen((prev) => !prev)}
            className={`relative min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer active:scale-[0.985] ${
              mobileSheetOpen || isMoreActive ? "text-white" : "text-[#8b95a5] hover:text-white"
            }`}
          >
            <LayoutGrid
              className={`w-5 h-5 ${mobileSheetOpen || isMoreActive ? "text-[#ff5252]" : ""}`}
              aria-hidden="true"
            />
            <span className="text-[10px] font-semibold tracking-tight whitespace-nowrap">
              More
            </span>
            {(mobileSheetOpen || isMoreActive) && (
              <span
                aria-hidden="true"
                className="absolute top-1 w-4 h-0.5 rounded-full bg-[#e60000]"
              />
            )}
          </button>
        </div>
      </nav>
    </>
  );
}

export { QuickActionDock };
