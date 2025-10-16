import User from "../models/User.js";

const planLimits = {
  free: 100,     
  pro: 5000,
  enterprise: 25000,
};

export const enforceUsageLimit = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const now = new Date();
    if (!user.resetDate || now > user.resetDate) {
      user.usageCount = 0;
      user.resetDate = new Date(now.setMonth(now.getMonth() + 1));
      await user.save();
    }

    const maxRequests = planLimits[user.plan] || planLimits.free;
    if (user.usageCount >= maxRequests) {
      return res.status(429).json({
        message: `Monthly limit exceeded for ${user.plan} plan.`,
      });
    }
    
    user.usageCount += 1;
    await user.save();

    next();
  } catch (err) {
    console.error("Usage limit middleware error:", err);
    res.status(500).json({ message: "Server error (usage limit)" });
  }
};
