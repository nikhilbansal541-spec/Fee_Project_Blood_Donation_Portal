import { useCallback, useEffect, useRef, useState } from "react";
import { useMapsLibrary } from "@vis.gl/react-google-maps";
import {
  classifyFacilityCategory,
  extractCityFromAddress,
  getOpenStatusFromHours,
  haversineDistanceKm,
  isMapsQuotaError
} from "../utils/mapsQuota";

const SEARCH_FIELDS = [
  "id",
  "displayName",
  "formattedAddress",
  "location",
  "rating",
  "userRatingCount",
  "businessStatus",
  "primaryType",
  "primaryTypeDisplayName",
  "types",
  "googleMapsURI",
  "nationalPhoneNumber",
  "internationalPhoneNumber",
  "regularOpeningHours",
  "websiteURI"
];

const DETAIL_FIELDS = [
  "id",
  "displayName",
  "formattedAddress",
  "location",
  "rating",
  "userRatingCount",
  "businessStatus",
  "primaryType",
  "primaryTypeDisplayName",
  "types",
  "googleMapsURI",
  "nationalPhoneNumber",
  "internationalPhoneNumber",
  "regularOpeningHours",
  "websiteURI"
];

function serializePlace(place, originCoords, activeFilter) {
  const lat =
    typeof place.location?.lat === "function"
      ? place.location.lat()
      : place.location?.lat;
  const lng =
    typeof place.location?.lng === "function"
      ? place.location.lng()
      : place.location?.lng;

  const distanceKm =
    typeof lat === "number" &&
    typeof lng === "number" &&
    originCoords &&
    typeof originCoords.lat === "number" &&
    typeof originCoords.lng === "number"
      ? haversineDistanceKm(originCoords.lat, originCoords.lng, lat, lng)
      : null;

  const openStatus = getOpenStatusFromHours(place.regularOpeningHours);
  const category = classifyFacilityCategory(place, activeFilter);

  return {
    id: place.id,
    displayName: place.displayName || "Healthcare Facility",
    formattedAddress: place.formattedAddress || "",
    city: extractCityFromAddress(place.formattedAddress, ""),
    position:
      typeof lat === "number" && typeof lng === "number" ? { lat, lng } : null,
    distanceKm,
    rating: place.rating ?? null,
    userRatingCount: place.userRatingCount ?? null,
    businessStatus: place.businessStatus ?? null,
    primaryType: place.primaryType ?? null,
    primaryTypeDisplayName: place.primaryTypeDisplayName ?? null,
    types: place.types || [],
    category,
    phone: place.nationalPhoneNumber || place.internationalPhoneNumber || null,
    internationalPhone: place.internationalPhoneNumber || null,
    websiteURI: place.websiteURI || null,
    googleMapsURI: place.googleMapsURI || null,
    regularOpeningHours: place.regularOpeningHours || null,
    weekdayDescriptions: place.regularOpeningHours?.weekdayDescriptions || [],
    openStatus,
    attributions: place.attributions || [],
    detailsLoaded: Boolean(
      place.nationalPhoneNumber !== undefined ||
        place.regularOpeningHours !== undefined ||
        place.websiteURI !== undefined
    ),
    _placeInstance: place
  };
}

export function useHospitalPlaces({
  searchCenter,
  userLocation,
  radiusKm,
  categoryFilter,
  searchQuery,
  openNowOnly
}) {
  const placesLib = useMapsLibrary("places");

  const [places, setPlaces] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [detailLoadingId, setDetailLoadingId] = useState(null);
  const [retryTick, setRetryTick] = useState(0);

  const lastFetchedKeyRef = useRef(null);
  const inFlightRef = useRef(null);
  const requestIdRef = useRef(0);
  const detailsCacheRef = useRef({});

  const originForDistance = userLocation || searchCenter;
  const originLat = originForDistance?.lat;
  const originLng = originForDistance?.lng;
  const centerLat = searchCenter?.lat;
  const centerLng = searchCenter?.lng;
  const clampedRadiusMeters = Math.min(Math.max(radiusKm * 1000, 1000), 50000);
  const trimmedQuery = (searchQuery || "").trim();

  useEffect(() => {
    if (!placesLib || typeof centerLat !== "number" || typeof centerLng !== "number") {
      return;
    }

    const requestKey = `${centerLat.toFixed(4)},${centerLng.toFixed(4)}|${clampedRadiusMeters}|${categoryFilter}|${trimmedQuery}|${openNowOnly}|${retryTick}`;
    if (lastFetchedKeyRef.current === requestKey) return;

    let cancelled = false;
    const requestId = ++requestIdRef.current;
    const centerLiteral = { lat: centerLat, lng: centerLng };

    const executeSearch = async () => {
      const { Place, SearchNearbyRankPreference } = placesLib;
      const resultsById = {};

      const addResults = (list) => {
        for (const p of list || []) {
          if (p?.id && p?.location && !resultsById[p.id]) {
            resultsById[p.id] = p;
          }
        }
      };

      if (trimmedQuery) {
        const typeHint =
          categoryFilter === "blood_bank"
            ? " blood bank"
            : categoryFilter === "donation_center"
            ? " blood donation center"
            : categoryFilter === "emergency"
            ? " emergency hospital"
            : categoryFilter === "hospital"
            ? " hospital"
            : "";

        const finalQuery =
          typeHint && !trimmedQuery.toLowerCase().includes(typeHint.trim())
            ? `${trimmedQuery}${typeHint}`
            : trimmedQuery;

        const textRes = await Place.searchByText({
          textQuery: finalQuery,
          fields: SEARCH_FIELDS,
          locationBias: {
            center: centerLiteral,
            radius: clampedRadiusMeters
          },
          maxResultCount: 16,
          ...(openNowOnly ? { isOpenNow: true } : {}),
          internalUsageAttributionIds: ["gmp_mcp_codeassist_v1_aistudio"]
        });
        addResults(textRes?.places);
      } else if (categoryFilter === "hospital") {
        const nearbyRes = await Place.searchNearby({
          fields: SEARCH_FIELDS,
          locationRestriction: {
            center: centerLiteral,
            radius: clampedRadiusMeters
          },
          includedPrimaryTypes: ["hospital"],
          maxResultCount: 16,
          rankPreference: SearchNearbyRankPreference.DISTANCE,
          internalUsageAttributionIds: ["gmp_mcp_codeassist_v1_aistudio"]
        });
        addResults(nearbyRes?.places);
      } else if (categoryFilter === "blood_bank") {
        const textRes = await Place.searchByText({
          textQuery: "blood bank",
          fields: SEARCH_FIELDS,
          locationBias: {
            center: centerLiteral,
            radius: clampedRadiusMeters
          },
          maxResultCount: 15,
          ...(openNowOnly ? { isOpenNow: true } : {}),
          internalUsageAttributionIds: ["gmp_mcp_codeassist_v1_aistudio"]
        });
        addResults(textRes?.places);
      } else if (categoryFilter === "donation_center") {
        const textRes = await Place.searchByText({
          textQuery: "blood donation center",
          fields: SEARCH_FIELDS,
          locationBias: {
            center: centerLiteral,
            radius: clampedRadiusMeters
          },
          maxResultCount: 15,
          ...(openNowOnly ? { isOpenNow: true } : {}),
          internalUsageAttributionIds: ["gmp_mcp_codeassist_v1_aistudio"]
        });
        addResults(textRes?.places);
      } else if (categoryFilter === "emergency") {
        const textRes = await Place.searchByText({
          textQuery: "emergency hospital trauma center",
          fields: SEARCH_FIELDS,
          locationBias: {
            center: centerLiteral,
            radius: clampedRadiusMeters
          },
          maxResultCount: 15,
          ...(openNowOnly ? { isOpenNow: true } : {}),
          internalUsageAttributionIds: ["gmp_mcp_codeassist_v1_aistudio"]
        });
        addResults(textRes?.places);
      } else {
        // "all": fetch nearby hospitals AND blood banks in parallel
        const [nearbyHospitals, bloodBanks] = await Promise.all([
          Place.searchNearby({
            fields: SEARCH_FIELDS,
            locationRestriction: {
              center: centerLiteral,
              radius: clampedRadiusMeters
            },
            includedPrimaryTypes: ["hospital"],
            maxResultCount: 12,
            rankPreference: SearchNearbyRankPreference.DISTANCE,
            internalUsageAttributionIds: ["gmp_mcp_codeassist_v1_aistudio"]
          }),
          Place.searchByText({
            textQuery: "blood bank",
            fields: SEARCH_FIELDS,
            locationBias: {
              center: centerLiteral,
              radius: clampedRadiusMeters
            },
            maxResultCount: 8,
            ...(openNowOnly ? { isOpenNow: true } : {}),
            internalUsageAttributionIds: ["gmp_mcp_codeassist_v1_aistudio"]
          })
        ]);
        addResults(bloodBanks?.places);
        addResults(nearbyHospitals?.places);
      }

      return Object.values(resultsById);
    };

    let activePromise;
    if (inFlightRef.current?.key === requestKey) {
      activePromise = inFlightRef.current.promise;
    } else {
      activePromise = executeSearch();
      inFlightRef.current = { key: requestKey, promise: activePromise };
    }

    setIsLoading(true);
    setError(null);

    activePromise
      .then((rawPlaces) => {
        if (cancelled || requestId !== requestIdRef.current) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = requestKey;

        const distOrigin =
          typeof originLat === "number" && typeof originLng === "number"
            ? { lat: originLat, lng: originLng }
            : centerLiteral;

        let normalized = rawPlaces
          .map((p) => {
            const cached = detailsCacheRef.current[p.id];
            const item = serializePlace(p, distOrigin, categoryFilter);
            return cached ? { ...item, ...cached, distanceKm: item.distanceKm } : item;
          })
          .filter((item) => item.position !== null);

        // Enforce radius limit when browsing without an explicit distant city query
        if (!trimmedQuery) {
          const withinRadius = normalized.filter(
            (item) => item.distanceKm == null || item.distanceKm <= radiusKm + 2
          );
          if (withinRadius.length > 0) {
            normalized = withinRadius;
          }
        }

        if (openNowOnly) {
          normalized = normalized.filter((item) => item.openStatus?.isOpen !== false);
        }

        normalized.sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999));
        setPlaces(normalized);
        setIsLoading(false);
      })
      .catch((err) => {
        if (cancelled || requestId !== requestIdRef.current) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        // Latch failed key so we never auto-retry on 429/403/400
        lastFetchedKeyRef.current = requestKey;
        setIsLoading(false);
        const quotaHit = isMapsQuotaError(err);
        setError(
          quotaHit
            ? "Google Maps Places quota reached. Please try again later or update your API project."
            : err instanceof Error
            ? err.message
            : "Unable to load nearby hospitals and blood banks."
        );
      });

    return () => {
      cancelled = true;
    };
  }, [
    placesLib,
    centerLat,
    centerLng,
    originLat,
    originLng,
    clampedRadiusMeters,
    radiusKm,
    categoryFilter,
    trimmedQuery,
    openNowOnly,
    retryTick
  ]);

  const loadPlaceDetails = useCallback(
    async (placeItem) => {
      if (!placesLib || !placeItem?.id) return placeItem;
      if (detailsCacheRef.current[placeItem.id]) {
        return { ...placeItem, ...detailsCacheRef.current[placeItem.id] };
      }
      if (placeItem.detailsLoaded && placeItem.phone !== undefined) {
        return placeItem;
      }

      setDetailLoadingId(placeItem.id);
      try {
        const target =
          placeItem._placeInstance ||
          new placesLib.Place({ id: placeItem.id });

        await target.fetchFields({ fields: DETAIL_FIELDS });

        const distOrigin =
          typeof originLat === "number" && typeof originLng === "number"
            ? { lat: originLat, lng: originLng }
            : searchCenter;

        const enriched = serializePlace(target, distOrigin, categoryFilter);
        detailsCacheRef.current[placeItem.id] = enriched;

        setPlaces((prev) =>
          prev.map((item) =>
            item.id === placeItem.id
              ? { ...enriched, distanceKm: item.distanceKm ?? enriched.distanceKm }
              : item
          )
        );
        return enriched;
      } catch (err) {
        isMapsQuotaError(err);
        return placeItem;
      } finally {
        setDetailLoadingId(null);
      }
    },
    [placesLib, originLat, originLng, searchCenter, categoryFilter]
  );

  const retry = useCallback(() => {
    lastFetchedKeyRef.current = null;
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
    isReady: Boolean(placesLib)
  };
}
