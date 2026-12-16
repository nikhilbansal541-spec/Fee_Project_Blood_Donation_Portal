// OpenStreetMap Overpass, Nominatim, and OSRM utilities for BloodCare Locator

export const OSM_TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
export const OSM_TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

const OVERPASS_ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://lz4.overpass-api.de/api/interpreter"
];

const NOMINATIM_SEARCH_URL = "https://nominatim.openstreetmap.org/search";

const OSRM_PROFILE_ENDPOINTS = {
  DRIVING: [
    "https://routing.openstreetmap.de/routed-car/route/v1/driving",
    "https://router.project-osrm.org/route/v1/driving"
  ],
  WALKING: [
    "https://routing.openstreetmap.de/routed-foot/route/v1/foot",
    "https://router.project-osrm.org/route/v1/foot"
  ],
  CYCLING: [
    "https://routing.openstreetmap.de/routed-bike/route/v1/bike",
    "https://router.project-osrm.org/route/v1/cycling"
  ]
};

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

export function buildOsmDirectionsUrl({
  origin,
  destination,
  travelMode = "DRIVING"
}) {
  const engineMap = {
    DRIVING: "fossgis_osrm_car",
    WALKING: "fossgis_osrm_foot",
    CYCLING: "fossgis_osrm_bike"
  };
  const engine = engineMap[travelMode] || "fossgis_osrm_car";

  if (
    origin &&
    typeof origin.lat === "number" &&
    typeof origin.lng === "number" &&
    destination &&
    typeof destination.lat === "number" &&
    typeof destination.lng === "number"
  ) {
    return `https://www.openstreetmap.org/directions?engine=${engine}&route=${origin.lat.toFixed(
      5
    )}%2C${origin.lng.toFixed(5)}%3B${destination.lat.toFixed(5)}%2C${destination.lng.toFixed(
      5
    )}`;
  }

  if (
    destination &&
    typeof destination.lat === "number" &&
    typeof destination.lng === "number"
  ) {
    return `https://www.openstreetmap.org/directions?engine=${engine}&to=${destination.lat.toFixed(
      5
    )}%2C${destination.lng.toFixed(5)}`;
  }

  return "https://www.openstreetmap.org/directions";
}

const OSM_DAY_INDEX = {
  Su: 0,
  Mo: 1,
  Tu: 2,
  We: 3,
  Th: 4,
  Fr: 5,
  Sa: 6
};

const OSM_DAY_LABEL = {
  0: "Sunday",
  1: "Monday",
  2: "Tuesday",
  3: "Wednesday",
  4: "Thursday",
  5: "Friday",
  6: "Saturday"
};

function expandDayRange(dayPart) {
  const days = new Set();
  const segments = dayPart
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  for (const seg of segments) {
    if (seg.includes("-")) {
      const [startStr, endStr] = seg.split("-").map((s) => s.trim().slice(0, 2));
      const start = OSM_DAY_INDEX[startStr];
      const end = OSM_DAY_INDEX[endStr];
      if (start !== undefined && end !== undefined) {
        let cur = start;
        for (let guard = 0; guard < 7; guard++) {
          days.add(cur);
          if (cur === end) break;
          cur = (cur + 1) % 7;
        }
      }
    } else {
      const idx = OSM_DAY_INDEX[seg.slice(0, 2)];
      if (idx !== undefined) days.add(idx);
    }
  }
  return Array.from(days);
}

function parseMinutes(hhmm) {
  const match = /^(\d{1,2}):(\d{2})$/.exec((hhmm || "").trim());
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h < 0 || h > 24 || m < 0 || m > 59) return null;
  return h * 60 + m;
}

export function parseOsmOpeningHours(rawHours, isEmergency = false) {
  if (!rawHours || typeof rawHours !== "string" || !rawHours.trim()) {
    return {
      isOpen: null,
      is24x7: false,
      label: isEmergency ? "Emergency unit · Call to confirm" : "Hours not listed",
      weekdayDescriptions: []
    };
  }

  const trimmed = rawHours.trim();
  const normalized = trimmed.toLowerCase();

  if (normalized === "24/7" || normalized.includes("24/7") || normalized === "mo-su 00:00-24:00") {
    return {
      isOpen: true,
      is24x7: true,
      label: "Open 24 Hours",
      weekdayDescriptions: ["Open 24 hours (Monday – Sunday)"]
    };
  }

  const rules = trimmed
    .split(";")
    .map((r) => r.trim())
    .filter(Boolean);

  const now = new Date();
  const today = now.getDay();
  const minutesNow = now.getHours() * 60 + now.getMinutes();

  let matchedAnySchedule = false;
  let openNow = false;
  const descriptions = [];

  for (const rule of rules) {
    descriptions.push(rule);
    if (rule.toLowerCase().includes("off") || rule.toLowerCase().includes("closed")) {
      continue;
    }

    const match = /^(?:([A-Za-z,-]+)\s+)?(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})$/.exec(rule);
    if (!match) continue;

    const dayExpr = match[1];
    const startMin = parseMinutes(match[2]);
    const endMin = parseMinutes(match[3]);
    if (startMin == null || endMin == null) continue;

    matchedAnySchedule = true;
    const targetDays = dayExpr ? expandDayRange(dayExpr) : [0, 1, 2, 3, 4, 5, 6];

    if (targetDays.includes(today)) {
      if (endMin > startMin) {
        if (minutesNow >= startMin && minutesNow < endMin) openNow = true;
      } else {
        if (minutesNow >= startMin || minutesNow < endMin) openNow = true;
      }
    }
  }

  if (matchedAnySchedule) {
    return {
      isOpen: openNow,
      is24x7: false,
      label: openNow ? "Open Now" : "Closed Now",
      weekdayDescriptions:
        descriptions.length > 0 ? descriptions : [`${OSM_DAY_LABEL[today]}: ${trimmed}`]
    };
  }

  return {
    isOpen: null,
    is24x7: false,
    label: trimmed.length <= 28 ? trimmed : "See hours",
    weekdayDescriptions: [trimmed]
  };
}

export function formatOsmAddress(tags = {}, fallbackCity = "") {
  if (tags["addr:full"]) return String(tags["addr:full"]).trim();

  const streetLine = [tags["addr:housenumber"], tags["addr:street"]]
    .filter(Boolean)
    .join(" ")
    .trim();

  const parts = [
    tags["addr:housename"],
    streetLine,
    tags["addr:suburb"] || tags["addr:neighbourhood"] || tags["addr:locality"],
    tags["addr:city"] || tags["addr:town"] || tags["addr:village"] || fallbackCity,
    tags["addr:state"],
    tags["addr:postcode"]
  ]
    .map((p) => (p ? String(p).trim() : ""))
    .filter(Boolean);

  const deduped = [];
  for (const part of parts) {
    if (!deduped.some((existing) => existing.toLowerCase() === part.toLowerCase())) {
      deduped.push(part);
    }
  }
  return deduped.join(", ");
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
  return parts[0] || fallbackCity;
}

export function classifyOsmFacility(tags = {}, name = "", activeFilter = "all") {
  const lowerName = (name || "").toLowerCase();
  const healthcare = String(tags.healthcare || "").toLowerCase();
  const amenity = String(tags.amenity || "").toLowerCase();
  const emergencyTag = String(tags.emergency || "").toLowerCase();
  const speciality = String(tags["healthcare:speciality"] || "").toLowerCase();

  if (
    healthcare === "blood_bank" ||
    amenity === "blood_bank" ||
    lowerName.includes("blood bank") ||
    lowerName.includes("blood center") ||
    lowerName.includes("blood centre") ||
    lowerName.includes("transfusion") ||
    lowerName.includes("red cross") ||
    lowerName.includes("rotary blood")
  ) {
    return "blood_bank";
  }

  if (
    healthcare === "blood_donation" ||
    tags.donation === "blood" ||
    lowerName.includes("blood donation") ||
    lowerName.includes("donor center") ||
    lowerName.includes("donor centre") ||
    lowerName.includes("plasma") ||
    lowerName.includes("apheresis")
  ) {
    return "donation_center";
  }

  if (
    emergencyTag === "yes" ||
    speciality.includes("emergency") ||
    speciality.includes("trauma") ||
    lowerName.includes("emergency") ||
    lowerName.includes("trauma") ||
    lowerName.includes("casualty") ||
    lowerName.includes("critical care") ||
    activeFilter === "emergency"
  ) {
    return "emergency";
  }

  if (activeFilter === "blood_bank") return "blood_bank";
  if (activeFilter === "donation_center") return "donation_center";
  return "hospital";
}

function cleanPhoneNumber(tags = {}) {
  const raw =
    tags.phone ||
    tags["contact:phone"] ||
    tags["phone:mobile"] ||
    tags["contact:mobile"] ||
    null;
  if (!raw) return null;
  return String(raw).split(";")[0].trim() || null;
}

function cleanWebsiteUrl(tags = {}) {
  const raw = tags.website || tags["contact:website"] || tags.url || null;
  if (!raw) return null;
  const trimmed = String(raw).trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(trimmed)) return `https://${trimmed}`;
  return null;
}

export function normalizeOverpassElement(el, originCoords, activeFilter = "all") {
  let lat = typeof el.lat === "number" ? el.lat : el.center?.lat;
  let lng = typeof el.lon === "number" ? el.lon : el.center?.lon;

  if ((typeof lat !== "number" || typeof lng !== "number") && el.bounds) {
    const { minlat, maxlat, minlon, maxlon } = el.bounds;
    if (
      typeof minlat === "number" &&
      typeof maxlat === "number" &&
      typeof minlon === "number" &&
      typeof maxlon === "number"
    ) {
      lat = (minlat + maxlat) / 2;
      lng = (minlon + maxlon) / 2;
    }
  }

  if (
    typeof lat !== "number" ||
    typeof lng !== "number" ||
    Number.isNaN(lat) ||
    Number.isNaN(lng) ||
    Math.abs(lat) > 90 ||
    Math.abs(lng) > 180 ||
    (lat === 0 && lng === 0)
  ) {
    return null;
  }

  const tags = el.tags || {};
  if (String(tags.amenity || "").toLowerCase() === "veterinary") return null;

  const displayName =
    tags.name ||
    tags["name:en"] ||
    tags.short_name ||
    tags.official_name ||
    tags.operator ||
    (tags.healthcare === "blood_bank" || tags.amenity === "blood_bank"
      ? "Blood Bank"
      : tags.healthcare === "blood_donation"
      ? "Blood Donation Center"
      : tags.amenity === "clinic" || tags.healthcare === "clinic"
      ? "Medical Clinic"
      : "Hospital");

  if (/\b(pet hospital|veterinary|animal hospital|vet clinic)\b/i.test(displayName)) {
    return null;
  }

  const formattedAddress =
    formatOsmAddress(tags) ||
    [tags["addr:district"], tags["addr:state"], tags["addr:country"]]
      .filter(Boolean)
      .join(", ") ||
    `Coordinates: ${lat.toFixed(4)}, ${lng.toFixed(4)}`;

  const city =
    tags["addr:city"] ||
    tags["addr:town"] ||
    tags["addr:village"] ||
    extractCityFromAddress(formattedAddress, "");

  const category = classifyOsmFacility(tags, displayName, activeFilter);
  const isEmergency =
    category === "emergency" || String(tags.emergency || "").toLowerCase() === "yes";

  const openStatus = parseOsmOpeningHours(tags.opening_hours, isEmergency);

  const distanceKm =
    originCoords &&
    typeof originCoords.lat === "number" &&
    typeof originCoords.lng === "number"
      ? haversineDistanceKm(originCoords.lat, originCoords.lng, lat, lng)
      : null;

  const osmId = `${el.type || "node"}-${el.id}`;
  const osmUrl = `https://www.openstreetmap.org/${el.type || "node"}/${el.id}`;

  return {
    id: osmId,
    osmType: el.type || "node",
    osmNumericId: el.id,
    displayName,
    formattedAddress,
    city,
    position: { lat, lng },
    distanceKm,
    rating: null,
    userRatingCount: null,
    primaryType: tags.healthcare || tags.amenity || "hospital",
    category,
    phone: cleanPhoneNumber(tags),
    websiteURI: cleanWebsiteUrl(tags),
    osmUrl,
    weekdayDescriptions: openStatus.weekdayDescriptions,
    openStatus,
    emergency: isEmergency,
    attributions: [
      {
        provider: "OpenStreetMap contributors",
        providerURI: osmUrl
      }
    ],
    detailsLoaded: true
  };
}

export function normalizeNominatimPlace(item, originCoords, activeFilter = "all") {
  const lat = Number(item.lat);
  const lng = Number(item.lon);
  if (Number.isNaN(lat) || Number.isNaN(lng)) return null;

  if (item.type === "veterinary") return null;
  const addr = item.address || {};
  const nameFromAddr =
    item.name ||
    addr.hospital ||
    addr.clinic ||
    (item.display_name ? item.display_name.split(",")[0].trim() : "Healthcare Facility");
  if (/\b(pet hospital|veterinary|animal hospital)\b/i.test(nameFromAddr)) {
    return null;
  }

  const city =
    addr.city ||
    addr.town ||
    addr.village ||
    addr.state_district ||
    extractCityFromAddress(item.display_name, "");

  const category = classifyOsmFacility(
    {
      amenity: item.type,
      healthcare: item.category === "healthcare" ? item.type : ""
    },
    nameFromAddr,
    activeFilter
  );

  const distanceKm =
    originCoords &&
    typeof originCoords.lat === "number" &&
    typeof originCoords.lng === "number"
      ? haversineDistanceKm(originCoords.lat, originCoords.lng, lat, lng)
      : null;

  const osmType = item.osm_type || "node";
  const osmNumericId = item.osm_id || item.place_id;
  const osmUrl =
    item.osm_type && item.osm_id
      ? `https://www.openstreetmap.org/${item.osm_type}/${item.osm_id}`
      : "https://www.openstreetmap.org/";

  return {
    id: `${osmType}-${osmNumericId}`,
    osmType,
    osmNumericId,
    displayName: nameFromAddr,
    formattedAddress: item.display_name || `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
    city,
    position: { lat, lng },
    distanceKm,
    rating: null,
    userRatingCount: null,
    primaryType: item.type || "hospital",
    category,
    phone: item.extratags?.phone || item.extratags?.["contact:phone"] || null,
    websiteURI: cleanWebsiteUrl(item.extratags || {}) || null,
    osmUrl,
    weekdayDescriptions: item.extratags?.opening_hours
      ? [item.extratags.opening_hours]
      : [],
    openStatus: parseOsmOpeningHours(
      item.extratags?.opening_hours,
      category === "emergency"
    ),
    emergency: category === "emergency",
    attributions: [
      {
        provider: "OpenStreetMap contributors",
        providerURI: osmUrl
      }
    ],
    detailsLoaded: Boolean(item.extratags)
  };
}

function escapeOverpassRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function buildOverpassQuery({
  lat,
  lng,
  radiusMeters,
  bounds = null,
  categoryFilter,
  nameFilter = ""
}) {
  const areaFilter =
    bounds &&
    typeof bounds.south === "number" &&
    typeof bounds.west === "number" &&
    typeof bounds.north === "number" &&
    typeof bounds.east === "number"
      ? `(${bounds.south.toFixed(5)},${bounds.west.toFixed(5)},${bounds.north.toFixed(
          5
        )},${bounds.east.toFixed(5)})`
      : `(around:${Math.round(radiusMeters)},${lat.toFixed(5)},${lng.toFixed(5)})`;

  const cleanName = nameFilter.trim();
  const nameClause = cleanName
    ? `["name"~"${escapeOverpassRegex(cleanName)}",i]`
    : "";

  const statements = [];

  if (cleanName) {
    statements.push(
      `nwr${areaFilter}["amenity"~"hospital|clinic|blood_bank"]${nameClause};`,
      `nwr${areaFilter}["healthcare"~"hospital|clinic|blood_bank|blood_donation"]${nameClause};`
    );
  } else if (categoryFilter === "blood_bank") {
    statements.push(
      `nwr${areaFilter}["healthcare"="blood_bank"];`,
      `nwr${areaFilter}["amenity"="blood_bank"];`,
      `nwr${areaFilter}["healthcare"="blood_donation"];`,
      `node${areaFilter}["name"~"blood bank|blood center|blood centre|rotary blood|red cross|transfusion",i];`,
      `way${areaFilter}["name"~"blood bank|blood center|blood centre|rotary blood|red cross|transfusion",i];`
    );
  } else if (categoryFilter === "donation_center") {
    statements.push(
      `nwr${areaFilter}["healthcare"="blood_donation"];`,
      `nwr${areaFilter}["donation"="blood"];`,
      `nwr${areaFilter}["healthcare"="blood_bank"];`,
      `nwr${areaFilter}["amenity"="blood_bank"];`
    );
  } else if (categoryFilter === "emergency") {
    statements.push(
      `nwr${areaFilter}["amenity"="hospital"]["emergency"="yes"];`,
      `nwr${areaFilter}["healthcare"="hospital"]["emergency"="yes"];`,
      `nwr${areaFilter}["amenity"="hospital"];`,
      `nwr${areaFilter}["healthcare"="hospital"];`
    );
  } else if (categoryFilter === "hospital") {
    statements.push(
      `nwr${areaFilter}["amenity"="hospital"];`,
      `nwr${areaFilter}["healthcare"="hospital"];`,
      `nwr${areaFilter}["amenity"="clinic"];`,
      `nwr${areaFilter}["healthcare"="clinic"];`
    );
  } else {
    statements.push(
      `nwr${areaFilter}["healthcare"~"blood_bank|blood_donation"];`,
      `nwr${areaFilter}["amenity"="blood_bank"];`,
      `nwr${areaFilter}["amenity"="hospital"];`,
      `nwr${areaFilter}["healthcare"="hospital"];`,
      `nwr${areaFilter}["amenity"="clinic"];`,
      `nwr${areaFilter}["healthcare"="clinic"];`
    );
  }

  return `[out:json][timeout:10];(${statements.join("")});out center 100;`;
}

async function querySingleOverpassMirror(endpoint, query, parentSignal, timeoutMs = 4800) {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);
  const onParentAbort = () => controller.abort();

  if (parentSignal) {
    if (parentSignal.aborted) {
      window.clearTimeout(timeoutId);
      throw new DOMException("Aborted", "AbortError");
    }
    parentSignal.addEventListener("abort", onParentAbort, { once: true });
  }

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8"
      },
      body: `data=${encodeURIComponent(query)}`,
      signal: controller.signal
    });
    if (!res.ok) {
      throw new Error(`OpenStreetMap Overpass HTTP ${res.status}`);
    }
    const rawText = await res.text();
    if (!rawText.trim().startsWith("{")) {
      throw new Error("Overpass returned non-JSON response");
    }
    const parsed = JSON.parse(rawText);
    if (!parsed || !Array.isArray(parsed.elements)) {
      throw new Error("Overpass JSON missing elements array");
    }
    return parsed;
  } catch (err) {
    if (err?.name === "AbortError" && !parentSignal?.aborted) {
      throw new Error("OpenStreetMap Overpass request timed out");
    }
    throw err;
  } finally {
    window.clearTimeout(timeoutId);
    if (parentSignal) {
      parentSignal.removeEventListener("abort", onParentAbort);
    }
  }
}

export async function fetchOverpassJson(query, signal) {
  if (signal?.aborted) {
    throw new DOMException("Aborted", "AbortError");
  }

  const raceController = new AbortController();
  const onOuterAbort = () => raceController.abort();
  if (signal) {
    signal.addEventListener("abort", onOuterAbort, { once: true });
  }

  try {
    const result = await Promise.any(
      OVERPASS_ENDPOINTS.map((endpoint) =>
        querySingleOverpassMirror(endpoint, query, raceController.signal, 4800)
      )
    );
    raceController.abort();
    return result;
  } catch (err) {
    if (signal?.aborted) {
      throw new DOMException("Aborted", "AbortError");
    }
    if (err instanceof AggregateError && err.errors?.length) {
      throw err.errors[0];
    }
    throw err || new Error("OpenStreetMap Overpass directory is temporarily unavailable.");
  } finally {
    if (signal) {
      signal.removeEventListener("abort", onOuterAbort);
    }
  }
}

export async function fetchNominatimSearch(
  query,
  { limit = 6, center = null, extratags = false, bounded = false, viewbox = null, signal } = {}
) {
  const params = new URLSearchParams({
    format: "jsonv2",
    addressdetails: "1",
    limit: String(limit),
    q: query
  });
  if (extratags) {
    params.set("extratags", "1");
  }
  if (viewbox) {
    params.set("viewbox", viewbox);
    if (bounded) params.set("bounded", "1");
  } else if (center && typeof center.lat === "number" && typeof center.lng === "number") {
    const delta = 0.6;
    params.set(
      "viewbox",
      `${(center.lng - delta).toFixed(4)},${(center.lat + delta).toFixed(4)},${(
        center.lng + delta
      ).toFixed(4)},${(center.lat - delta).toFixed(4)}`
    );
  }

  const timeoutController = new AbortController();
  const timeoutId = window.setTimeout(() => timeoutController.abort(), 8000);
  const onParentAbort = () => timeoutController.abort();
  if (signal) {
    if (signal.aborted) {
      window.clearTimeout(timeoutId);
      throw new DOMException("Aborted", "AbortError");
    }
    signal.addEventListener("abort", onParentAbort, { once: true });
  }

  try {
    const res = await fetch(`${NOMINATIM_SEARCH_URL}?${params.toString()}`, {
      headers: {
        Accept: "application/json"
      },
      signal: timeoutController.signal
    });
    if (!res.ok) {
      throw new Error(`OpenStreetMap Nominatim HTTP ${res.status}`);
    }
    return await res.json();
  } catch (err) {
    if (signal?.aborted) {
      throw new DOMException("Aborted", "AbortError");
    }
    throw err;
  } finally {
    window.clearTimeout(timeoutId);
    if (signal) {
      signal.removeEventListener("abort", onParentAbort);
    }
  }
}

function sleepAbortable(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const timer = window.setTimeout(() => {
      if (signal) signal.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      window.clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    };
    if (signal) signal.addEventListener("abort", onAbort, { once: true });
  });
}

export async function fetchNominatimNearbyFallback({
  lat,
  lng,
  radiusMeters,
  bounds = null,
  categoryFilter,
  signal
}) {
  let viewbox;
  if (
    bounds &&
    typeof bounds.south === "number" &&
    typeof bounds.west === "number" &&
    typeof bounds.north === "number" &&
    typeof bounds.east === "number"
  ) {
    viewbox = `${bounds.west.toFixed(4)},${bounds.north.toFixed(4)},${bounds.east.toFixed(
      4
    )},${bounds.south.toFixed(4)}`;
  } else {
    const km = Math.max(radiusMeters / 1000, 3);
    const dLat = km / 111.32;
    const cosLat = Math.max(Math.cos((lat * Math.PI) / 180), 0.2);
    const dLng = km / (111.32 * cosLat);
    viewbox = `${(lng - dLng).toFixed(4)},${(lat + dLat).toFixed(4)},${(
      lng + dLng
    ).toFixed(4)},${(lat - dLat).toFixed(4)}`;
  }

  const queries =
    categoryFilter === "blood_bank" || categoryFilter === "donation_center"
      ? ["blood bank"]
      : categoryFilter === "hospital" || categoryFilter === "emergency"
      ? ["hospital"]
      : ["hospital", "blood bank"];

  const items = [];
  let lastError = null;
  let succeededCount = 0;

  // Query Nominatim sequentially (polite gap) to respect Nominatim's 1 req/s rate limit
  for (let i = 0; i < queries.length; i++) {
    if (signal?.aborted) {
      throw new DOMException("Aborted", "AbortError");
    }
    if (i > 0) {
      await sleepAbortable(1050, signal);
    }
    try {
      const list = await fetchNominatimSearch(queries[i], {
        limit: 25,
        extratags: true,
        bounded: true,
        viewbox,
        signal
      });
      succeededCount++;
      if (Array.isArray(list)) {
        items.push(...list);
      }
    } catch (err) {
      if (signal?.aborted || err?.name === "AbortError") {
        throw err;
      }
      lastError = err;
    }
  }

  if (succeededCount === 0 && lastError) {
    throw lastError;
  }
  return items;
}

export async function fetchOsrmRoute({ origin, destination, travelMode = "DRIVING", signal }) {
  const endpoints = OSRM_PROFILE_ENDPOINTS[travelMode] || OSRM_PROFILE_ENDPOINTS.DRIVING;
  const coords = `${origin.lng.toFixed(6)},${origin.lat.toFixed(6)};${destination.lng.toFixed(
    6
  )},${destination.lat.toFixed(6)}`;

  let lastError = null;
  for (const base of endpoints) {
    try {
      const url = `${base}/${coords}?overview=full&geometries=geojson`;
      const res = await fetch(url, { signal });
      if (!res.ok) {
        throw new Error(`Routing HTTP ${res.status}`);
      }
      const data = await res.json();
      if (data.code !== "Ok" || !data.routes?.length) {
        throw new Error("No road route found between these coordinates.");
      }
      const route = data.routes[0];
      const latLngs = (route.geometry?.coordinates || []).map(([lng, lat]) => [lat, lng]);
      if (latLngs.length === 0) {
        throw new Error("Route geometry unavailable.");
      }

      let minLat = 90;
      let maxLat = -90;
      let minLng = 180;
      let maxLng = -180;
      for (const [lat, lng] of latLngs) {
        if (lat < minLat) minLat = lat;
        if (lat > maxLat) maxLat = lat;
        if (lng < minLng) minLng = lng;
        if (lng > maxLng) maxLng = lng;
      }

      return {
        coordinates: latLngs,
        bounds: [
          [minLat, minLng],
          [maxLat, maxLng]
        ],
        distanceMeters: route.distance ?? 0,
        durationMillis: (route.duration ?? 0) * 1000,
        travelMode
      };
    } catch (err) {
      if (signal?.aborted || err?.name === "AbortError") {
        throw err;
      }
      lastError = err;
    }
  }
  throw lastError || new Error("Unable to compute road route preview.");
}
