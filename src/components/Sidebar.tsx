"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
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

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/labs", label: "Lab Results", icon: FlaskConical },
  { href: "/dashboard/insights", label: "AI Insights", icon: Sparkles },
  { href: "/messages", label: "Messages", icon: MessageSquare, badge: 1 },
  { href: "#", label: "Appointments", icon: Calendar, disabled: true },
  { href: "#", label: "Profile", icon: User, disabled: true },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Mobile header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 py-3"
        style={{ background: "rgba(10, 14, 26, 0.95)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(201,168,76,0.1)" }}>
        <div className="flex items-center gap-3">
          <img src="/pure-logo.jpg" alt="PURE" className="h-8 w-auto" />
        </div>
        <button onClick={() => setMobileOpen(!mobileOpen)} className="p-2 rounded-lg" style={{ color: "#C8DFD6" }}>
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
        style={{ background: "rgba(15, 22, 41, 0.95)", backdropFilter: "blur(20px)", borderRight: "1px solid rgba(201,168,76,0.1)" }}
      >
        {/* Logo */}
        <div className="p-6 pb-4">
          <img src="/pure-logo.jpg" alt="PURE" className="w-48 h-auto" />
          <p className="text-xs mt-2" style={{ color: "#8b95a8" }}>Executive Health Portal</p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-2 space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname?.startsWith(item.href));
            const Icon = item.icon;
            return (
              <Link
                key={item.href + item.label}
                href={item.disabled ? "#" : item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  item.disabled ? "opacity-40 cursor-not-allowed" : ""
                } ${isActive ? "" : "hover:bg-white/5"}`}
                style={
                  isActive
                    ? { background: "rgba(201, 168, 76, 0.1)", color: "#C8DFD6", borderLeft: "2px solid #ADC9BF" }
                    : { color: "#a8b2c4" }
                }
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {item.badge && (
                  <span
                    className="ml-auto text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold"
                    style={{ background: "#ADC9BF", color: "#111111" }}
                  >
                    {item.badge}
                  </span>
                )}
                {item.disabled && (
                  <span className="ml-auto text-[10px] px-2 py-0.5 rounded-full" style={{ background: "rgba(255,255,255,0.05)", color: "#8b95a8" }}>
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
              style={{ background: "linear-gradient(135deg, #1e2d56, #2a3d6e)", color: "#C8DFD6", border: "1px solid rgba(201,168,76,0.3)" }}
            >
              {patient.avatarInitials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate" style={{ color: "#e2e8f0" }}>{patient.name}</p>
              <p className="text-xs truncate" style={{ color: "#8b95a8" }}>{patient.physician}</p>
            </div>
          </div>
          <Link
            href="/login"
            className="flex items-center gap-2 mt-3 px-3 py-2 rounded-lg text-xs w-full justify-center transition-colors hover:bg-white/5"
            style={{ color: "#8b95a8" }}
          >
            <LogOut size={14} />
            Sign Out
          </Link>
        </div>
      </aside>
    </>
  );
}
