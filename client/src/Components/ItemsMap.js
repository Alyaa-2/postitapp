import { useEffect } from "react";
import { MapContainer, Marker, Popup, CircleMarker, useMap } from "react-leaflet";
import { Badge, Button } from "reactstrap";
import { useNavigate } from "react-router-dom";
import "leaflet/dist/leaflet.css";
import { campusMapOptions } from "../utils/campus";
import { formatDate } from "../utils/format";
import { foundIcon, lostIcon } from "../utils/mapIcons";
import { isOnMap } from "../utils/expiry"; // a pin (ping) only lasts MAP_DAYS on the map
import CampusLayers from "./CampusLayers";

// moves the map to the user's position when it becomes available
const FlyToUser = ({ position }) => {
  const map = useMap();
  useEffect(() => {
    if (position) map.flyTo(position, 18);
  }, [position, map]);
  return null;
};

// Interactive map (Leaflet), centred on the campus and limited to it, with one pin per item.
// A pin (the user calls it a "ping") only stays on the map for MAP_DAYS (3 days); after that
// the item is still in the Lost / Found list for its full period, but its pin disappears.
const ItemsMap = ({ items, userPos }) => {
  const navigate = useNavigate();
  // keep only items with coordinates AND a pin that is still alive (younger than MAP_DAYS)
  const withCoords = items.filter(
    (i) => Number.isFinite(i.lat) && Number.isFinite(i.lng) && isOnMap(i),
  );

  return (
    <MapContainer className="lf-map" scrollWheelZoom {...campusMapOptions()}>
      <CampusLayers />
      <FlyToUser position={userPos} />

      {userPos && (
        <CircleMarker
          center={userPos}
          radius={9}
          pathOptions={{ color: "#1E3A8A", fillColor: "#3B82F6", fillOpacity: 0.9 }}
        >
          <Popup>You are here</Popup>
        </CircleMarker>
      )}

      {withCoords.map((it) => (
        <Marker key={it._id} position={[it.lat, it.lng]} icon={it.status === "Lost" ? lostIcon : foundIcon}>
          <Popup>
            <strong className="lf-popup-title">
              {it.title}{" "}
              <Badge pill color={it.status === "Lost" ? "danger" : "success"}>{it.status}</Badge>
            </strong>
            <span className="lf-popup-meta">
              📍 {it.location} · {formatDate(it.date)}
            </span>
            <Button size="sm" color="primary" onClick={() => navigate(`/item/${it._id}`)}>
              View details
            </Button>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
};

export default ItemsMap;
