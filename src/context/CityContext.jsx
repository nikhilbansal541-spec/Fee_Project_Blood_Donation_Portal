import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";
import { INDIAN_CITIES_WITH_STATE } from "../data/cities";
import { sanitizeText } from "../utils/security";
import { validateCity } from "../utils/validation";

const CUSTOM_CITIES_STORAGE_KEY = "bloodcare_custom_cities";

const CityContext = createContext({
  cities: [],
  customCities: [],
  cityNames: [],
  isLocalOnlyStorage: true,
  addCity: () => ({ ok: false, error: "City provider unavailable." }),
  registerExternalCities: () => {}
});

function readCustomCities() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CUSTOM_CITIES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => typeof item === "string" && item.trim().length >= 2)
      .map((item) => sanitizeText(item, 60));
  } catch {
    return [];
  }
}

function writeCustomCities(list) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CUSTOM_CITIES_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage quota / private mode failures
  }
}

function formatCityName(raw) {
  const cleaned = sanitizeText(String(raw ?? "").replace(/\s+/g, " "), 60);
  return cleaned
    .split(" ")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

export function CityProvider({ children }) {
  const [customCities, setCustomCities] = useState(readCustomCities);
  const [externalCities, setExternalCities] = useState([]);

  // Sync across multiple open tabs
  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleStorage = (event) => {
      if (event.key === CUSTOM_CITIES_STORAGE_KEY) {
        setCustomCities(readCustomCities());
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const cities = useMemo(() => {
    const seen = new Set();
    const merged = [];

    for (const entry of INDIAN_CITIES_WITH_STATE) {
      const key = entry.name.trim().toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        merged.push({
          name: entry.name,
          state: entry.state,
          isCustom: false
        });
      }
    }

    for (const name of [...externalCities, ...customCities]) {
      const trimmed = String(name ?? "").trim();
      if (!trimmed) continue;
      const key = trimmed.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        merged.push({
          name: trimmed,
          state: "Added locally",
          isCustom: true
        });
      }
    }

    return merged;
  }, [customCities, externalCities]);

  const cityNames = useMemo(() => cities.map((c) => c.name), [cities]);

  const registerExternalCities = useCallback((names) => {
    if (!Array.isArray(names) || names.length === 0) return;
    setExternalCities((prev) => {
      const seen = new Set(prev.map((c) => c.toLowerCase()));
      let changed = false;
      const next = [...prev];
      for (const raw of names) {
        const trimmed = sanitizeText(String(raw ?? ""), 60);
        if (trimmed && !seen.has(trimmed.toLowerCase())) {
          seen.add(trimmed.toLowerCase());
          next.push(trimmed);
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, []);

  const addCity = useCallback(
    (rawName) => {
      const validationError = validateCity(rawName, { required: true });
      if (validationError) {
        return { ok: false, error: validationError };
      }

      const formatted = formatCityName(rawName);
      const duplicate = cities.find(
        (c) => c.name.trim().toLowerCase() === formatted.toLowerCase()
      );
      if (duplicate) {
        return {
          ok: false,
          error: `"${duplicate.name}" already exists in the city list.`,
          existingCity: duplicate.name
        };
      }

      setCustomCities((prev) => {
        const next = [formatted, ...prev];
        writeCustomCities(next);
        return next;
      });

      return {
        ok: true,
        city: formatted,
        storageMode: "local"
      };
    },
    [cities]
  );

  return (
    <CityContext.Provider
      value={{
        cities,
        customCities,
        cityNames,
        isLocalOnlyStorage: true,
        addCity,
        registerExternalCities
      }}
    >
      {children}
    </CityContext.Provider>
  );
}

export function useCities() {
  return useContext(CityContext);
}
