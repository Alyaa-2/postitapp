// Moves the 6 sample items in items.json to your campus.
// Usage (inside the server folder):   node sample-data/set-location.js <latitude> <longitude>
// Example:                            node sample-data/set-location.js 24.7456 56.4651
// Do this BEFORE importing items.json into MongoDB Atlas.
import fs from "fs";

const [lat, lng] = process.argv.slice(2).map(Number);
if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
  console.error("Usage: node sample-data/set-location.js <latitude> <longitude>");
  process.exit(1);
}

// distance of each item from the campus centre (in degrees, about 100-200 metres)
const offsets = [
  [0.0006, -0.0003],
  [-0.0005, 0.0008],
  [0.0018, 0.0016],
  [-0.0013, -0.001],
  [-0.002, 0.0021],
  [0.0002, -0.0017],
];

const file = new URL("./items.json", import.meta.url);
const items = JSON.parse(fs.readFileSync(file, "utf8"));
items.forEach((item, i) => {
  item.lat = +(lat + offsets[i][0]).toFixed(6);
  item.lng = +(lng + offsets[i][1]).toFixed(6);
});
fs.writeFileSync(file, JSON.stringify(items, null, 2));
console.log(`items.json updated: ${items.length} items placed around ${lat}, ${lng}`);
