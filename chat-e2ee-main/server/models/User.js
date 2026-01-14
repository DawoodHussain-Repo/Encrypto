import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  username: {
    required: true,
    type: String,
    unique: true,
    trim: true,
  },
  password: {
    required: true,
    type: String,
  },
  publicKey: {
    required: true,
    type: String,
  },
});

export default mongoose.model("User", userSchema);
