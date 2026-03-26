import { useState } from "react";
import { ChevronDown, ChevronUp, TrendingUp, TrendingDown, Minus } from "lucide-react";
import LabTrendChart from "./LabTrendChart";
import { type LabResult, getTestHistory } from "@/data/mockLabs";
import { COLORS } from "@/lib/colors";

interface LabCardProps {
  result: LabResult;
  isExpanded: boolean;
  onToggle: () => void;
}

export default function LabCard({ result, isExpanded, onToggle }: LabCardProps) {

  const history = getTestHistory(result.observation_description);
  const prevResult = history.length >= 2 ? history[history.length - 2] : null;
  const change = prevResult ? ((result.value - prevResult.value) / prevResult.value) * 100 : 0;

  const getStatusInfo = (status: string | undefined) => {
    switch (status) {
      case "H":
        return {
          color: COLORS.error,
          label: "High",
          bg: "rgba(248, 113, 113, 0.1)",
        };
      case "L":
        return {
          color: COLORS.warning,
          label: "Low",
          bg: "rgba(251, 191, 36, 0.1)",
        };
      case "HH":
        return {
          color: COLORS.error,
          label: "Critical High",
          bg: "rgba(248, 113, 113, 0.15)",
        };
      case "LL":
        return {
          color: COLORS.error,
          label: "Critical Low",
          bg: "rgba(248, 113, 113, 0.15)",
        };
      default:
        return {
          color: COLORS.success,
          label: "Normal",
          bg: "rgba(52, 211, 153, 0.1)",
        };
    }
  };

  const parseRange = (range: string | undefined): { min: number; max: number } => {
    if (!range) return { min: 0, max: 100 };

    if (range.includes("<") || range.includes(">")) {
      const val = parseFloat(range.replace(/[<>]/g, "").trim());
      return { min: 0, max: isNaN(val) ? 150 : val };
    }

    if (range.includes("-")) {
      const parts = range.split("-");
      const min = parseFloat(parts[0]);
      const max = parseFloat(parts[1]);
      return { min: isNaN(min) ? 0 : min, max: isNaN(max) ? 100 : max };
    }

    const singleVal = parseFloat(range);
    return isNaN(singleVal) ? { min: 0, max: 100 } : { min: 0, max: singleVal };
  };

  const { min: rangeMin, max: rangeMax } = parseRange(result.normal_range);

  const { color: statusColor, label: statusLabel, bg: statusBg } = getStatusInfo(result.abnormal_status);

  // Range visualization math
  const padding = (rangeMax - rangeMin) * 0.5 || rangeMax * 0.1 || 10;
  const totalMin = rangeMin - padding;
  const totalMax = rangeMax + padding;
  const totalWidth = totalMax - totalMin;

  const getPosition = (val: number) => {
    return Math.min(97, Math.max(3, ((val - totalMin) / totalWidth) * 100));
  };

  return (
    <div
      className="glass-card glass-card-hover p-4 sm:p-5 cursor-pointer"
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold" style={{ color: COLORS.textLight }}>
            {result.observation_description}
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
      <div className="mt-4">
        <div className="flex justify-between text-[10px] mb-1.5" style={{ color: COLORS.textMuted }}>
          <span className="font-medium">Ref Range: {result.normal_range}</span>
        </div>
        <div className="relative h-1.5 rounded-full" style={{ background: "rgba(255,255,255,0.06)" }}>
          {/* Normal range highlight */}
          <div
            className="absolute h-full rounded-full"
            style={{
              background: "rgba(52, 211, 153, 0.2)",
              left: `${((rangeMin - totalMin) / totalWidth) * 100}%`,
              width: `${((rangeMax - rangeMin) / totalWidth) * 100}%`,
            }}
          />
          {/* Value marker */}
          <div
            className="absolute top-1/2 w-2.5 h-2.5 rounded-full border-2"
            style={{
              background: statusColor,
              borderColor: COLORS.pureBlack,
              left: `${getPosition(result.value)}%`,
              transform: "translate(-50%, -50%)",
              boxShadow: `0 0 10px ${statusColor}40`,
            }}
          />
        </div>
      </div>

      {/* Expandable chart */}
      {isExpanded && (
        <div className="mt-4 pt-4" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium" style={{ color: COLORS.primary }}>
              12-Month Trend
            </span>
            <span className="text-[10px]" style={{ color: COLORS.textMuted }}>
              {history.length} data points
            </span>
          </div>
          <LabTrendChart 
            testName={result.observation_description} 
            height={180} 
            history={(result as any).result_history}
            normalMin={rangeMin}
            normalMax={rangeMax}
          />
        </div>
      )}

      {/* Expand indicator */}
      <div className="flex justify-center mt-2">
        {isExpanded ? (
          <ChevronUp size={16} style={{ color: COLORS.textMuted }} />
        ) : (
          <ChevronDown size={16} style={{ color: COLORS.textMuted }} />
        )}
      </div>
    </div>
  );
}
