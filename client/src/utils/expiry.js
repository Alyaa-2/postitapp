// How long an item stays visible in each place before it is considered "expired".
// The item is NOT deleted: it stays in the database and on the "My Items" page
// (with an Expired badge). It is only hidden from the public Lost / Found lists
// and from the map pins.
//
//   MAP_DAYS  = 3   -> a pin on the map lasts 3 days for both Lost and Found.
//   LOST_DAYS = 30  -> a Lost item stays in the Lost list for 30 days.
//   FOUND_DAYS = 7  -> a Found item stays in the Found list for 7 days.
//
// (Concern 1 / "ping lifetime": the pin on the map is what the user calls a ping.)
export const MAP_DAYS = 3;
export const LOST_DAYS = 30;
export const FOUND_DAYS = 7;

const MS_PER_DAY = 24 * 60 * 60 * 1000;

// returns the age of an item in days, based on the createdAt timestamp set by MongoDB
const ageInDays = (item) => {
  const created = item?.createdAt ? new Date(item.createdAt).getTime() : Date.now();
  return (Date.now() - created) / MS_PER_DAY;
};

// how many days an item is allowed to live in a given place, based on its status
export const limitFor = (place, status) => {
  if (place === "map") return MAP_DAYS;
  if (status === "Lost") return LOST_DAYS;
  if (status === "Found") return FOUND_DAYS;
  return MAP_DAYS;
};

// true when the item is older than the limit for the given place ("map" | "list")
export const isExpired = (item, place) => {
  if (!item) return false;
  return ageInDays(item) > limitFor(place, item.status);
};

// true when the item still has a pin on the map (younger than MAP_DAYS)
export const isOnMap = (item) => !isExpired(item, "map");

// true when the item should still appear in the public Lost / Found list
export const isInList = (item) => !isExpired(item, "list");

// helper used by tests and by the "Expired" badge: number of days left, 0 if expired
export const daysLeft = (item, place) => {
  const left = limitFor(place, item?.status) - ageInDays(item);
  return left > 0 ? Math.ceil(left) : 0;
};
