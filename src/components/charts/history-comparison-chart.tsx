"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

/** Two years' zakat side by side, category by category. */
export function HistoryComparisonChart({ data, years, format }: { data: object[]; years: [string | number, string | number]; format: (value: number) => string }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="category" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} />
        <Tooltip formatter={(value) => format(Number(value))} />
        <Legend />
        <Bar dataKey={years[0]} fill="#10b981" radius={[4, 4, 0, 0]} />
        <Bar dataKey={years[1]} fill="#3b82f6" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
