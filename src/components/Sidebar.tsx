import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  FlaskConical,
  MessageSquare,
  Calendar,
  User,
  LogOut,
  Menu,
  X,
  Sparkles,
} from "lucide-react";
import { patient } from "@/data/mockLabs";
import { COLORS } from "@/lib/colors";
import { useAuthStore } from "@/services/authStore";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/labs", label: "Lab Results", icon: FlaskConical },
  { href: "/dashboard/insights", label: "AI Insights", icon: Sparkles },
  { href: "/messages", label: "Messages", icon: MessageSquare, badge: 1 },
  { href: "#", label: "Appointments", icon: Calendar, disabled: true },
  { href: "/dashboard/change-password", label: "Change Password", icon: User },
];

export default function Sidebar() {
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { userData, actions } = useAuthStore();

  return (
    <>
      {/* Mobile header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 py-3"
        style={{ background: COLORS.pureBlack95, backdropFilter: "blur(20px)", borderBottom: `1px solid ${COLORS.primaryLight}` }}>
        <div className="flex items-center gap-3">
          <img src="/pure-logo.jpg" alt="PURE" className="h-8 w-auto" />
        </div>
        <button onClick={() => setMobileOpen(!mobileOpen)} className="p-2 rounded-lg" style={{ color: COLORS.primary }}>
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/60" onClick={() => setMobileOpen(false)} />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full z-50 w-72 flex flex-col transition-transform duration-300 lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{ background: COLORS.pureBlackAlt, backdropFilter: "blur(20px)", borderRight: `1px solid ${COLORS.primaryLight}` }}
      >
        {/* Logo */}
        <div className="p-6 pb-4">
          <img src="/pure-logo.jpg" alt="PURE" className="w-48 h-auto" />
          <p className="text-xs mt-2" style={{ color: COLORS.textMuted }}>Executive Health Portal</p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-2 space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname?.startsWith(item.href));
            const Icon = item.icon;
            return (
              <Link
                key={item.href + item.label}
                to={item.disabled ? "#" : item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  item.disabled ? "opacity-40 cursor-not-allowed" : ""
                } ${isActive ? "" : "hover:bg-white/5"}`}
                style={
                  isActive
                    ? { background: COLORS.primaryLight, color: COLORS.primary, borderLeft: `2px solid ${COLORS.primary}` }
                    : { color: COLORS.textAlt }
                }
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {item.badge && (
                  <span
                    className="ml-auto text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold"
                    style={{ background: COLORS.primary, color: COLORS.pureBlack }}
                  >
                    {item.badge}
                  </span>
                )}
                {item.disabled && (
                  <span className="ml-auto text-[10px] px-2 py-0.5 rounded-full" style={{ background: "rgba(255,255,255,0.05)", color: COLORS.textMuted }}>
                    Soon
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* User card */}
        <div className="p-4 m-3 rounded-xl" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}>
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold"
              style={{ background: "linear-gradient(135deg, #1e2d56, #2a3d6e)", color: COLORS.primary, border: `1px solid ${COLORS.primaryLight}` }}
            >
              {userData?.name
                ? userData.name
                    .split(" ")
                    .map((n: string) => n[0])
                    .join("")
                    .toUpperCase()
                : patient.avatarInitials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate" style={{ color: COLORS.textLight }}>
                {userData?.name || patient.name}
              </p>
              <p className="text-xs truncate" style={{ color: COLORS.textMuted }}>{patient.physician}</p>
            </div>
          </div>
          <button
            onClick={() => actions.logout()}
            className="flex items-center gap-2 mt-3 px-3 py-2 rounded-lg text-xs w-full justify-center transition-colors hover:bg-white/5"
            style={{ color: COLORS.textMuted }}
          >
            <LogOut size={14} />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
