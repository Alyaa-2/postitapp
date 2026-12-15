// Fills the database with sample data: 5 users and 6 items.
// Run once with:  npm run seed   (it clears both collections first)
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import UserModel from "./Models/UserModel.js";
import ItemModel from "./Models/ItemModel.js";
import * as ENV from "./config.js";

const connectString = `mongodb+srv://${encodeURIComponent(ENV.DB_USER)}:${encodeURIComponent(
  ENV.DB_PASSWORD,
)}@${ENV.DB_CLUSTER}/${ENV.DB_NAME}?appName=LostFoundCluster`;

// the sample items are placed around the campus centre (CAMPUS_LAT / CAMPUS_LNG in .env)
const at = (dLat, dLng) => ({
  lat: +(ENV.CAMPUS_LAT + dLat).toFixed(6),
  lng: +(ENV.CAMPUS_LNG + dLng).toFixed(6),
});

const daysAgo = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);

const run = async () => {
  await mongoose.connect(connectString);
  await UserModel.deleteMany({});
  await ItemModel.deleteMany({});

  const password = await bcrypt.hash("password123", 10);
  await UserModel.insertMany([
    { name: "Demo Student", email: "student@university.edu", password },
    { name: "Sara Al-Harthy", email: "sara@university.edu", password },
    { name: "Ahmed Al-Balushi", email: "ahmed@university.edu", password },
    { name: "Khalid Al-Rashdi", email: "khalid@university.edu", password },
    { name: "Mariam Al-Said", email: "mariam@university.edu", password, isActive: false },
  ]);

  // coordinates are around the campus centre
  const AREA = "Shinas, Al Batinah North Governorate, Oman"; // same format as the OpenCage answer
  await ItemModel.insertMany([
    { title: "Black iPhone 13", desc: "Black case with a cracked corner.", category: "Electronics", status: "Lost", location: "Library, 2nd Floor", ...at(0.0006, -0.0003), date: daysAgo(3), time: "14:30", marks: "Cracked corner; lock screen shows a mountain photo.", contact: "student@university.edu", email: "student@university.edu", reportedBy: "Demo Student" },
    { title: "Student ID Card", desc: "Engineering student, name starts with M.", category: "Documents", status: "Found", location: "Cafeteria Entrance", ...at(-0.0005, 0.0008), date: daysAgo(4), time: "11:15", marks: "Engineering faculty card, photo ID.", contact: "sara@university.edu", held: "Campus Security Office", email: "sara@university.edu", reportedBy: "Sara Al-Harthy" },
    { title: "Car Keys (Toyota)", desc: "Silver key with red keychain.", category: "Keys", status: "Found", location: "Parking Lot B", ...at(0.0018, 0.0016), date: daysAgo(5), time: "17:40", marks: "Red keychain with a small bottle opener.", contact: "student@university.edu", held: "Parking Office, Lot B booth", email: "student@university.edu", reportedBy: "Demo Student" },
    { title: "Brown Leather Wallet", desc: "Contains some cards and cash.", category: "Wallet", status: "Lost", location: "Science Building, Room 204", ...at(-0.0013, -0.0010), date: daysAgo(6), time: "09:05", marks: "Contains a student ID and a blue library card.", contact: "student@university.edu", email: "student@university.edu", reportedBy: "Demo Student" },
    { title: "Blue Water Bottle", desc: "Steel bottle with a university sticker.", category: "Other", status: "Lost", location: "Sports Hall", ...at(-0.0020, 0.0021), date: daysAgo(2), time: "16:20", marks: "Dent near the bottom.", contact: "ahmed@university.edu", email: "ahmed@university.edu", reportedBy: "Ahmed Al-Balushi" },
    { title: "Scientific Calculator", desc: "Casio calculator left on a desk.", category: "Electronics", status: "Found", location: "Lecture Hall 3", ...at(0.0002, -0.0017), date: daysAgo(1), time: "12:10", marks: "Name written inside the cover.", contact: "khalid@university.edu", held: "Department Office", resolved: true, email: "khalid@university.edu", reportedBy: "Khalid Al-Rashdi" },
  ].map((item) => ({ ...item, address: AREA })));

  console.log("Seeded 5 users and 6 items. Demo login: student@university.edu / password123");
  await mongoose.disconnect();
};

run().catch((err) => {
  console.error("Seed failed:", err.message);
  console.error("If this is a connection error, check Atlas > Network Access (0.0.0.0/0), that the cluster is not paused, and the values in server/.env.");
  process.exit(1);
});
