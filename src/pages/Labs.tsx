import { useState, useMemo, useCallback, useRef } from "react";
import { createPortal, flushSync } from "react-dom";
import { Search, Filter, Download, Loader2 } from "lucide-react";
import { LabResult } from "@/data/mockLabs";
import LabCard from "@/components/LabCard";
import { PrintableLabCard } from "@/components/PrintableLabCard";
import { COLORS } from "@/lib/colors";
import { labResultsHooks } from "@/services/labResults";
import { LoadingIcon } from "@/components/common/LoadingIcon";
import { useAuthStore } from "@/services/authStore";
import { labResultsPdfExportService } from "@/services/labResults/pdfExport";

const CATEGORY_CONFIG: Record<string, { label: string; icon: string; keywords: string[] }> = {
  metabolic: {
    label: "Metabolic",
    icon: "🔬",
    keywords: ["glucose", "hba1c", "insulin", "homa-ir"],
  },
  cardiovascular: {
    label: "Cardiovascular",
    icon: "🫀",
    keywords: ["total cholesterol", "ldl", "hdl", "triglycerides", "lp(a)", "apob"],
  },
  thyroid: {
    label: "Thyroid",
    icon: "🦋",
    keywords: ["tsh", "free t3", "free t4"],
  },
  hormones: {
    label: "Hormones",
    icon: "⚡",
    keywords: ["testosterone", "estradiol", "dhea-s", "cortisol", "igf-1"],
  },
  liver: {
    label: "Liver",
    icon: "🧪",
    keywords: ["ast", "alt", "alp", "ggt", "bilirubin", "albumin"],
  },
  kidney: {
    label: "Kidney",
    icon: "💧",
    keywords: ["creatinine", "bun", "egfr", "uric acid"],
  },
  inflammatory: {
    label: "Inflammatory",
    icon: "🩸",
    keywords: ["hs-crp", "homocysteine", "esr", "ferritin"],
  },
  vitamins: {
    label: "Vitamins & Minerals",
    icon: "💊",
    keywords: ["vitamin d", "b12", "folate", "iron", "magnesium", "zinc"],
  },
  bloodCount: {
    label: "Blood Count",
    icon: "💉",
    keywords: ["wbc", "rbc", "hemoglobin", "hematocrit", "platelets", "mcv", "mch", "mchc"],
  },
  electrolytes: {
    label: "Electrolytes",
    icon: "🌊",
    keywords: ["sodium", "potassium", "chloride", "co2", "calcium", "phosphorus"],
  },
};

const categories = ["all", ...Object.keys(CATEGORY_CONFIG)];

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

const getCategoryForResult = (result: LabResult): string => {
  const testName = result.observation_description.toLowerCase();
  const matchedCategory = Object.entries(CATEGORY_CONFIG).find(([, config]) =>
    config.keywords.some((keyword) => testName.includes(keyword.toLowerCase()))
  );
  return matchedCategory?.[0] ?? "metabolic";
};

const waitNextPaint = (): Promise<void> =>
  new Promise((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve());
    });
  });

export default function LabsPage() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [expandedCardId, setExpandedCardId] = useState<string | null>(null);
  const [isPrintMode, setIsPrintMode] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const exportInFlightRef = useRef(false);
  const { userData } = useAuthStore();
  const patientId = userData?.id ? Number(userData.id) : undefined;

  const { data: apiData, isLoading } = labResultsHooks.useLabResultsList({
    patientId: patientId,
    page: 1,
    limit: 1000,
  }, {
    enabled: !!patientId,
  });

  console.log("apiData", apiData?.data);

  const latestResults = useMemo(() => {
    if (Array.isArray(apiData?.data) && apiData.data.length > 0) {
      return apiData.data;
    }
    return [];
  }, [apiData]);

  console.log("Api call latestResults----->", latestResults);

  const filtered = latestResults.filter((r: LabResult) => {
    let matchCategory = true;

    if (activeCategory !== "all") {
      const config = CATEGORY_CONFIG[activeCategory];
      if (config) {
        matchCategory = config.keywords.some((keyword) =>
          r.observation_description.toLowerCase().includes(keyword.toLowerCase())
        );
      }
    }

    const matchSearch = !search || r.observation_description.toLowerCase().includes(search.toLowerCase());
    return matchCategory && matchSearch;
  });

  const groupedResults = useMemo(() => {
    const groups = Object.keys(CATEGORY_CONFIG).reduce<Record<string, PrintableLabResult[]>>(
      (accumulator, categoryKey) => {
        accumulator[categoryKey] = [];
        return accumulator;
      },
      {}
    );

    latestResults.forEach((result: LabResult) => {
      const categoryKey = getCategoryForResult(result);
      groups[categoryKey].push(result as PrintableLabResult);
    });

    return Object.entries(groups).filter(([, results]) => results.length > 0);
  }, [latestResults]);

  const generatedAtLabel = useMemo(() => {
    return new Date().toLocaleString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      timeZoneName: "short",
    });
  }, []);

  const handleCategoryChange = useCallback((category: string) => {
    setActiveCategory(category);
  }, []);

  const handleExportPdf = useCallback(async () => {
    if (exportInFlightRef.current) {
      return;
    }
    exportInFlightRef.current = true;

    flushSync(() => {
      setIsExportingPdf(true);
    });
    await waitNextPaint();

    flushSync(() => {
      setIsPrintMode(true);
    });
    await new Promise<void>((resolve) => {
      window.setTimeout(resolve, 100);
    });

    try {
      await labResultsPdfExportService.exportLabResultsPdf({
        onBeforePrint: () => {},
        onAfterPrint: () => setIsPrintMode(false),
        fileName: "PURE-Executive-Health-Portal.pdf",
      });
    } finally {
      exportInFlightRef.current = false;
      setIsExportingPdf(false);
    }
  }, []);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: COLORS.textLight }}>Lab Results</h1>
          <p className="text-sm mt-1" style={{ color: COLORS.textMuted }}>
            {latestResults?.length} biomarkers tracked · Last drawn March 10, 2026
          </p>
        </div>
        <button
          onClick={handleExportPdf}
          disabled={isExportingPdf}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium self-start"
          style={{
            background: COLORS.primaryLight,
            color: COLORS.primary,
            border: `1px solid ${COLORS.primaryMedium}`,
            opacity: isExportingPdf ? 0.75 : 1,
            cursor: isExportingPdf ? "not-allowed" : "pointer",
          }}
        >
          {isExportingPdf ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
          {isExportingPdf ? "Exporting PDF..." : "Export PDF"}
        </button>
      </div>

      {/* Search & filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: COLORS.textMuted }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search biomarkers..."
            className="w-full rounded-xl pl-11 pr-4 py-3 text-sm outline-none"
            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: COLORS.textLight }}
          />
        </div>
      </div>

      {/* Category pills */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {categories.map((cat) => {
          const config = CATEGORY_CONFIG[cat];
          return (
            <button
              key={cat}
              onClick={() => handleCategoryChange(cat)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all"
              style={
                activeCategory === cat
                  ? { background: COLORS.primaryLight, color: COLORS.primary, border: `1px solid ${COLORS.primaryMedium}` }
                  : { background: "rgba(255,255,255,0.03)", color: COLORS.textMuted, border: "1px solid rgba(255,255,255,0.06)" }
              }
            >
              {config ? (
                <>
                  <span>{config.icon}</span>
                  {config.label}
                </>
              ) : (
                "All Results"
              )}
            </button>
          );
        })}
      </div>

      {/* Lab cards grid */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <LoadingIcon />
          <p className="mt-4 text-sm font-medium" style={{ color: COLORS.textMuted }}>Fetching latest lab results...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          {filtered?.map((result: LabResult, index: number) => {
            const cardId = `${result.id || 'lab'}-${result.observation_description}-${index}`;
            return (
              <LabCard 
                key={cardId} 
                result={result} 
                isExpanded={expandedCardId === cardId}
                onToggle={() => setExpandedCardId(expandedCardId === cardId ? null : cardId)}
              />
            );
          })}
        </div>
      )}

      {filtered?.length === 0 && !isLoading && (
        <div className="text-center py-16">
          <Filter size={32} className="mx-auto mb-3" style={{ color: COLORS.textMuted }} />
          <p className="text-sm" style={{ color: COLORS.textMuted }}>No results match your filters</p>
        </div>
      )}

      {isPrintMode && (
        <div className="lab-print-root lab-print-root--export">
          <section className="lab-print-page-header">
            <div className="lab-print-header-shell">
              <div className="lab-print-logo-block">
                <img src="/pure-logo.png" alt="PURE AI" className="lab-print-logo" />
              </div>
              <div className="lab-print-patient-block">
                <h1>{userData?.name ?? "Patient"}</h1>
                <p>{userData?.email ?? "No email available"}</p>
                <p>{generatedAtLabel}</p>
              </div>
            </div>
          </section>

          {groupedResults.map(([categoryKey, results]) => (
            <section key={categoryKey} className="lab-print-category">
              <h2>{CATEGORY_CONFIG[categoryKey]?.label ?? categoryKey}</h2>
              <div className="lab-print-grid">
                {results.map((result) => (
                  <PrintableLabCard key={result.id} result={result} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {typeof document !== "undefined" &&
        isExportingPdf &&
        createPortal(
          <div
            className="fixed inset-0 flex items-center justify-center"
            style={{
              zIndex: 2147483646,
              background: "rgba(17,17,17,0.72)",
              backdropFilter: "blur(2px)",
            }}
          >
            <div
              className="glass-card px-6 py-5 flex flex-col items-center gap-3"
              style={{ border: "1px solid rgba(135,216,220,0.25)" }}
            >
              <LoadingIcon />
              <p className="text-sm font-medium" style={{ color: COLORS.textLight }}>
                Preparing your PDF...
              </p>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
