// app/dashboard/EvalTrendChart.tsx
'use client';

import React from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';


type TrendItem = { date: string; count: number };

type Props = {
  trend: TrendItem[];
};

export default function EvalTrendChart({ trend }: Props) {
  return (
    <div className="bg-gray-50 shadow p-4 rounded text-gray-900">
      <h2 className="text-xl font-bold mb-2">Eval Trend (Last 30 Days)</h2>
      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={trend}>
          <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#111827' }} />
          <YAxis tick={{ fill: '#111827' }} />
          <Tooltip contentStyle={{ backgroundColor: '#f9fafb', color: '#111827' }} />
          <Line type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
