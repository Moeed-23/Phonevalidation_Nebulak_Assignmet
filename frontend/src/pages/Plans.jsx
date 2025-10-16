import React, { useEffect, useState } from "react";
import API from "../api/axios";

const Plans = () => {
  const [plans, setPlans] = useState([]);

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const res = await API.get("/plans");
        setPlans(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchPlans();
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Plans & Subscription</h1>

      <table className="min-w-full bg-white rounded shadow">
        <thead>
          <tr className="bg-gray-200">
            <th className="py-2 px-4">Plan</th>
            <th className="py-2 px-4">Requests</th>
            <th className="py-2 px-4">Price</th>
            <th className="py-2 px-4">Actions</th>
          </tr>
        </thead>
        <tbody>
          {plans.map((plan) => (
            <tr key={plan.id} className="border-t">
              <td className="py-2 px-4">{plan.name}</td>
              <td className="py-2 px-4">{plan.requests}</td>
              <td className="py-2 px-4">${plan.price}</td>
              <td className="py-2 px-4">
                <button className="bg-blue-500 text-white px-3 py-1 rounded">Upgrade</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Plans;
