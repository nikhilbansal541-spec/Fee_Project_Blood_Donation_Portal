import { useCallback, useEffect, useRef, useState } from "react";
import { fetchNominatimSearch } from "../utils/osmLocator";

const suggestionCache = new Map();

function normalizeNominatimSuggestion(item) {
  const lat = Number(item.lat);
  const lng = Number(item.lon);
  if (Number.isNaN(lat) || Number.isNaN(lng)) return null;

  const fullDisplay = item.display_name || "";
  const parts = fullDisplay
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);

  const mainText = item.name || parts[0] || fullDisplay;
  const secondaryText = parts.length > 1 ? parts.slice(1, 4).join(", ") : "";

  const isMedicalFacility =
    item.category === "healthcare" ||
    (item.category === "amenity" &&
      ["hospital", "clinic", "doctors", "blood_bank"].includes(item.type)) ||
    /hospital|blood|clinic|medical|trauma/i.test(mainText);

  let bounds = null;
  if (Array.isArray(item.boundingbox) && item.boundingbox.length === 4) {
    const south = Number(item.boundingbox[0]);
    const north = Number(item.boundingbox[1]);
    const west = Number(item.boundingbox[2]);
    const east = Number(item.boundingbox[3]);
    if (
      !Number.isNaN(south) &&
      !Number.isNaN(north) &&
      !Number.isNaN(west) &&
      !Number.isNaN(east)
    ) {
      bounds = [
        [south, west],
        [north, east]
      ];
    }
  }

  return {
    id: `${item.osm_type || "place"}-${item.osm_id || item.place_id}`,
    mainText,
    secondaryText,
    fullText: mainText + (secondaryText ? `, ${secondaryText}` : ""),
    lat,
    lng,
    bounds,
    isMedicalFacility,
    osmType: item.osm_type || null,
    osmId: item.osm_id || null
  };
}

export function useAutocompletePlaces(inputString, center) {
  const centerRef = useRef(center);
  useEffect(() => {
    centerRef.current = center;
  }, [center]);

  const [suggestions, setSuggestions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  const trimmed = (inputString || "").trim();
  const centerKey =
    center && typeof center.lat === "number" && typeof center.lng === "number"
      ? `${center.lat.toFixed(2)},${center.lng.toFixed(2)}`
      : "";

  useEffect(() => {
    if (trimmed.length < 2) {
      setSuggestions((prev) => (prev.length > 0 ? [] : prev));
      setError(null);
      setIsLoading(false);
      return;
    }

    const cacheKey = `${trimmed.toLowerCase()}::${centerKey}`;
    if (retryCount === 0 && suggestionCache.has(cacheKey)) {
      setSuggestions(suggestionCache.get(cacheKey));
      setError(null);
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    const timerId = window.setTimeout(() => {
      setIsLoading(true);
      setError(null);

      fetchNominatimSearch(trimmed, {
        limit: 6,
        center: centerRef.current,
        signal: controller.signal
      })
        .then((rawList) => {
          if (controller.signal.aborted) return;
          const normalized = (Array.isArray(rawList) ? rawList : [])
            .map(normalizeNominatimSuggestion)
            .filter(Boolean);
          suggestionCache.set(cacheKey, normalized);
          setSuggestions(normalized);
          setIsLoading(false);
        })
        .catch((err) => {
          if (controller.signal.aborted || err?.name === "AbortError") return;
          setSuggestions([]);
          setIsLoading(false);
          setError(
            err instanceof Error ? err.message : "Place suggestions unavailable."
          );
        });
    }, 450);

    return () => {
      controller.abort();
      window.clearTimeout(timerId);
    };
  }, [trimmed, centerKey, retryCount]);

  const retry = useCallback(() => {
    setError(null);
    setRetryCount((c) => c + 1);
  }, []);

  const resetSession = useCallback(() => {
    setError(null);
    setSuggestions([]);
    setIsLoading(false);
  }, []);

  return {
    suggestions,
    isLoading,
    error,
    retry,
    resetSession
  };
}
