import UsageLog from "../models/Usagelog.js";
import dayjs from "dayjs";
import { plansConfig } from "../config/plan.js";

export const getStats = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ message: "User not found" });

    const userId = user._id;

    const planKey = user.plan?.toLowerCase() || "free";
    const planInfo = plansConfig[planKey] || plansConfig.free;
    const quota = planInfo.includedRequests; 

    const totalRequests = (await UsageLog.countDocuments({ user: userId })) || 0;
    const successRequests =
      (await UsageLog.countDocuments({ user: userId, status: "OK" })) || 0;

    const today = dayjs().startOf("day").toDate();
    const requestsToday =
      (await UsageLog.countDocuments({
        user: userId,
        timestamp: { $gte: today },
      })) || 0;

    const remaining =
      quota === Infinity ? "Unlimited" : Math.max(quota - totalRequests, 0);

    const successRate =
      totalRequests > 0 ? (successRequests / totalRequests) * 100 : 0;

    res.json({
      plan: planInfo.name,
      totalRequests,
      remaining,
      successRate,
      requestsToday,
      quota, 
      resetDays: 12,
    });
  } catch (err) {
    console.error("❌ getStats error:", err);
    res.status(500).json({ message: "Server error fetching stats" });
  }
};
