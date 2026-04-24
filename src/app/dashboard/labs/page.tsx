"use client";

import { useState } from "react";
import { Search, Filter, Download } from "lucide-react";
import { labPanels, getLatestResults } from "@/data/mockLabs";
import LabCard from "@/components/LabCard";

const categories = ["all", ...labPanels.map((p) => p.category)];
const categoryLabels: Record<string, string> = {
  all: "All Results",
  metabolic: "Metabolic",
  lipid: "Lipid",
  thyroid: "Thyroid",
  cardiac: "Cardiac",
  vitamins: "Vitamins",
  hormones: "Hormones",
};

export default function LabsPage() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [search, setSearch] = useState("");

  const latestResults = getLatestResults();

  const filtered = latestResults.filter((r) => {
    const matchCategory = activeCategory === "all" || r.category === activeCategory;
    const matchSearch = !search || r.testName.toLowerCase().includes(search.toLowerCase());
    return matchCategory && matchSearch;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "#e2e8f0" }}>Lab Results</h1>
          <p className="text-sm mt-1" style={{ color: "#8b95a8" }}>
            {latestResults.length} biomarkers tracked · Last drawn March 10, 2026
          </p>
        </div>
        <button
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium self-start"
          style={{ background: "rgba(201,168,76,0.1)", color: "#C8DFD6", border: "1px solid rgba(201,168,76,0.2)" }}
        >
          <Download size={14} />
          Export PDF
        </button>
      </div>

      {/* Search & filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: "#8b95a8" }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search biomarkers..."
            className="w-full rounded-xl pl-11 pr-4 py-3 text-sm outline-none"
            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "#e2e8f0" }}
          />
        </div>
      </div>

      {/* Category pills */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {categories.map((cat) => {
          const panel = labPanels.find((p) => p.category === cat);
          return (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all"
              style={
                activeCategory === cat
                  ? { background: "rgba(201,168,76,0.15)", color: "#C8DFD6", border: "1px solid rgba(201,168,76,0.3)" }
                  : { background: "rgba(255,255,255,0.03)", color: "#8b95a8", border: "1px solid rgba(255,255,255,0.06)" }
              }
            >
              {panel && <span>{panel.icon}</span>}
              {categoryLabels[cat] || cat}
            </button>
          );
        })}
      </div>

      {/* Lab cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((result) => (
          <LabCard key={result.id} result={result} />
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16">
          <Filter size={32} className="mx-auto mb-3" style={{ color: "#8b95a8" }} />
          <p className="text-sm" style={{ color: "#8b95a8" }}>No results match your filters</p>
        </div>
      )}
    </div>
  );
}
