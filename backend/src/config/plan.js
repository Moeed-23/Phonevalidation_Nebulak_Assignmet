export const plansConfig = {
  free: {
    name: "Free",
    monthlyPrice: 0,
    includedRequests: 100,
    overageCost: 0,
    features: [
      "Basic validation",
      "Limited speed"
    ],
  },
  starter: {
    name: "Starter",
    monthlyPrice: 9.99,
    includedRequests: 5000,
    overageCost: 0.002,
    features: [
      "Access to carrier API",
      "Analytics dashboard"
    ],
  },
  pro: {
    name: "Pro",
    monthlyPrice: 29.99,
    includedRequests: 25000,
    overageCost: 0.001,
    features: [
      "Bulk validation",
      "Fraud detection",
      "API logs"
    ],
  },
  enterprise: {
    name: "Enterprise",
    monthlyPrice: "Custom",
    includedRequests: Infinity,
    overageCost: "Custom",
    features: [
      "Priority support",
      "Multi-user management",
      "Admin API"
    ],
  },
};
