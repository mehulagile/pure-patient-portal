import LabTrendChart from "@/components/LabTrendChart";
import { COLORS } from "@/lib/colors";
import type { LabResult } from "@/data/mockLabs";

interface PrintableHistoryPoint {
  test_performed?: string;
  date?: string;
  value: string | number;
  normalMin?: number;
  normalMax?: number;
  status?: "normal" | "high" | "low" | "critical";
}

interface PrintableLabResult extends LabResult {
  result_history?: PrintableHistoryPoint[];
}

interface PrintableLabCardProps {
  result: PrintableLabResult;
}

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

const parseRange = (
  range: string | undefined,
): { min: number; max: number } => {
  if (!range) return { min: 0, max: 100 };

  if (range.includes("<") || range.includes(">")) {
    const value = parseFloat(range.replace(/[<>]/g, "").trim());
    return { min: 0, max: Number.isNaN(value) ? 150 : value };
  }

  if (range.includes("-")) {
    const [minRaw, maxRaw] = range.split("-");
    const min = parseFloat(minRaw);
    const max = parseFloat(maxRaw);
    return {
      min: Number.isNaN(min) ? 0 : min,
      max: Number.isNaN(max) ? 100 : max,
    };
  }

  const singleValue = parseFloat(range);
  return Number.isNaN(singleValue)
    ? { min: 0, max: 100 }
    : { min: 0, max: singleValue };
};

export function PrintableLabCard({ result }: PrintableLabCardProps) {
  const { min: rangeMin, max: rangeMax } = parseRange(result.normal_range);
  const {
    color: statusColor,
    label: statusLabel,
    bg: statusBg,
  } = getStatusInfo(result.abnormal_status);
  const rangePadding = (rangeMax - rangeMin) * 0.5 || rangeMax * 0.1 || 10;
  const fullMin = rangeMin - rangePadding;
  const fullMax = rangeMax + rangePadding;
  const fullWidth = fullMax - fullMin;
  const numericValue = Number(result.value);
  const markerValue = Number.isFinite(numericValue) ? numericValue : rangeMin;
  const markerPosition = Math.min(
    97,
    Math.max(3, ((markerValue - fullMin) / fullWidth) * 100),
  );
  const latestPerformedAt = (result.result_history ?? [])
    .map((historyPoint) => {
      const performedAt = historyPoint.test_performed ?? historyPoint.date;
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
    <div className="print-lab-card glass-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h3
            className="text-sm font-semibold"
            style={{ color: COLORS.textLight }}
          >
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
          className="relative inline-block min-w-[84px] h-6 px-2.5 rounded-full whitespace-nowrap"
          style={{ background: statusBg, color: statusColor }}
        >
          <span className="absolute  left-1/2 -translate-x-1/2 text-center text-[10px] leading-none font-bold uppercase">
            {statusLabel}
          </span>
        </span>

        <div className="flex justify-between text-[10px] mb-1.5" style={{ color: COLORS.textMuted }}>
          <span className="font-medium">
            Optimal Range: {result.normal_range ?? `${rangeMin}-${rangeMax}`}
          </span>
        </div>
        </div>

      
      </div>

      <div className="mt-4">
      {latestPerformedAtLabel && (
          <p className="text-[10px] mb-5" style={{ color: COLORS.textMuted }}>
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
              left: `${markerPosition}%`,
              transform: "translate(-50%, -50%)",
              boxShadow: `0 0 10px ${statusColor}40`,
            }}
          />
        </div>
      </div>

      <div
        className="mt-4 pt-4"
        style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
      >
        <div className="flex items-center justify-between mb-2">
          <span
            className="text-xs font-medium"
            style={{ color: COLORS.primary }}
          >
            12-Month Trend
          </span>
          <span className="text-[10px]" style={{ color: COLORS.textMuted }}>
            {result.result_history?.length ?? 0} data points
          </span>
        </div>
        <LabTrendChart
          testName={result.observation_description}
          height={200}
          history={result.result_history}
          normalMin={rangeMin}
          normalMax={rangeMax}
          isAnimationActive={false}
        />
      </div>
    </div>
  );
}
