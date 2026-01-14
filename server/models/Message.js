import mongoose from "mongoose";

const MessageSchema = new mongoose.Schema({
  sender: String,
  receiver: String,
  ciphertext: String, // Store as Base64 string
  iv: String, // Store as Base64 string
  timestamp: { type: Date, default: Date.now },
});

export default mongoose.model("Message", MessageSchema);
