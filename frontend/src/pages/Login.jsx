import React, { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import API from "../utils/api";
import { Link, useNavigate } from "react-router-dom";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await API.post("api/auth/login", form);
      const token = res.data.token;
      login(token);

      const apiRes = await API.post(
        "api/apikey/create",
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const apiKey = apiRes.data.apiKey;
      localStorage.setItem("apiKey", apiKey);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen px-4 bg-gradient-to-br from-indigo-500 via-blue-500 to-sky-400">
      <div className="w-full max-w-md bg-white shadow-xl rounded-2xl p-8 transform transition-all hover:scale-[1.01] duration-200">
        {/* Brand */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-800">
            Phone<span className="text-indigo-600">Intel</span>
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Validate numbers, identify carriers & track usage
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <p className="p-2 text-sm text-center text-red-500 border border-red-200 rounded-md bg-red-50">
              {error}
            </p>
          )}

          <div>
            <label className="block mb-1 text-sm font-medium text-gray-700">
              Email
            </label>
            <input
              name="email"
              type="email"
              placeholder="you@example.com"
              onChange={handleChange}
              className="w-full px-4 py-2 text-gray-800 placeholder-gray-400 border border-gray-300 rounded-lg bg-gray-50 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block mb-1 text-sm font-medium text-gray-700">
              Password
            </label>
            <input
              name="password"
              type="password"
              placeholder="••••••••"
              onChange={handleChange}
              className="w-full px-4 py-2 text-gray-800 placeholder-gray-400 border border-gray-300 rounded-lg bg-gray-50 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-2.5 rounded-lg text-white font-semibold transition-all duration-200 ${
              loading
                ? "bg-indigo-400 cursor-not-allowed"
                : "bg-indigo-600 hover:bg-indigo-700 shadow-md hover:shadow-lg"
            }`}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <div className="mt-5 text-sm text-center text-gray-600">
          Don’t have an account?{" "}
          <Link
            to="/register"
            className="font-medium text-indigo-600 underline hover:text-indigo-800"
          >
            Register
          </Link>
        </div>

        <p className="mt-8 text-xs text-center text-gray-400">
          © {new Date().getFullYear()} PhoneIntel – All rights reserved.
        </p>
      </div>
    </div>
  );
};

export default Login;
