import React from 'react';

export default function ApiDocs(){
  return (
    <div className="card">
      <h2 className="mb-2 text-2xl font-semibold">API Documentation (example)</h2>
      <p className="mb-4 text-sm text-gray-600">Public endpoints require <code>Authorization: Api-Key &lt;KEY&gt;</code>. Dashboard uses bearer JWT.</p>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="p-4 rounded bg-gray-50">
          <h4 className="font-medium">POST /api/validate</h4>
          <pre className="mt-2 text-xs">{`{ "phone": "+923001234567" }`}</pre>
        </div>
        <div className="p-4 rounded bg-gray-50">
          <h4 className="font-medium">POST /api/carrier</h4>
          <pre className="mt-2 text-xs">{`{ "phone": "+923001234567" }`}</pre>
        </div>
      </div>
    </div>
  );
}
