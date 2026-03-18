import { useState } from "react";
import { ChevronDown, ChevronUp, TrendingUp, TrendingDown, Minus } from "lucide-react";
import LabTrendChart from "./LabTrendChart";
import { type LabResult, getTestHistory } from "@/data/mockLabs";
import { COLORS } from "@/lib/colors";

interface LabCardProps {
  result: LabResult;
}

export default function LabCard({ result }: LabCardProps) {
  const [expanded, setExpanded] = useState(false);

  const history = getTestHistory(result.testName);
  const prevResult = history.length >= 2 ? history[history.length - 2] : null;
  const change = prevResult ? ((result.value - prevResult.value) / prevResult.value) * 100 : 0;

  const statusColor = {
    normal: COLORS.success,
    high: COLORS.error,
    low: COLORS.warning,
    critical: COLORS.error,
  }[result.status];

  const statusLabel = {
    normal: "Normal",
    high: "Above Range",
    low: "Below Range",
    critical: "Critical",
  }[result.status];

  const statusBg = {
    normal: "rgba(52, 211, 153, 0.1)",
    high: "rgba(248, 113, 113, 0.1)",
    low: "rgba(251, 191, 36, 0.1)",
    critical: "rgba(248, 113, 113, 0.15)",
  }[result.status];

  return (
    <div
      className="glass-card glass-card-hover p-4 sm:p-5 cursor-pointer"
      onClick={() => setExpanded(!expanded)}
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold" style={{ color: COLORS.textLight }}>
            {result.testName}
          </h3>
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            <span className="text-2xl font-bold" style={{ color: statusColor }}>
              {result.value}
            </span>
            <span className="text-xs" style={{ color: COLORS.textMuted }}>
              {result.unit}
            </span>
          </div>
        </div>

        <div className="flex flex-col items-end gap-2">
          {/* Status badge */}
          <span
            className="text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider"
            style={{ background: statusBg, color: statusColor }}
          >
            {statusLabel}
          </span>

          {/* Trend indicator */}
          {prevResult && (
            <div className="flex items-center gap-1 text-xs" style={{ color: change > 0 ? COLORS.warning : change < 0 ? COLORS.success : COLORS.textMuted }}>
              {change > 2 ? <TrendingUp size={14} /> : change < -2 ? <TrendingDown size={14} /> : <Minus size={14} />}
              <span>{change > 0 ? "+" : ""}{change.toFixed(1)}%</span>
            </div>
          )}
        </div>
      </div>

      {/* Range bar */}
      <div className="mt-3">
        <div className="flex justify-between text-[10px] mb-1" style={{ color: COLORS.textMuted }}>
          <span>{result.normalMin}</span>
          <span>Reference Range</span>
          <span>{result.normalMax}</span>
        </div>
        <div className="relative h-2 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
          {/* Normal range highlight */}
          <div
            className="absolute h-full rounded-full"
            style={{
              background: "rgba(52, 211, 153, 0.15)",
              left: `${Math.max(0, ((result.normalMin - result.normalMin * 0.5) / (result.normalMax * 1.5 - result.normalMin * 0.5)) * 100)}%`,
              width: `${((result.normalMax - result.normalMin) / (result.normalMax * 1.5 - result.normalMin * 0.5)) * 100}%`,
            }}
          />
          {/* Value marker */}
          <div
            className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2"
            style={{
              background: statusColor,
              borderColor: COLORS.pureBlack,
              left: `${Math.min(97, Math.max(3, ((result.value - result.normalMin * 0.5) / (result.normalMax * 1.5 - result.normalMin * 0.5)) * 100))}%`,
              transform: "translate(-50%, -50%)",
            }}
          />
        </div>
      </div>

      {/* Expandable chart */}
      {expanded && (
        <div className="mt-4 pt-4" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium" style={{ color: COLORS.primary }}>
              12-Month Trend
            </span>
            <span className="text-[10px]" style={{ color: COLORS.textMuted }}>
              {history.length} data points
            </span>
          </div>
          <LabTrendChart testName={result.testName} height={180} />
        </div>
      )}

      {/* Expand indicator */}
      <div className="flex justify-center mt-2">
        {expanded ? (
          <ChevronUp size={16} style={{ color: COLORS.textMuted }} />
        ) : (
          <ChevronDown size={16} style={{ color: COLORS.textMuted }} />
        )}
      </div>
    </div>
  );
}
