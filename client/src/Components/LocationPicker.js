import { useEffect, useRef, useState } from "react";
import { MapContainer, Marker, useMap, useMapEvents } from "react-leaflet";
import { Button } from "reactstrap";
import "leaflet/dist/leaflet.css";
import { CAMPUS_CENTER } from "../config";
import { campusMapOptions, isOnCampus, outsideMessage } from "../utils/campus";
import { pickIcon } from "../utils/mapIcons";
import { reverseGeocode } from "../utils/geocode";
import CampusLayers from "./CampusLayers";

// picks a point when the map is clicked
const ClickHandler = ({ onPick }) => {
  useMapEvents({
    click(e) {
      onPick([e.latlng.lat, e.latlng.lng]);
    },
  });
  return null;
};

// moves the map when the user chooses "Use my current location"
const FlyTo = ({ target }) => {
  const map = useMap();
  useEffect(() => {
    if (target) map.flyTo(target, 18);
  }, [target, map]);
  return null;
};

// Location-based service: the user can click the map, drag the pin,
// or use the browser Geolocation API to get their current position.
// The map is limited to the Shinas area, and a position outside it is refused.
// After a point is chosen, OpenCage gives its place name (city, region, country).
// position = [lat, lng] or null,   onChange([lat, lng]),   onAddress(text) gets the place name
const LocationPicker = ({ position, onChange, onAddress }) => {
  const [flyTarget, setFlyTarget] = useState(null);
  const [message, setMessage] = useState("");
  const [place, setPlace] = useState(null); // { text } | { loading } | { error }
  const initialPosition = useRef(position); // the saved position (when editing)
  const onAddressRef = useRef(onAddress);
  onAddressRef.current = onAddress;

  // every time a new point is chosen, ask OpenCage for its place name
  useEffect(() => {
    if (!position || position === initialPosition.current) return;
    let cancelled = false;
    setPlace({ loading: true });
    const timer = setTimeout(async () => {
      try {
        const info = await reverseGeocode(position);
        if (cancelled) return;
        setPlace({ text: info.text });
        if (onAddressRef.current) onAddressRef.current(info.text);
      } catch (error) {
        if (cancelled) return;
        setPlace({ error: error.message });
        if (onAddressRef.current) onAddressRef.current("");
      }
    }, 600); // small delay: OpenCage allows about 1 request per second
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [position]);

  const locateMe = () => {
    if (!("geolocation" in navigator)) {
      setMessage("Geolocation is not supported by this browser.");
      return;
    }
    setMessage("Getting your location…");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const point = [pos.coords.latitude, pos.coords.longitude];
        if (!isOnCampus(point, pos.coords.accuracy)) {
          setMessage(outsideMessage(point, pos.coords.accuracy) + " You can also click the map to choose the place.");
          return;
        }
        onChange(point);
        setFlyTarget(point);
        setMessage("");
      },
      () => setMessage("Permission denied or location unavailable. Click the map instead."),
    );
  };

  const start = position && isOnCampus(position) ? position : CAMPUS_CENTER;

  return (
    <div>
      <Button type="button" size="sm" color="primary" outline onClick={locateMe}>
        🧭 Use my current location
      </Button>
      {message && <p className="lf-geo-msg mb-0 mt-2">{message}</p>}

      <MapContainer className="lf-map picker" {...campusMapOptions(start)}>
        <CampusLayers />
        <ClickHandler onPick={onChange} />
        <FlyTo target={flyTarget} />
        {position && (
          <Marker
            position={position}
            icon={pickIcon}
            draggable
            eventHandlers={{
              dragend(e) {
                const p = e.target.getLatLng();
                onChange([p.lat, p.lng]);
              },
            }}
          />
        )}
      </MapContainer>
      {place && (
        <p className="lf-geo-msg mb-0 mt-2">
          {place.loading && "Finding the place name…"}
          {place.text && <>📌 {place.text}</>}
          {place.error && `Place name not available (${place.error}).`}
        </p>
      )}
    </div>
  );
};

export default LocationPicker;
