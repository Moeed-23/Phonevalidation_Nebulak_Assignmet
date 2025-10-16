import jwt from "jsonwebtoken";
import User from "../models/User.js";
import ApiKey from "../models/Apikey.js"; 
import bcrypt from "bcryptjs";

export const jwtAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token, authorization denied" });
  }

  try {
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = await User.findById(decoded.id).select("-password");
    if (!req.user) {
      return res.status(401).json({ message: "User not found" });
    }

    next();
  } catch (err) {
    console.error("JWT auth error:", err);
    res.status(401).json({ message: "Invalid or expired token" });
  }
};

export const protect = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({ message: "Not authorized, token missing" });
        }

        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findById(decoded.id).select("-password");
        if (!user) {
            return res.status(401).json({ message: "User not found" });
        }

        req.user = user;
        next();
    } catch (err) {
        console.error("protect middleware error:", err);
        res.status(401).json({ message: "Not authorized" });
    }
};

export const apiKeyAuth = async (req, res, next) => {

  const apiKey = req.headers["api-key"]; 
  console.log("🔹 Incoming Api-Key header:", apiKey);

  if (!apiKey) {
    console.log("❌ Missing or invalid Api-Key header");
    return res.status(401).json({ message: "Missing or invalid Api-Key header" });
  }

  const keys = await ApiKey.find().populate("user");
  console.log("🔹 Keys found:", keys.length);

  for (const storedKey of keys) {
    const match = await bcrypt.compare(apiKey, storedKey.key);
    if (match) {
      console.log("✅ Valid API key found for user:", storedKey.user?.email || storedKey.user);
      req.user = storedKey.user;
      req.apiKeyRef = storedKey;
      return next();
    }
  }

  console.log("❌ Invalid API key");
  return res.status(401).json({ message: "Invalid API key" });
};


export const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "No token provided" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = await User.findById(decoded.id).select("-password");
    if (!req.user) {
      return res.status(401).json({ message: "User not found" });
    }

    next();
  } catch (error) {
    console.error("verifyToken error:", error);
    res.status(401).json({ message: "Invalid or expired token" });
  }
};

export const verifyApiKey = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const apiKeyHeader = req.headers["api-key"];

    const rawKey = apiKeyHeader || (authHeader?.startsWith("Api-Key ") ? authHeader.split(" ")[1] : null);

    if (!rawKey) {
      return res.status(401).json({ message: "Missing or invalid Api-Key header" });
    }

    const keys = await ApiKey.find({ active: true }).populate("user");
    for (const storedKey of keys) {
      const match = await bcrypt.compare(rawKey, storedKey.key);
      if (match) {
        req.user = storedKey.user;
        req.apiKeyRef = storedKey;
        return next();
      }
    }

    return res.status(401).json({ message: "Invalid API key" });
  } catch (error) {
    console.error("verifyApiKey error:", error);
    res.status(500).json({ message: "Server error verifying API key" });
  }
};

export const verifyApiKeyOrJwt = async (req, res, next) => {

  const apiKey = req.headers["api-key"];
  const authHeader = req.headers.authorization;

  if (apiKey || (authHeader && authHeader.startsWith("Api-Key "))) {
    return verifyApiKey(req, res, next);
  }
  return verifyToken(req, res, next);
};