import React, { useState } from "react";
import API from "../api/axios";

const Playground = () => {
  const [number, setNumber] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleValidate = async () => {
    if (!number) return alert("Enter a number");
    setLoading(true);
    try {
      const res = await API.post("/validate", { number });
      setResult(res.data);
    } catch (err) {
      console.error(err);
      alert("Validation failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <h1 className="mb-4 text-2xl font-bold">Validation Playground</h1>

      <div className="flex gap-2 mb-4">
        <input
          type="text"
          className="w-64 p-2 border rounded"
          placeholder="Enter number"
          value={number}
          onChange={(e) => setNumber(e.target.value)}
        />
        <button onClick={handleValidate} className="px-4 text-white bg-blue-500 rounded">
          Validate Number
        </button>
      </div>

      {loading && <p>Validating...</p>}

      {result && (
        <div className="p-4 mt-4 bg-white rounded shadow">
          <h2 className="mb-2 font-semibold">Result</h2>
          <pre className="text-sm">{JSON.stringify(result, null, 2)}</pre>
          <p>
            Valid: {result.valid ? "Yes" : "No"}, Carrier: {result.carrier}, Region: {result.region}, Type:{" "}
            {result.type}
          </p>
        </div>
      )}
    </div>
  );
};

export default Playground;
