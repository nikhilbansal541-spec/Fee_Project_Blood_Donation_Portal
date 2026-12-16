import { useEffect, useMemo, useRef } from "react";
import L from "leaflet";
import { Marker, Polyline, Popup, Tooltip, useMap, useMapEvents } from "react-leaflet";
import {
  AlertTriangle,
  Building2,
  Droplet,
  HeartHandshake,
  Navigation,
  Phone
} from "lucide-react";
import { buildOsmDirectionsUrl, formatDistanceKm } from "../../utils/osmLocator";

export const CATEGORY_META = {
  hospital: {
    label: "Hospital",
    shortLabel: "Hospital",
    bg: "#e60000",
    ring: "rgba(230, 0, 0, 0.45)",
    badgeClass: "bg-[#e60000]/15 text-[#ff6b6b] border-[#e60000]/40",
    icon: Building2
  },
  blood_bank: {
    label: "Blood Bank",
    shortLabel: "Blood Bank",
    bg: "#dc2626",
    ring: "rgba(244, 63, 94, 0.45)",
    badgeClass: "bg-rose-500/15 text-rose-300 border-rose-500/40",
    icon: Droplet
  },
  emergency: {
    label: "Emergency Care",
    shortLabel: "Emergency",
    bg: "#f59e0b",
    ring: "rgba(245, 158, 11, 0.45)",
    badgeClass: "bg-amber-500/15 text-amber-300 border-amber-500/40",
    icon: AlertTriangle
  },
  donation_center: {
    label: "Donation Center",
    shortLabel: "Donation",
    bg: "#10b981",
    ring: "rgba(16, 185, 129, 0.45)",
    badgeClass: "bg-emerald-500/15 text-emerald-300 border-emerald-500/40",
    icon: HeartHandshake
  }
};

const CATEGORY_SVG_PATHS = {
  hospital:
    '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M12 4v4"/><path d="M10 12h4"/>',
  blood_bank:
    '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',
  emergency:
    '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  donation_center:
    '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>'
};

function createFacilityDivIcon(category, active) {
  const meta = CATEGORY_META[category] || CATEGORY_META.hospital;
  const svgBody = CATEGORY_SVG_PATHS[category] || CATEGORY_SVG_PATHS.hospital;
  const size = active ? 38 : 32;
  const ringShadow = active
    ? `0 0 0 6px ${meta.ring}, 0 8px 18px rgba(0,0,0,0.65)`
    : "0 4px 12px rgba(0,0,0,0.55)";

  const html = `
    <div style="display:flex;flex-direction:column;align-items:center;cursor:pointer;">
      <div style="width:${size}px;height:${size}px;border-radius:9999px;background:${meta.bg};border:2px solid #ffffff;display:flex;align-items:center;justify-content:center;box-shadow:${ringShadow};transition:transform 150ms ease;">
        <svg width="${active ? 18 : 15}" height="${active ? 18 : 15}" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${svgBody}</svg>
      </div>
      <div style="width:9px;height:9px;background:${meta.bg};border-right:2px solid #ffffff;border-bottom:2px solid #ffffff;transform:rotate(45deg);margin-top:-5px;"></div>
    </div>
  `;

  return L.divIcon({
    className: "bloodcare-div-icon",
    html,
    iconSize: [size, size + 8],
    iconAnchor: [size / 2, size + 4],
    popupAnchor: [0, -(size + 2)]
  });
}

const USER_LOCATION_ICON = L.divIcon({
  className: "bloodcare-div-icon",
  html: `
    <div style="position:relative;width:30px;height:30px;display:flex;align-items:center;justify-content:center;">
      <span style="position:absolute;inset:0;border-radius:9999px;background:rgba(56,189,248,0.32);"></span>
      <span style="position:relative;width:14px;height:14px;border-radius:9999px;background:#38bdf8;border:2px solid #ffffff;box-shadow:0 0 12px rgba(56,189,248,0.9);"></span>
    </div>
  `,
  iconSize: [30, 30],
  iconAnchor: [15, 15],
  popupAnchor: [0, -14]
});

export function FacilityMarker({
  place,
  isSelected,
  isHovered,
  userLocation,
  travelMode,
  activeCityLabel,
  onSelect,
  onHover,
  onClosePopup,
  onRequestAtHospital
}) {
  const markerRef = useRef(null);
  const active = isSelected || isHovered;

  const icon = useMemo(
    () => createFacilityDivIcon(place?.category, active),
    [place?.category, active]
  );

  useEffect(() => {
    const marker = markerRef.current;
    if (!marker) return;
    if (isSelected) {
      marker.openPopup();
    } else if (marker.isPopupOpen?.()) {
      marker.closePopup();
    }
  }, [isSelected]);

  if (!place?.position) return null;

  const meta = CATEGORY_META[place.category] || CATEGORY_META.hospital;
  const directionsUrl = buildOsmDirectionsUrl({
    origin: userLocation || undefined,
    destination: place.position,
    travelMode
  });

  return (
    <Marker
      ref={markerRef}
      position={[place.position.lat, place.position.lng]}
      icon={icon}
      zIndexOffset={isSelected ? 1000 : isHovered ? 500 : 0}
      eventHandlers={{
        click: () => onSelect?.(place),
        mouseover: () => onHover?.(place.id),
        mouseout: () => onHover?.(null)
      }}
    >
      {!isSelected && (
        <Tooltip direction="top" offset={[0, -34]} opacity={0.96}>
          <span className="font-semibold text-xs">{place.displayName}</span>
        </Tooltip>
      )}

      <Popup
        className="bloodcare-leaflet-popup"
        maxWidth={250}
        minWidth={200}
        autoPanPadding={[20, 20]}
        eventHandlers={{
          remove: () => {
            onClosePopup?.(place.id);
          }
        }}
      >
        <div className="bg-[var(--bg-card)] text-[var(--text-main)] rounded-xl p-3 pr-7 space-y-2">
          <div className="space-y-1">
            <span
              className={`inline-block px-2 py-0.5 rounded border text-[10px] font-bold ${meta.badgeClass}`}
            >
              {meta.label}
            </span>
            <p className="text-xs font-extrabold leading-snug text-[var(--text-main)] m-0">
              {place.displayName}
            </p>
          </div>

          <p className="text-[11px] text-[var(--text-secondary)] line-clamp-2 m-0">
            {place.formattedAddress}
          </p>

          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            {place.distanceKm != null && (
              <span className="font-mono-tabular font-bold text-[#e60000]">
                {formatDistanceKm(place.distanceKm)}
              </span>
            )}
            {place.openStatus?.label && (
              <span
                className={`font-semibold ${
                  place.openStatus.isOpen === true
                    ? "text-emerald-400"
                    : place.openStatus.isOpen === false
                    ? "text-rose-400"
                    : "text-[var(--text-secondary)]"
                }`}
              >
                {place.openStatus.label}
              </span>
            )}
          </div>

          {place.phone && (
            <a
              href={`tel:${place.phone.replace(/\s+/g, "")}`}
              className="text-[11px] font-mono-tabular text-[var(--text-body)] hover:text-[var(--text-main)] inline-flex items-center gap-1"
            >
              <Phone className="w-3 h-3 text-[#e60000]" aria-hidden="true" />
              {place.phone}
            </a>
          )}

          <div className="pt-1 flex items-center gap-1.5">
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 py-1.5 px-2 rounded-md bg-[#e60000] hover:bg-[#c40000] !text-white text-[11px] font-bold text-center inline-flex items-center justify-center gap-1"
            >
              <Navigation className="w-3 h-3" aria-hidden="true" />
              Navigate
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
                className="py-1.5 px-2 rounded-md bg-[var(--bg-inset)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-strong)] text-[var(--text-main)] text-[11px] font-bold cursor-pointer"
              >
                Request Blood
              </button>
            )}
          </div>
        </div>
      </Popup>
    </Marker>
  );
}

export function UserLocationMarker({ position }) {
  if (
    !position ||
    typeof position.lat !== "number" ||
    typeof position.lng !== "number"
  ) {
    return null;
  }

  return (
    <Marker
      position={[position.lat, position.lng]}
      icon={USER_LOCATION_ICON}
      zIndexOffset={1500}
    >
      <Tooltip direction="top" offset={[0, -14]}>
        <span className="font-semibold text-xs">Your Current Location</span>
      </Tooltip>
    </Marker>
  );
}

export function MapCameraController({
  cameraTarget,
  places = [],
  fitResultsNonce = 0,
  onIdleViewportChange,
  onMapClick
}) {
  const map = useMap();
  const lastNonceRef = useRef(0);
  const lastFitNonceRef = useRef(0);
  const programmaticMoveRef = useRef(false);

  useEffect(() => {
    const container = map.getContainer();
    if (!container || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => {
      map.invalidateSize({ animate: false });
    });
    ro.observe(container);
    return () => ro.disconnect();
  }, [map]);

  useEffect(() => {
    if (!map || !cameraTarget || cameraTarget.nonce === lastNonceRef.current) return;
    lastNonceRef.current = cameraTarget.nonce;
    programmaticMoveRef.current = true;

    if (cameraTarget.bounds) {
      map.fitBounds(cameraTarget.bounds, { padding: [48, 48], maxZoom: 15 });
    } else if (cameraTarget.center) {
      const nextZoom =
        typeof cameraTarget.zoom === "number"
          ? cameraTarget.zoom
          : map.getZoom();
      map.flyTo([cameraTarget.center.lat, cameraTarget.center.lng], nextZoom, {
        duration: 0.55
      });
    }

    const timer = window.setTimeout(() => {
      programmaticMoveRef.current = false;
    }, 900);
    return () => window.clearTimeout(timer);
  }, [map, cameraTarget]);

  useEffect(() => {
    if (
      !map ||
      !fitResultsNonce ||
      fitResultsNonce === lastFitNonceRef.current ||
      !places.length
    ) {
      return;
    }
    const validPoints = places
      .filter(
        (p) =>
          p?.position &&
          typeof p.position.lat === "number" &&
          typeof p.position.lng === "number"
      )
      .slice(0, 25)
      .map((p) => [p.position.lat, p.position.lng]);
    if (validPoints.length < 2) return;

    lastFitNonceRef.current = fitResultsNonce;
    programmaticMoveRef.current = true;
    map.fitBounds(validPoints, { padding: [44, 44], maxZoom: 14 });

    const timer = window.setTimeout(() => {
      programmaticMoveRef.current = false;
    }, 900);
    return () => window.clearTimeout(timer);
  }, [map, fitResultsNonce, places]);

  useMapEvents({
    click: () => {
      onMapClick?.();
    },
    moveend: () => {
      if (programmaticMoveRef.current) return;
      const center = map.getCenter();
      const b = map.getBounds();
      if (center && b && onIdleViewportChange) {
        onIdleViewportChange({
          center: { lat: center.lat, lng: center.lng },
          bounds: {
            south: b.getSouth(),
            west: b.getWest(),
            north: b.getNorth(),
            east: b.getEast()
          }
        });
      }
    }
  });

  return null;
}

export function RoutePolylineLayer({ routeInfo, enabled }) {
  const map = useMap();
  const lastBoundsKeyRef = useRef("");

  useEffect(() => {
    if (!enabled || !routeInfo?.bounds) {
      lastBoundsKeyRef.current = "";
      return;
    }
    const key = JSON.stringify(routeInfo.bounds);
    if (key !== lastBoundsKeyRef.current) {
      lastBoundsKeyRef.current = key;
      map.fitBounds(routeInfo.bounds, { padding: [48, 48], maxZoom: 16 });
    }
  }, [map, enabled, routeInfo]);

  if (!enabled || !routeInfo?.coordinates?.length) {
    return null;
  }

  return (
    <>
      <Polyline
        positions={routeInfo.coordinates}
        pathOptions={{
          color: "#ffffff",
          weight: 9,
          opacity: 0.88
        }}
      />
      <Polyline
        positions={routeInfo.coordinates}
        pathOptions={{
          color: "#e60000",
          weight: 5,
          opacity: 0.96
        }}
      />
    </>
  );
}
