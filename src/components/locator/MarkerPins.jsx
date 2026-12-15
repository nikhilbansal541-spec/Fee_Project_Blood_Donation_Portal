import { useEffect, useRef } from "react";
import {
  AdvancedMarker,
  useAdvancedMarkerRef,
  useMap
} from "@vis.gl/react-google-maps";
import {
  AlertTriangle,
  Building2,
  Droplet,
  HeartHandshake
} from "lucide-react";
import { useRoutePreview } from "../../hooks/useRoutePreview";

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

export function AdvancedMarkerWithRef({
  place,
  isSelected,
  isHovered,
  onSelect,
  onHover,
  onRegisterMarker
}) {
  const [markerRef, marker] = useAdvancedMarkerRef();

  useEffect(() => {
    if (onRegisterMarker && place?.id) {
      onRegisterMarker(place.id, marker || null);
    }
    return () => {
      if (onRegisterMarker && place?.id) {
        onRegisterMarker(place.id, null);
      }
    };
  }, [marker, onRegisterMarker, place?.id]);

  if (!place?.position) return null;

  const meta = CATEGORY_META[place.category] || CATEGORY_META.hospital;
  const Icon = meta.icon;
  const active = isSelected || isHovered;
  const latZIndex = Math.round((90 - place.position.lat) * 100);
  const zIndex = isSelected ? 5000 : isHovered ? 4500 : latZIndex;

  return (
    <AdvancedMarker
      ref={markerRef}
      position={place.position}
      zIndex={zIndex}
      title={place.displayName}
      onClick={() => onSelect(place, marker)}
    >
      <div
        onMouseEnter={() => onHover?.(place.id)}
        onMouseLeave={() => onHover?.(null)}
        className="relative flex flex-col items-center cursor-pointer select-none group"
      >
        {(isSelected || isHovered) && (
          <div className="mb-1.5 px-2.5 py-1 rounded-lg bg-[#090c12]/95 border border-[#2a3345] shadow-xl text-[11px] font-bold text-white whitespace-nowrap max-w-[200px] truncate pointer-events-none">
            {place.displayName}
          </div>
        )}

        <div
          className={`relative flex items-center justify-center rounded-full border-2 border-white transition-all duration-200 ${
            active ? "w-10 h-10 scale-110" : "w-8 h-8 hover:scale-110"
          }`}
          style={{
            backgroundColor: meta.bg,
            boxShadow: active
              ? `0 0 0 6px ${meta.ring}, 0 8px 20px rgba(0,0,0,0.6)`
              : "0 4px 14px rgba(0,0,0,0.55)"
          }}
        >
          <Icon className="w-4 h-4 text-white" aria-hidden="true" />
        </div>

        <div
          className="w-2.5 h-2.5 rotate-45 -mt-1.5 border-r-2 border-b-2 border-white"
          style={{ backgroundColor: meta.bg }}
        />
      </div>
    </AdvancedMarker>
  );
}

export function UserLocationMarker({ position }) {
  if (!position || typeof position.lat !== "number" || typeof position.lng !== "number") {
    return null;
  }

  return (
    <AdvancedMarker position={position} zIndex={9000} title="Your Current Location">
      <div className="relative flex items-center justify-center w-9 h-9">
        <span className="absolute inset-0 rounded-full bg-sky-400/35 animate-ping" />
        <span className="relative w-4 h-4 rounded-full bg-sky-400 border-2 border-white shadow-[0_0_12px_rgba(56,189,248,0.9)]" />
      </div>
    </AdvancedMarker>
  );
}

export function MapCameraController({ cameraTarget, onIdleCenterChange }) {
  const map = useMap();
  const lastNonceRef = useRef(0);

  useEffect(() => {
    if (!map || !cameraTarget || cameraTarget.nonce === lastNonceRef.current) return;
    lastNonceRef.current = cameraTarget.nonce;

    if (cameraTarget.bounds) {
      map.fitBounds(cameraTarget.bounds, 48);
      return;
    }

    if (cameraTarget.center) {
      map.panTo(cameraTarget.center);
      if (typeof cameraTarget.zoom === "number") {
        map.setZoom(cameraTarget.zoom);
      }
    }
  }, [map, cameraTarget]);

  useEffect(() => {
    if (!map || !onIdleCenterChange) return;
    const listener = map.addListener("dragend", () => {
      const center = map.getCenter();
      if (center) {
        onIdleCenterChange({ lat: center.lat(), lng: center.lng() });
      }
    });
    return () => {
      listener?.remove?.();
    };
  }, [map, onIdleCenterChange]);

  return null;
}

export function RoutePreviewController({
  origin,
  destination,
  travelMode,
  enabled,
  onRouteStateChange,
  retryHandlerRef
}) {
  const { routeInfo, isLoading, error, retry } = useRoutePreview({
    origin,
    destination,
    travelMode,
    enabled
  });

  useEffect(() => {
    if (retryHandlerRef) {
      retryHandlerRef.current = retry;
    }
  }, [retry, retryHandlerRef]);

  const prevSignatureRef = useRef("");
  useEffect(() => {
    const signature = `${routeInfo?.distanceMeters ?? ""}|${routeInfo?.durationMillis ?? ""}|${routeInfo?.travelMode ?? ""}|${isLoading}|${error ?? ""}`;
    if (signature !== prevSignatureRef.current) {
      prevSignatureRef.current = signature;
      onRouteStateChange?.({ routeInfo, isLoading, error });
    }
  }, [routeInfo, isLoading, error, onRouteStateChange]);

  return null;
}
