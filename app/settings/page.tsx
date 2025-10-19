'use client';

import React, { useState } from 'react';

type EvalSettings = {
  run_policy: string;
  sample_rate_pct: number;
  obfuscate_pii: boolean;
  max_eval_per_day: number;
};

export default function SettingsPage() {
  const [settings, setSettings] = useState<EvalSettings>({
    run_policy: '',
    sample_rate_pct: 0,
    obfuscate_pii: false,
    max_eval_per_day: 0,
  });
  const [message, setMessage] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const target = e.target as HTMLInputElement;
    const { name, value, type, checked } = target;

    setSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : type === 'number' ? Number(value) : value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('Settings saved successfully!');
    console.log('Saved settings:', settings);
  };

  return (
    <div className="p-6 max-w-lg mx-auto bg-gray-100 rounded shadow">
      <h1 className="text-2xl font-bold mb-4 text-gray-900">Eval Settings</h1>
      {message && <p className="mb-4 text-green-700 font-medium">{message}</p>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block mb-1 text-gray-900 font-semibold">Run Policy:</label>
          <input
            type="text"
            name="run_policy"
            value={settings.run_policy}
            onChange={handleChange}
            className="w-full border border-gray-300 p-2 rounded text-black bg-white focus:ring-2 focus:ring-indigo-400 outline-none"
          />
        </div>

        <div>
          <label className="block mb-1 text-gray-900 font-semibold">Sample Rate (%):</label>
          <input
            type="number"
            name="sample_rate_pct"
            value={settings.sample_rate_pct}
            onChange={handleChange}
            className="w-full border border-gray-300 p-2 rounded text-black bg-white focus:ring-2 focus:ring-indigo-400 outline-none"
          />
        </div>

        <div>
          <label className="inline-flex items-center text-gray-900 font-semibold">
            <input
              type="checkbox"
              name="obfuscate_pii"
              checked={settings.obfuscate_pii}
              onChange={handleChange}
              className="mr-2 accent-indigo-600"
            />
            Obfuscate PII
          </label>
        </div>

        <div>
          <label className="block mb-1 text-gray-900 font-semibold">Max Eval Per Day:</label>
          <input
            type="number"
            name="max_eval_per_day"
            value={settings.max_eval_per_day}
            onChange={handleChange}
            className="w-full border border-gray-300 p-2 rounded text-black bg-white focus:ring-2 focus:ring-indigo-400 outline-none"
          />
        </div>

        <button
          type="submit"
          className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 transition-colors font-semibold"
        >
          Save
        </button>
      </form>
    </div>
  );
}
