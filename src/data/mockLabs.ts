// Mock lab data for PURE Patient Portal
// Phase 2 will replace this with real data from Dr. Chrono EHR

export interface LabResult {
  id: string;
  testName: string;
  observation_description: string;
  category: string;
  value: number;
  unit: string;
  normalMin: number;
  normalMax: number;
  normal_range?: string;
  date: string;
  status: "normal" | "high" | "low" | "critical";
  abnormal_status?: string;
  result_history?: Array<{
    test_performed?: string;
    date?: string;
    value: string | number;
    normalMin?: number;
    normalMax?: number;
    status?: "normal" | "high" | "low" | "critical";
  }>;
}

export interface LabPanel {
  name: string;
  category: string;
  icon: string;
  results: LabResult[];
}

export interface PatientProfile {
  id: string;
  name: string;
  email: string;
  dateOfBirth: string;
  memberSince: string;
  physician: string;
  nextAppointment: string;
  avatarInitials: string;
}

export const patient: PatientProfile = {
  id: "pt-001",
  name: "Alexander Hartwell",
  email: "a.hartwell@hartwell-capital.com",
  dateOfBirth: "1978-06-15",
  memberSince: "2024-01-10",
  physician: "Dr. Sofia Vega, MD",
  nextAppointment: "2026-04-02T10:00:00",
  avatarInitials: "AH",
};

function getStatus(value: number, min: number, max: number): LabResult["status"] {
  if (value < min * 0.8 || value > max * 1.3) return "critical";
  if (value < min) return "low";
  if (value > max) return "high";
  return "normal";
}

// Helper to create historical lab entries
function labSeries(
  testName: string,
  category: string,
  unit: string,
  normalMin: number,
  normalMax: number,
  values: { date: string; value: number }[]
): LabResult[] {
  return values.map((v, i) => ({
    id: `${testName.toLowerCase().replace(/\s/g, "-")}-${i}`,
    testName,
    observation_description: testName,
    category,
    value: v.value,
    unit,
    normalMin,
    normalMax,
    normal_range: `${normalMin}-${normalMax}`,
    date: v.date,
    status: getStatus(v.value, normalMin, normalMax),
    abnormal_status: getStatus(v.value, normalMin, normalMax) === "normal" ? undefined : (v.value > normalMax ? "H" : "L"),
  }));
}

export const labPanels: LabPanel[] = [
  {
    name: "Metabolic Panel",
    category: "metabolic",
    icon: "🔬",
    results: [
      ...labSeries("Glucose (Fasting)", "metabolic", "mg/dL", 70, 100, [
        { date: "2025-03-15", value: 88 },
        { date: "2025-06-20", value: 92 },
        { date: "2025-09-18", value: 97 },
        { date: "2025-12-12", value: 105 },
        { date: "2026-03-10", value: 112 },
      ]),
      ...labSeries("HbA1c", "metabolic", "%", 4.0, 5.6, [
        { date: "2025-03-15", value: 5.1 },
        { date: "2025-06-20", value: 5.2 },
        { date: "2025-09-18", value: 5.4 },
        { date: "2025-12-12", value: 5.7 },
        { date: "2026-03-10", value: 5.9 },
      ]),
      ...labSeries("Insulin (Fasting)", "metabolic", "µIU/mL", 2.6, 24.9, [
        { date: "2025-03-15", value: 8.2 },
        { date: "2025-06-20", value: 9.1 },
        { date: "2025-09-18", value: 11.5 },
        { date: "2025-12-12", value: 14.2 },
        { date: "2026-03-10", value: 16.8 },
      ]),
    ],
  },
  {
    name: "Lipid Panel",
    category: "lipid",
    icon: "❤️",
    results: [
      ...labSeries("Total Cholesterol", "lipid", "mg/dL", 125, 200, [
        { date: "2025-03-15", value: 195 },
        { date: "2025-06-20", value: 202 },
        { date: "2025-09-18", value: 210 },
        { date: "2025-12-12", value: 198 },
        { date: "2026-03-10", value: 188 },
      ]),
      ...labSeries("LDL Cholesterol", "lipid", "mg/dL", 0, 100, [
        { date: "2025-03-15", value: 118 },
        { date: "2025-06-20", value: 125 },
        { date: "2025-09-18", value: 130 },
        { date: "2025-12-12", value: 115 },
        { date: "2026-03-10", value: 105 },
      ]),
      ...labSeries("HDL Cholesterol", "lipid", "mg/dL", 40, 60, [
        { date: "2025-03-15", value: 48 },
        { date: "2025-06-20", value: 46 },
        { date: "2025-09-18", value: 50 },
        { date: "2025-12-12", value: 54 },
        { date: "2026-03-10", value: 56 },
      ]),
      ...labSeries("Triglycerides", "lipid", "mg/dL", 0, 150, [
        { date: "2025-03-15", value: 142 },
        { date: "2025-06-20", value: 158 },
        { date: "2025-09-18", value: 165 },
        { date: "2025-12-12", value: 148 },
        { date: "2026-03-10", value: 135 },
      ]),
    ],
  },
  {
    name: "Thyroid Panel",
    category: "thyroid",
    icon: "🦋",
    results: [
      ...labSeries("TSH", "thyroid", "mIU/L", 0.4, 4.0, [
        { date: "2025-03-15", value: 2.1 },
        { date: "2025-09-18", value: 2.3 },
        { date: "2026-03-10", value: 2.0 },
      ]),
      ...labSeries("Free T4", "thyroid", "ng/dL", 0.8, 1.8, [
        { date: "2025-03-15", value: 1.2 },
        { date: "2025-09-18", value: 1.1 },
        { date: "2026-03-10", value: 1.3 },
      ]),
      ...labSeries("Free T3", "thyroid", "pg/mL", 2.0, 4.4, [
        { date: "2025-03-15", value: 3.1 },
        { date: "2025-09-18", value: 2.9 },
        { date: "2026-03-10", value: 3.2 },
      ]),
    ],
  },
  {
    name: "Inflammation & Cardiac",
    category: "cardiac",
    icon: "🫀",
    results: [
      ...labSeries("hs-CRP", "cardiac", "mg/L", 0, 1.0, [
        { date: "2025-03-15", value: 0.8 },
        { date: "2025-06-20", value: 1.2 },
        { date: "2025-09-18", value: 1.5 },
        { date: "2025-12-12", value: 1.1 },
        { date: "2026-03-10", value: 0.9 },
      ]),
      ...labSeries("Homocysteine", "cardiac", "µmol/L", 5, 15, [
        { date: "2025-03-15", value: 9.2 },
        { date: "2025-09-18", value: 10.1 },
        { date: "2026-03-10", value: 8.8 },
      ]),
      ...labSeries("Lp(a)", "cardiac", "nmol/L", 0, 75, [
        { date: "2025-03-15", value: 42 },
        { date: "2025-09-18", value: 45 },
        { date: "2026-03-10", value: 43 },
      ]),
    ],
  },
  {
    name: "Vitamins & Nutrients",
    category: "vitamins",
    icon: "💊",
    results: [
      ...labSeries("Vitamin D (25-OH)", "vitamins", "ng/mL", 30, 100, [
        { date: "2025-03-15", value: 28 },
        { date: "2025-06-20", value: 35 },
        { date: "2025-09-18", value: 52 },
        { date: "2025-12-12", value: 45 },
        { date: "2026-03-10", value: 48 },
      ]),
      ...labSeries("Vitamin B12", "vitamins", "pg/mL", 200, 900, [
        { date: "2025-03-15", value: 380 },
        { date: "2025-09-18", value: 520 },
        { date: "2026-03-10", value: 610 },
      ]),
      ...labSeries("Ferritin", "vitamins", "ng/mL", 20, 250, [
        { date: "2025-03-15", value: 85 },
        { date: "2025-09-18", value: 92 },
        { date: "2026-03-10", value: 110 },
      ]),
      ...labSeries("Magnesium (RBC)", "vitamins", "mg/dL", 4.2, 6.8, [
        { date: "2025-03-15", value: 4.0 },
        { date: "2025-06-20", value: 4.5 },
        { date: "2025-09-18", value: 5.1 },
        { date: "2025-12-12", value: 5.3 },
        { date: "2026-03-10", value: 5.5 },
      ]),
    ],
  },
  {
    name: "Hormones",
    category: "hormones",
    icon: "⚡",
    results: [
      ...labSeries("Testosterone (Total)", "hormones", "ng/dL", 264, 916, [
        { date: "2025-03-15", value: 420 },
        { date: "2025-06-20", value: 445 },
        { date: "2025-09-18", value: 510 },
        { date: "2025-12-12", value: 535 },
        { date: "2026-03-10", value: 560 },
      ]),
      ...labSeries("DHEA-S", "hormones", "µg/dL", 80, 560, [
        { date: "2025-03-15", value: 210 },
        { date: "2025-09-18", value: 225 },
        { date: "2026-03-10", value: 240 },
      ]),
      ...labSeries("Cortisol (AM)", "hormones", "µg/dL", 6.2, 19.4, [
        { date: "2025-03-15", value: 15.2 },
        { date: "2025-09-18", value: 14.8 },
        { date: "2026-03-10", value: 13.5 },
      ]),
    ],
  },
];

// Flatten all results for easy access
export const allLabResults: LabResult[] = labPanels.flatMap((p) => p.results);

// Get latest result for each test
export function getLatestResults(): LabResult[] {
  const latest = new Map<string, LabResult>();
  for (const result of allLabResults) {
    const existing = latest.get(result.observation_description);
    if (!existing || new Date(result.date) > new Date(existing.date)) {
      latest.set(result.observation_description, result);
    }
  }
  return Array.from(latest.values());
}

// Get historical data for a specific test
export function getTestHistory(description: string): LabResult[] {
  return allLabResults
    .filter((r) => r.observation_description === description)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}
