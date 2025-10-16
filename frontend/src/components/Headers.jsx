import React from 'react';
import { Link } from 'react-router-dom';

export default function Header(){
  return (
    <header className="py-3 mb-6 bg-white shadow-sm">
      <div className="container flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/"><span className="text-xl font-bold">PhoneValidate</span></Link>
          <nav className="hidden gap-3 text-sm text-gray-600 md:flex">
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/api-docs">Docs</Link>
            <Link to="/plans">Pricing</Link>
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/auth/login"><button className="px-3 py-1 border rounded">Login</button></Link>
          <Link to="/auth/register"><button className="px-3 py-1 text-white bg-indigo-600 rounded">Sign up</button></Link>
        </div>
      </div>
    </header>
  );
}
