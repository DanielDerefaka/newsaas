"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

interface DropOffChartProps {
  data: {
    name: string;
    order: number;
    views: number;
  }[];
}

export function DropOffChart({ data }: DropOffChartProps) {
  const maxViews = Math.max(...data.map((d) => d.views), 1);

  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ left: 20, right: 20 }}>
          <XAxis type="number" domain={[0, maxViews]} tickFormatter={(v) => v.toLocaleString()} />
          <YAxis
            type="category"
            dataKey="name"
            width={100}
            tick={{ fontSize: 12 }}
            tickFormatter={(v) => (v.length > 15 ? `${v.substring(0, 15)}...` : v)}
          />
          <Tooltip
            formatter={(value: number) => [value.toLocaleString(), "Views"]}
            contentStyle={{
              background: "white",
              border: "1px solid #e5e7eb",
              borderRadius: "6px",
              fontSize: "12px",
            }}
          />
          <Bar dataKey="views" radius={[0, 4, 4, 0]}>
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={`hsl(222, 47%, ${Math.max(30, 70 - index * 10)}%)`}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
