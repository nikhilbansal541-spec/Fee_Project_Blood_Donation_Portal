import { useCallback, useEffect, useState } from "react";
import { fetchOsrmRoute } from "../utils/osmLocator";

const routeCache = new Map();

function serializeEndpoint(pt) {
  if (!pt) return "";
  if (typeof pt.lat === "number" && typeof pt.lng === "number") {
    return `${pt.lat.toFixed(5)},${pt.lng.toFixed(5)}`;
  }
  return "";
}

export function useRoutePreview({ origin, destination, travelMode, enabled }) {
  const [routeInfo, setRouteInfo] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  const originKey = serializeEndpoint(origin);
  const destKey = serializeEndpoint(destination);

  useEffect(() => {
    if (!enabled || !originKey || !destKey) {
      setRouteInfo(null);
      setError(null);
      setIsLoading(false);
      return;
    }

    const cacheKey = `${originKey}->${destKey}:${travelMode}`;
    if (retryCount === 0 && routeCache.has(cacheKey)) {
      setRouteInfo(routeCache.get(cacheKey));
      setError(null);
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    fetchOsrmRoute({
      origin,
      destination,
      travelMode,
      signal: controller.signal
    })
      .then((result) => {
        if (controller.signal.aborted) return;
        routeCache.set(cacheKey, result);
        setRouteInfo(result);
        setIsLoading(false);
      })
      .catch((err) => {
        if (controller.signal.aborted || err?.name === "AbortError") return;
        setRouteInfo(null);
        setIsLoading(false);
        setError(
          err instanceof Error
            ? `In-map road route unavailable (${err.message}). Use Navigate below.`
            : "Unable to compute road route. Use Navigate below."
        );
      });

    return () => {
      controller.abort();
    };
  }, [enabled, originKey, destKey, travelMode, retryCount, origin, destination]);

  const retry = useCallback(() => {
    setError(null);
    setRetryCount((c) => c + 1);
  }, []);

  return {
    routeInfo,
    isLoading,
    error,
    retry
  };
}
