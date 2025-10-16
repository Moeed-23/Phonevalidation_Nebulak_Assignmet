import React from 'react';
import { Link } from 'react-router-dom';

export default function Home(){
  return (
    <div className="grid gap-6">
      <section className="card">
        <h1 className="mb-2 text-3xl font-bold">Phone Validation & Carrier Lookup</h1>
        <p className="mb-4 text-gray-600">Validate phone numbers, identify carriers, and track API usage with this SaaS starter.</p>
        <div className="flex gap-3">
          <Link to="/dashboard"><button className="px-4 py-2 text-white bg-indigo-600 rounded">Open Dashboard</button></Link>
          <Link to="/api-docs"><button className="px-4 py-2 border rounded">API Docs</button></Link>
        </div>
      </section>

      <section className="grid gap-4 card md:grid-cols-2">
        <div>
          <h3 className="font-semibold">Quick Start</h3>
          <ol className="mt-2 text-sm text-gray-600 list-decimal list-inside">
            <li>Create account</li>
            <li>Generate API key</li>
            <li>Call /api/validate</li>
          </ol>
        </div>
        <div>
          <h3 className="font-semibold">Features</h3>
          <ul className="mt-2 text-sm text-gray-600 list-disc list-inside">
            <li>Single & bulk validation</li>
            <li>Carrier lookup</li>
            <li>Usage analytics</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
