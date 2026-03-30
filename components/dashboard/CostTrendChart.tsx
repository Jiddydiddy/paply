"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { formatCurrency, formatShortDate } from "@/lib/utils";
import type { CostSnapshot } from "@/types";

interface CostTrendChartProps {
  snapshots: CostSnapshot[];
}

const CustomTooltip = ({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { value: number; dataKey: string }[];
  label?: string;
}) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-surface border border-surface-border rounded-xl p-3 shadow-xl">
        <p className="text-xs text-cream-muted mb-2">{label}</p>
        {payload.map((entry) => (
          <div key={entry.dataKey} className="flex items-center gap-2">
            <div
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: entry.dataKey === "total_people_cost" ? "#FF4D3D" : "#00E27A" }}
            />
            <span className="text-sm font-semibold text-cream">
              {formatCurrency(entry.value)}
            </span>
            <span className="text-xs text-cream-muted">
              {entry.dataKey === "total_people_cost" ? "people cost" : "payroll"}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function CostTrendChart({ snapshots }: CostTrendChartProps) {
  const data = snapshots.map((s) => ({
    date: formatShortDate(s.snapshot_date),
    total_people_cost: s.total_people_cost,
    total_payroll_cost: s.total_payroll_cost,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>People cost trend</CardTitle>
        {snapshots.length < 6 && (
          <span className="text-xs text-cream-muted">
            More data builds over time
          </span>
        )}
      </CardHeader>

      {snapshots.length === 0 ? (
        <div className="h-52 flex items-center justify-center text-cream-muted text-sm">
          Run your first payroll to start tracking cost trends.
        </div>
      ) : (
        <div className="h-52">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 4, right: 4, left: 4, bottom: 4 }}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#1E2530"
                vertical={false}
              />
              <XAxis
                dataKey="date"
                tick={{ fill: "#9A9891", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: "#9A9891", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `£${(v / 1000).toFixed(0)}k`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="total_people_cost"
                stroke="#FF4D3D"
                strokeWidth={2}
                dot={{ fill: "#FF4D3D", strokeWidth: 0, r: 3 }}
                activeDot={{ r: 5 }}
              />
              <Line
                type="monotone"
                dataKey="total_payroll_cost"
                stroke="#00E27A"
                strokeWidth={2}
                dot={{ fill: "#00E27A", strokeWidth: 0, r: 3 }}
                activeDot={{ r: 5 }}
                strokeDasharray="5 3"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="flex items-center gap-5 mt-4 pt-4 border-t border-surface-border">
        <div className="flex items-center gap-2">
          <div className="w-3 h-0.5 bg-coral rounded" />
          <span className="text-xs text-cream-muted">Total people cost</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-0.5 bg-green rounded" style={{ backgroundImage: "repeating-linear-gradient(90deg, #00E27A 0 4px, transparent 4px 7px)" }} />
          <span className="text-xs text-cream-muted">Payroll cost</span>
        </div>
      </div>
    </Card>
  );
}
