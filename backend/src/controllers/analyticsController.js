import UsageLog from "../models/Usagelog.js";

export const getUsageStats = async (req, res) => {
  try {
    const userId = req.user._id;

    const totalRequests = await UsageLog.countDocuments({ user: userId });
    const successRequests = await UsageLog.countDocuments({
      user: userId,
      valid: true,
    });
    const recentLogs = await UsageLog.find({ user: userId })
      .sort({ timestamp: -1 })
      .limit(10);

    const successRate = totalRequests
      ? ((successRequests / totalRequests) * 100).toFixed(1)
      : 0;

    res.json({
      totalRequests,
      successRequests,
      successRate: `${successRate}%`,
      recentLogs,
    });
  } catch (err) {
    console.error("Analytics error:", err);
    res.status(500).json({ message: "Server error fetching analytics" });
  }
};
