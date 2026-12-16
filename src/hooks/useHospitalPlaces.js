import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  buildOverpassQuery,
  fetchNominatimNearbyFallback,
  fetchNominatimSearch,
  fetchOverpassJson,
  haversineDistanceKm,
  normalizeNominatimPlace,
  normalizeOverpassElement
} from "../utils/osmLocator";

const directoryCache = new Map();

function deduplicateFacilities(list) {
  const byId = new Map();
  const result = [];

  for (const item of list) {
    if (!item?.id || !item?.position) continue;
    if (
      typeof item.position.lat !== "number" ||
      typeof item.position.lng !== "number" ||
      Number.isNaN(item.position.lat) ||
      Number.isNaN(item.position.lng)
    ) {
      continue;
    }
    if (byId.has(item.id)) continue;

    const normName = (item.displayName || "")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
    const duplicateNearby = result.find((existing) => {
      const existingNorm = (existing.displayName || "")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");
      if (!normName || existingNorm !== normName) return false;
      const dist = haversineDistanceKm(
        existing.position.lat,
        existing.position.lng,
        item.position.lat,
        item.position.lng
      );
      return dist < 0.12;
    });

    if (duplicateNearby) {
      if (!duplicateNearby.phone && item.phone) {
        duplicateNearby.phone = item.phone;
      }
      if (!duplicateNearby.websiteURI && item.websiteURI) {
        duplicateNearby.websiteURI = item.websiteURI;
      }
      continue;
    }

    byId.set(item.id, item);
    result.push(item);
  }

  return result;
}

function isInsideBounds(pos, bounds) {
  if (!pos || !bounds) return true;
  return (
    pos.lat >= bounds.south - 0.005 &&
    pos.lat <= bounds.north + 0.005 &&
    pos.lng >= bounds.west - 0.005 &&
    pos.lng <= bounds.east + 0.005
  );
}

export function useHospitalPlaces({
  searchCenter,
  searchBounds = null,
  userLocation,
  radiusKm,
  categoryFilter,
  searchQuery,
  openNowOnly
}) {
  const [rawPlaces, setRawPlaces] = useState([]);
  const [detailsVersion, setDetailsVersion] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [detailLoadingId, setDetailLoadingId] = useState(null);
  const [retryTick, setRetryTick] = useState(0);

  const requestIdRef = useRef(0);
  const detailsCacheRef = useRef({});

  const centerLat = searchCenter?.lat;
  const centerLng = searchCenter?.lng;
  const boundsKey =
    searchBounds &&
    typeof searchBounds.south === "number" &&
    typeof searchBounds.west === "number" &&
    typeof searchBounds.north === "number" &&
    typeof searchBounds.east === "number"
      ? `${searchBounds.south.toFixed(3)},${searchBounds.west.toFixed(
          3
        )},${searchBounds.north.toFixed(3)},${searchBounds.east.toFixed(3)}`
      : "";
  const clampedRadiusMeters = Math.min(Math.max(radiusKm * 1000, 1000), 50000);
  const trimmedQuery = (searchQuery || "").trim();

  useEffect(() => {
    if (typeof centerLat !== "number" || typeof centerLng !== "number") {
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    const requestId = ++requestIdRef.current;
    const centerLiteral = { lat: centerLat, lng: centerLng };
    const activeBounds = boundsKey ? searchBounds : null;

    const cacheKey = `${centerLat.toFixed(3)},${centerLng.toFixed(
      3
    )}|${boundsKey}|${clampedRadiusMeters}|${categoryFilter}|${trimmedQuery.toLowerCase()}`;

    if (retryTick === 0 && directoryCache.has(cacheKey)) {
      setError(null);
      setRawPlaces(directoryCache.get(cacheKey));
      setIsLoading(false);
      return;
    }

    const executeSearch = async () => {
      setIsLoading(true);
      setError(null);

      const combined = [];

      if (trimmedQuery) {
        const localRadius = Math.max(clampedRadiusMeters, 25000);
        const localOverpassQuery = buildOverpassQuery({
          lat: centerLat,
          lng: centerLng,
          radiusMeters: localRadius,
          bounds: activeBounds,
          categoryFilter,
          nameFilter: trimmedQuery
        });

        const [localData, nominatimData] = await Promise.allSettled([
          fetchOverpassJson(localOverpassQuery, controller.signal),
          fetchNominatimSearch(trimmedQuery, {
            limit: 12,
            center: centerLiteral,
            extratags: true,
            signal: controller.signal
          })
        ]);

        if (localData.status === "fulfilled") {
          for (const el of localData.value?.elements || []) {
            const norm = normalizeOverpassElement(el, centerLiteral, categoryFilter);
            if (norm) combined.push(norm);
          }
        }

        if (nominatimData.status === "fulfilled" && Array.isArray(nominatimData.value)) {
          const nomResults = nominatimData.value;
          for (const item of nomResults) {
            const isMedical =
              item.category === "healthcare" ||
              (item.category === "amenity" &&
                ["hospital", "clinic", "doctors", "blood_bank"].includes(item.type)) ||
              /hospital|blood|clinic|medical|trauma/i.test(item.name || "");
            if (isMedical) {
              const norm = normalizeNominatimPlace(item, centerLiteral, categoryFilter);
              if (norm) combined.push(norm);
            }
          }

          if (combined.length < 3 && nomResults[0]) {
            const top = nomResults[0];
            const nLat = Number(top.lat);
            const nLng = Number(top.lon);
            if (!Number.isNaN(nLat) && !Number.isNaN(nLng)) {
              try {
                const areaQuery = buildOverpassQuery({
                  lat: nLat,
                  lng: nLng,
                  radiusMeters: clampedRadiusMeters,
                  categoryFilter,
                  nameFilter: ""
                });
                const areaData = await fetchOverpassJson(areaQuery, controller.signal);
                for (const el of areaData?.elements || []) {
                  const norm = normalizeOverpassElement(el, centerLiteral, categoryFilter);
                  if (norm) combined.push(norm);
                }
              } catch {
                const fallbackItems = await fetchNominatimNearbyFallback({
                  lat: nLat,
                  lng: nLng,
                  radiusMeters: clampedRadiusMeters,
                  categoryFilter,
                  signal: controller.signal
                });
                for (const item of fallbackItems) {
                  const norm = normalizeNominatimPlace(item, centerLiteral, categoryFilter);
                  if (norm) combined.push(norm);
                }
              }
            }
          }
        }

        if (
          combined.length === 0 &&
          localData.status === "rejected" &&
          nominatimData.status === "rejected"
        ) {
          throw localData.reason || nominatimData.reason;
        }
      } else {
        const overpassQuery = buildOverpassQuery({
          lat: centerLat,
          lng: centerLng,
          radiusMeters: clampedRadiusMeters,
          bounds: activeBounds,
          categoryFilter
        });

        let overpassSucceeded = false;
        try {
          const data = await fetchOverpassJson(overpassQuery, controller.signal);
          overpassSucceeded = true;
          for (const el of data?.elements || []) {
            const norm = normalizeOverpassElement(el, centerLiteral, categoryFilter);
            if (norm) combined.push(norm);
          }
        } catch (overpassErr) {
          if (controller.signal.aborted || overpassErr?.name === "AbortError") {
            throw overpassErr;
          }
          // Fall back to sequential bounded Nominatim search when Overpass mirrors fail/timeout
          const fallbackItems = await fetchNominatimNearbyFallback({
            lat: centerLat,
            lng: centerLng,
            radiusMeters: clampedRadiusMeters,
            bounds: activeBounds,
            categoryFilter,
            signal: controller.signal
          });
          for (const item of fallbackItems) {
            const norm = normalizeNominatimPlace(item, centerLiteral, categoryFilter);
            if (norm) combined.push(norm);
          }
        }

        if (overpassSucceeded && combined.length === 0) {
          try {
            const fallbackItems = await fetchNominatimNearbyFallback({
              lat: centerLat,
              lng: centerLng,
              radiusMeters: clampedRadiusMeters,
              bounds: activeBounds,
              categoryFilter,
              signal: controller.signal
            });
            for (const item of fallbackItems) {
              const norm = normalizeNominatimPlace(item, centerLiteral, categoryFilter);
              if (norm) combined.push(norm);
            }
          } catch {
            // Keep Overpass empty list cleanly when no facilities match
          }
        }
      }

      return deduplicateFacilities(combined);
    };

    executeSearch()
      .then((deduped) => {
        if (controller.signal.aborted || requestId !== requestIdRef.current) return;
        directoryCache.set(cacheKey, deduped);
        setRawPlaces(deduped);
        setError(null);
      })
      .catch((err) => {
        if (controller.signal.aborted || err?.name === "AbortError") return;
        if (requestId !== requestIdRef.current) return;
        setRawPlaces([]);
        setError(
          err instanceof Error
            ? `Unable to fetch OpenStreetMap facilities (${err.message}). Please retry.`
            : "Unable to load nearby hospitals and blood banks from OpenStreetMap."
        );
      })
      .finally(() => {
        if (controller.signal.aborted || requestId !== requestIdRef.current) return;
        setIsLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, [
    centerLat,
    centerLng,
    boundsKey,
    clampedRadiusMeters,
    categoryFilter,
    trimmedQuery,
    retryTick
  ]);

  // Recalculate distances, apply category/radius/bounds/openNow filters synchronously without re-fetching
  const places = useMemo(() => {
    const distOrigin =
      userLocation &&
      typeof userLocation.lat === "number" &&
      typeof userLocation.lng === "number"
        ? userLocation
        : typeof centerLat === "number" && typeof centerLng === "number"
        ? { lat: centerLat, lng: centerLng }
        : null;

    let filtered = rawPlaces.map((item) => {
      const cachedDetail = detailsCacheRef.current[item.id];
      const merged = cachedDetail ? { ...item, ...cachedDetail } : item;
      const distanceKm = distOrigin
        ? haversineDistanceKm(
            distOrigin.lat,
            distOrigin.lng,
            merged.position.lat,
            merged.position.lng
          )
        : merged.distanceKm;
      return { ...merged, distanceKm };
    });

    if (categoryFilter === "blood_bank") {
      const strict = filtered.filter(
        (i) =>
          i.category === "blood_bank" ||
          i.category === "donation_center" ||
          (i.displayName || "").toLowerCase().includes("blood")
      );
      if (strict.length > 0 || !trimmedQuery) {
        filtered = strict;
      }
    } else if (categoryFilter === "donation_center") {
      const strict = filtered.filter(
        (i) =>
          i.category === "donation_center" ||
          i.category === "blood_bank" ||
          (i.displayName || "").toLowerCase().includes("blood")
      );
      if (strict.length > 0 || !trimmedQuery) {
        filtered = strict;
      }
    } else if (categoryFilter === "emergency") {
      filtered = filtered.filter(
        (i) =>
          i.category === "emergency" ||
          i.emergency ||
          i.category === "hospital"
      );
    }

    if (!trimmedQuery) {
      if (boundsKey && searchBounds) {
        filtered = filtered.filter((item) => isInsideBounds(item.position, searchBounds));
      } else if (typeof centerLat === "number" && typeof centerLng === "number") {
        const withinRadius = filtered.filter((item) => {
          const d = haversineDistanceKm(
            centerLat,
            centerLng,
            item.position.lat,
            item.position.lng
          );
          return d <= radiusKm + 1.5;
        });
        if (withinRadius.length > 0) {
          filtered = withinRadius;
        }
      }
    }

    if (openNowOnly) {
      filtered = filtered.filter((item) => item.openStatus?.isOpen !== false);
    }

    filtered.sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999));
    return filtered;
  }, [
    rawPlaces,
    detailsVersion,
    userLocation,
    centerLat,
    centerLng,
    boundsKey,
    searchBounds,
    radiusKm,
    categoryFilter,
    trimmedQuery,
    openNowOnly
  ]);

  const loadPlaceDetails = useCallback(
    async (placeItem) => {
      if (!placeItem?.id) return placeItem;
      if (detailsCacheRef.current[placeItem.id]) {
        return { ...placeItem, ...detailsCacheRef.current[placeItem.id] };
      }
      if (placeItem.detailsLoaded) {
        return placeItem;
      }

      if (!placeItem.osmType || !placeItem.osmNumericId) {
        return placeItem;
      }

      setDetailLoadingId(placeItem.id);
      try {
        const q = `[out:json][timeout:6];${placeItem.osmType}(${placeItem.osmNumericId});out center tags;`;
        const data = await fetchOverpassJson(q);
        const el = data?.elements?.[0];
        if (!el) return placeItem;

        const distOrigin = userLocation || searchCenter;
        const enriched = normalizeOverpassElement(el, distOrigin, categoryFilter);
        if (!enriched) return placeItem;

        detailsCacheRef.current[placeItem.id] = enriched;
        setDetailsVersion((v) => v + 1);
        return enriched;
      } catch {
        return placeItem;
      } finally {
        setDetailLoadingId(null);
      }
    },
    [userLocation, searchCenter, categoryFilter]
  );

  const retry = useCallback(() => {
    setError(null);
    setRetryTick((t) => t + 1);
  }, []);

  return {
    places,
    isLoading,
    error,
    detailLoadingId,
    loadPlaceDetails,
    retry,
    isReady: true
  };
}
