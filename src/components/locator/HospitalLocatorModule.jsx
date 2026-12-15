import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Map as GoogleMap, InfoWindow } from "@vis.gl/react-google-maps";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertCircle,
  AlertTriangle,
  Building2,
  Bus,
  Car,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Droplet,
  ExternalLink,
  Footprints,
  Globe,
  HeartHandshake,
  List,
  Loader2,
  LocateFixed,
  Map as MapIcon,
  MapPin,
  Navigation,
  Phone,
  RefreshCw,
  Search,
  ShieldAlert,
  Siren,
  SplitSquareHorizontal,
  Star,
  X
} from "lucide-react";
import { useAutocompletePlaces } from "../../hooks/useAutocompletePlaces";
import { useHospitalPlaces } from "../../hooks/useHospitalPlaces";
import {
  buildGoogleMapsDirectionsUrl,
  formatDistanceKm,
  formatDurationMillis,
  haversineDistanceKm
} from "../../utils/mapsQuota";
import {
  AdvancedMarkerWithRef,
  CATEGORY_META,
  MapCameraController,
  RoutePreviewController,
  UserLocationMarker
} from "./MarkerPins";

const CITY_PRESETS = [
  { label: "Chandigarh", lat: 30.7333, lng: 76.7794 },
  { label: "Mohali", lat: 30.7046, lng: 76.7179 },
  { label: "Panchkula", lat: 30.6942, lng: 76.8606 },
  { label: "New Delhi", lat: 28.6139, lng: 77.209 },
  { label: "Bengaluru", lat: 12.9716, lng: 77.5946 },
  { label: "Mumbai", lat: 19.076, lng: 72.8777 }
];

const CATEGORY_TABS = [
  { id: "all", label: "All Nearby", icon: Compass },
  { id: "hospital", label: "Hospitals", icon: Building2 },
  { id: "blood_bank", label: "Blood Banks", icon: Droplet },
  { id: "emergency", label: "Emergency Care", icon: Siren },
  { id: "donation_center", label: "Donation Centers", icon: HeartHandshake }
];

const RADIUS_OPTIONS = [2, 5, 10, 25, 50];

const TRAVEL_MODES = [
  { id: "DRIVING", label: "Drive", icon: Car },
  { id: "WALKING", label: "Walk", icon: Footprints },
  { id: "TRANSIT", label: "Transit", icon: Bus }
];

export function HospitalLocatorModule({
  initialCategory = "all",
  onRequestAtHospital,
  onBookDonationSlot,
  onEmergencySOS,
  apiKeyAvailable = true,
  compactIntro = false
}) {
  const [searchCenter, setSearchCenter] = useState({
    lat: CITY_PRESETS[0].lat,
    lng: CITY_PRESETS[0].lng
  });
  const [activeCityLabel, setActiveCityLabel] = useState(CITY_PRESETS[0].label);
  const [userLocation, setUserLocation] = useState(null);
  const [geoStatus, setGeoStatus] = useState("idle"); // idle | requesting | granted | denied | error
  const [geoMessage, setGeoMessage] = useState("");

  const [categoryFilter, setCategoryFilter] = useState(initialCategory);
  const [radiusKm, setRadiusKm] = useState(10);
  const [openNowOnly, setOpenNowOnly] = useState(false);

  const [searchInput, setSearchInput] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [autocompleteOpen, setAutocompleteOpen] = useState(false);

  const [viewMode, setViewMode] = useState("split"); // split | map | list
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [hoveredPlaceId, setHoveredPlaceId] = useState(null);
  const [hoursExpanded, setHoursExpanded] = useState(false);

  const [cameraTarget, setCameraTarget] = useState({
    center: { lat: CITY_PRESETS[0].lat, lng: CITY_PRESETS[0].lng },
    zoom: 12,
    nonce: 1
  });
  const [pannedCenter, setPannedCenter] = useState(null);

  // Navigation & Route Preview state
  const [travelMode, setTravelMode] = useState("DRIVING");
  const [originMode, setOriginMode] = useState("auto"); // auto (gps if available, else center) | gps | center
  const [routeEnabled, setRouteEnabled] = useState(false);
  const [routeState, setRouteState] = useState({
    routeInfo: null,
    isLoading: false,
    error: null
  });
  const routeRetryRef = useRef(null);
  const markerInstancesRef = useRef({});
  const searchBoxRef = useRef(null);

  useEffect(() => {
    setCategoryFilter(initialCategory || "all");
  }, [initialCategory]);

  // Close autocomplete dropdown on outside click
  useEffect(() => {
    const handlePointerDown = (e) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setAutocompleteOpen(false);
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, []);

  const bumpCamera = useCallback((nextTarget) => {
    setCameraTarget((prev) => ({
      ...nextTarget,
      nonce: (prev?.nonce || 0) + 1
    }));
  }, []);

  const {
    suggestions,
    isLoading: acLoading,
    error: acError,
    retry: retryAutocomplete,
    resetSession
  } = useAutocompletePlaces(
    autocompleteOpen ? searchInput : "",
    searchCenter
  );

  const {
    places,
    isLoading: placesLoading,
    error: placesError,
    detailLoadingId,
    loadPlaceDetails,
    retry: retryPlaces
  } = useHospitalPlaces({
    searchCenter,
    userLocation,
    radiusKm,
    categoryFilter,
    searchQuery: submittedQuery,
    openNowOnly
  });

  // Separate Places query strictly for Nearby Blood Banks / Donation Centers section when user is browsing general Hospitals
  const nearbyBloodBanks = useMemo(
    () =>
      places.filter(
        (p) =>
          p.category === "blood_bank" ||
          p.category === "donation_center" ||
          (p.displayName || "").toLowerCase().includes("blood")
      ),
    [places]
  );

  const registerMarker = useCallback((id, marker) => {
    if (marker) {
      markerInstancesRef.current[id] = marker;
    } else {
      delete markerInstancesRef.current[id];
    }
  }, []);

  // Request user geolocation ONLY upon explicit user action
  const handleRequestLocation = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGeoStatus("error");
      setGeoMessage("Geolocation is not supported by your browser. Select a city or search manually.");
      return;
    }

    setGeoStatus("requesting");
    setGeoMessage("Requesting browser location permission...");

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude
        };
        setUserLocation(coords);
        setSearchCenter(coords);
        setActiveCityLabel("Near You");
        setSubmittedQuery("");
        setPannedCenter(null);
        setOriginMode("gps");
        setGeoStatus("granted");
        setGeoMessage("Location active. Showing nearest facilities first.");
        bumpCamera({ center: coords, zoom: 13 });
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setGeoStatus("denied");
          setGeoMessage(
            "Location permission was denied. Enable location in browser settings or pick a city below."
          );
        } else if (err.code === err.TIMEOUT) {
          setGeoStatus("error");
          setGeoMessage("Location request timed out. Please try again or pick a city below.");
        } else {
          setGeoStatus("error");
          setGeoMessage("Current location unavailable. Search by city or area name instead.");
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000
      }
    );
  }, [bumpCamera]);

  const handleSelectCityPreset = useCallback(
    (preset) => {
      const coords = { lat: preset.lat, lng: preset.lng };
      setSearchCenter(coords);
      setActiveCityLabel(preset.label);
      setSubmittedQuery("");
      setSearchInput("");
      setSelectedPlace(null);
      setRouteEnabled(false);
      setPannedCenter(null);
      bumpCamera({ center: coords, zoom: 12 });
    },
    [bumpCamera]
  );

  const handleSelectPlace = useCallback(
    async (place) => {
      setSelectedPlace(place);
      setHoursExpanded(false);
      setRouteEnabled(false);
      setRouteState({ routeInfo: null, isLoading: false, error: null });

      if (place.position) {
        bumpCamera({ center: place.position, zoom: 14 });
      }

      const enriched = await loadPlaceDetails(place);
      if (enriched) {
        setSelectedPlace((curr) =>
          curr && curr.id === enriched.id
            ? { ...enriched, distanceKm: curr.distanceKm ?? enriched.distanceKm }
            : curr
        );
      }
    },
    [bumpCamera, loadPlaceDetails]
  );

  const handleSelectSuggestion = useCallback(
    async (suggestion) => {
      const prediction = suggestion?.placePrediction;
      if (!prediction) return;

      const label = prediction.text?.toString?.() || "";
      setSearchInput(label);
      setAutocompleteOpen(false);
      setSelectedPlace(null);
      setRouteEnabled(false);

      try {
        const placeObj = prediction.toPlace();
        await placeObj.fetchFields({
          fields: ["id", "displayName", "formattedAddress", "location", "viewport", "types"]
        });
        resetSession();

        const loc = placeObj.location;
        const lat = typeof loc?.lat === "function" ? loc.lat() : loc?.lat;
        const lng = typeof loc?.lng === "function" ? loc.lng() : loc?.lng;

        if (typeof lat === "number" && typeof lng === "number") {
          const coords = { lat, lng };
          setSearchCenter(coords);
          setActiveCityLabel(placeObj.displayName || label || "Searched Area");
          setPannedCenter(null);

          const isMedicalPlace = (placeObj.types || []).some((t) =>
            ["hospital", "doctor", "health", "pharmacy", "medical_lab"].includes(t)
          );
          if (isMedicalPlace && placeObj.displayName) {
            setSubmittedQuery(placeObj.displayName);
          } else {
            setSubmittedQuery("");
          }

          if (placeObj.viewport) {
            bumpCamera({ bounds: placeObj.viewport });
          } else {
            bumpCamera({ center: coords, zoom: 13 });
          }
        } else {
          setSubmittedQuery(label);
        }
      } catch {
        resetSession();
        setSubmittedQuery(label);
      }
    },
    [bumpCamera, resetSession]
  );

  const handleSearchSubmit = useCallback(
    (e) => {
      e.preventDefault();
      setAutocompleteOpen(false);
      const q = searchInput.trim();
      setSelectedPlace(null);
      setRouteEnabled(false);
      setSubmittedQuery(q);
    },
    [searchInput]
  );

  const handleClearSearch = useCallback(() => {
    setSearchInput("");
    setSubmittedQuery("");
    setAutocompleteOpen(false);
    resetSession();
  }, [resetSession]);

  const handleIdleCenterChange = useCallback(
    (newCenter) => {
      const movedKm = haversineDistanceKm(
        searchCenter.lat,
        searchCenter.lng,
        newCenter.lat,
        newCenter.lng
      );
      if (movedKm >= 1.2) {
        setPannedCenter(newCenter);
      }
    },
    [searchCenter]
  );

  const handleSearchPannedArea = useCallback(() => {
    if (!pannedCenter) return;
    setSearchCenter(pannedCenter);
    setActiveCityLabel("Map Area");
    setPannedCenter(null);
    setSelectedPlace(null);
    setRouteEnabled(false);
  }, [pannedCenter]);

  const handleEmergencyShortcut = useCallback(() => {
    setCategoryFilter("emergency");
    setOpenNowOnly(false);
    setSubmittedQuery("");
    setSelectedPlace(null);
    setRouteEnabled(false);
    if (!userLocation) {
      handleRequestLocation();
    } else {
      setSearchCenter(userLocation);
      bumpCamera({ center: userLocation, zoom: 13 });
    }
  }, [userLocation, handleRequestLocation, bumpCamera]);

  const handleNearbyBloodBanksShortcut = useCallback(() => {
    setCategoryFilter("blood_bank");
    setSubmittedQuery("");
    setSelectedPlace(null);
    setRouteEnabled(false);
  }, []);

  const handleRouteStateChange = useCallback((nextState) => {
    setRouteState(nextState);
  }, []);

  const routeOrigin = useMemo(() => {
    if (originMode === "gps" && userLocation) return userLocation;
    if (originMode === "center") return searchCenter;
    return userLocation || searchCenter;
  }, [originMode, userLocation, searchCenter]);

  const directionsUrl = useMemo(() => {
    if (!selectedPlace) return "";
    return buildGoogleMapsDirectionsUrl({
      origin: originMode === "gps" || userLocation ? routeOrigin : undefined,
      destination: selectedPlace.position,
      destinationPlaceId: selectedPlace.id,
      destinationName: selectedPlace.displayName,
      travelMode
    });
  }, [selectedPlace, originMode, userLocation, routeOrigin, travelMode]);

  const showMap = viewMode === "split" || viewMode === "map";
  const showList = viewMode === "split" || viewMode === "list";

  const selectedMarkerInstance = selectedPlace?.id
    ? markerInstancesRef.current[selectedPlace.id] || null
    : null;

  if (!apiKeyAvailable) {
    return (
      <section
        aria-label="Hospital and Blood Bank Locator"
        className="bg-[#12161f] border border-[#1e2533] rounded-2xl p-6 sm:p-8 text-center space-y-3"
      >
        <div className="w-12 h-12 rounded-xl bg-[#e60000]/15 border border-[#e60000]/40 flex items-center justify-center mx-auto text-[#ff5252]">
          <MapPin className="w-6 h-6" aria-hidden="true" />
        </div>
        <h2 className="text-xl font-extrabold text-white">
          Hospital &amp; Blood Bank Locator Setup Required
        </h2>
        <p className="text-sm text-[#8b95a5] max-w-lg mx-auto">
          Configure <code className="text-white font-mono-tabular">VITE_GOOGLE_MAPS_API_KEY</code> in your environment to enable the live interactive Google Maps locator, nearby hospital discovery, and directions.
        </p>
      </section>
    );
  }

  return (
    <section
      aria-label="Interactive Google Maps Hospital and Blood Bank Locator"
      className="space-y-5"
    >
      {/* Header Row with Emergency & Nearby Blood Banks Shortcuts */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-wider uppercase text-[#ff5252] mb-1">
            Live Google Maps Network
          </p>
          <h2
            className={`${
              compactIntro ? "text-xl sm:text-2xl" : "text-2xl sm:text-3xl"
            } font-extrabold text-white tracking-tight`}
          >
            Hospital &amp; Blood Bank Locator
          </h2>
          <p className="text-xs sm:text-sm text-[#8b95a5] mt-1 max-w-2xl">
            Discover nearby hospitals, blood banks, trauma centers, and donation hubs with live distance, hours, and turn-by-turn directions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleEmergencyShortcut}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
              categoryFilter === "emergency"
                ? "bg-[#e60000] border-[#ff5252] text-white shadow-[0_0_16px_rgba(230,0,0,0.45)]"
                : "bg-[#180b0d] hover:bg-[#e60000] border-[#e60000]/50 text-[#ff6b6b] hover:text-white"
            }`}
          >
            <Siren className="w-3.5 h-3.5" aria-hidden="true" />
            Emergency Hospital Finder
          </button>

          <button
            type="button"
            onClick={handleNearbyBloodBanksShortcut}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
              categoryFilter === "blood_bank"
                ? "bg-[#e60000] border-[#ff5252] text-white"
                : "bg-[#12161f] hover:bg-[#181d29] border-[#252e40] text-white"
            }`}
          >
            <Droplet className="w-3.5 h-3.5 text-[#ff5252]" aria-hidden="true" />
            Nearby Blood Banks
          </button>

          <button
            type="button"
            onClick={handleRequestLocation}
            disabled={geoStatus === "requesting"}
            className="px-3.5 py-2 rounded-lg bg-[#12161f] hover:bg-[#181d29] border border-[#252e40] hover:border-[#e60000]/60 text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            {geoStatus === "requesting" ? (
              <Loader2 className="w-3.5 h-3.5 text-sky-400 animate-spin" aria-hidden="true" />
            ) : (
              <LocateFixed className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
            )}
            <span>{userLocation ? "Update My Location" : "Use My Location"}</span>
          </button>
        </div>
      </div>

      {/* Search Bar, City Presets & Filters Panel */}
      <div className="bg-[#12161f] border border-[#1e2533] rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
          {/* Search Input with Google Places Autocomplete */}
          <div ref={searchBoxRef} className="lg:col-span-7 relative">
            <form onSubmit={handleSearchSubmit} className="flex gap-2">
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 text-[#8b95a5] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={searchInput}
                  onFocus={() => setAutocompleteOpen(true)}
                  onChange={(e) => {
                    setSearchInput(e.target.value);
                    setAutocompleteOpen(true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") setAutocompleteOpen(false);
                  }}
                  placeholder="Search hospital, blood bank, city, or area (e.g., AIIMS, Sector 12, Red Cross)..."
                  aria-label="Search hospitals and blood banks by name, city, or area"
                  className="w-full h-11 pl-10 pr-9 rounded-xl bg-[#090c12] border border-[#252e40] focus:border-[#e60000] text-sm text-white placeholder-[#6b7280] outline-none transition-colors"
                />
                {searchInput && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={handleClearSearch}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-md text-[#8b95a5] hover:text-white flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <button
                type="submit"
                className="btn-sheen h-11 px-4 sm:px-5 rounded-xl bg-[#e60000] hover:bg-[#c40000] text-white text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer"
              >
                Search
              </button>
            </form>

            {/* Autocomplete Suggestions Dropdown */}
            <AnimatePresence>
              {autocompleteOpen &&
                searchInput.trim().length >= 2 &&
                (acLoading || suggestions.length > 0 || acError) && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    className="absolute left-0 right-0 top-[48px] z-40 rounded-xl bg-[#0b0f17] border border-[#252e40] shadow-2xl overflow-hidden"
                  >
                    {acLoading && (
                      <div className="px-4 py-3 text-xs text-[#8b95a5] flex items-center gap-2">
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-[#ff5252]" />
                        Searching places...
                      </div>
                    )}

                    {!acLoading && acError && (
                      <div className="px-4 py-3 text-xs text-amber-300 flex items-center justify-between gap-2">
                        <span>Suggestions temporarily unavailable. Press Search to query directly.</span>
                        <button
                          type="button"
                          onClick={retryAutocomplete}
                          className="text-white underline font-semibold cursor-pointer"
                        >
                          Retry
                        </button>
                      </div>
                    )}

                    {!acLoading &&
                      suggestions.map((suggestion, index) => {
                        const pred = suggestion.placePrediction;
                        if (!pred) return null;
                        const mainText =
                          pred.mainText?.toString?.() || pred.text?.toString?.() || "";
                        const secondaryText = pred.secondaryText?.toString?.() || "";
                        return (
                          <button
                            key={pred.placeId || index}
                            type="button"
                            onClick={() => handleSelectSuggestion(suggestion)}
                            className="w-full px-4 py-2.5 text-left hover:bg-[#181d29] border-b last:border-b-0 border-[#1e2533] flex items-start gap-2.5 cursor-pointer transition-colors"
                          >
                            <MapPin
                              className="w-4 h-4 text-[#ff5252] shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-white truncate">
                                {mainText}
                              </p>
                              {secondaryText && (
                                <p className="text-[11px] text-[#8b95a5] truncate">
                                  {secondaryText}
                                </p>
                              )}
                            </div>
                          </button>
                        );
                      })}
                  </motion.div>
                )}
            </AnimatePresence>
          </div>

          {/* Radius, Open Now & View Toggle Controls */}
          <div className="lg:col-span-5 flex flex-wrap items-center justify-between lg:justify-end gap-2">
            {/* Radius Selector */}
            <label className="h-11 px-3 rounded-xl bg-[#090c12] border border-[#252e40] text-xs font-semibold text-[#9ca3af] inline-flex items-center gap-2">
              <span>Radius</span>
              <select
                value={radiusKm}
                onChange={(e) => setRadiusKm(Number(e.target.value))}
                aria-label="Search radius in kilometers"
                className="bg-transparent text-white font-mono-tabular font-bold outline-none cursor-pointer"
              >
                {RADIUS_OPTIONS.map((km) => (
                  <option key={km} value={km} className="bg-[#12161f] text-white">
                    {km} km
                  </option>
                ))}
              </select>
            </label>

            {/* Open Now Toggle */}
            <button
              type="button"
              onClick={() => setOpenNowOnly((prev) => !prev)}
              aria-pressed={openNowOnly}
              className={`h-11 px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                openNowOnly
                  ? "bg-emerald-500/15 border-emerald-500/50 text-emerald-300"
                  : "bg-[#090c12] border-[#252e40] text-[#9ca3af] hover:text-white"
              }`}
            >
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              Open Now
            </button>

            {/* Map / Split / List Toggle */}
            <div
              role="group"
              aria-label="View layout toggle"
              className="h-11 p-1 rounded-xl bg-[#090c12] border border-[#252e40] inline-flex items-center gap-1"
            >
              {[
                { id: "split", label: "Split", icon: SplitSquareHorizontal, hideOnMobile: true },
                { id: "map", label: "Map", icon: MapIcon },
                { id: "list", label: "List", icon: List }
              ].map((mode) => {
                const Icon = mode.icon;
                const active = viewMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setViewMode(mode.id)}
                    className={`${
                      mode.hideOnMobile ? "hidden md:inline-flex" : "inline-flex"
                    } items-center gap-1.5 px-2.5 h-9 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      active
                        ? "bg-[#e60000] text-white"
                        : "text-[#9ca3af] hover:text-white"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{mode.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Category Filter Tabs + City Quick Jumps */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-1 border-t border-[#1e2533]">
          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORY_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = categoryFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setCategoryFilter(tab.id);
                    setSelectedPlace(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
                    active
                      ? "bg-[#e60000] border-[#ff5252] text-white"
                      : "bg-[#090c12] hover:bg-[#181d29] border-[#1e2533] text-[#9ca3af] hover:text-white"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="text-[#8b95a5] font-semibold mr-1">City Jump:</span>
            {CITY_PRESETS.map((city) => {
              const isCurrent = activeCityLabel === city.label && !submittedQuery;
              return (
                <button
                  key={city.label}
                  type="button"
                  onClick={() => handleSelectCityPreset(city)}
                  className={`px-2.5 py-1 rounded-md border font-semibold transition-colors cursor-pointer ${
                    isCurrent
                      ? "bg-[#181d29] border-[#e60000]/60 text-white"
                      : "bg-[#090c12] border-[#1e2533] text-[#8b95a5] hover:text-white"
                  }`}
                >
                  {city.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Geolocation Status Banner (Permission Granted / Denied / Unavailable) */}
        {geoMessage && (
          <div
            role="status"
            className={`px-3.5 py-2.5 rounded-xl border text-xs flex flex-wrap items-center justify-between gap-2 ${
              geoStatus === "granted"
                ? "bg-sky-500/10 border-sky-500/35 text-sky-200"
                : geoStatus === "denied" || geoStatus === "error"
                ? "bg-amber-500/10 border-amber-500/35 text-amber-200"
                : "bg-[#090c12] border-[#1e2533] text-[#d1d5db]"
            }`}
          >
            <div className="flex items-center gap-2">
              {geoStatus === "granted" ? (
                <LocateFixed className="w-4 h-4 text-sky-400 shrink-0" aria-hidden="true" />
              ) : (
                <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
              )}
              <span>{geoMessage}</span>
            </div>
            {(geoStatus === "denied" || geoStatus === "error") && (
              <button
                type="button"
                onClick={handleRequestLocation}
                className="text-white font-bold underline cursor-pointer"
              >
                Try Location Again
              </button>
            )}
          </div>
        )}
      </div>

      {/* Main Map + List Responsive Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Interactive Google Map Panel */}
        {showMap && (
          <div
            className={`${
              viewMode === "map" ? "lg:col-span-12" : "lg:col-span-7"
            } bg-[#12161f] border border-[#1e2533] rounded-2xl overflow-hidden relative`}
          >
            {/* Map Top Status Bar */}
            <div className="px-4 py-2.5 bg-[#090c12] border-b border-[#1e2533] flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-[#d1d5db]">
                <span className="w-2 h-2 rounded-full bg-[#e60000] animate-pulse" />
                <span>
                  Area: <strong className="text-white">{activeCityLabel}</strong> · Radius{" "}
                  <strong className="font-mono-tabular text-white">{radiusKm} km</strong>
                </span>
                {!placesLoading && (
                  <span className="font-mono-tabular text-[#8b95a5]">
                    ({places.length} found)
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3 text-[11px] text-[#8b95a5]">
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#e60000]" />
                  Hospital
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#dc2626] ring-1 ring-rose-300" />
                  Blood Bank
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  Emergency
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  Donation
                </span>
              </div>
            </div>

            {/* Explicit Height Map Container */}
            <div className="relative w-full h-[420px] sm:h-[480px] lg:h-[580px]">
              <GoogleMap
                mapId="DEMO_MAP_ID"
                colorScheme="DARK"
                defaultCenter={{ lat: CITY_PRESETS[0].lat, lng: CITY_PRESETS[0].lng }}
                defaultZoom={12}
                gestureHandling="greedy"
                mapTypeControl={true}
                zoomControl={true}
                streetViewControl={false}
                fullscreenControl={true}
                internalUsageAttributionIds={["gmp_mcp_codeassist_v1_aistudio"]}
                onClick={() => setSelectedPlace(null)}
                className="w-full h-full"
              >
                <MapCameraController
                  cameraTarget={cameraTarget}
                  onIdleCenterChange={handleIdleCenterChange}
                />

                <RoutePreviewController
                  origin={routeOrigin}
                  destination={selectedPlace?.position || null}
                  travelMode={travelMode}
                  enabled={Boolean(routeEnabled && selectedPlace?.position)}
                  onRouteStateChange={handleRouteStateChange}
                  retryHandlerRef={routeRetryRef}
                />

                {userLocation && <UserLocationMarker position={userLocation} />}

                {places.map((place) => (
                  <AdvancedMarkerWithRef
                    key={place.id}
                    place={place}
                    isSelected={selectedPlace?.id === place.id}
                    isHovered={hoveredPlaceId === place.id}
                    onSelect={handleSelectPlace}
                    onHover={setHoveredPlaceId}
                    onRegisterMarker={registerMarker}
                  />
                ))}

                {selectedPlace && selectedPlace.position && (
                  <InfoWindow
                    anchor={selectedMarkerInstance || undefined}
                    position={selectedMarkerInstance ? undefined : selectedPlace.position}
                    pixelOffset={selectedMarkerInstance ? undefined : [0, -34]}
                    onCloseClick={() => {
                      setSelectedPlace(null);
                      setRouteEnabled(false);
                    }}
                  >
                    <div className="bg-[#12161f] text-white rounded-lg p-2.5 min-w-[210px] max-w-[260px] space-y-1.5 border border-[#252e40]">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-extrabold leading-snug text-white">
                          {selectedPlace.displayName}
                        </p>
                        {selectedPlace.rating != null && (
                          <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-amber-400 shrink-0">
                            <Star className="w-3 h-3 fill-amber-400" />
                            {selectedPlace.rating.toFixed(1)}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#9ca3af] line-clamp-2">
                        {selectedPlace.formattedAddress}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        {selectedPlace.distanceKm != null && (
                          <span className="font-mono-tabular font-bold text-[#ff5252]">
                            {formatDistanceKm(selectedPlace.distanceKm)}
                          </span>
                        )}
                        {selectedPlace.openStatus?.label && (
                          <span
                            className={`font-semibold ${
                              selectedPlace.openStatus.isOpen === true
                                ? "text-emerald-400"
                                : selectedPlace.openStatus.isOpen === false
                                ? "text-rose-400"
                                : "text-[#8b95a5]"
                            }`}
                          >
                            {selectedPlace.openStatus.label}
                          </span>
                        )}
                      </div>
                      <div className="pt-1 flex items-center gap-1.5">
                        <a
                          href={directionsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 py-1.5 px-2 rounded-md bg-[#e60000] hover:bg-[#c40000] text-white text-[11px] font-bold text-center inline-flex items-center justify-center gap-1"
                        >
                          <Navigation className="w-3 h-3" />
                          Directions
                        </a>
                        {onRequestAtHospital && (
                          <button
                            type="button"
                            onClick={() =>
                              onRequestAtHospital(
                                selectedPlace.displayName,
                                selectedPlace.city || activeCityLabel
                              )
                            }
                            className="py-1.5 px-2 rounded-md bg-[#181d29] hover:bg-[#252e40] border border-[#2a3345] text-white text-[11px] font-bold cursor-pointer"
                          >
                            Request Blood
                          </button>
                        )}
                      </div>
                    </div>
                  </InfoWindow>
                )}
              </GoogleMap>

              {/* Floating "Search This Map Area" Button */}
              {pannedCenter && (
                <button
                  type="button"
                  onClick={handleSearchPannedArea}
                  className="absolute top-3 left-1/2 -translate-x-1/2 z-20 px-4 py-2 rounded-full bg-[#090c12]/95 hover:bg-[#e60000] border border-[#252e40] hover:border-[#ff5252] text-white text-xs font-bold shadow-xl inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  Search This Map Area
                </button>
              )}

              {/* Floating In-Map Route Preview HUD */}
              {routeEnabled && selectedPlace && (
                <div className="absolute bottom-3 left-3 right-3 sm:right-auto sm:max-w-sm z-20 rounded-xl bg-[#090c12]/95 border border-[#252e40] p-3 shadow-2xl backdrop-blur-md">
                  {routeState.isLoading ? (
                    <div className="flex items-center gap-2 text-xs text-[#d1d5db]">
                      <Loader2 className="w-4 h-4 animate-spin text-[#ff5252]" />
                      Computing {travelMode.toLowerCase()} route...
                    </div>
                  ) : routeState.error ? (
                    <div className="space-y-2 text-xs">
                      <p className="text-amber-300">{routeState.error}</p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => routeRetryRef.current?.()}
                          className="px-2.5 py-1 rounded-md bg-[#181d29] text-white font-semibold cursor-pointer"
                        >
                          Retry
                        </button>
                        <button
                          type="button"
                          onClick={() => setRouteEnabled(false)}
                          className="px-2.5 py-1 rounded-md text-[#8b95a5] hover:text-white cursor-pointer"
                        >
                          Dismiss
                        </button>
                      </div>
                    </div>
                  ) : routeState.routeInfo ? (
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[11px] uppercase tracking-wider font-bold text-[#ff5252]">
                          {routeState.routeInfo.travelMode} Route Preview
                        </p>
                        <p className="text-sm font-extrabold text-white font-mono-tabular">
                          {formatDurationMillis(routeState.routeInfo.durationMillis)} ·{" "}
                          {formatDistanceKm(routeState.routeInfo.distanceMeters / 1000)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setRouteEnabled(false)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#181d29] hover:bg-[#252e40] text-xs font-semibold text-white cursor-pointer"
                      >
                        Clear
                      </button>
                    </div>
                  ) : null}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Right Column: Facility List & Selected Details Drawer */}
        {showList && (
          <div
            className={`${
              viewMode === "list" ? "lg:col-span-12" : "lg:col-span-5"
            } space-y-4`}
          >
            {/* Selected Hospital / Facility Details Card */}
            <AnimatePresence mode="wait">
              {selectedPlace && (
                <motion.div
                  key={selectedPlace.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="bg-[#12161f] border border-[#e60000]/55 rounded-2xl p-4 sm:p-5 space-y-4 shadow-[0_0_28px_rgba(230,0,0,0.12)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-md border text-[11px] font-bold ${
                            (CATEGORY_META[selectedPlace.category] || CATEGORY_META.hospital)
                              .badgeClass
                          }`}
                        >
                          {(CATEGORY_META[selectedPlace.category] || CATEGORY_META.hospital).label}
                        </span>
                        {selectedPlace.openStatus?.label && (
                          <span
                            className={`text-[11px] font-bold ${
                              selectedPlace.openStatus.isOpen === true
                                ? "text-emerald-400"
                                : selectedPlace.openStatus.isOpen === false
                                ? "text-rose-400"
                                : "text-[#8b95a5]"
                            }`}
                          >
                            {selectedPlace.openStatus.label}
                          </span>
                        )}
                      </div>
                      <h3 className="text-base sm:text-lg font-extrabold text-white leading-snug">
                        {selectedPlace.displayName}
                      </h3>
                    </div>

                    <button
                      type="button"
                      aria-label="Close hospital details"
                      onClick={() => {
                        setSelectedPlace(null);
                        setRouteEnabled(false);
                      }}
                      className="w-8 h-8 rounded-lg bg-[#090c12] border border-[#1e2533] text-[#8b95a5] hover:text-white flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Metadata Grid */}
                  <div className="space-y-2 text-xs">
                    <p className="text-[#d1d5db] flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-[#ff5252] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{selectedPlace.formattedAddress || "Address not provided"}</span>
                    </p>

                    <div className="flex flex-wrap items-center gap-4 pt-1">
                      {selectedPlace.distanceKm != null && (
                        <span className="font-mono-tabular font-bold text-white inline-flex items-center gap-1.5">
                          <Compass className="w-3.5 h-3.5 text-[#ff5252]" aria-hidden="true" />
                          {formatDistanceKm(selectedPlace.distanceKm)}{" "}
                          {userLocation ? "from you" : "from area center"}
                        </span>
                      )}

                      {selectedPlace.rating != null && (
                        <span className="inline-flex items-center gap-1 text-amber-400 font-bold">
                          <Star className="w-3.5 h-3.5 fill-amber-400" aria-hidden="true" />
                          {selectedPlace.rating.toFixed(1)}
                          {selectedPlace.userRatingCount != null && (
                            <span className="text-[#8b95a5] font-normal">
                              ({selectedPlace.userRatingCount})
                            </span>
                          )}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {detailLoadingId === selectedPlace.id ? (
                        <span className="text-[11px] text-[#8b95a5] inline-flex items-center gap-1.5">
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-[#ff5252]" />
                          Loading contact &amp; hours...
                        </span>
                      ) : (
                        <>
                          {selectedPlace.phone && (
                            <a
                              href={`tel:${selectedPlace.phone.replace(/\s+/g, "")}`}
                              className="px-3 py-1.5 rounded-lg bg-[#090c12] hover:bg-[#181d29] border border-[#252e40] text-white font-mono-tabular font-semibold inline-flex items-center gap-1.5"
                            >
                              <Phone className="w-3.5 h-3.5 text-[#ff5252]" aria-hidden="true" />
                              {selectedPlace.phone}
                            </a>
                          )}

                          {selectedPlace.websiteURI && (
                            <a
                              href={selectedPlace.websiteURI}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-1.5 rounded-lg bg-[#090c12] hover:bg-[#181d29] border border-[#252e40] text-white font-semibold inline-flex items-center gap-1.5"
                            >
                              <Globe className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
                              Website
                              <ExternalLink className="w-3 h-3 text-[#8b95a5]" aria-hidden="true" />
                            </a>
                          )}
                        </>
                      )}
                    </div>

                    {/* Opening Hours Accordion */}
                    {selectedPlace.weekdayDescriptions?.length > 0 && (
                      <div className="bg-[#090c12] border border-[#1e2533] rounded-xl p-2.5">
                        <button
                          type="button"
                          onClick={() => setHoursExpanded((prev) => !prev)}
                          className="w-full flex items-center justify-between text-xs font-semibold text-[#d1d5db] cursor-pointer"
                        >
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-[#ff5252]" aria-hidden="true" />
                            Opening Hours
                          </span>
                          {hoursExpanded ? (
                            <ChevronUp className="w-4 h-4 text-[#8b95a5]" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-[#8b95a5]" />
                          )}
                        </button>
                        {hoursExpanded && (
                          <ul className="mt-2 pt-2 border-t border-[#1e2533] space-y-1 text-[11px] text-[#9ca3af]">
                            {selectedPlace.weekdayDescriptions.map((line, idx) => (
                              <li key={idx}>{line}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Navigation & Directions Planner */}
                  <div className="bg-[#090c12] border border-[#1e2533] rounded-xl p-3 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#8b95a5]">
                        Directions &amp; Travel Mode
                      </span>
                      <div className="flex items-center gap-1 bg-[#12161f] border border-[#1e2533] p-0.5 rounded-lg">
                        {TRAVEL_MODES.map((m) => {
                          const Icon = m.icon;
                          const active = travelMode === m.id;
                          return (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => setTravelMode(m.id)}
                              className={`px-2 py-1 rounded-md text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                                active
                                  ? "bg-[#e60000] text-white"
                                  : "text-[#9ca3af] hover:text-white"
                              }`}
                            >
                              <Icon className="w-3 h-3" aria-hidden="true" />
                              {m.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Destination & Starting Point Controls */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      <label className="block">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8b95a5] mb-1">
                          Starting Point
                        </span>
                        <select
                          value={originMode === "gps" && !userLocation ? "auto" : originMode}
                          onChange={(e) => {
                            const val = e.target.value;
                            if (val === "gps" && !userLocation) {
                              handleRequestLocation();
                            }
                            setOriginMode(val);
                          }}
                          className="w-full h-9 px-2.5 rounded-lg bg-[#12161f] border border-[#252e40] text-xs text-white outline-none cursor-pointer"
                        >
                          <option value="auto">
                            {userLocation ? "My Location (GPS)" : `${activeCityLabel} Center`}
                          </option>
                          <option value="gps">
                            {userLocation ? "My Current GPS Location" : "Request My GPS Location"}
                          </option>
                          <option value="center">{activeCityLabel} Area Center</option>
                        </select>
                      </label>

                      {places.length > 1 && (
                        <label className="block">
                          <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8b95a5] mb-1">
                            Destination Facility
                          </span>
                          <select
                            value={selectedPlace.id}
                            onChange={(e) => {
                              const next = places.find((p) => p.id === e.target.value);
                              if (next) handleSelectPlace(next);
                            }}
                            className="w-full h-9 px-2.5 rounded-lg bg-[#12161f] border border-[#252e40] text-xs text-white outline-none cursor-pointer"
                          >
                            {places.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.displayName}
                              </option>
                            ))}
                          </select>
                        </label>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setRouteEnabled(true)}
                        className="flex-1 h-9 px-3 rounded-lg bg-[#181d29] hover:bg-[#22293a] border border-[#2a3345] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Compass className="w-3.5 h-3.5 text-[#ff5252]" aria-hidden="true" />
                        {routeEnabled ? "Route Shown on Map" : "Preview Route"}
                      </button>

                      <a
                        href={directionsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-sheen flex-1 h-9 px-3 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
                      >
                        <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                        Get Directions
                        <ExternalLink className="w-3 h-3 opacity-80" aria-hidden="true" />
                      </a>
                    </div>
                  </div>

                  {/* Blood Request Integration CTA + Unverified Stock Notice */}
                  <div className="space-y-2">
                    {onRequestAtHospital && (
                      <button
                        type="button"
                        onClick={() =>
                          onRequestAtHospital(
                            selectedPlace.displayName,
                            selectedPlace.city || activeCityLabel
                          )
                        }
                        className="w-full h-10 rounded-xl bg-[#180b0d] hover:bg-[#e60000] border border-[#e60000]/55 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                      >
                        <Droplet className="w-4 h-4 text-[#ff5252]" aria-hidden="true" />
                        Broadcast Blood Request for This Facility
                      </button>
                    )}

                    <p className="text-[11px] text-[#8b95a5] leading-relaxed flex items-start gap-1.5">
                      <ShieldAlert className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>
                        Map directory listings do not display live blood unit inventory. Call the center directly to verify real-time stock.
                      </span>
                    </p>

                    {selectedPlace.attributions?.length > 0 && (
                      <p className="text-[10px] text-[#6b7280]">
                        Source:{" "}
                        {selectedPlace.attributions.map((attr, idx) => (
                          <span key={idx}>
                            {idx > 0 ? ", " : ""}
                            {attr.providerURI ? (
                              <a
                                href={attr.providerURI}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="underline hover:text-[#9ca3af]"
                              >
                                {attr.provider}
                              </a>
                            ) : (
                              attr.provider
                            )}
                          </span>
                        ))}
                      </p>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Nearby Results List */}
            <div className="bg-[#12161f] border border-[#1e2533] rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-white">
                  Nearby Results{" "}
                  <span className="font-mono-tabular text-[#ff5252]">
                    ({places.length})
                  </span>
                </h3>
                {submittedQuery && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className="text-[11px] font-semibold text-[#ff5252] hover:underline cursor-pointer"
                  >
                    Clear &ldquo;{submittedQuery}&rdquo;
                  </button>
                )}
              </div>

              {/* Loading Skeletons */}
              {placesLoading && (
                <div className="space-y-3" aria-busy="true" aria-label="Loading nearby facilities">
                  {[1, 2, 3, 4].map((skeleton) => (
                    <div
                      key={skeleton}
                      className="rounded-xl bg-[#090c12] border border-[#1e2533] p-4 animate-pulse space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <div className="h-4 w-24 rounded bg-[#181d29]" />
                        <div className="h-4 w-14 rounded bg-[#181d29]" />
                      </div>
                      <div className="h-4 w-3/4 rounded bg-[#181d29]" />
                      <div className="h-3 w-full rounded bg-[#181d29]" />
                      <div className="flex gap-2 pt-1">
                        <div className="h-8 w-24 rounded-lg bg-[#181d29]" />
                        <div className="h-8 w-24 rounded-lg bg-[#181d29]" />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* API Error State */}
              {!placesLoading && placesError && (
                <div className="rounded-xl bg-[#180b0d] border border-[#e60000]/45 p-5 text-center space-y-3">
                  <AlertTriangle className="w-7 h-7 text-amber-400 mx-auto" aria-hidden="true" />
                  <p className="text-xs font-semibold text-white">{placesError}</p>
                  <button
                    type="button"
                    onClick={retryPlaces}
                    className="px-4 py-2 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                    Retry Search
                  </button>
                </div>
              )}

              {/* Empty State */}
              {!placesLoading && !placesError && places.length === 0 && (
                <div className="rounded-xl bg-[#090c12] border border-[#1e2533] p-6 text-center space-y-3">
                  <MapPin className="w-7 h-7 text-[#8b95a5] mx-auto" aria-hidden="true" />
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-white">
                      No matching facilities found in this radius
                    </p>
                    <p className="text-xs text-[#8b95a5]">
                      Try increasing the search radius, turning off Open Now, or switching to All Nearby.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    {radiusKm < 50 && (
                      <button
                        type="button"
                        onClick={() => setRadiusKm(25)}
                        className="px-3 py-1.5 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-xs font-bold cursor-pointer"
                      >
                        Expand to 25 km
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setCategoryFilter("all");
                        setOpenNowOnly(false);
                        setSubmittedQuery("");
                        setSearchInput("");
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#181d29] border border-[#252e40] text-white text-xs font-bold cursor-pointer"
                    >
                      Reset Filters
                    </button>
                  </div>
                </div>
              )}

              {/* Places Cards List */}
              {!placesLoading && !placesError && places.length > 0 && (
                <div
                  className={`${
                    viewMode === "list"
                      ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3"
                      : "space-y-3 max-h-[500px] overflow-y-auto pr-1"
                  }`}
                >
                  {places.map((place) => {
                    const meta = CATEGORY_META[place.category] || CATEGORY_META.hospital;
                    const isSelected = selectedPlace?.id === place.id;
                    const cardDirectionsUrl = buildGoogleMapsDirectionsUrl({
                      origin: userLocation || undefined,
                      destination: place.position,
                      destinationPlaceId: place.id,
                      destinationName: place.displayName,
                      travelMode
                    });

                    return (
                      <article
                        key={place.id}
                        onMouseEnter={() => setHoveredPlaceId(place.id)}
                        onMouseLeave={() => setHoveredPlaceId(null)}
                        className={`rounded-xl p-4 border transition-colors flex flex-col justify-between gap-3 ${
                          isSelected
                            ? "bg-[#181d29] border-[#e60000]"
                            : "bg-[#090c12] hover:bg-[#141923] border-[#1e2533] hover:border-[#2e384d]"
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`px-2 py-0.5 rounded-md border text-[10px] font-bold ${meta.badgeClass}`}
                            >
                              {meta.shortLabel}
                            </span>
                            <div className="flex items-center gap-2 text-[11px]">
                              {place.rating != null && (
                                <span className="inline-flex items-center gap-0.5 text-amber-400 font-bold">
                                  <Star className="w-3 h-3 fill-amber-400" aria-hidden="true" />
                                  {place.rating.toFixed(1)}
                                </span>
                              )}
                              {place.distanceKm != null && (
                                <span className="font-mono-tabular font-bold text-[#ff5252]">
                                  {formatDistanceKm(place.distanceKm)}
                                </span>
                              )}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleSelectPlace(place)}
                            className="text-left w-full cursor-pointer group"
                          >
                            <h4 className="text-sm font-bold text-white group-hover:text-[#ff5252] transition-colors leading-snug">
                              {place.displayName}
                            </h4>
                          </button>

                          <p className="text-xs text-[#8b95a5] line-clamp-2">
                            {place.formattedAddress}
                          </p>

                          <div className="flex flex-wrap items-center gap-3 pt-0.5 text-[11px]">
                            {place.openStatus?.label && (
                              <span
                                className={`font-semibold ${
                                  place.openStatus.isOpen === true
                                    ? "text-emerald-400"
                                    : place.openStatus.isOpen === false
                                    ? "text-rose-400"
                                    : "text-[#8b95a5]"
                                }`}
                              >
                                {place.openStatus.label}
                              </span>
                            )}
                            {place.phone && (
                              <a
                                href={`tel:${place.phone.replace(/\s+/g, "")}`}
                                className="font-mono-tabular text-[#d1d5db] hover:text-white inline-flex items-center gap-1"
                              >
                                <Phone className="w-3 h-3 text-[#ff5252]" aria-hidden="true" />
                                {place.phone}
                              </a>
                            )}
                          </div>
                        </div>

                        <div className="pt-2.5 border-t border-[#1e2533] flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleSelectPlace(place)}
                            className="px-3 py-1.5 rounded-lg bg-[#12161f] hover:bg-[#1e2533] border border-[#252e40] text-white text-xs font-semibold cursor-pointer"
                          >
                            Details
                          </button>
                          <a
                            href={cardDirectionsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 rounded-lg bg-[#12161f] hover:bg-[#1e2533] border border-[#252e40] text-white text-xs font-semibold inline-flex items-center gap-1"
                          >
                            <Navigation className="w-3 h-3 text-[#ff5252]" aria-hidden="true" />
                            Directions
                          </a>
                          {onRequestAtHospital && (
                            <button
                              type="button"
                              onClick={() =>
                                onRequestAtHospital(
                                  place.displayName,
                                  place.city || activeCityLabel
                                )
                              }
                              className="ml-auto px-3 py-1.5 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-xs font-bold cursor-pointer"
                            >
                              Request Blood
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Dedicated Nearby Blood Banks & Donation Centers Spotlight Strip */}
      <div className="bg-[#12161f] border border-[#1e2533] rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#ff5252]">
              Blood Donation &amp; Transfusion Network
            </p>
            <h3 className="text-lg font-extrabold text-white">
              Nearby Blood Banks &amp; Donation Centers
            </h3>
            <p className="text-xs text-[#8b95a5] mt-0.5">
              Live locations sourced from Google Places near {activeCityLabel}. Contact centers directly to confirm real-time unit availability.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {categoryFilter !== "blood_bank" && (
              <button
                type="button"
                onClick={handleNearbyBloodBanksShortcut}
                className="px-3.5 py-2 rounded-lg bg-[#090c12] hover:bg-[#181d29] border border-[#252e40] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Droplet className="w-3.5 h-3.5 text-[#ff5252]" aria-hidden="true" />
                Focus Blood Banks on Map
              </button>
            )}
            {onBookDonationSlot && (
              <button
                type="button"
                onClick={onBookDonationSlot}
                className="px-3.5 py-2 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <HeartHandshake className="w-3.5 h-3.5" aria-hidden="true" />
                Schedule Donation
              </button>
            )}
          </div>
        </div>

        {placesLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-28 rounded-xl bg-[#090c12] border border-[#1e2533] animate-pulse"
              />
            ))}
          </div>
        ) : nearbyBloodBanks.length === 0 ? (
          <div className="rounded-xl bg-[#090c12] border border-[#1e2533] p-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#9ca3af]">
              No standalone blood banks appeared in the current filter. Switch to{" "}
              <strong className="text-white">Blood Banks</strong> or{" "}
              <strong className="text-white">Donation Centers</strong> to search specifically for blood banks near{" "}
              {activeCityLabel}.
            </p>
            <button
              type="button"
              onClick={handleNearbyBloodBanksShortcut}
              className="px-3.5 py-2 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-xs font-bold cursor-pointer"
            >
              Search Nearby Blood Banks
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {nearbyBloodBanks.slice(0, 6).map((bank) => {
              const bankDirUrl = buildGoogleMapsDirectionsUrl({
                origin: userLocation || undefined,
                destination: bank.position,
                destinationPlaceId: bank.id,
                destinationName: bank.displayName,
                travelMode
              });
              return (
                <div
                  key={bank.id}
                  className="rounded-xl bg-[#090c12] border border-[#1e2533] hover:border-[#e60000]/50 p-4 flex flex-col justify-between gap-3 transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-rose-300">
                        {bank.category === "donation_center"
                          ? "Donation Center"
                          : "Blood Bank"}
                      </span>
                      {bank.distanceKm != null && (
                        <span className="font-mono-tabular text-[11px] font-bold text-[#ff5252]">
                          {formatDistanceKm(bank.distanceKm)}
                        </span>
                      )}
                    </div>
                    <h4 className="text-sm font-bold text-white leading-snug">
                      {bank.displayName}
                    </h4>
                    <p className="text-xs text-[#8b95a5] line-clamp-2">
                      {bank.formattedAddress}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#1e2533]">
                    <button
                      type="button"
                      onClick={() => handleSelectPlace(bank)}
                      className="px-2.5 py-1.5 rounded-lg bg-[#12161f] hover:bg-[#181d29] border border-[#252e40] text-white text-xs font-semibold cursor-pointer"
                    >
                      Inspect
                    </button>
                    <a
                      href={bankDirUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1.5 rounded-lg bg-[#12161f] hover:bg-[#181d29] border border-[#252e40] text-white text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <Navigation className="w-3 h-3 text-[#ff5252]" aria-hidden="true" />
                      Directions
                    </a>
                    {onRequestAtHospital && (
                      <button
                        type="button"
                        onClick={() =>
                          onRequestAtHospital(
                            bank.displayName,
                            bank.city || activeCityLabel
                          )
                        }
                        className="ml-auto px-2.5 py-1.5 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-xs font-bold cursor-pointer"
                      >
                        Request
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Emergency & Compliance Notice Footer */}
        <div className="pt-2 border-t border-[#1e2533] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#8b95a5]">
          <span>
            Informational healthcare &amp; blood bank directory. For life-threatening emergencies, call 108 / 112 / 911 directly.
          </span>
          {onEmergencySOS && (
            <button
              type="button"
              onClick={onEmergencySOS}
              className="text-[#ff5252] font-bold hover:underline cursor-pointer"
            >
              Open 24/7 BloodCare Helpline
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
