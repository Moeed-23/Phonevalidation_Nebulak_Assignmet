import mongoose from "mongoose";

const apiKeySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  key: { type: String, required: true },
  active: { type: Boolean, default: true  },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("ApiKey", apiKeySchema);
