export function isMapsQuotaError(err) {
  if (!err) return false;
  const msg = String(err instanceof Error ? err.message : err).toUpperCase();
  const status = String(err?.status ?? err?.code ?? "").toUpperCase();
  const hit =
    msg.includes("RESOURCE_EXHAUSTED") ||
    msg.includes("OVER_QUERY_LIMIT") ||
    msg.includes("OVERQUOTAMAPERROR") ||
    msg.includes("QUOTAEXCEEDEDERROR") ||
    msg.includes("429") ||
    status === "RESOURCE_EXHAUSTED" ||
    status === "OVER_QUERY_LIMIT" ||
    status === "429";

  if (hit && typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("gmp-quota-exceeded"));
  }
  return hit;
}

export function haversineDistanceKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function formatDistanceKm(km) {
  if (km == null || Number.isNaN(km)) return "";
  if (km < 1) {
    return `${Math.round(km * 1000)} m`;
  }
  return `${km.toFixed(1)} km`;
}

export function formatDurationMillis(durationMillis) {
  if (durationMillis == null || Number.isNaN(durationMillis)) return "";
  const totalMinutes = Math.max(1, Math.round(durationMillis / 60000));
  if (totalMinutes < 60) {
    return `${totalMinutes} min`;
  }
  const hrs = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return mins > 0 ? `${hrs} hr ${mins} min` : `${hrs} hr`;
}

export function buildGoogleMapsDirectionsUrl({
  origin,
  destination,
  destinationPlaceId,
  destinationName,
  travelMode = "DRIVING"
}) {
  const modeMap = {
    DRIVING: "driving",
    WALKING: "walking",
    TRANSIT: "transit",
    BICYCLING: "bicycling"
  };
  const params = new URLSearchParams({ api: "1" });
  if (origin && typeof origin.lat === "number" && typeof origin.lng === "number") {
    params.set("origin", `${origin.lat},${origin.lng}`);
  }
  if (destination && typeof destination.lat === "number" && typeof destination.lng === "number") {
    params.set("destination", `${destination.lat},${destination.lng}`);
  } else if (destinationName) {
    params.set("destination", destinationName);
  }
  if (destinationPlaceId) {
    params.set("destination_place_id", destinationPlaceId);
  }
  params.set("travelmode", modeMap[travelMode] || "driving");
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

export function getOpenStatusFromHours(regularOpeningHours) {
  if (!regularOpeningHours) {
    return { isOpen: null, is24x7: false, label: "Hours not listed" };
  }

  const descriptions = regularOpeningHours.weekdayDescriptions || [];
  const all24 =
    descriptions.length > 0 &&
    descriptions.every((line) => line.toLowerCase().includes("open 24 hours"));
  if (all24) {
    return { isOpen: true, is24x7: true, label: "Open 24 Hours" };
  }

  const periods = regularOpeningHours.periods || [];
  if (periods.length === 1 && periods[0].open && !periods[0].close) {
    return { isOpen: true, is24x7: true, label: "Open 24 Hours" };
  }

  if (periods.length > 0) {
    const now = new Date();
    const day = now.getDay();
    const minutesNow = now.getHours() * 60 + now.getMinutes();

    for (const period of periods) {
      const open = period.open;
      const close = period.close;
      if (!open) continue;
      const openDay = open.day;
      const openMin = (open.hour ?? 0) * 60 + (open.minute ?? 0);

      if (!close) {
        if (openDay === day && minutesNow >= openMin) {
          return { isOpen: true, is24x7: false, label: "Open Now" };
        }
        continue;
      }

      const closeDay = close.day;
      const closeMin = (close.hour ?? 0) * 60 + (close.minute ?? 0);

      if (openDay === closeDay) {
        if (day === openDay && minutesNow >= openMin && minutesNow < closeMin) {
          return { isOpen: true, is24x7: false, label: "Open Now" };
        }
      } else {
        // Overnight shift
        const isAfterOpen = day === openDay && minutesNow >= openMin;
        const isBeforeClose = day === closeDay && minutesNow < closeMin;
        if (isAfterOpen || isBeforeClose) {
          return { isOpen: true, is24x7: false, label: "Open Now" };
        }
      }
    }
    return { isOpen: false, is24x7: false, label: "Closed Now" };
  }

  return { isOpen: null, is24x7: false, label: "See hours" };
}

export function classifyFacilityCategory(place, activeFilter) {
  const name = (place.displayName || "").toLowerCase();
  const primary = (place.primaryType || "").toLowerCase();
  const types = (place.types || []).map((t) => String(t).toLowerCase());

  if (
    name.includes("blood bank") ||
    name.includes("blood center") ||
    name.includes("blood centre") ||
    name.includes("transfusion") ||
    name.includes("red cross") ||
    name.includes("rotary blood")
  ) {
    return "blood_bank";
  }
  if (
    name.includes("donation") ||
    name.includes("donor center") ||
    name.includes("donor centre") ||
    name.includes("plasma") ||
    name.includes("apheresis")
  ) {
    return "donation_center";
  }
  if (
    name.includes("emergency") ||
    name.includes("trauma") ||
    name.includes("casualty") ||
    name.includes("critical care") ||
    activeFilter === "emergency"
  ) {
    return "emergency";
  }
  if (
    primary === "hospital" ||
    types.includes("hospital") ||
    name.includes("hospital") ||
    name.includes("medical center") ||
    name.includes("medical centre") ||
    name.includes("clinic")
  ) {
    return "hospital";
  }
  if (activeFilter === "blood_bank") return "blood_bank";
  if (activeFilter === "donation_center") return "donation_center";
  return "hospital";
}

export function extractCityFromAddress(formattedAddress, fallbackCity = "") {
  if (!formattedAddress) return fallbackCity;
  const parts = formattedAddress
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length >= 3) {
    return parts[parts.length - 3].replace(/\d{5,6}/g, "").trim() || fallbackCity;
  }
  if (parts.length === 2) {
    return parts[0] || fallbackCity;
  }
  return fallbackCity;
}
