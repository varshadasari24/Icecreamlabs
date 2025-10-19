'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';
import LogoutButton from '@/components/LogoutButton';
import EvalTrendChart from './EvalTrendChart'; // import the chart component

type TrendItem = { date: string; count: number };
type Eval = {
  id: string;
  agent: string;
  prompt: string | null;
  response: string | null;
  masked_prompt: string | null;
  masked_response: string | null;
  score: number | null;
  latency_ms: number | null;
};
type Summary = {
  total: number;
  redacted: number;
  avgLatency: number;
  success: number;
  trend: TrendItem[];
};

export default function DashboardPage() {
  const [user, setUser] = useState<any | undefined>(undefined); // undefined = checking, null = not logged in
  const [summary, setSummary] = useState<Summary | null>(null);
  const [evals, setEvals] = useState<Eval[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const pageSize = 20;
  const [totalEvals, setTotalEvals] = useState(0);
  const router = useRouter();

  // Check auth session
  useEffect(() => {
    async function checkSession() {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        setUser(null);
        router.push('/login');
      } else {
        setUser(data.session.user);
      }
    }
    checkSession();
  }, [router]);

  // Fetch summary
  useEffect(() => {
    if (!user) return;
    fetch('/api/evals/summary')
      .then(res => res.json())
      .then(data => setSummary(data))
      .catch(err => console.error('Failed to fetch summary:', err));
  }, [user]);

  // Fetch paginated evals
  useEffect(() => {
    if (!user) return;
    setLoading(true);
    fetch(`/api/evals/list?page=${page}&pageSize=${pageSize}`)
      .then(res => res.json())
      .then(data => {
        setEvals(data.data || []);
        setTotalEvals(data.total || 0);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to fetch evals:', err);
        setLoading(false);
      });
  }, [user, page]);

  const totalPages = Math.ceil(totalEvals / pageSize);

  if (user === undefined) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900">
        <p className="text-white text-lg font-medium">Checking login status...</p>
      </div>
    );
  }

  if (user === null) return null;

  if (!summary)
    return (
      <p className="p-6 text-gray-900 font-medium">Loading dashboard...</p>
    );

  return (
    <div className="p-6 w-full min-h-screen bg-gray-50 text-gray-900 space-y-6">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <LogoutButton />
      </div>
      <p className="text-gray-700 mb-6">Welcome, {user.email}</p>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white shadow p-4 rounded text-gray-900">
          <p className="text-gray-700">Total Evals</p>
          <p className="text-2xl font-bold">{summary.total}</p>
        </div>
        <div className="bg-white shadow p-4 rounded text-gray-900">
          <p className="text-gray-700">Redacted PII</p>
          <p className="text-2xl font-bold">{summary.redacted}</p>
        </div>
        <div className="bg-white shadow p-4 rounded text-gray-900">
          <p className="text-gray-700">Avg Latency (ms)</p>
          <p className="text-2xl font-bold">{Math.round(summary.avgLatency)}</p>
        </div>
        <div className="bg-white shadow p-4 rounded text-gray-900">
          <p className="text-gray-700">Success Rate</p>
          <p className="text-2xl font-bold">
            {summary.total > 0
              ? Math.round((summary.success / summary.total) * 100)
              : 0}
            %
          </p>
        </div>
      </div>

      {/* Trend Chart */}
      <EvalTrendChart trend={summary.trend} />

      {/* Eval Table */}
      <div className="bg-white shadow p-4 rounded overflow-x-auto w-full">
        <h2 className="text-xl font-bold mb-2">Eval Details</h2>
        {loading ? (
          <p className="text-gray-700">Loading evals...</p>
        ) : evals.length === 0 ? (
          <p className="text-gray-700">No evals found.</p>
        ) : (
          <table className="w-full border-collapse border border-gray-300">
            <thead className="bg-gray-100">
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
                <tr
                  key={e.id}
                  className="hover:bg-indigo-200 hover:text-gray-900 transition-colors"
                >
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
        )}

        {/* Pagination Controls */}
        <div className="mt-4 flex justify-between items-center">
          <button
            className="px-4 py-2 bg-indigo-500 text-white rounded disabled:opacity-50"
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </button>
          <span>
            Page {page} of {totalPages}
          </span>
          <button
            className="px-4 py-2 bg-indigo-500 text-white rounded disabled:opacity-50"
            disabled={page === totalPages}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
