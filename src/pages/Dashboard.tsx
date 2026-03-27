import { FlaskConical, Sparkles, MessageSquare, Calendar, ArrowRight, AlertTriangle, TrendingUp, CheckCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { patient, getLatestResults } from "@/data/mockLabs";
import { insights } from "@/data/aiInsights";
import { messages } from "@/data/mockMessages";
import LabTrendChart from "@/components/LabTrendChart";
import { COLORS } from "@/lib/colors";
import { useAuthStore } from "@/services/authStore";

export default function DashboardPage() {
  const { userData } = useAuthStore();
  const latestResults = getLatestResults();
  const alertCount = latestResults.filter((r) => r.status === "high" || r.status === "critical").length;
  const normalCount = latestResults.filter((r) => r.status === "normal").length;
  const unreadMessages = messages.filter((m) => !m.read).length;
  const highPriorityInsights = insights.filter((i) => i.priority === "high");

  const nextAppt = new Date(patient.nextAppointment);
  const daysUntilAppt = Math.ceil((nextAppt.getTime() - Date.now()) / 86400000);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold" style={{ color: COLORS.textLight }}>
          Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 18 ? "afternoon" : "evening"},{" "}
          <span className="text-gold-gradient">{userData?.name ? userData.name.split(" ")[0] : patient.name.split(" ")[0]}</span>
        </h1>
        <p className="text-sm mt-1" style={{ color: COLORS.textMuted }}>
          Here&apos;s your health overview — last updated March 10, 2026
        </p>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          {
            label: "Lab Results",
            value: latestResults.length,
            sub: `${alertCount} need attention`,
            icon: FlaskConical,
            color: COLORS.primary,
            href: "/dashboard/labs",
          },
          {
            label: "AI Insights",
            value: insights.length,
            sub: `${highPriorityInsights.length} high priority`,
            icon: Sparkles,
            color: highPriorityInsights.length > 0 ? COLORS.error : COLORS.success,
            href: "/dashboard/insights",
          },
          {
            label: "Messages",
            value: unreadMessages,
            sub: "unread",
            icon: MessageSquare,
            color: unreadMessages > 0 ? COLORS.info : COLORS.success,
            href: "/messages",
          },
          {
            label: "Next Visit",
            value: `${daysUntilAppt}d`,
            sub: nextAppt.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
            icon: Calendar,
            color: COLORS.primary,
            href: "#",
          },
        ].map((stat) => (
          <Link key={stat.label} to={stat.href} className="glass-card glass-card-hover p-4 sm:p-5">
            <div className="flex items-center justify-between mb-3">
              <stat.icon size={18} style={{ color: stat.color }} />
              <ArrowRight size={14} style={{ color: COLORS.textMuted }} />
            </div>
            <div className="text-2xl sm:text-3xl font-bold" style={{ color: COLORS.textLight }}>
              {stat.value}
            </div>
            <div className="text-xs mt-1" style={{ color: COLORS.textMuted }}>
              {stat.label} · {stat.sub}
            </div>
          </Link>
        ))}
      </div>

      {/* Priority alert */}
      {highPriorityInsights.length > 0 && (
        <Link to="/dashboard/insights" className="block glass-card glass-card-hover p-5" style={{ borderColor: "rgba(248,113,113,0.2)" }}>
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: "rgba(248,113,113,0.1)" }}>
              <AlertTriangle size={20} style={{ color: COLORS.error }} />
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-semibold" style={{ color: COLORS.error }}>
                {highPriorityInsights[0].title}
              </h3>
              <p className="text-sm mt-1" style={{ color: COLORS.textAlt }}>
                {highPriorityInsights[0].summary}
              </p>
              <span className="inline-flex items-center gap-1 text-xs mt-2" style={{ color: COLORS.primary }}>
                View details <ArrowRight size={12} />
              </span>
            </div>
          </div>
        </Link>
      )}

      {/* Key trends */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold" style={{ color: COLORS.textLight }}>Key Trends</h2>
          <Link to="/dashboard/labs" className="text-xs flex items-center gap-1" style={{ color: COLORS.primary }}>
            View all labs <ArrowRight size={12} />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {["Glucose (Fasting)", "LDL Cholesterol"].map((testName) => (
            <div key={testName} className="glass-card p-5">
              <h3 className="text-sm font-medium mb-3" style={{ color: COLORS.primary }}>{testName}</h3>
              <LabTrendChart testName={testName} height={160} />
            </div>
          ))}
        </div>
      </div>

      {/* Health score summary */}
      <div className="glass-card p-5 sm:p-6">
        <h2 className="text-lg font-semibold mb-4" style={{ color: COLORS.textLight }}>Health Summary</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: "Within Range", count: normalCount, total: latestResults.length, icon: CheckCircle, color: COLORS.success },
            { label: "Needs Attention", count: alertCount, total: latestResults.length, icon: AlertTriangle, color: COLORS.error },
            { label: "Improving", count: insights.filter((i) => i.category === "improvement").length, total: insights.length, icon: TrendingUp, color: COLORS.info },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-4 p-4 rounded-xl" style={{ background: "rgba(255,255,255,0.02)" }}>
              <item.icon size={24} style={{ color: item.color }} />
              <div>
                <div className="text-xl font-bold" style={{ color: COLORS.textLight }}>
                  {item.count}<span className="text-sm font-normal" style={{ color: COLORS.textMuted }}>/{item.total}</span>
                </div>
                <div className="text-xs" style={{ color: COLORS.textMuted }}>{item.label}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
