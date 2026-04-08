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
import { getTestHistory } from "@/data/mockLabs";
import { COLORS } from "@/lib/colors";

interface HistoryPoint {
  date?: string;
  test_performed?: string;
  value: string | number;
  normalMin?: number;
  normalMax?: number;
  status?: "normal" | "high" | "low" | "critical";
}

interface LabTrendChartProps {
  testName: string;
  height?: number;
  showRangeLines?: boolean;
  history?: HistoryPoint[];
  normalMin?: number;
  normalMax?: number;
  isAnimationActive?: boolean;
}

export default function LabTrendChart({
  testName,
  height = 200,
  showRangeLines = true,
  history,
  normalMin: propMin,
  normalMax: propMax,
  isAnimationActive = true,
}: LabTrendChartProps) {
  const parseHistoryDate = (rawDate?: string): Date | null => {
    if (!rawDate) return null;
    const parsed = new Date(rawDate);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  };

  const data = useMemo(() => {
    const rawHistory = history || getTestHistory(testName);

    return rawHistory
      .filter((r) => {
        const val = typeof r.value === "string" ? r.value : String(r.value);
        const numericValue = Number(val);
        return val.trim() !== "" && Number.isFinite(numericValue);
      })
      .map((r) => {
        const sourceDate = ("test_performed" in r ? r.test_performed : undefined) ?? r.date;
        const date = parseHistoryDate(sourceDate);
        if (!date) return null;

        return {
          date,
          value: Number(r.value),
          normalMin: propMin ?? r.normalMin ?? 0,
          normalMax: propMax ?? r.normalMax ?? 100,
          status: r.status ?? "normal",
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
      .sort((a, b) => a.date.getTime() - b.date.getTime())
      .map((d, index) => ({
        ...d,
        id: `${d.date.getTime()}-${index}`, // Unique key for Recharts
        dateLabel: d.date.toLocaleDateString("en-US", { 
          month: "short", 
          day: "numeric", 
          year: "2-digit" 
        }),
      }));
  }, [testName, history, propMin, propMax]);

  if (data.length === 0) return null;

  const normalMin = data[0].normalMin;
  const normalMax = data[0].normalMax;
  const allValues = data.map((d) => d.value);
  const minVal = Math.min(...allValues, normalMin) * 0.9;
  const maxVal = Math.max(...allValues, normalMax) * 1.1;

  const latestStatus = data[data.length - 1]?.status;
  const lineColor =
    latestStatus === "normal" ? COLORS.primary : latestStatus === "critical" ? COLORS.error : latestStatus === "high" ? COLORS.warning : COLORS.primary;
  const gradientId = `gradient-${testName.replace(/\s/g, "-")}`;

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 10, right: 10, left: 6, bottom: 0 }}>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={lineColor} stopOpacity={0.2} />
            <stop offset="95%" stopColor={lineColor} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
        <XAxis 
          dataKey="id" 
          tickFormatter={(id) => {
            const item = data.find(d => d.id === id);
            return item ? item.dateLabel : "";
          }}
          tick={{ fill: COLORS.textMuted, fontSize: 11 }} 
          axisLine={false} 
          tickLine={false} 
        />
        <YAxis
          domain={[minVal, maxVal]}
          width={56}
          tick={{ fill: COLORS.textMuted, fontSize: 11 }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          contentStyle={{
            background: "rgba(26, 26, 26, 0.95)",
            border: `1px solid ${COLORS.primaryLight}`,
            borderRadius: 12,
            color: COLORS.pearlWhite,
            fontSize: 13,
            padding: "10px 14px",
          }}
          labelStyle={{ color: COLORS.primary, fontWeight: 600, marginBottom: 4 }}
          formatter={(value) => [String(value), testName]}
        />
        {showRangeLines && normalMax !== undefined && normalMin !== undefined && (
          <>
            <ReferenceLine y={normalMax} stroke={COLORS.primaryLight} strokeDasharray="6 4" label="" />
            <ReferenceLine y={normalMin} stroke={COLORS.primaryLight} strokeDasharray="6 4" label="" />
          </>
        )}
        <Area
          type="monotone"
          dataKey="value"
          connectNulls
          isAnimationActive={isAnimationActive}
          stroke={lineColor}
          strokeWidth={2.5}
          fill={`url(#${gradientId})`}
          dot={{ fill: lineColor, stroke: COLORS.pureBlack, strokeWidth: 2, r: 4 }}
          activeDot={{ fill: lineColor, stroke: COLORS.primary, strokeWidth: 2, r: 6 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
