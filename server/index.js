import mongoose from "mongoose";
import cors from "cors";
import express from "express";
import bcrypt from "bcrypt";

import UserModel from "./Models/UserModel.js";
import ItemModel from "./Models/ItemModel.js";
import MessageModel from "./Models/Message.js";
import * as ENV from "./config.js";

const app = express();

//Middleware
//cors tells the backend which frontend (client URL) is allowed to talk to it.
const corsOptions = {
  origin: ENV.CLIENT_URL,
  methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
  credentials: true,
};
app.use(cors(corsOptions));
//This allows Express to read JSON data sent by the frontend.
app.use(express.json());

//Database connection
const connectString = `mongodb+srv://${encodeURIComponent(ENV.DB_USER)}:${encodeURIComponent(
  ENV.DB_PASSWORD,
)}@${ENV.DB_CLUSTER}/${ENV.DB_NAME}?appName=LostFoundCluster`;

mongoose
  .connect(connectString)
  .then(() => {
    console.log("MongoDB connected successfully");
    // Start Express server only after database connection
    const port = ENV.PORT || 3001;
    app.listen(port, () => {
      console.log(`You are connected - server running on port ${port}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection error:", error.message);
    console.error(
      "Check: 1) Atlas > Network Access has 0.0.0.0/0 (wait 1-2 minutes after adding it); " +
        "2) the cluster is not paused (Atlas > Database); " +
        "3) DB_USER, DB_PASSWORD and DB_CLUSTER in server/.env are correct; " +
        "4) your network does not block port 27017 (try a mobile hotspot or turn off the VPN).",
    );
  });

// ---------- helpers ----------
const CATEGORIES = ["Electronics", "Documents", "Keys", "Wallet", "Other"];
const STATUSES = ["Lost", "Found"];

//remove the password before sending a user to the client
const safeUser = (user) => {
  const obj = user.toObject();
  delete obj.password;
  return obj;
};

// Server-side processing: validates and cleans the item data BEFORE it is
// stored. When partial = true , only the fields that were sent are checked.
const cleanItem = (body, partial = false) => {
  const errors = [];
  const data = {};

  // text fields: trimmed, length limited, optionally required
  const text = (key, { required = false, max = 200 } = {}) => {
    if (body[key] === undefined || body[key] === null) {
      if (required && !partial) errors.push(`${key} is required`);
      return;
    }
    const value = String(body[key]).trim();
    if (required && !value) errors.push(`${key} is required`);
    if (value.length > max) errors.push(`${key} is too long`);
    data[key] = value;
  };
  text("title", { required: true, max: 100 });
  text("desc", { max: 1000 });
  text("marks", { max: 500 });
  text("location", { required: true, max: 150 });
  text("address", { max: 300 });
  text("time", { max: 20 });
  text("contact", { max: 100 });
  text("held", { max: 150 });

  // fields that must be one of a fixed list of values
  const choice = (key, list) => {
    if (body[key] === undefined) {
      if (!partial) errors.push(`${key} is required`);
      return;
    }
    if (!list.includes(body[key])) errors.push(`${key} is invalid`);
    else data[key] = body[key];
  };
  choice("category", CATEGORIES);
  choice("status", STATUSES);

  // coordinates picked on the map must be real numbers in range
  const coord = (key, min, max) => {
    if (body[key] === undefined || body[key] === null || body[key] === "") {
      if (!partial) errors.push("Please pick a location on the map");
      return;
    }
    const n = Number(body[key]);
    if (!Number.isFinite(n) || n < min || n > max) errors.push(`${key} is invalid`);
    else data[key] = n;
  };
  coord("lat", -90, 90);
  coord("lng", -180, 180);

  if (body.date !== undefined) {
    const d = new Date(body.date);
    if (isNaN(d.getTime())) errors.push("date is invalid");
    else data.date = d;
  }
  if (body.resolved !== undefined) data.resolved = Boolean(body.resolved);

  return { errors, data };
};

//---------API for registering a new user------------------------
app.post("/registerUser", async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (!name || !email || password.length < 4) {
      return res.status(400).json({ error: "Name, email and a password of at least 4 characters are required" });
    }
    const existing = await UserModel.findOne({ email: email });
    if (existing) {
      return res.status(409).json({ error: "This email is already registered" });
    }

    const hashedpassword = await bcrypt.hash(password, 10);
    const user = new UserModel({ name: name, email: email, password: hashedpassword });
    await user.save();
    res.send({ user: safeUser(user), msg: "Added." });
  } catch (error) {
    res.status(500).json({ error: "An error occurred" });
  }
});

//-----------api for login ----------------------
app.post("/login", async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    //search the user
    const user = await UserModel.findOne({ email: email });
    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(401).json({ error: "Authentication failed" });
    }
    //if everything is ok, send the user and message
    res.status(200).json({ user: safeUser(user), message: "Success." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

//-------api for logout-------------------------------
app.post("/logout", async (req, res) => {
  res.status(200).json({ message: "Logged out successfully" });
});

//-----CREATE: POST API - saveItem-------------------
app.post("/saveItem", async (req, res) => {
  try {
    const { errors, data } = cleanItem(req.body, false);
    //the owner of the report comes from the logged-in user
    const email = String(req.body.email || "").trim().toLowerCase();
    if (!email) errors.push("email is required");
    if (errors.length) return res.status(400).json({ error: errors.join(", ") });

    data.email = email;
    data.reportedBy = String(req.body.reportedBy || "Anonymous").trim();
    const item = new ItemModel(data);
    await item.save();
    res.send({ item: item, msg: "Added." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "An error occurred" });
  }
});

//-----READ: GET API - getItems (all the documents in the items collection)
app.get("/getItems", async (req, res) => {
  try {
    // newest reports first
    const items = await ItemModel.find({}).sort({ createdAt: -1 });
    const count = await ItemModel.countDocuments({});
    res.send({ items: items, count: count });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "An error occurred" });
  }
});

//-----UPDATE: PUT API - updateItem----------------
app.put("/updateItem/:id", async (req, res) => {
  try {
    const id = req.params.id; //Extract the ID of the item from the URL
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: "Invalid item id" });
    }
    const { errors, data } = cleanItem(req.body, true);
    if (errors.length) return res.status(400).json({ error: errors.join(", ") });

    const updated = await ItemModel.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true }, // return the modified document
    );
    if (!updated) return res.status(404).json({ error: "Item not found." });
    res.json({ item: updated, msg: "Updated." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "An error occurred" });
  }
});

//-----DELETE: DELETE API - deleteItem----------------
app.delete("/deleteItem/:id", async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: "Invalid item id" });
    }
    const deleted = await ItemModel.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ error: "Item not found." });
    res.json({ id: id, msg: "Deleted." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "An error occurred" });
  }
});

//-----MESSAGES (Activity 7 - Post Message pattern)-----
// A user clicks "Contact me" on an item: the message is saved here so the item's owner
// can read it on the "My Items" page. No real email is sent.
// POST: save a new contact message about an item
app.post("/saveMessage", async (req, res) => {
  try {
    const itemId = String(req.body.item || "");
    const ownerEmail = String(req.body.ownerEmail || "").trim().toLowerCase();
    const fromName = String(req.body.fromName || "").trim();
    const fromEmail = String(req.body.fromEmail || "").trim().toLowerCase();
    const msg = String(req.body.msg || "").trim();

    if (!mongoose.isValidObjectId(itemId)) {
      return res.status(400).json({ error: "Invalid item id" });
    }
    if (!ownerEmail || !fromName || !fromEmail || !msg) {
      return res.status(400).json({ error: "item, ownerEmail, fromName, fromEmail and msg are required" });
    }
    // the item must really exist (and remember its owner)
    const item = await ItemModel.findById(itemId);
    if (!item) return res.status(404).json({ error: "Item not found." });

    const message = new MessageModel({
      item: itemId,
      ownerEmail: item.email, // always use the real owner from the DB, not the request body
      fromName,
      fromEmail,
      msg,
    });
    await message.save();
    res.send({ message: message, msg: "Added." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "An error occurred" });
  }
});

// GET: all messages for one item (shown on the item details page if you are the owner)
app.get("/getMessages/:itemId", async (req, res) => {
  try {
    const itemId = req.params.itemId;
    if (!mongoose.isValidObjectId(itemId)) {
      return res.status(400).json({ error: "Invalid item id" });
    }
    const messages = await MessageModel.find({ item: itemId }).sort({ createdAt: -1 });
    res.send({ messages: messages, count: messages.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "An error occurred" });
  }
});

// GET: every message sent to the logged-in user (shown on the "My Items" page)
// ?email=student@university.edu
app.get("/getMyMessages", async (req, res) => {
  try {
    const email = String(req.query.email || "").trim().toLowerCase();
    if (!email) return res.status(400).json({ error: "email is required" });
    const messages = await MessageModel.find({ ownerEmail: email }).sort({ createdAt: -1 });
    res.send({ messages: messages, count: messages.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "An error occurred" });
  }
});

//simple check that the server is running (useful on Render)
app.get("/", (req, res) => {
  res.send("Campus Lost & Found API is running");
});
