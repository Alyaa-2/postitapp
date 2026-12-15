import { CAMPUS_CENTER, CAMPUS_RADIUS_METERS, RESTRICT_TO_CAMPUS } from "../config";

const METERS_PER_DEGREE = 111320; // metres in 1 degree of latitude

// [[south, west], [north, east]]: a square around the campus centre
export const campusBounds = () => {
  const [lat, lng] = CAMPUS_CENTER;
  const dLat = CAMPUS_RADIUS_METERS / METERS_PER_DEGREE;
  const dLng = CAMPUS_RADIUS_METERS / (METERS_PER_DEGREE * Math.cos((lat * Math.PI) / 180));
  return [
    [lat - dLat, lng - dLng],
    [lat + dLat, lng + dLng],
  ];
};

// true when a [lat, lng] point is inside the map area.
// NOTE: the device "accuracy" is no longer used to grow the box. Previously a 1 km
// accuracy reading added up to 5 km of slack, which let "Use my current location"
// accept points well outside the campus area. Now the check is strict: the point must
// really be inside the square. The accuracy argument is kept only so existing callers
// (and the tests) do not break.
export const isOnCampus = (point, _accuracy = 0) => {
  if (!RESTRICT_TO_CAMPUS) return true;
  const [[south, west], [north, east]] = campusBounds();
  const [lat, lng] = point;
  return lat >= south && lat <= north && lng >= west && lng <= east;
};

// text shown when the device location is not inside the map area (it shows the numbers to help to fix the settings)
export const outsideMessage = (point, accuracy) =>
  `You seem to be outside the map area. Your device says: ${point[0].toFixed(4)}, ${point[1].toFixed(4)}` +
  (accuracy ? ` (accuracy about ${Math.round(accuracy)} m)` : "") +
  ". If you are really in Shinas, write these numbers in client/.env as REACT_APP_CAMPUS_LAT and REACT_APP_CAMPUS_LNG, then restart.";

// smallest zoom that still fits inside the campus square (so the map cannot show other areas)
const minZoomForCampus = () => {
  const [lat] = CAMPUS_CENTER;
  const metersPerPixelAtZoom0 = 156543.03 * Math.cos((lat * Math.PI) / 180);
  const viewportPixels = 900;
  const z = Math.ceil(Math.log2((metersPerPixelAtZoom0 * viewportPixels) / (2 * CAMPUS_RADIUS_METERS)));
  return Math.min(Math.max(z, 3), 18);
};

// options for every <MapContainer>: opens on the campus and is locked to it
export const campusMapOptions = (center = CAMPUS_CENTER) => ({
  center,
  // opens on the whole area when it is big (town), closer when it is small (campus)
  zoom: Math.max(RESTRICT_TO_CAMPUS ? minZoomForCampus() : 3, CAMPUS_RADIUS_METERS >= 2000 ? 15 : 17),
  minZoom: RESTRICT_TO_CAMPUS ? minZoomForCampus() : 3,
  maxZoom: 19,
  ...(RESTRICT_TO_CAMPUS ? { maxBounds: campusBounds(), maxBoundsViscosity: 1.0 } : {}),
});
