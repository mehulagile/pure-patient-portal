import { Sparkles } from "lucide-react";
import { insights } from "@/data/aiInsights";
import InsightCard from "@/components/InsightCard";
import { COLORS } from "@/lib/colors";

export default function InsightsPage() {
  const sorted = [...insights].sort((a, b) => {
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    return (priorityOrder[a.priority as keyof typeof priorityOrder] ?? 2) - 
           (priorityOrder[b.priority as keyof typeof priorityOrder] ?? 2);
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-1">
          <Sparkles size={24} style={{ color: COLORS.primary }} />
          <h1 className="text-2xl font-bold" style={{ color: COLORS.textLight }}>AI Health Insights</h1>
        </div>
        <p className="text-sm" style={{ color: COLORS.textMuted }}>
          Personalized analysis based on your lab trends and health data
        </p>
      </div>

      {/* Disclaimer */}
      <div className="glass-card p-4 flex items-start gap-3" style={{ borderColor: "rgba(96,165,250,0.15)" }}>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: "rgba(96,165,250,0.1)" }}>
          <span className="text-xs">ℹ️</span>
        </div>
        <p className="text-xs leading-relaxed" style={{ color: COLORS.textAlt }}>
          These insights are AI-generated based on your lab results and trends. They are for informational
          purposes only and do not replace medical advice. Always consult your PURE physician before making
          changes to your health protocol.
        </p>
      </div>

      {/* Insights list */}
      <div className="space-y-4">
        {sorted.map((insight) => (
          <InsightCard key={insight.id} insight={insight} />
        ))}
      </div>
    </div>
  );
}
