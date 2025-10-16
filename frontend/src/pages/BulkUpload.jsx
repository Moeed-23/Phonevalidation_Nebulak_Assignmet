import React, { useState } from "react";
import API from "../api/axios";

export default function BulkUpload() {
  const [file, setFile] = useState(null);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [results, setResults] = useState([]); 
  const handleUpload = async () => {
    if (!file) return alert("Please select a CSV file first.");

    setUploading(true);
    setProgress(0);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const apiKey = localStorage.getItem("apiKey");

      const res = await API.post("/api/validate/bulk", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          "Api-Key": apiKey, 
        },
        onUploadProgress: (e) => {
          setProgress(Math.round((e.loaded * 100) / e.total));
        },
      });

      console.log("✅ Server Response:", res.data);

      if (res.data?.data) {
        setResults(res.data.data);
        alert(`✅ Bulk upload complete! Parsed ${res.data.total} rows.`);
      } else {
        alert("⚠️ Upload succeeded but no results were returned.");
      }
    } catch (err) {
      console.error("❌ Upload failed:", err.response?.data || err.message);
      alert("❌ Upload failed. Check console for details.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="p-4 bg-white border rounded-lg shadow">
      <h3 className="mb-2 text-lg font-semibold">Bulk Upload</h3>

      <div className="flex items-center mb-2">
        <input
          type="file"
          accept=".csv"
          onChange={(e) => setFile(e.target.files[0])}
          className="p-2 border border-gray-300 rounded"
        />
        <button
          onClick={handleUpload}
          disabled={!file || uploading}
          className="px-4 py-2 ml-2 text-white bg-blue-600 rounded hover:bg-blue-700 disabled:bg-gray-400"
        >
          {uploading ? "Uploading..." : "Start Upload"}
        </button>
      </div>

      {progress > 0 && (
        <p className="mb-3 text-sm text-gray-700">Progress: {progress}%</p>
      )}

      {results.length > 0 && (
        <div className="mt-4 overflow-x-auto">
          <h4 className="mb-2 font-medium">
            Results ({results.length} numbers)
          </h4>
          <table className="min-w-full text-sm border border-gray-300">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-3 py-2 border">Input</th>
                <th className="px-3 py-2 border">Valid</th>
                <th className="px-3 py-2 border">E.164</th>
                <th className="px-3 py-2 border">Country</th>
              </tr>
            </thead>
            <tbody>
              {results.map((r, i) => (
                <tr key={i} className="text-center">
                  <td className="px-3 py-1 border">{r.input}</td>
                  <td className="px-3 py-1 border">
                    {r.valid ? "✅" : "❌"}
                  </td>
                  <td className="px-3 py-1 border">{r.e164 || "-"}</td>
                  <td className="px-3 py-1 border">{r.country || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
