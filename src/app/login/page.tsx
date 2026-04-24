"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Mock auth — in Phase 2 this hits Supabase
    await new Promise((r) => setTimeout(r, 1200));
    router.push("/dashboard");
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        background: "radial-gradient(ellipse at 50% 30%, rgba(201,168,76,0.06) 0%, var(--color-pure-black) 70%)",
      }}
    >
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="flex justify-center">
            <img src="/pure-logo.jpg" alt="PURE" className="h-20 w-auto" />
          </div>
        </div>

        {/* Login card */}
        <div className="glass-card p-8">
          <h2 className="text-lg font-semibold text-center mb-1" style={{ color: "#e2e8f0" }}>
            Welcome back
          </h2>
          <p className="text-sm text-center mb-8" style={{ color: "#8b95a8" }}>
            Access your health portal
          </p>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="text-xs font-medium uppercase tracking-wider mb-2 block" style={{ color: "#8b95a8" }}>
                Email
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: "#8b95a8" }} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="w-full rounded-xl pl-11 pr-4 py-3.5 text-sm outline-none transition-all focus:ring-1"
                  style={{
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    color: "#e2e8f0",
                  }}
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium uppercase tracking-wider mb-2 block" style={{ color: "#8b95a8" }}>
                Password
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: "#8b95a8" }} />
                <input
                  type={showPw ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl pl-11 pr-11 py-3.5 text-sm outline-none transition-all"
                  style={{
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    color: "#e2e8f0",
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-4 top-1/2 -translate-y-1/2"
                  style={{ color: "#8b95a8" }}
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs" style={{ color: "#8b95a8" }}>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="rounded" />
                Remember me
              </label>
              <a href="#" className="hover:underline" style={{ color: "#C8DFD6" }}>
                Forgot password?
              </a>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl text-sm font-bold uppercase tracking-wider transition-all"
              style={{
                background: loading
                  ? "rgba(201,168,76,0.3)"
                  : "linear-gradient(135deg, #ADC9BF, #C8DFD6)",
                color: "#111111",
              }}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  Authenticating...
                </span>
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          {/* Security note */}
          <div className="flex items-center justify-center gap-2 mt-6 pt-6"
            style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
            <Lock size={12} style={{ color: "#34d399" }} />
            <span className="text-[10px]" style={{ color: "#8b95a8" }}>
              256-bit encrypted · HIPAA compliant · SOC 2 certified
            </span>
          </div>
        </div>

        {/* Demo note */}
        <p className="text-center text-[11px] mt-6" style={{ color: "#8b95a8" }}>
          Demo mode — enter any credentials to continue
        </p>
      </div>
    </div>
  );
}
