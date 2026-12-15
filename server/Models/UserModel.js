import mongoose from "mongoose";

// Collection 1: userinfos  (Text, Boolean and Date fields)
const UserSchema = mongoose.Schema(
  {
    name: { type: String, required: true }, // Text
    email: { type: String, required: true, unique: true }, // Text
    password: { type: String, required: true }, // hashed with bcrypt
    profilePic: { type: String },
    isActive: { type: Boolean, default: true }, // Boolean
  },
  { timestamps: { createdAt: true, updatedAt: false } }, // createdAt -> Date
);

const UserModel = mongoose.model("userinfos", UserSchema);
export default UserModel;
