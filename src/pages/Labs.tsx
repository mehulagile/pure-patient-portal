import { useState, useMemo } from "react";
import { Search, Filter, Download } from "lucide-react";
import { labPanels, getLatestResults, LabResult } from "@/data/mockLabs";
import LabCard from "@/components/LabCard";
import { COLORS } from "@/lib/colors";
import { labResultsHooks } from "@/services/labResults";
import { LoadingIcon } from "@/components/common/LoadingIcon";
import { useAuthStore } from "@/services/authStore";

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

export default function LabsPage() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [expandedCardId, setExpandedCardId] = useState<string | null>(null);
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
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium self-start"
          style={{ background: COLORS.primaryLight, color: COLORS.primary, border: `1px solid ${COLORS.primaryMedium}` }}
        >
          <Download size={14} />
          Export PDF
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
              onClick={() => setActiveCategory(cat)}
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
    </div>
  );
}
