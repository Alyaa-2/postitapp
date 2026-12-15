export const SERVER_URL = process.env.REACT_APP_SERVER_URL;

// ---------- MAP AREA (Shinas / UTAS campus) ----------
// The map opens on this area and cannot be moved away from it.
// Default: the Shinas area with a radius of 10 km. For the campus only, write the exact campus centre
// in client/.env (REACT_APP_CAMPUS_LAT / REACT_APP_CAMPUS_LNG) and use a small radius (e.g. 700).
const num = (value, fallback) =>
  value !== undefined && value !== "" && !isNaN(Number(value)) ? Number(value) : fallback;

export const CAMPUS_CENTER = [
  num(process.env.REACT_APP_CAMPUS_LAT, 24.800229468674324),
  num(process.env.REACT_APP_CAMPUS_LNG, 56.42918271173916),
];
// the map is limited to a square of this half-size around the centre (in metres)
export const CAMPUS_RADIUS_METERS = num(process.env.REACT_APP_CAMPUS_RADIUS, 10000);
// set REACT_APP_RESTRICT_TO_CAMPUS=false to allow the whole world (for testing away from the campus)
export const RESTRICT_TO_CAMPUS = process.env.REACT_APP_RESTRICT_TO_CAMPUS !== "false";

// OpenCage reverse geocoding (Activity 11): turns the coordinates into a place name.
// Get a free key at opencagedata.com and write it in client/.env (REACT_APP_OPENCAGE_API_KEY).
export const OPENCAGE_API_KEY = process.env.REACT_APP_OPENCAGE_API_KEY || "";
