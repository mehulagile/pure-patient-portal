import { ChevronDown, ChevronUp } from "lucide-react";
import LabTrendChart from "./LabTrendChart";
import { type LabResult, getTestHistory } from "@/data/mockLabs";
import { COLORS } from "@/lib/colors";

interface LabCardProps {
  result: LabResult;
  isExpanded: boolean;
  onToggle: () => void;
}

export default function LabCard({ result, isExpanded, onToggle }: LabCardProps) {
  const history = Array.isArray(result.result_history) && result.result_history.length > 0
    ? result.result_history
    : getTestHistory(result.observation_description);
  const previousResult = history.length >= 2 ? history[history.length - 2] : null;
  const previousValue = previousResult ? Number(previousResult.value) : Number.NaN;
  const hasValidPreviousValue = Number.isFinite(previousValue) && previousValue !== 0;
  const changePercent = hasValidPreviousValue ? ((result.value - previousValue) / previousValue) * 100 : 0;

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
  const rangePadding = (rangeMax - rangeMin) * 0.5 || rangeMax * 0.1 || 10;
  const fullMin = rangeMin - rangePadding;
  const fullMax = rangeMax + rangePadding;
  const fullWidth = fullMax - fullMin;
  const getMarkerPosition = (value: number) => {
    return Math.min(97, Math.max(3, ((value - fullMin) / fullWidth) * 100));
  };
  const latestPerformedAt = history
    .map((point) => {
      const performedAt = ("test_performed" in point ? point.test_performed : undefined) ?? point.date;
      if (!performedAt) return null;
      const parsedDate = new Date(performedAt);
      return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
    })
    .filter((pointDate): pointDate is Date => pointDate !== null)
    .sort((a, b) => b.getTime() - a.getTime())[0];
  const latestPerformedAtLabel = latestPerformedAt
    ? latestPerformedAt
        .toLocaleString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
          timeZone: "America/New_York",
          timeZoneName: "short",
        })
        .replace(", ", " ")
    : null;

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
          <span
            className="inline-flex items-center justify-center text-[10px] leading-none font-bold px-2.5 py-1 rounded-full uppercase tracking-wider"
            style={{ background: statusBg, color: statusColor }}
          >
            {statusLabel}
          </span>
         {result.normal_range && <div className="text-[10px]" style={{ color: COLORS.textMuted }}>
            <span className="font-medium">Optimal Range: {result.normal_range}</span>
          </div>}
          {/* {hasValidPreviousValue && (
            <span className="text-xs" style={{ color: changePercent > 0 ? COLORS.warning : changePercent < 0 ? COLORS.success : COLORS.textMuted }}>
              {changePercent > 0 ? "+" : ""}{changePercent.toFixed(1)}%
            </span>
          )} */}
        </div>
      </div>

      <div className="mt-4">
      {latestPerformedAtLabel && (
            <p className="text-[10px] mb-2" style={{ color: COLORS.textMuted }}>
              {latestPerformedAtLabel}
            </p>
          )}
        <div className="relative h-1.5 rounded-full" style={{ background: "rgba(255,255,255,0.06)" }}>
          <div
            className="absolute h-full rounded-full"
            style={{
              background: "rgba(52, 211, 153, 0.2)",
              left: `${((rangeMin - fullMin) / fullWidth) * 100}%`,
              width: `${((rangeMax - rangeMin) / fullWidth) * 100}%`,
            }}
          />
          <div
            className="absolute top-1/2 w-2.5 h-2.5 rounded-full border-2"
            style={{
              background: statusColor,
              borderColor: COLORS.pureBlack,
              left: `${getMarkerPosition(result.value)}%`,
              transform: "translate(-50%, -50%)",
              boxShadow: `0 0 10px ${statusColor}40`,
            }}
          />
        </div>
      </div>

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
            history={history}
            normalMin={rangeMin}
            normalMax={rangeMax}
          />
        </div>
      )}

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
