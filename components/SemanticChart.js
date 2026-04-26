'use client';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';

export default function SemanticChart({ versions }) {
  const data = versions
    .filter((v) => v.semanticScore !== null && v.semanticScore !== undefined)
    .map((v) => ({
      version: `v${v.versionNumber}`,
      similarity: parseFloat((v.semanticScore * 100).toFixed(1)),
    }));

  if (data.length < 2) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-2">
          📊 Semantic Similarity Chart
        </h2>
        <p className="text-gray-400 text-sm">
          Need at least 2 versions to show chart.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-6">
        📊 Semantic Similarity Chart
      </h2>
      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="version" tick={{ fontSize: 12 }} />
          <YAxis
            domain={[0, 100]}
            tick={{ fontSize: 12 }}
            tickFormatter={(v) => `${v}%`}
          />
          <Tooltip
            formatter={(value) => [`${value}%`, 'Similarity']}
          />
          <ReferenceLine
            y={80}
            stroke="#22c55e"
            strokeDasharray="4 4"
            label={{ value: 'Minor', fontSize: 10, fill: '#22c55e' }}
          />
          <ReferenceLine
            y={50}
            stroke="#eab308"
            strokeDasharray="4 4"
            label={{ value: 'Medium', fontSize: 10, fill: '#eab308' }}
          />
          <Line
            type="monotone"
            dataKey="similarity"
            stroke="#6366f1"
            strokeWidth={2}
            dot={{ fill: '#6366f1', r: 5 }}
            activeDot={{ r: 7 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}