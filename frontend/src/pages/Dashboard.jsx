import { useState, useEffect } from "react";
import API from "../api/axios";

const Dashboard = () => {
  const [apiKey, setApiKey] = useState("");
  const [loadingKey, setLoadingKey] = useState(true);
  const [regenerating, setRegenerating] = useState(false);
  const [phone, setPhone] = useState("");
  const [result, setResult] = useState(null);
  const [file, setFile] = useState(null);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [stats, setStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);
  const [userPlan, setUserPlan] = useState("Free")

  useEffect(() => {
    const fetchApiKey = async () => {
      try {
        const res = await API.get("/api/apikey/me", {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });

        if (res.data.active) {
          setApiKey("********-hidden-for-security");
        } else {
          setApiKey(null);
        }
      } catch (err) {
        console.error("❌ Error fetching API key:", err.response?.data || err.message);
        setApiKey(null);
      } finally {
        setLoadingKey(false);
      }
    };
    fetchApiKey();
  }, []);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await API.get("/api/stats", {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        setStats(res.data);
      } catch (err) {
        console.error("❌ Error loading stats:", err.response?.data || err.message);
      } finally {
        setLoadingStats(false);
      }
    };
    fetchStats();
  }, []);

  const handleRegenerate = async () => {
    setRegenerating(true);
    try {
      const res = await API.post(
        "/api/apikey/regenerate",
        {},
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      );

      alert("✅ New API key generated!");
      setApiKey(res.data.apiKey);
      localStorage.setItem("apiKey", res.data.apiKey);
    } catch (err) {
      console.error("❌ Error regenerating key:", err.response?.data || err.message);
      alert("Error regenerating key");
    } finally {
      setRegenerating(false);
    }
  };

  const handleValidate = async () => {
    try {
      const res = await API.post(
        "/api/validate",
        { phone },
        {
          headers: {
            "Api-Key": localStorage.getItem("apiKey"),
            "Content-Type": "application/json",
          },
        }
      );
      setResult(res.data);
    } catch (error) {
      console.error("❌ Validation failed:", error.response?.data || error.message);
      setResult({ error: "Validation failed" });
    }
  };

  const handleUpload = async () => {
    if (!file) return alert("Select a file first");
    setUploading(true);
    setProgress(0);
    setResult(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await API.post("/api/validate/bulk", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          "Api-Key": localStorage.getItem("apiKey"),
        },
        onUploadProgress: (e) => {
          setProgress(Math.round((e.loaded * 100) / e.total));
        },
      });

      console.log("✅ Bulk Upload Response:", res.data);
      setResult(res.data);
      alert(`✅ Bulk upload complete! Parsed ${res.data.total} numbers.`);
    } catch (err) {
      console.error("❌ Upload failed:", err.response?.data || err.message);
      alert("❌ Upload failed. Check console for details.");
    } finally {
      setUploading(false);
    }

  };

  const formatPlanName = (plan) =>
    plan ? plan.charAt(0).toUpperCase() + plan.slice(1).toLowerCase() : "Free";

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const res = await API.get("/api/stats", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStats(res.data);
    } catch (err) {
      console.error("❌ Error loading stats:", err.response?.data || err.message);
    } finally {
      setLoadingStats(false);
    }
  };

  const handleUpgrade = async (planName) => {
    if (!window.confirm(`Upgrade to the ${planName} plan?`)) return;

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        alert("You must be logged in to upgrade your plan.");
        return;
      }

      await API.post(
        "/api/plans/upgrade",
        { plan: planName.toLowerCase() },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const res = await API.get("/api/plans/me", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const currentPlan = formatPlanName(res.data.plan);
      setUserPlan(currentPlan);
      alert(`✅ Successfully upgraded to ${currentPlan} plan!`);

      await fetchStats();
    } catch (err) {
      console.error("❌ Upgrade failed:", err.response?.data || err.message);
      alert(
        err.response?.data?.message ||
        "Upgrade failed. Please try again later."
      );
    }
  };

  useEffect(() => {
    const fetchPlan = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;

        const res = await API.get("/api/plans/me", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const currentPlan = formatPlanName(res.data.plan);
        setUserPlan(currentPlan);
        await fetchStats();
      } catch (err) {
        console.error("❌ Error fetching plan:", err.response?.data || err.message);
      }
    };

    fetchPlan();
  }, []);

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen px-5 py-10 text-gray-900 bg-gradient-to-br from-indigo-500 via-blue-500 to-sky-400">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-white drop-shadow-lg">
            Phone<span className="text-yellow-200">Intel</span> Dashboard
          </h1>
          <p className="mt-1 text-sm text-indigo-100">
            Manage your API key, validate numbers & track usage
          </p>
        </div>

        {/* API Key Section */}
        <div className="p-6 bg-white rounded-2xl shadow-xl hover:scale-[1.01] transition-all duration-200">
          <h2 className="mb-3 text-xl font-semibold text-gray-800">API Key</h2>
          <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
            {loadingKey ? (
              <p className="font-mono text-sm text-gray-500">Loading...</p>
            ) : (
              <p className="font-mono text-sm tracking-wider text-gray-700">
                {apiKey || "No API Key Found"}
              </p>
            )}
            <button
              onClick={handleRegenerate}
              disabled={regenerating}
              className="px-4 py-1 text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:bg-gray-400"
            >
              {regenerating ? "Regenerating..." : "Regenerate"}
            </button>
          </div>
        </div>

        {/* Stats Section */}
        <div className="grid gap-4 md:grid-cols-3">
          {loadingStats ? (
            <p className="text-center text-white">Loading stats...</p>
          ) : stats ? (
            <>
              <StatCard title="Total Requests" value={stats.totalRequests} />
              <StatCard title="Remaining" value={stats.remaining} />
              <StatCard title="Success Rate" value={`${stats.successRate?.toFixed?.(2) || 0}%`} />
            </>
          ) : (
            <p className="text-center text-red-200">Failed to load stats</p>
          )}
        </div>

        {/* Quick Stats Section */}
        <div className="p-5 mt-6 bg-white shadow-md rounded-2xl">
          <h3 className="mb-3 text-lg font-semibold text-gray-800">Quick Stats</h3>

          {loadingStats ? (
            <p className="text-sm italic text-gray-500">Loading stats...</p>
          ) : stats ? (
            <div className="grid grid-cols-3 gap-4 text-sm text-gray-700">
              <div>
                <p className="text-gray-600">Current Plan</p>
                <p className="mt-1 font-semibold text-indigo-600">
                  {stats.plan || userPlan || "Free"}
                </p>
              </div>

              <div>
                <p className="text-gray-600">Monthly quota</p>
                <p className="mt-1 font-semibold text-indigo-600">
                  {stats.totalRequests || 0} /{" "}
                  {stats.quota === Infinity ||
                    stats.quota === "Infinity" ||
                    stats.quota === "Unlimited" ||
                    stats.plan?.toLowerCase() === "enterprise"
                    ? "∞"
                    : stats.quota}
                </p>
              </div>

              <div>
                <p className="text-gray-600">Estimated reset in</p>
                <p className="mt-1 font-semibold text-indigo-600">
                  {stats.resetDays ? `${stats.resetDays} days` : "—"}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-sm italic text-gray-500">No stats available</p>
          )}
        </div>

        {/* Validation Playground */}
        <div className="p-6 bg-white rounded-2xl shadow-xl hover:scale-[1.01] transition-all duration-200">
          <h2 className="mb-4 text-xl font-semibold text-gray-800">Validation Playground</h2>
          <div className="flex items-center gap-3 mb-4">
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+923331234567"
              className="flex-1 px-3 py-2 text-gray-900 placeholder-gray-500 border border-gray-300 rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              onClick={handleValidate}
              className="px-5 py-2 text-white bg-indigo-600 rounded-lg hover:bg-indigo-700"
            >
              Validate
            </button>
          </div>
          <pre className="p-3 overflow-auto text-sm border border-gray-700 rounded bg-white-800">
            {result ? JSON.stringify(result, null, 2) : "Enter a number and click Validate"}
          </pre>

        </div>

        {/* Bulk Upload Section */}
        <div className="p-6 bg-white rounded-2xl shadow-xl hover:scale-[1.01] transition-all duration-200">
          <h2 className="mb-4 text-xl font-semibold text-gray-800">Bulk Upload</h2>
          <div className="flex items-center gap-3 mb-3">
            <input
              type="file"
              accept=".csv,.xlsx"
              onChange={(e) => setFile(e.target.files[0])}
              className="p-2 text-sm text-gray-700 border border-gray-300 rounded-lg"
            />
            <button
              onClick={handleUpload}
              disabled={!file || uploading}
              className="px-5 py-2 text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:bg-gray-400"
            >
              {uploading ? "Uploading..." : "Start Upload"}
            </button>
          </div>

          {progress > 0 && (
            <div className="w-full h-3 mb-3 bg-gray-200 rounded-full">
              <div
                className="h-3 transition-all duration-300 bg-indigo-600 rounded-full"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}

          {result?.data?.length > 0 && (
            <div className="mt-4 overflow-x-auto">
              <h4 className="mb-2 font-medium">
                Results ({result.data.length} numbers)
              </h4>
              <table className="min-w-full text-sm border border-gray-300">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-3 py-2 border">Input</th>
                    <th className="px-3 py-2 border">Valid</th>
                    <th className="px-3 py-2 border">E.164</th>
                    <th className="px-3 py-2 border">Country</th>
                    <th className="px-3 py-2 border">Line Type</th>
                  </tr>
                </thead>
                <tbody>
                  {result.data.map((r, i) => (
                    <tr key={i} className="text-center">
                      <td className="px-3 py-1 border">{r.input}</td>
                      <td className="px-3 py-1 border">{r.valid ? "✅" : "❌"}</td>
                      <td className="px-3 py-1 border">{r.e164 || "-"}</td>
                      <td className="px-3 py-1 border">{r.country || "-"}</td>
                      <td className="px-3 py-1 border">{r.lineType || "Unknown"}</td> {/* 👈 */}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Plans & Subscription Section */}
        <div className="p-6 bg-white rounded-2xl shadow-xl hover:scale-[1.01] transition-all duration-200">
          <h2 className="mb-6 text-xl font-semibold text-gray-800">Plans & Subscription</h2>

          {/* Plan Table */}
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm border border-gray-300">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-4 py-3 text-left border">Plan</th>
                  <th className="px-4 py-3 text-left border">Monthly Price</th>
                  <th className="px-4 py-3 text-left border">Included Requests</th>
                  <th className="px-4 py-3 text-left border">Overage</th>
                  <th className="px-4 py-3 text-left border">Features</th>
                  <th className="px-4 py-3 text-center border">Action</th>
                </tr>
              </thead>
              <tbody>
                {[
                  {
                    name: "Free",
                    price: "$0",
                    requests: "100/month",
                    overage: "—",
                    features: "Basic validation, limited speed",
                  },
                  {
                    name: "Starter",
                    price: "$9.99",
                    requests: "5,000/month",
                    overage: "$0.002/request",
                    features: "Carrier API, analytics dashboard",
                  },
                  {
                    name: "Pro",
                    price: "$29.99",
                    requests: "25,000/month",
                    overage: "$0.001/request",
                    features: "Bulk validation, fraud detection, API logs",
                  },
                  {
                    name: "Enterprise",
                    price: "Custom",
                    requests: "Unlimited",
                    overage: "Custom",
                    features: "Priority support, multi-user management, admin API",
                  },
                ].map((plan, i) => (
                  <tr key={i} className="border-b">
                    <td className="px-4 py-3 font-medium text-gray-800 border">{plan.name}</td>
                    <td className="px-4 py-3 border">{plan.price}</td>
                    <td className="px-4 py-3 border">{plan.requests}</td>
                    <td className="px-4 py-3 border">{plan.overage}</td>
                    <td className="px-4 py-3 border">{plan.features}</td>
                    <td className="px-4 py-3 text-center border">
                      {userPlan === plan.name ? (
                        <button className="px-3 py-1 text-white bg-gray-500 rounded-lg" disabled>
                          Current
                        </button>
                      ) : plan.name === "Enterprise" ? (
                        <button
                          onClick={() => handleUpgrade(plan.name)}
                          className="px-3 py-1 text-white bg-green-600 rounded-lg hover:bg-green-700">
                          Contact Sales
                        </button>
                      ) : (
                        <button
                          onClick={() => handleUpgrade(plan.name)}
                          className="px-3 py-1 text-white bg-indigo-600 rounded-lg hover:bg-indigo-700"
                        >
                          Upgrade
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Visual Quota Meter */}
          <div className="mt-6">
            <p className="mb-1 text-sm text-gray-700">Quota Usage</p>

            {stats ? (
              <>
                <div className="relative w-full h-4 overflow-hidden bg-gray-200 rounded-full">
                  <div
                    className="absolute top-0 left-0 h-4 transition-all duration-500 bg-indigo-600 rounded-full"
                    style={{
                      width: `${stats.quota === "Unlimited" ||
                        stats.quota === Infinity ||
                        stats.plan?.toLowerCase() === "enterprise"
                        ? 100
                        : Math.min(
                          100,
                          ((Number(stats.totalRequests || 0) /
                            Math.max(1, Number(stats.quota || 5000))) *
                            100) || 0
                        ).toFixed(1)
                        }%`,
                    }}
                  />
                </div>

                <p className="mt-1 text-xs text-gray-600">
                  {Number(stats.totalRequests || 0)} /{" "}
                  {stats.quota === "Unlimited" ||
                    stats.quota === Infinity ||
                    stats.plan?.toLowerCase() === "enterprise"
                    ? "∞"
                    : Number(stats.quota || 5000)}{" "}
                  requests used
                </p>
              </>
            ) : (
              <p className="text-sm italic text-gray-500">Loading usage stats...</p>
            )}
          </div>


          {/* Billing Actions */}
          <div className="flex justify-end gap-3 mt-6">
            <button
              onClick={() => alert("Upgrade flow coming soon (Stripe/PayPal integration).")}
              className="px-4 py-2 text-sm text-white bg-indigo-600 rounded-lg hover:bg-indigo-700"
            >
              Upgrade Plan
            </button>
            <button
              onClick={() => alert('Billing details and invoices feature coming soon.')}
              className="px-4 py-2 text-sm text-gray-800 bg-gray-200 rounded-lg hover:bg-gray-300"
            >
              View Billing
            </button>
          </div>
        </div>


      </div>
    </div>
  );
};

// Small reusable component for cards
const StatCard = ({ title, value }) => (
  <div className="p-5 text-center bg-white border border-gray-200 shadow-md rounded-2xl">
    <p className="mb-2 text-sm text-gray-500">{title}</p>
    <h3 className="text-2xl font-bold text-gray-800">{value}</h3>
  </div>
);


export default Dashboard;
