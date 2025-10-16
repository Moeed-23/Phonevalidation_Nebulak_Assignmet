import mongoose from "mongoose";

const planSchema = new mongoose.Schema({
  name: { type: String, required: true },
  monthlyLimit: { type: Number, required: true },
  rateLimit: { type: Number, required: true }, 
  price: { type: Number, default: 0 },
  features: [{ type: String }],
});

const Plan = mongoose.model("Plan", planSchema);
export default Plan;
