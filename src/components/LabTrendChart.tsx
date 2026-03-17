"use client";

import { useMemo } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  CartesianGrid,
} from "recharts";
import { getTestHistory, type LabResult } from "@/data/mockLabs";

interface LabTrendChartProps {
  testName: string;
  height?: number;
  showRangeLines?: boolean;
}

export default function LabTrendChart({ testName, height = 200, showRangeLines = true }: LabTrendChartProps) {
  const data = useMemo(() => {
    const history = getTestHistory(testName);
    return history.map((r) => ({
      date: new Date(r.date).toLocaleDateString("en-US", { month: "short", year: "2-digit" }),
      value: r.value,
      normalMin: r.normalMin,
      normalMax: r.normalMax,
      status: r.status,
    }));
  }, [testName]);

  if (data.length === 0) return null;

  const normalMin = data[0].normalMin;
  const normalMax = data[0].normalMax;
  const allValues = data.map((d) => d.value);
  const minVal = Math.min(...allValues, normalMin) * 0.9;
  const maxVal = Math.max(...allValues, normalMax) * 1.1;

  const latestStatus = data[data.length - 1]?.status;
  const lineColor =
    latestStatus === "normal" ? "#ADC9BF" : latestStatus === "critical" ? "#885662" : latestStatus === "high" ? "#C8DFD6" : "#ADC9BF";
  const gradientId = `gradient-${testName.replace(/\s/g, "-")}`;

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={lineColor} stopOpacity={0.2} />
            <stop offset="95%" stopColor={lineColor} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
        <XAxis dataKey="date" tick={{ fill: "#8b95a8", fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis domain={[minVal, maxVal]} tick={{ fill: "#8b95a8", fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{
            background: "rgba(26, 26, 26, 0.95)",
            border: "1px solid rgba(173, 201, 191, 0.2)",
            borderRadius: 12,
            color: "#FFEEE9",
            fontSize: 13,
            padding: "10px 14px",
          }}
          labelStyle={{ color: "#ADC9BF", fontWeight: 600, marginBottom: 4 }}
          formatter={(value) => [String(value), testName]}
        />
        {showRangeLines && (
          <>
            <ReferenceLine y={normalMax} stroke="rgba(173,201,191,0.3)" strokeDasharray="6 4" label="" />
            <ReferenceLine y={normalMin} stroke="rgba(173,201,191,0.3)" strokeDasharray="6 4" label="" />
          </>
        )}
        <Area
          type="monotone"
          dataKey="value"
          stroke={lineColor}
          strokeWidth={2.5}
          fill={`url(#${gradientId})`}
          dot={{ fill: lineColor, stroke: "#111111", strokeWidth: 2, r: 4 }}
          activeDot={{ fill: lineColor, stroke: "#ADC9BF", strokeWidth: 2, r: 6 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
