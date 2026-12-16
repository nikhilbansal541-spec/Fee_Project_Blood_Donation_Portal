import { useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll } from "motion/react";
import { Droplet, LogOut, Menu, Moon, Sun, User as UserIcon, X } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
const NAV_ITEMS = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "services", label: "Services" },
  { id: "donors", label: "Donors" },
  { id: "contact", label: "Contact" }
];
function Navbar({
  currentView,
  onNavigate,
  onOpenLogin,
  user,
  onLogout
}) {
  const { theme, toggleTheme } = useTheme();
  const isLight = theme === "light";
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { scrollY } = useScroll();
  useEffect(() => {
    return scrollY.on("change", (latest) => {
      setIsScrolled(latest > 16);
    });
  }, [scrollY]);
  const handleNav = (view) => {
    onNavigate(view);
    setMobileMenuOpen(false);
  };
  const nextThemeLabel = isLight ? "Switch to Dark Mode" : "Switch to Light Mode";
  return <header
    className={`sticky top-0 z-50 w-full border-b backdrop-blur-md transition-colors duration-200 ${
      isScrolled
        ? "border-[#e60000]/30 bg-[var(--bg-nav-scrolled)] shadow-[0_10px_36px_rgba(0,0,0,0.14)] dark:shadow-[0_10px_36px_rgba(0,0,0,0.55)]"
        : "border-[var(--border-color)] bg-[var(--bg-nav)]"
    }`}
  >
      <div
    aria-hidden="true"
    className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#e60000]/75 to-transparent"
  />
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 h-[70px] flex items-center justify-between gap-4 sm:gap-8">
        {
    /* Zone 1: Brand wordmark */
  }
        <motion.button
          type="button"
          whileTap={{ scale: 0.985 }}
          onClick={() => handleNav("home")}
          className="flex items-center gap-2.5 text-xl font-extrabold tracking-tight text-[var(--text-main)] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#e60000] rounded-md px-1"
        >
          <Droplet
    className="w-5 h-5 text-[#e60000] fill-[#e60000] drop-shadow-[0_0_8px_rgba(230,0,0,0.75)] animate-heartbeat"
    aria-hidden="true"
  />
          <span>BloodCare</span>
        </motion.button>

        {
    /* Zone 2: Single-line navigation links with shared layoutId underline */
  }
        <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
    const isActive = currentView === item.id;
    return <button
      key={item.id}
      type="button"
      onClick={() => handleNav(item.id)}
      className={`group relative py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#e60000] ${isActive ? "text-[var(--text-main)]" : "text-[var(--text-secondary)] hover:text-[var(--text-main)]"}`}
    >
                {item.label}
                {isActive ? <motion.span
      layoutId="activeNavUnderline"
      transition={{ type: "spring", stiffness: 420, damping: 32 }}
      aria-hidden="true"
      className="absolute inset-x-0 -bottom-[1px] h-0.5 bg-[#e60000] rounded-full shadow-[0_0_10px_rgba(230,0,0,0.85)]"
    /> : <span
      aria-hidden="true"
      className="absolute inset-x-0 -bottom-[1px] h-0.5 bg-[#e60000]/75 rounded-full origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-200 ease-out"
    />}
              </button>;
  })}
        </nav>

        {
    /* Zone 3: Theme Toggle + Single primary action */
  }
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <div className="relative group/theme">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={nextThemeLabel}
              aria-pressed={theme === "dark"}
              aria-describedby="navbar-theme-tooltip"
              title={nextThemeLabel}
              className="relative inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] hover:border-[#e60000]/65 hover:shadow-[0_0_16px_rgba(230,0,0,0.22)] text-[var(--text-main)] transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e60000] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-main)]"
            >
              <AnimatePresence mode="wait" initial={false}>
                {isLight ? (
                  <motion.span
                    key="sun-icon"
                    initial={{ opacity: 0, scale: 0.78, y: 4 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.78, y: -4 }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="inline-flex items-center justify-center"
                  >
                    <Sun
                      className="w-[18px] h-[18px] text-[#e60000] drop-shadow-[0_0_6px_rgba(230,0,0,0.28)]"
                      aria-hidden="true"
                    />
                  </motion.span>
                ) : (
                  <motion.span
                    key="moon-icon"
                    initial={{ opacity: 0, scale: 0.78, y: 4 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.78, y: -4 }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="inline-flex items-center justify-center"
                  >
                    <Moon
                      className="w-[18px] h-[18px] text-[#F5F5F5] drop-shadow-[0_0_6px_rgba(255,255,255,0.22)]"
                      aria-hidden="true"
                    />
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
            <span
              id="navbar-theme-tooltip"
              role="tooltip"
              className="pointer-events-none hidden md:block absolute right-0 top-full mt-2 px-2.5 py-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg-card)] text-[11px] font-semibold text-[var(--text-main)] whitespace-nowrap shadow-lg opacity-0 translate-y-1 group-hover/theme:opacity-100 group-hover/theme:translate-y-0 group-focus-within/theme:opacity-100 group-focus-within/theme:translate-y-0 transition-all duration-150 z-50"
            >
              {nextThemeLabel}
            </span>
          </div>

          {user ? <div className="hidden md:flex items-center gap-3">
              <button
    type="button"
    onClick={() => handleNav("portal")}
    title="Open Management Hub & Profile"
    className="text-sm font-medium text-[var(--text-body)] hover:text-[var(--text-main)] whitespace-nowrap max-w-[170px] truncate flex items-center gap-1.5 cursor-pointer"
  >
                <UserIcon className="w-4 h-4 text-[#e60000] shrink-0" aria-hidden="true" />
                <span className="truncate">{user.name} · {user.bloodGroup}</span>
              </button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.985 }}
                onClick={onLogout}
                className="px-4 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-card)] hover:border-[#e60000] hover:text-[var(--text-main)] text-[var(--text-body)] text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer flex items-center gap-1.5"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                Sign Out
              </motion.button>
            </div> : <motion.button
              type="button"
              whileTap={{ scale: 0.985 }}
              onClick={onOpenLogin}
              className="btn-sheen hidden md:inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-sm font-bold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e60000]"
            >
              Login
            </motion.button>}

          {
    /* Mobile menu toggle */
  }
          <button
    type="button"
    aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
    aria-expanded={mobileMenuOpen}
    onClick={() => setMobileMenuOpen((prev) => !prev)}
    className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-main)] hover:border-[#e60000] cursor-pointer"
  >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {
    /* Animated Mobile Navigation Drawer */
  }
      <AnimatePresence>
        {mobileMenuOpen && <motion.div
    initial={{ opacity: 0, height: 0 }}
    animate={{ opacity: 1, height: "auto" }}
    exit={{ opacity: 0, height: 0 }}
    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
    className="md:hidden overflow-hidden border-t border-[var(--border-color)] bg-[var(--bg-secondary)]"
  >
            <div className="px-4 py-4 space-y-2">
              {NAV_ITEMS.map((item) => {
    const isActive = currentView === item.id;
    return <button
      key={item.id}
      type="button"
      onClick={() => handleNav(item.id)}
      className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${isActive ? "bg-[#e60000] text-white" : "text-[#d1d5db] hover:bg-[#12161f] hover:text-white"}`}
    >
                    {item.label}
                  </button>;
  })}
              <button
    type="button"
    onClick={() => handleNav("camps")}
    className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${currentView === "camps" ? "bg-[#e60000] text-white" : "text-[#d1d5db] hover:bg-[#12161f] hover:text-white"}`}
  >
                Donation Camps
              </button>
              <button
    type="button"
    onClick={() => handleNav("gallery")}
    className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${currentView === "gallery" ? "bg-[#e60000] text-white" : "text-[#d1d5db] hover:bg-[#12161f] hover:text-white"}`}
  >
                Photo Gallery
              </button>
              <button
    type="button"
    onClick={() => handleNav("portal")}
    className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${currentView === "portal" ? "bg-[#e60000] text-white" : "text-[#d1d5db] hover:bg-[#12161f] hover:text-white"}`}
  >
                Management Hub &amp; Portal
              </button>
              <div className="pt-2 border-t border-[#1e2533]">
                {user ? <div className="flex items-center justify-between gap-3 pt-1">
                    <span className="text-sm text-[#d1d5db] truncate">
                      {user.name} · {user.bloodGroup}
                    </span>
                    <button
    type="button"
    onClick={() => {
      onLogout();
      setMobileMenuOpen(false);
    }}
    className="px-4 py-2 rounded-lg border border-[#2a3345] text-sm font-semibold text-white hover:border-[#e60000] cursor-pointer"
  >
                      Sign Out
                    </button>
                  </div> : <button
    type="button"
    onClick={() => {
      onOpenLogin();
      setMobileMenuOpen(false);
    }}
    className="w-full py-2.5 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-sm font-bold cursor-pointer"
  >
                    Login / Register
                  </button>}
              </div>
            </div>
          </motion.div>}
      </AnimatePresence>
    </header>;
}
export {
  Navbar
};
