"use client";

import { useState } from "react";
import { AlertTriangle, TrendingUp, CheckCircle, Lightbulb, ChevronDown, ChevronUp } from "lucide-react";
import type { HealthInsight } from "@/data/aiInsights";

const categoryConfig = {
  alert: { icon: AlertTriangle, color: "#f87171", bg: "rgba(248,113,113,0.1)", label: "Attention Needed" },
  improvement: { icon: TrendingUp, color: "#34d399", bg: "rgba(52,211,153,0.1)", label: "Improving" },
  stable: { icon: CheckCircle, color: "#60a5fa", bg: "rgba(96,165,250,0.1)", label: "Stable" },
  recommendation: { icon: Lightbulb, color: "#C8DFD6", bg: "rgba(212,185,104,0.1)", label: "Recommendation" },
};

export default function InsightCard({ insight }: { insight: HealthInsight }) {
  const [expanded, setExpanded] = useState(false);
  const config = categoryConfig[insight.category];
  const Icon = config.icon;

  return (
    <div
      className="glass-card glass-card-hover p-5 cursor-pointer animate-fade-in"
      onClick={() => setExpanded(!expanded)}
    >
      <div className="flex items-start gap-4">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: config.bg }}
        >
          <Icon size={20} style={{ color: config.color }} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span
              className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider"
              style={{ background: config.bg, color: config.color }}
            >
              {config.label}
            </span>
            {insight.priority === "high" && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider"
                style={{ background: "rgba(248,113,113,0.15)", color: "#f87171" }}>
                Priority
              </span>
            )}
          </div>

          <h3 className="text-sm font-semibold mt-2" style={{ color: "#e2e8f0" }}>
            {insight.title}
          </h3>
          <p className="text-sm mt-1 leading-relaxed" style={{ color: "#a8b2c4" }}>
            {insight.summary}
          </p>

          {expanded && (
            <div className="mt-4 pt-4" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
              <p className="text-sm leading-relaxed" style={{ color: "#c8d0e0" }}>
                {insight.detail}
              </p>
              <div className="flex flex-wrap gap-2 mt-3">
                {insight.relatedTests.map((test) => (
                  <span
                    key={test}
                    className="text-[11px] px-2.5 py-1 rounded-lg"
                    style={{ background: "rgba(201,168,76,0.08)", color: "#C8DFD6", border: "1px solid rgba(201,168,76,0.15)" }}
                  >
                    {test}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-center mt-3">
            {expanded ? <ChevronUp size={14} style={{ color: "#8b95a8" }} /> : <ChevronDown size={14} style={{ color: "#8b95a8" }} />}
          </div>
        </div>
      </div>
    </div>
  );
}
