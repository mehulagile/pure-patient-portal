// AI-powered health insights based on lab trends
// In Phase 2, these will be generated dynamically

export interface HealthInsight {
  id: string;
  category: "alert" | "improvement" | "stable" | "recommendation";
  title: string;
  summary: string;
  detail: string;
  relatedTests: string[];
  priority: "high" | "medium" | "low";
  date: string;
}

export const insights: HealthInsight[] = [
  {
    id: "insight-1",
    category: "alert",
    title: "Glucose Trending Upward",
    summary: "Your fasting glucose has risen 27% over the past year, now above the optimal range.",
    detail:
      "Your fasting glucose has increased from 88 mg/dL to 112 mg/dL over five measurements. Combined with your HbA1c rising to 5.9% (pre-diabetic range begins at 5.7%), this suggests developing insulin resistance. Your fasting insulin is also trending up at 16.8 µIU/mL. Dr. Vega has flagged this for discussion at your upcoming appointment.",
    relatedTests: ["Glucose (Fasting)", "HbA1c", "Insulin (Fasting)"],
    priority: "high",
    date: "2026-03-10",
  },
  {
    id: "insight-2",
    category: "improvement",
    title: "Cholesterol Improving",
    summary: "Your lipid panel shows significant improvement — LDL is down 19% since June.",
    detail:
      "Your LDL has dropped from a peak of 130 mg/dL to 105 mg/dL, approaching optimal levels. HDL has improved from 48 to 56 mg/dL, and triglycerides are down from 165 to 135 mg/dL. This improvement aligns with the statin and dietary changes introduced in Q3 2025. Continue current protocol.",
    relatedTests: ["LDL Cholesterol", "HDL Cholesterol", "Triglycerides", "Total Cholesterol"],
    priority: "low",
    date: "2026-03-10",
  },
  {
    id: "insight-3",
    category: "improvement",
    title: "Vitamin D Recovered",
    summary: "Vitamin D levels are now optimal at 48 ng/mL — up from a deficiency of 28 ng/mL.",
    detail:
      "After starting 5,000 IU Vitamin D3 supplementation in early 2025, your levels have recovered from deficient (28 ng/mL) to optimal (48 ng/mL). Maintaining current supplementation is recommended, especially during winter months. Your B12 and magnesium levels also show excellent improvement.",
    relatedTests: ["Vitamin D (25-OH)", "Vitamin B12", "Magnesium (RBC)"],
    priority: "low",
    date: "2026-03-10",
  },
  {
    id: "insight-4",
    category: "stable",
    title: "Thyroid Function Normal",
    summary: "All thyroid markers are within optimal range — no changes recommended.",
    detail:
      "TSH (2.0 mIU/L), Free T4 (1.3 ng/dL), and Free T3 (3.2 pg/mL) are all within optimal ranges. Thyroid function has been consistently stable across all measurements. No intervention needed.",
    relatedTests: ["TSH", "Free T4", "Free T3"],
    priority: "low",
    date: "2026-03-10",
  },
  {
    id: "insight-5",
    category: "recommendation",
    title: "Testosterone Optimization On Track",
    summary: "Total testosterone has increased 33% over the past year with your current protocol.",
    detail:
      "Your total testosterone has risen from 420 ng/dL to 560 ng/dL — a strong upward trend that correlates with the optimization protocol started in early 2025. DHEA-S is also trending favorably. Cortisol levels have come down from 15.2 to 13.5 µg/dL, suggesting improved stress management. Continue current approach.",
    relatedTests: ["Testosterone (Total)", "DHEA-S", "Cortisol (AM)"],
    priority: "medium",
    date: "2026-03-10",
  },
  {
    id: "insight-6",
    category: "improvement",
    title: "Inflammation Markers Improving",
    summary: "hs-CRP has returned to normal range after a mid-year spike.",
    detail:
      "Your hs-CRP peaked at 1.5 mg/L in September 2025 but has since normalized to 0.9 mg/L. Homocysteine is also in a healthy range at 8.8 µmol/L. Lp(a) remains stable at 43 nmol/L — within acceptable limits. The inflammation improvement may be linked to dietary changes and the addition of omega-3 supplementation.",
    relatedTests: ["hs-CRP", "Homocysteine", "Lp(a)"],
    priority: "low",
    date: "2026-03-10",
  },
];
