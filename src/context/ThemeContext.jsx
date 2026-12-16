import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState
} from "react";

const THEME_STORAGE_KEY = "bloodcare_theme";
const TRANSITION_DURATION_MS = 320;

const ThemeContext = createContext({
  theme: "dark",
  hasManualPreference: false,
  setTheme: () => {},
  toggleTheme: () => {}
});

function readStoredTheme() {
  if (typeof window === "undefined") return null;
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === "light" || stored === "dark") {
      return stored;
    }
  } catch {
    // Ignore restricted storage environments
  }
  return null;
}

function getSystemTheme() {
  if (typeof window === "undefined" || !window.matchMedia) return "dark";
  try {
    return window.matchMedia("(prefers-color-scheme: light)").matches
      ? "light"
      : "dark";
  } catch {
    return "dark";
  }
}

function getInitialTheme() {
  if (typeof window === "undefined") return "dark";
  const stored = readStoredTheme();
  if (stored) return stored;
  try {
    const domTheme = document.documentElement.getAttribute("data-theme");
    if (domTheme === "light" || domTheme === "dark") {
      return domTheme;
    }
  } catch {
    // Ignore DOM read errors
  }
  return getSystemTheme();
}

function applyThemeToDom(nextTheme) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.setAttribute("data-theme", nextTheme);
  root.classList.remove("dark", "light");
  root.classList.add(nextTheme);
  root.style.colorScheme = nextTheme;
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(getInitialTheme);
  const [hasManualPreference, setHasManualPreference] = useState(
    () => readStoredTheme() !== null
  );
  const transitionTimerRef = useRef(null);

  const triggerSmoothThemeTransition = useCallback(() => {
    if (typeof document === "undefined" || typeof window === "undefined") return;
    if (
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const root = document.documentElement;
    root.classList.add("theme-transitioning");
    if (transitionTimerRef.current) {
      window.clearTimeout(transitionTimerRef.current);
    }
    transitionTimerRef.current = window.setTimeout(() => {
      root.classList.remove("theme-transitioning");
      transitionTimerRef.current = null;
    }, TRANSITION_DURATION_MS);
  }, []);

  useEffect(() => {
    applyThemeToDom(theme);
  }, [theme]);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) {
        window.clearTimeout(transitionTimerRef.current);
      }
      if (typeof document !== "undefined") {
        document.documentElement.classList.remove("theme-transitioning");
      }
    };
  }, []);

  // Follow system preference dynamically ONLY if user has not set a manual preference
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-color-scheme: light)");
    const handleOsChange = (event) => {
      if (readStoredTheme() !== null) return;
      triggerSmoothThemeTransition();
      setThemeState(event.matches ? "light" : "dark");
    };
    mq.addEventListener("change", handleOsChange);
    return () => mq.removeEventListener("change", handleOsChange);
  }, [triggerSmoothThemeTransition]);

  // Keep theme synced across multiple open tabs
  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleStorage = (event) => {
      if (event.key !== THEME_STORAGE_KEY) return;
      if (event.newValue === "light" || event.newValue === "dark") {
        triggerSmoothThemeTransition();
        setHasManualPreference(true);
        setThemeState(event.newValue);
      } else if (event.newValue === null) {
        triggerSmoothThemeTransition();
        setHasManualPreference(false);
        setThemeState(getSystemTheme());
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [triggerSmoothThemeTransition]);

  const persistManualTheme = useCallback((nextTheme) => {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // Ignore storage quota / privacy mode failures
    }
    setHasManualPreference(true);
  }, []);

  const setTheme = useCallback(
    (value) => {
      triggerSmoothThemeTransition();
      setThemeState((prev) => {
        const resolved = typeof value === "function" ? value(prev) : value;
        const normalized = resolved === "light" ? "light" : "dark";
        persistManualTheme(normalized);
        return normalized;
      });
    },
    [persistManualTheme, triggerSmoothThemeTransition]
  );

  const toggleTheme = useCallback(() => {
    triggerSmoothThemeTransition();
    setThemeState((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      persistManualTheme(next);
      return next;
    });
  }, [persistManualTheme, triggerSmoothThemeTransition]);

  return (
    <ThemeContext.Provider
      value={{ theme, hasManualPreference, setTheme, toggleTheme }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

