import mongoose from "mongoose";

const validationLogSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  apiKey: { type: mongoose.Schema.Types.ObjectId, ref: "ApiKey" },
  phone: { type: String, required: true },
  valid: { type: Boolean, default: false },
  carrier: { type: String, default: "unknown" },
  country: { type: String, default: null },
  lineType: { type: String, default: "unknown" },
  status: { type: String, enum: ["OK", "ERR"], default: "OK" },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("ValidationLog", validationLogSchema);
