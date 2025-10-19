'use client';

import { useEffect, useState } from 'react';

type Eval = {
  id: string;
  user_id: string;
  interaction_id: string;
  prompt: string | null;
  response: string | null;
  masked_prompt: string | null;
  masked_response: string | null;
  score: number | null;
  latency_ms: number | null;
  flags: object;
  pii_tokens_redacted: boolean;
  created_at: string;
  agent: string;
  status: string;
};

export default function EvalsPage() {
  const [evals, setEvals] = useState<Eval[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/evals/list')
      .then(res => res.json())
      .then(data => {
        setEvals(data || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-indigo-700">Loading evals...</p>;

  if (!evals.length) return <p className="text-gray-600">No evals found.</p>;

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-4">
      <h1 className="text-3xl font-bold text-indigo-900 mb-4">Eval Details</h1>
      <table className="w-full border-collapse border border-gray-300">
       <thead className="bg-indigo-100">
  <tr>
    <th className="border p-2 text-black font-bold">ID</th>
    <th className="border p-2 text-black font-bold">Agent</th>
    <th className="border p-2 text-black font-bold">Prompt</th>
    <th className="border p-2 text-black font-bold">Response</th>
    <th className="border p-2 text-black font-bold">Score</th>
    <th className="border p-2 text-black font-bold">Latency (ms)</th>
  </tr>
</thead>

        <tbody>
          {evals.map(e => (
           <tr key={e.id} className="hover:bg-indigo-200 hover:text-black">

              <td className="border p-2 text-sm">{e.id}</td>
              <td className="border p-2">{e.agent}</td>
              <td className="border p-2">{e.masked_prompt || e.prompt || '-'}</td>
              <td className="border p-2">{e.masked_response || e.response || '-'}</td>
              <td className="border p-2">{e.score ?? '-'}</td>
              <td className="border p-2">{e.latency_ms ?? '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
