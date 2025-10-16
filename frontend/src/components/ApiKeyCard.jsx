import React, { useState, useEffect } from 'react';
import api from '../api/axios.js';

export default function ApiKeyCard() {
  const [key, setKey] = useState('************');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    const fetchKey = async () => {
      try {
        const { data } = await api.get('/api/apikey/me', {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
        if (data.apiKey) {
          setKey(data.apiKey);
          localStorage.setItem('apiKey', data.apiKey);
        }
      } catch (err) {
        console.error('❌ Failed to fetch API key:', err.response?.data || err.message);
      } finally {
        setFetching(false);
      }
    };
    fetchKey();
  }, []);

  const generate = async () => {
    if (!confirm('Regenerating will invalidate the old key. Continue?')) return;
    setLoading(true);
    try {
      const { data } = await api.post(
        '/api/apikey/regenerate',
        {},
        {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        }
      );
      setKey(data.apiKey);
      localStorage.setItem('apiKey', data.apiKey);
      alert('✅ API key regenerated successfully.');
    } catch (err) {
      console.error('❌ Failed to regenerate key:', err.response?.data || err.message);
      alert('❌ Failed to regenerate key');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h3 className="mb-2 font-semibold">API Key</h3>
      <div className="flex items-center gap-3">
        <code className="flex-1 px-3 py-2 overflow-x-auto rounded bg-gray-50">
          {fetching ? 'Loading...' : key || 'No Key Found'}
        </code>
        <button
          onClick={generate}
          disabled={loading}
          className="px-3 py-2 text-white bg-indigo-600 rounded hover:bg-indigo-700 disabled:bg-gray-400"
        >
          {loading ? '...' : 'Regenerate'}
        </button>
      </div>
    </div>
  );
}
