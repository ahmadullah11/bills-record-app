"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  AreaChart,
  Area,
} from "recharts";
import { HEAD_COLORS } from "@/lib/constants";
import { monthLabel, formatRs } from "@/lib/format";

const compact = (v: number) => (v >= 1_000_000 ? `${(v / 1_000_000).toFixed(1)}M` : `${Math.round(v / 1000)}k`);

function NavyTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  const p = payload[0];
  return (
    <div className="rounded-xl border border-navy-800 bg-navy-900 px-3.5 py-2.5 shadow-xl">
      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold-300">{label ?? p.payload?.head}</p>
      <p className="mt-1 font-mono text-sm font-semibold text-gold-100" style={{ color: "#f2ddb1" }}>
        {formatRs(Number(p.value) || 0)}
      </p>
    </div>
  );
}

export function HeadBreakdownChart({
  data,
}: {
  data: Array<{ head: string; amount: number; count: number }>;
}) {
  const top = data.slice(0, 7);
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={top} layout="vertical" margin={{ left: 8, right: 12, top: 4, bottom: 4 }} barCategoryGap={10}>
        <CartesianGrid horizontal={false} stroke="#e7e4da" strokeDasharray="3 5" />
        <XAxis
          type="number"
          hide
          domain={[0, "dataMax"]}
        />
        <YAxis
          type="category"
          dataKey="head"
          width={150}
          tickLine={false}
          axisLine={false}
          tick={{ fontSize: 11.5, fill: "#3c4657", fontWeight: 600 }}
        />
        <Tooltip content={<NavyTooltip />} cursor={{ fill: "rgba(217,164,65,0.14)" }} />
        <Bar dataKey="amount" radius={[3, 8, 8, 3]} maxBarSize={20}>
          {top.map((entry) => (
            <Cell key={entry.head} fill={HEAD_COLORS[entry.head] || "#c98f2e"} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function MonthlyTrendChart({
  data,
}: {
  data: Array<{ month: string; amount: number; bills: number }>;
}) {
  const chartData = data.map((d) => ({ ...d, label: monthLabel(d.month) }));
  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={chartData} margin={{ left: -8, right: 8, top: 8, bottom: 4 }}>
        <defs>
          <linearGradient id="goldFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#d9a441" stopOpacity={0.9} />
            <stop offset="95%" stopColor="#d9a441" stopOpacity={0.05} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="#e7e4da" strokeDasharray="3 5" />
        <XAxis
          dataKey="label"
          tickLine={false}
          axisLine={false}
          tick={{ fontSize: 11, fill: "#3c4657", fontWeight: 600 }}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          tick={{ fontSize: 10.5, fill: "#7c8798" }}
          tickFormatter={compact}
        />
        <Tooltip content={<NavyTooltip />} />
        <Area
          type="monotone"
          dataKey="amount"
          stroke="#a97722"
          strokeWidth={2.5}
          fill="url(#goldFill)"
          name="Amount"
          activeDot={{ r: 5, stroke: "#081a2b", strokeWidth: 1.5 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
