import mongoose from "mongoose";

// Collection 2: items  (lost / found reports)
// Uses Text, Number, Boolean and Date data types.
const ItemSchema = mongoose.Schema(
  {
    title: { type: String, required: true }, // Text
    desc: { type: String, default: "" }, // Text
    category: {
      type: String,
      enum: ["Electronics", "Documents", "Keys", "Wallet", "Other"],
      required: true,
    },
    status: { type: String, enum: ["Lost", "Found"], required: true },
    location: { type: String, required: true }, // place name, e.g. "Library, 2nd Floor"
    address: { type: String, default: "" }, // area name from OpenCage, e.g. "Shinas, Al Batinah North Governorate, Oman"
    lat: { type: Number }, // Number - latitude picked on the map
    lng: { type: Number }, // Number - longitude picked on the map
    date: { type: Date, default: Date.now }, // Date - when it was lost / found
    time: { type: String, default: "" }, // approximate time, e.g. "14:30"
    marks: { type: String, default: "" }, // identifying details
    contact: { type: String, default: "" }, // contact email
    held: { type: String, default: "" }, // where a found item is being kept
    resolved: { type: Boolean, default: false }, // Boolean - item returned to owner
    email: { type: String, required: true }, // owner (user who posted it)
    reportedBy: { type: String, default: "Anonymous" },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

const ItemModel = mongoose.model("items", ItemSchema);
export default ItemModel;
