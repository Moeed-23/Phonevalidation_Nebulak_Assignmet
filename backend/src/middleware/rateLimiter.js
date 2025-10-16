import rateLimit from "express-rate-limit";

const planLimits = {
  free: { windowMs: 60 * 1000, max: 3 }, // 3 per minute
  pro: { windowMs: 60 * 1000, max: 30 }, // 30 per minute
  enterprise: { windowMs: 60 * 1000, max: 100 }, // 100 per minute
};


const limiters = {
  free: rateLimit({
    windowMs: planLimits.free.windowMs,
    max: planLimits.free.max,
    message: "Free plan rate limit exceeded",
    standardHeaders: true,
    legacyHeaders: false,
  }),
  pro: rateLimit({
    windowMs: planLimits.pro.windowMs,
    max: planLimits.pro.max,
    message: "Pro plan rate limit exceeded",
    standardHeaders: true,
    legacyHeaders: false,
  }),
  enterprise: rateLimit({
    windowMs: planLimits.enterprise.windowMs,
    max: planLimits.enterprise.max,
    message: "Enterprise plan rate limit exceeded",
    standardHeaders: true,
    legacyHeaders: false,
  }),
};

export const planRateLimiter = () => {
  return (req, res, next) => {
    try {
      const userPlan = req.user?.plan || "free";
      const limiter = limiters[userPlan] || limiters.free;
      return limiter(req, res, next);
    } catch (err) {
      console.error("planRateLimiter error:", err);
      next(err);
    }
  };
};
