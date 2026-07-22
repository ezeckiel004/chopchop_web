"use client";

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface RevenueChartProps {
  data: Array<{ date: string; revenue: number }>;
}

export default function RevenueChart({ data }: RevenueChartProps) {
  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#E8181B" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#E8181B" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 12, fill: "#9ca3af" }}
            tickFormatter={(val) => {
              const d = new Date(val);
              return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" });
            }}
          />
          <YAxis tick={{ fontSize: 12, fill: "#9ca3af" }} tickFormatter={(val) => `${(val / 1000).toFixed(0)}k`} />
          <Tooltip
            contentStyle={{ borderRadius: "12px", border: "1px solid #e5e7eb", fontSize: "13px" }}
            formatter={(value) => [`${Number(value).toLocaleString("fr-FR")} FCFA`, "Revenu"]}
            labelFormatter={(label) => new Date(String(label)).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}
          />
          <Area type="monotone" dataKey="revenue" stroke="#E8181B" strokeWidth={2} fill="url(#colorRevenue)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
