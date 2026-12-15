import { useCallback, useEffect, useRef, useState } from "react";
import { useMapsLibrary } from "@vis.gl/react-google-maps";
import { isMapsQuotaError } from "../utils/mapsQuota";

export function useAutocompletePlaces(inputString, center, region = "in") {
  const placesLib = useMapsLibrary("places");

  const sessionTokenRef = useRef(null);
  const lastFetchedKeyRef = useRef(null);
  const centerRef = useRef(center);

  useEffect(() => {
    centerRef.current = center;
  }, [center]);

  const [suggestions, setSuggestions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  const trimmed = inputString.trim();
  const centerKey =
    center && typeof center.lat === "number" && typeof center.lng === "number"
      ? `${center.lat.toFixed(3)},${center.lng.toFixed(3)}`
      : "";

  useEffect(() => {
    if (!placesLib) return;

    if (trimmed.length < 2) {
      lastFetchedKeyRef.current = null;
      setSuggestions((prev) => (prev.length > 0 ? [] : prev));
      setError(null);
      setIsLoading(false);
      return;
    }

    const requestKey = `${trimmed}::${centerKey}::${region}::${retryCount}`;
    if (lastFetchedKeyRef.current === requestKey) return;

    let cancelled = false;
    let completed = false;

    const timerId = window.setTimeout(() => {
      if (cancelled) return;
      lastFetchedKeyRef.current = requestKey;

      const { AutocompleteSessionToken, AutocompleteSuggestion } = placesLib;
      if (!sessionTokenRef.current) {
        sessionTokenRef.current = new AutocompleteSessionToken();
      }

      const request = {
        input: trimmed,
        sessionToken: sessionTokenRef.current,
        region
      };

      if (centerRef.current) {
        request.locationBias = {
          center: {
            lat: centerRef.current.lat,
            lng: centerRef.current.lng
          },
          radius: 50000
        };
      }

      setIsLoading(true);
      setError(null);

      AutocompleteSuggestion.fetchAutocompleteSuggestions(request)
        .then((res) => {
          if (cancelled) return;
          completed = true;
          setSuggestions(res?.suggestions || []);
          setIsLoading(false);
        })
        .catch((err) => {
          if (cancelled) return;
          completed = true;
          isMapsQuotaError(err);
          setSuggestions([]);
          setIsLoading(false);
          setError(err instanceof Error ? err.message : "Autocomplete unavailable.");
        });
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
      if (!completed && lastFetchedKeyRef.current === requestKey) {
        lastFetchedKeyRef.current = null;
        setIsLoading(false);
      }
    };
  }, [placesLib, trimmed, centerKey, region, retryCount]);

  const retry = useCallback(() => {
    lastFetchedKeyRef.current = null;
    setError(null);
    setRetryCount((c) => c + 1);
  }, []);

  const resetSession = useCallback(() => {
    sessionTokenRef.current = null;
    lastFetchedKeyRef.current = null;
    setError(null);
    setSuggestions([]);
    setIsLoading(false);
  }, []);

  return {
    suggestions,
    isLoading,
    error,
    retry,
    resetSession,
    placesLib
  };
}
