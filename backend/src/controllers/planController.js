import User from "../models/User.js";
import { plansConfig } from "../config/plan.js";

export const getMyPlan = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });

    const planKey = user.plan || "free";
    const planDetails = plansConfig[planKey] || plansConfig.free;

    const now = new Date();
    const daysLeft = user.resetDate
      ? Math.max(0, Math.ceil((user.resetDate - now) / (1000 * 60 * 60 * 24)))
      : null;

    res.json({
      plan: planKey,
      details: planDetails,
      usageCount: user.usageCount,
      resetDate: user.resetDate,
      daysLeft,
    });
  } catch (err) {
    console.error("❌ getMyPlan error:", err);
    res.status(500).json({ message: "Server error fetching plan" });
  }
};


export const upgradePlan = async (req, res) => {
  try {
    const { plan } = req.body;
    const planKey = plan?.toLowerCase();

    if (!plansConfig[planKey]) {
      return res.status(400).json({ message: "Invalid plan selected" });
    }

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.plan = planKey;
    user.usageCount = 0;
    user.resetDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // reset in 30 days
    await user.save();

    res.json({
      message: `✅ Plan upgraded to ${plansConfig[planKey].name}`,
      plan: planKey,
      details: plansConfig[planKey],
    });
  } catch (err) {
    console.error("❌ upgradePlan error:", err);
    res.status(500).json({ message: "Upgrade failed" });
  }
};

export const trackUsage = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const planKey = user.plan || "free";
    const planDetails = plansConfig[planKey] || plansConfig.free;
    const quota = planDetails.includedRequests;

    if (user.usageCount >= quota) {
      return res.status(403).json({ message: "Quota exceeded for current plan" });
    }

    user.usageCount += 1;
    await user.save();

    res.json({
      message: "Usage incremented",
      usageCount: user.usageCount,
      quota,
      plan: planDetails.name,
    });
  } catch (err) {
    console.error("❌ trackUsage error:", err);
    res.status(500).json({ message: "Error tracking usage" });
  }
};
