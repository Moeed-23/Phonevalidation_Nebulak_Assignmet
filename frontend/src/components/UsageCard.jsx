import React from 'react';

export default function UsageCards({ usage }){
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <div className="card">
        <p className="text-sm text-gray-500">Total Requests</p>
        <p className="mt-2 text-2xl font-semibold">{usage.used}</p>
      </div>
      <div className="card">
        <p className="text-sm text-gray-500">Remaining</p>
        <p className="mt-2 text-2xl font-semibold">{usage.limit - usage.used}</p>
      </div>
      <div className="card">
        <p className="text-sm text-gray-500">Success Rate</p>
        <p className="mt-2 text-2xl font-semibold">{usage.successRate}%</p>
      </div>
    </div>
  );
}
