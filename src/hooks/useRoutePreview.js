import { useCallback, useEffect, useRef, useState } from "react";
import { useMap, useMapsLibrary } from "@vis.gl/react-google-maps";
import { isMapsQuotaError } from "../utils/mapsQuota";

function serializeEndpoint(pt) {
  if (!pt) return "";
  if (typeof pt === "string") return pt.trim();
  if (typeof pt.lat === "number" && typeof pt.lng === "number") {
    return `${pt.lat.toFixed(5)},${pt.lng.toFixed(5)}`;
  }
  return "";
}

export function useRoutePreview({ origin, destination, travelMode, enabled }) {
  const map = useMap();
  const routesLib = useMapsLibrary("routes");

  const polylinesRef = useRef([]);
  const lastFetchedKeyRef = useRef(null);
  const inFlightRef = useRef(null);
  const requestIdRef = useRef(0);
  const originRef = useRef(origin);
  const destinationRef = useRef(destination);

  useEffect(() => {
    originRef.current = origin;
    destinationRef.current = destination;
  }, [origin, destination]);

  const [routeInfo, setRouteInfo] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  const originKey = serializeEndpoint(origin);
  const destKey = serializeEndpoint(destination);

  const clearPolylines = useCallback(() => {
    polylinesRef.current.forEach((p) => p.setMap(null));
    polylinesRef.current = [];
  }, []);

  useEffect(() => {
    if (!enabled || !originKey || !destKey) {
      clearPolylines();
      lastFetchedKeyRef.current = null;
      inFlightRef.current = null;
      setRouteInfo(null);
      setError(null);
      setIsLoading(false);
      return;
    }

    if (!routesLib || !map) {
      clearPolylines();
      setIsLoading(false);
      return;
    }

    const requestKey = `${originKey}->${destKey}:${travelMode}:${retryCount}`;
    if (lastFetchedKeyRef.current === requestKey) {
      polylinesRef.current.forEach((p) => {
        if (p.getMap() !== map) p.setMap(map);
      });
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    const requestId = ++requestIdRef.current;

    let activePromise;
    if (inFlightRef.current?.key === requestKey) {
      activePromise = inFlightRef.current.promise;
    } else {
      clearPolylines();
      lastFetchedKeyRef.current = null;

      const request = {
        origin: originRef.current,
        destination: destinationRef.current,
        travelMode,
        fields: ["path", "distanceMeters", "durationMillis", "viewport"]
      };

      activePromise = routesLib.Route.computeRoutes(request);
      inFlightRef.current = { key: requestKey, promise: activePromise };
    }

    setError(null);
    setIsLoading(true);

    activePromise
      .then(({ routes }) => {
        if (cancelled || requestId !== requestIdRef.current) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = requestKey;
        setIsLoading(false);

        if (!routes || routes.length === 0) {
          setRouteInfo(null);
          setError(`No ${travelMode.toLowerCase()} route available between these points.`);
          return;
        }

        const primaryRoute = routes[0];
        const newPolylines = primaryRoute.createPolylines();
        newPolylines.forEach((polyline) => {
          polyline.setOptions({
            strokeColor: "#e60000",
            strokeOpacity: 0.92,
            strokeWeight: 5
          });
          polyline.setMap(map);
        });
        polylinesRef.current = newPolylines;

        if (primaryRoute.viewport) {
          map.fitBounds(primaryRoute.viewport, 64);
        }

        setRouteInfo({
          distanceMeters: primaryRoute.distanceMeters ?? 0,
          durationMillis: primaryRoute.durationMillis ?? 0,
          travelMode
        });
      })
      .catch((err) => {
        if (cancelled || requestId !== requestIdRef.current) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = requestKey;
        setIsLoading(false);
        setRouteInfo(null);
        const quotaHit = isMapsQuotaError(err);
        setError(
          quotaHit
            ? "Route quota exceeded. Use Open in Google Maps for turn-by-turn directions."
            : `Unable to preview ${travelMode.toLowerCase()} route in-map. Use Open in Google Maps below.`
        );
      });

    return () => {
      cancelled = true;
    };
  }, [routesLib, map, originKey, destKey, travelMode, enabled, retryCount, clearPolylines]);

  useEffect(() => {
    return () => {
      clearPolylines();
    };
  }, [clearPolylines]);

  const retry = useCallback(() => {
    lastFetchedKeyRef.current = null;
    setError(null);
    setRetryCount((c) => c + 1);
  }, []);

  return {
    routeInfo,
    isLoading,
    error,
    retry,
    clearPolylines
  };
}
