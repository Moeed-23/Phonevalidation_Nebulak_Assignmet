import ApiKey from "../models/Apikey.js";
import { generateAndHashApiKey } from "../utils/generateKey.js";

export const createApiKey = async (req, res) => {
    try {
        const userId = req.user.id;
        const { rawKey, hashedKey } = await generateAndHashApiKey();

        const apiKey = await ApiKey.create({
            user: userId,
            key: hashedKey,
            active: true,
            createdAt: new Date(),
        });

        res.status(201).json({
            message: "API key generated successfully",
            apiKey: rawKey,
            id: apiKey._id,
        });
    } catch (error) {
        console.error("createApiKey error:", error);
        res.status(500).json({ message: "Server error creating API key" });
    }
};

export const regenerateApiKey = async (req, res) => {
    try {
        const userId = req.user?._id || req.apiUser; // ✅ Fixed
        const { id } = req.params;

        const oldKey = await ApiKey.findById(id);
        if (!oldKey) return res.status(404).json({ message: "Key not found" });

        console.log("🟢 oldKey.user:", oldKey.user);
        console.log("🟢 current userId:", userId);

        if (String(oldKey.user) !== String(userId)) {
            console.log("🚫 Not allowed → user mismatch");
            return res.status(403).json({ message: "Not allowed" });
        }

        oldKey.active = false;
        await oldKey.save();

        const { rawKey, hashedKey } = await generateAndHashApiKey();

        const newKey = await ApiKey.create({
            user: userId,
            key: hashedKey,
            active: true,
            createdAt: new Date(),
        });

        console.log("✅ New API key created for user:", userId);
        return res.json({
            message: "API key regenerated successfully",
            apiKey: rawKey,
            id: newKey._id,
        });
    } catch (err) {
        console.error("❌ regenerateApiKey error:", err);
        res.status(500).json({
            message: "Server error regenerating API key",
            error: err.message,
        });
    }
};

export const getMyActiveApiKey = async (req, res) => {
  try {
    const userId = req.user?._id || req.apiUser;
    const activeKey = await ApiKey.findOne({ user: userId, active: true });
    if (!activeKey) {
      return res.status(404).json({ message: "No active API key found" });
    }

    // don't send hashed key
    res.json({ message: "Active API key found", active: true });
  } catch (error) {
    console.error("❌ getMyActiveApiKey error:", error);
    res.status(500).json({ message: "Server error fetching active API key" });
  }
};


/**
 * List API Keys (via Api-Key)
 */
export const listApiKeys = async (req, res) => {
    try {
        const userId = req.user?._id || req.apiUser;
        const keys = await ApiKey.find({ user: userId }).select("-key");
        res.json(keys);
    } catch (err) {
        res.status(500).json({ message: "Server error listing API keys" });
    }
};


/**
 * Regenerate API Key (for logged in user)
 */
export const regenerateApiKey1 = async (req, res) => {
    try {
        const userId = req.user._id;

        // deactivate old
        await ApiKey.updateMany({ user: userId, active: true }, { active: false });

        const { rawKey, hashedKey } = await generateAndHashApiKey();

        const newKey = await ApiKey.create({
            user: userId,
            key: hashedKey,
            active: true,
            createdAt: new Date(),
        });

        return res.json({
            message: "API key regenerated successfully",
            apiKey: rawKey,
            id: newKey._id,
        });
    } catch (err) {
        console.error("regenerateApiKey error:", err);
        res.status(500).json({ message: "Server error regenerating API key" });
    }
};