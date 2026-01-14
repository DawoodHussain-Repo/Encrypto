import mongoose from "mongoose";

const SecurityLogSchema = new mongoose.Schema({
  timestamp: { type: Date, default: Date.now },
  eventType: {
    type: String,
    enum: [
      "AUTH_SUCCESS",
      "AUTH_FAILURE",
      "REGISTER_SUCCESS",
      "REGISTER_FAILURE",
      "KEY_EXCHANGE_INIT",
      "KEY_EXCHANGE_COMPLETE",
      "KEY_EXCHANGE_FAILURE",
      "REPLAY_ATTACK_DETECTED",
      "INVALID_SIGNATURE",
      "HANDSHAKE_EXPIRED",
      "HANDSHAKE_SIGNATURE_INVALID",
      "NONCE_REUSE_DETECTED",
      "DECRYPTION_FAILURE",
      "SESSION_START",
      "SESSION_END",
    ],
    required: true,
  },
  username: { type: String },
  targetUser: { type: String },
  ipAddress: { type: String },
  userAgent: { type: String },
  details: { type: String },
  severity: {
    type: String,
    enum: ["INFO", "WARNING", "CRITICAL"],
    default: "INFO",
  },
});

export default mongoose.model("SecurityLog", SecurityLogSchema);
