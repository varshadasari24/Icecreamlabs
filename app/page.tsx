'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type DashboardStats = {
  total: number;
  success_rate: number;
  redacted: number;
  latency_p50: number;
  latency_p90: number;
};

export default function HomePage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/evals/dashboard')
      .then(res => res.json())
      .then(data => {
        setStats(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to fetch dashboard stats', err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 p-6 flex flex-col items-center space-y-8">
      {/* Header */}
      <h1 className="text-5xl font-extrabold text-indigo-900 drop-shadow-md">
        AI Eval Dashboard
      </h1>
      <p className="text-gray-800 text-lg text-center max-w-xl drop-shadow-sm">
        Welcome! Manage your evaluation settings, monitor AI agent metrics, and analyze trends from this dashboard.
      </p>

      {/* KPI cards */}
      {loading ? (
        <p className="text-indigo-700 font-medium">Loading stats...</p>
      ) : stats ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full max-w-5xl">
          <div className="p-5 bg-indigo-100 rounded-xl shadow hover:shadow-lg transition text-center">
            <h2 className="text-lg font-semibold text-indigo-800">Total Evals</h2>
            <p className="text-3xl font-bold text-indigo-900">{stats.total}</p>
          </div>
          <div className="p-5 bg-green-100 rounded-xl shadow hover:shadow-lg transition text-center">
            <h2 className="text-lg font-semibold text-green-800">Success Rate</h2>
            <p className="text-3xl font-bold text-green-900">{(stats.success_rate * 100).toFixed(2)}%</p>
          </div>
          <div className="p-5 bg-yellow-100 rounded-xl shadow hover:shadow-lg transition text-center">
            <h2 className="text-lg font-semibold text-yellow-800">Redacted Evals</h2>
            <p className="text-3xl font-bold text-yellow-900">{stats.redacted}</p>
          </div>
          <div className="p-5 bg-pink-100 rounded-xl shadow hover:shadow-lg transition text-center">
            <h2 className="text-lg font-semibold text-pink-800">Latency P50</h2>
            <p className="text-3xl font-bold text-pink-900">{stats.latency_p50} ms</p>
          </div>
          <div className="p-5 bg-purple-100 rounded-xl shadow hover:shadow-lg transition text-center">
            <h2 className="text-lg font-semibold text-purple-800">Latency P90</h2>
            <p className="text-3xl font-bold text-purple-900">{stats.latency_p90} ms</p>
          </div>
        </div>
      ) : (
        <p className="text-red-600 font-bold">Failed to load dashboard stats.</p>
      )}

      {/* Navigation cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full max-w-5xl mt-8">
        <Link
          href="/settings"
          className="p-6 bg-indigo-50 rounded-xl shadow hover:bg-indigo-200 hover:shadow-lg transition text-center"
        >
          <h2 className="text-2xl font-semibold mb-2 text-indigo-900">Settings</h2>
          <p className="text-indigo-800">
            Configure eval policies, sample rates, and PII obfuscation.
          </p>
        </Link>

        <Link
          href="/dashboard"
          className="p-6 bg-green-50 rounded-xl shadow hover:bg-green-200 hover:shadow-lg transition text-center"
        >
          <h2 className="text-2xl font-semibold mb-2 text-green-900">Dashboard</h2>
          <p className="text-green-800">
            View detailed metrics, trends, and latency percentiles.
          </p>
        </Link>

        <Link
          href="/evals"
          className="p-6 bg-yellow-50 rounded-xl shadow hover:bg-yellow-200 hover:shadow-lg transition text-center"
        >
          <h2 className="text-2xl font-semibold mb-2 text-yellow-900">Eval Details</h2>
          <p className="text-yellow-800">
            Drill down into individual evals with masked/unmasked fields.
          </p>
        </Link>

        <Link
          href="/docs"
          className="p-6 bg-pink-50 rounded-xl shadow hover:bg-pink-200 hover:shadow-lg transition text-center"
        >
          <h2 className="text-2xl font-semibold mb-2 text-pink-900">Docs / Help</h2>
          <p className="text-pink-800">
            Find instructions, API docs, and guides for this project.
          </p>
        </Link>
      </div>

      <footer className="mt-12 text-gray-600">
        &copy; {new Date().getFullYear()} AI Eval Project
      </footer>
    </div>
  );
}
