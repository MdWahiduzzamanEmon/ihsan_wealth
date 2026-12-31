"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

/** Zakat by year: green when paid, amber when not. */
export function ZakatYearlyChart({ data, currencySymbol }: { data: { year: string | number; amount: number; paid?: boolean }[]; currencySymbol: string }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 5, right: 5, left: -10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis dataKey="year" tick={{ fontSize: 11 }} stroke="#9ca3af" />
        <YAxis tick={{ fontSize: 11 }} stroke="#9ca3af" />
        <Tooltip
          formatter={(value) => [`${currencySymbol}${Number(value).toLocaleString()}`, "Zakat"]}
          contentStyle={{
            borderRadius: "8px",
            border: "1px solid #d1fae5",
            boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)",
          }}
        />
        <Bar dataKey="amount" radius={[6, 6, 0, 0]} maxBarSize={48}>
          {data.map((entry, index) => (
            <Cell
              key={`cell-${index}`}
              fill={entry.paid ? "#10b981" : "#f59e0b"}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

/** Sadaqah given in each month. */
export function SadaqahMonthlyChart({ data, currencySymbol }: { data: { month: string; total: number }[]; currencySymbol: string }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 5, right: 5, left: -10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis dataKey="month" tick={{ fontSize: 10 }} stroke="#9ca3af" />
        <YAxis tick={{ fontSize: 10 }} stroke="#9ca3af" />
        <Tooltip
          formatter={(value) => [`${currencySymbol}${Number(value).toFixed(2)}`, "Sadaqah"]}
          contentStyle={{
            borderRadius: "8px",
            border: "1px solid #ffe4e6",
            boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)",
          }}
        />
        <Bar dataKey="total" fill="#f43f5e" radius={[6, 6, 0, 0]} maxBarSize={40} />
      </BarChart>
    </ResponsiveContainer>
  );
}
