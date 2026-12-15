import mongoose from "mongoose";

// Collection 3: messages (Activity 7 - Post Message pattern)
// When a user clicks "Contact me" on an item, a message is saved here so the item's
// owner can read it on the "My Items" page. No real email is sent: this is an internal
// message stored in MongoDB.
const MessageSchema = mongoose.Schema(
  {
    item: { type: mongoose.Schema.Types.ObjectId, ref: "items", required: true }, // the item the message is about
    ownerEmail: { type: String, required: true }, // the email of the item's owner (so the owner can fetch their messages)
    fromName: { type: String, required: true }, // name typed by the sender
    fromEmail: { type: String, required: true }, // email typed by the sender
    msg: { type: String, required: true }, // the message body
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

const MessageModel = mongoose.model("messages", MessageSchema);
export default MessageModel;
