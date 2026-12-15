import { OPENCAGE_API_KEY } from "../config";

// Reverse geocoding with OpenCage : [lat, lng] -> city, region, country.
// The key is read from client/.env; it can also be given as the second parameter (used in the tests).
export const reverseGeocode = async (point, apiKey = OPENCAGE_API_KEY) => {
  if (!apiKey) throw new Error("OpenCage key not set");
  const [latitude, longitude] = point;
  const response = await fetch(
    `https://api.opencagedata.com/geocode/v1/json?q=${latitude}+${longitude}&key=${apiKey}&language=en&no_annotations=1`,
  );
  const data = await response.json();
  if (data.status && data.status.code !== 200) {
    throw new Error(data.status.message || "OpenCage error");
  }
  if (!data.results || data.results.length === 0) {
    throw new Error("No place found");
  }
  const components = data.results[0].components;
  const city = components.city || components.town || components.village || components.suburb || components.county;
  const region = components.state;
  const country = components.country;
  // e.g. "Shinas, Al Batinah North Governorate, Oman"
  const text = [city, region, country].filter(Boolean).join(", ") || data.results[0].formatted;
  return { city, region, country, text };
};
