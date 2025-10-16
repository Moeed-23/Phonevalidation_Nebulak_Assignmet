import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import morgan from "morgan";
import connectDB from "./config/db.js";

import authRoutes from "./routes/authRoutes.js";
import apiKeyRoutes from "./routes/apikeyRoutes.js";
import validationRoutes from "./routes/validationRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import planRoutes from "./routes/planRoutes.js";
import statsRoutes from "./routes/statsRoutes.js";

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

app.get("/", (req, res) => {
  res.send("📱 Phone Validation API Running ✅");
});

app.use("/api/auth", authRoutes);
app.use("/api/apikey", apiKeyRoutes);
app.use("/api", validationRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/plans", planRoutes);
app.use("/api/validate", validationRoutes);
app.use("/api/stats", statsRoutes);

app.use((req, res, next) => {
  res.status(404).json({ message: "Not Found" });
});

app.use((err, req, res, next) => {
  console.error("🔥 Global Error Handler Caught:");
  console.error(err);

  return res.status(500).json({
    message: "Server error",
    error: err.message,
    stack: err.stack,
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server listening on port ${PORT}`));
