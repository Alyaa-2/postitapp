import L from "leaflet";

// Coloured map pins (same shape as the prototype). divIcon avoids image-file problems.
const pinIcon = (color) =>
  L.divIcon({
    className: "lf-pin",
    html: `<svg viewBox="0 0 36 46" width="32" height="42"><path d="M18 1C9 1 2 8 2 17c0 12 16 28 16 28s16-16 16-28C34 8 27 1 18 1z" fill="${color}" stroke="#fff" stroke-width="2"/><circle cx="18" cy="17" r="6" fill="#fff"/></svg>`,
    iconSize: [32, 42],
    iconAnchor: [16, 42],
    popupAnchor: [0, -38],
  });

export const lostIcon = pinIcon("#EF4444");
export const foundIcon = pinIcon("#10B981");
export const pickIcon = pinIcon("#1E3A8A");
