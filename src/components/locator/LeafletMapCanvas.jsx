import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer } from "react-leaflet";
import { OSM_TILE_ATTRIBUTION, OSM_TILE_URL } from "../../utils/osmLocator";
import {
  FacilityMarker,
  MapCameraController,
  RoutePolylineLayer,
  UserLocationMarker
} from "./MarkerPins";

export function LeafletMapCanvas({
  initialCenter,
  cameraTarget,
  places,
  fitResultsNonce,
  selectedPlace,
  hoveredPlaceId,
  userLocation,
  travelMode,
  activeCityLabel,
  routeEnabled,
  routeInfo,
  onSelectPlace,
  onHoverPlace,
  onClearSelection,
  onClosePopup,
  onIdleViewportChange,
  onRequestAtHospital
}) {
  return (
    <MapContainer
      center={[initialCenter.lat, initialCenter.lng]}
      zoom={12}
      zoomControl={true}
      scrollWheelZoom={true}
      touchZoom={true}
      dragging={true}
      className="w-full h-full z-0"
    >
      <TileLayer
        url={OSM_TILE_URL}
        attribution={OSM_TILE_ATTRIBUTION}
        maxZoom={19}
      />

      <MapCameraController
        cameraTarget={cameraTarget}
        places={places}
        fitResultsNonce={fitResultsNonce}
        onIdleViewportChange={onIdleViewportChange}
        onMapClick={onClearSelection}
      />

      <RoutePolylineLayer routeInfo={routeInfo} enabled={routeEnabled} />

      {userLocation && <UserLocationMarker position={userLocation} />}

      {places.map((place) => (
        <FacilityMarker
          key={place.id}
          place={place}
          isSelected={selectedPlace?.id === place.id}
          isHovered={hoveredPlaceId === place.id}
          userLocation={userLocation}
          travelMode={travelMode}
          activeCityLabel={activeCityLabel}
          onSelect={onSelectPlace}
          onHover={onHoverPlace}
          onClosePopup={onClosePopup}
          onRequestAtHospital={onRequestAtHospital}
        />
      ))}
    </MapContainer>
  );
}
