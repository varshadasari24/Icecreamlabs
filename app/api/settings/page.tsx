'use client';

import { useEffect, useState } from 'react';

type EvalSettings = {
  run_policy: string;
  sample_rate_pct: number;
  obfuscate_pii: boolean;
  max_eval_per_day: number;
};

// Demo user ID for local testing
const DEMO_USER_ID = '5bb9e7bf-af95-43c8-bd97-7b72ee314b8';

export default function SettingsPage() {
  const [settings, setSettings] = useState<EvalSettings>({
    run_policy: '',
    sample_rate_pct: 0,
    obfuscate_pii: false,
    max_eval_per_day: 0,
  });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    // Fetch settings for the demo user
    fetch(`/api/settings/update?user_id=${DEMO_USER_ID}`)
      .then(res => res.json())
      .then(data => {
        if (data) setSettings(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const target = e.target as HTMLInputElement;
    const { name, value, type, checked } = target;

    setSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : type === 'number' ? Number(value) : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/settings/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...settings, user_id: DEMO_USER_ID }),
    });
    const data = await res.json();
    if (data.success) setMessage('Settings updated successfully!');
    else setMessage(`Error: ${data.error}`);
  };

  if (loading) return <p className="text-gray-900 p-4">Loading settings...</p>;

  return (
    <div className="p-6 max-w-lg mx-auto bg-gray-50 rounded shadow">
      <h1 className="text-2xl font-bold mb-4 text-gray-900">Eval Settings</h1>
      {message && <p className="mb-4 text-gray-800">{message}</p>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block mb-1 text-gray-800">Run Policy:</label>
          <input
            type="text"
            name="run_policy"
            value={settings.run_policy}
            onChange={handleChange}
            className="w-full border p-2 rounded"
          />
        </div>
        <div>
          <label className="block mb-1 text-gray-800">Sample Rate (%):</label>
          <input
            type="number"
            name="sample_rate_pct"
            value={settings.sample_rate_pct}
            onChange={handleChange}
            className="w-full border p-2 rounded"
          />
        </div>
        <div>
          <label className="inline-flex items-center text-gray-800">
            <input
              type="checkbox"
              name="obfuscate_pii"
              checked={settings.obfuscate_pii}
              onChange={handleChange}
              className="mr-2"
            />
            Obfuscate PII
          </label>
        </div>
        <div>
          <label className="block mb-1 text-gray-800">Max Eval Per Day:</label>
          <input
            type="number"
            name="max_eval_per_day"
            value={settings.max_eval_per_day}
            onChange={handleChange}
            className="w-full border p-2 rounded"
          />
        </div>
        <button
          type="submit"
          className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 transition-colors"
        >
          Save Settings
        </button>
      </form>
    </div>
  );
}
