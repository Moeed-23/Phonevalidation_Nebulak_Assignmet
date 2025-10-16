import axios from "axios";
import { useState } from "react";

const API_URL = import.meta.env.VITE_API_URL;

export default function ValidationPlayground() {
    const [number, setNumber] = useState("");
    const [result, setResult] = useState(null);

    const handleValidate = async () => {
        const apiKey = localStorage.getItem("apiKey");

        console.log("🔑 Loaded API Key from localStorage:", apiKey); 

        if (!apiKey) {
            alert("No API key found! Please log in again.");
            return;
        }

        try {
            const res = await axios.post(
                `${API_URL}/api/validate`, 
                { phone: number },
                {
                    headers: {
                        "Api-Key": localStorage.getItem("apiKey"),
                        "Content-Type": "application/json",
                    },
                }
            );
            setResult(res.data);
        } catch (err) {
            console.error("❌ Validation failed:", err.response?.data || err.message);
            setResult(err.response?.data || { error: "Validation failed" });
        }
    };

    return (
         <div className="min-h-screen p-6 text-white bg-gray-900">
      <h3 className="mb-4 text-xl font-semibold">Validation Playground</h3>

      <div className="flex gap-3 mb-4">
        <input
          type="text"
          value={number}
          onChange={(e) => setNumber(e.target.value)}
          placeholder="+923331234567"
          className="flex-1 px-3 py-2 text-gray-900 placeholder-gray-500 border border-gray-300 rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          onClick={handleValidate}
          className="px-4 py-2 font-medium text-white bg-indigo-600 rounded hover:bg-indigo-700"
        >
          Validate
        </button>
      </div>

      {result && (
        <pre className="p-3 overflow-auto text-sm bg-gray-800 border border-gray-700 rounded">
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </div>
    );
}
