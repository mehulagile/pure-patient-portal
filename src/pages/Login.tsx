import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { COLORS } from "@/lib/colors";
import { authAPI } from "@/services/auth";
import { ISignInRes } from "@/services/auth/types";
import { useAuthStore } from "@/services/authStore";
import toast from "react-hot-toast";

export default function LoginPage() {
  const navigate = useNavigate();
  const { isLoggedIn } = useAuthStore();
  const { authSuccess } = useAuthStore((state) => state.actions);

  useEffect(() => {
    if (isLoggedIn) {
      navigate("/dashboard", { replace: true });
    }
  }, [isLoggedIn, navigate]);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      toast.error("Please enter both email and password");
      return;
    }

    setLoading(true);
    try {
      const response = await authAPI.login({
        email,
        password,
        fcmToken: "",
        user_type: "CONCIERGE_PATIENT",
      });
      if (response && response.data) {
        const loginData = response.data;
        if (loginData && loginData._id) {
          authSuccess({
            id: loginData.patient_id,
            name: `${loginData.firstName} ${loginData.lastName}`.trim(),
            email: loginData.email,
            accessToken: loginData.accessToken,
          });
          toast.success("Login successful!");
          navigate("/dashboard");
        } else {
          console.error("User data not found in response:", loginData);
          toast.error("Could not retrieve user profile.");
        }
      }
    } catch (error: any) {
      console.error("Login failed:", error);
      const errorMessage = error.response?.data?.message || "Invalid credentials, please try again.";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        background: `radial-gradient(ellipse at 50% 30%, ${COLORS.primaryLight} 0%, ${COLORS.pureBlack} 70%)`,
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
          <h2 className="text-lg font-semibold text-center mb-1" style={{ color: COLORS.textLight }}>
            Welcome back
          </h2>
          <p className="text-sm text-center mb-8" style={{ color: COLORS.textMuted }}>
            Access your health portal
          </p>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="text-xs font-medium uppercase tracking-wider mb-2 block" style={{ color: COLORS.textMuted }}>
                Email
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: COLORS.textMuted }} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="w-full rounded-xl pl-11 pr-4 py-3.5 text-sm outline-none transition-all focus:ring-1"
                  style={{
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    color: COLORS.textLight,
                  }}
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium uppercase tracking-wider mb-2 block" style={{ color: COLORS.textMuted }}>
                Password
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: COLORS.textMuted }} />
                <input
                  type={showPw ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl pl-11 pr-11 py-3.5 text-sm outline-none transition-all"
                  style={{
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    color: COLORS.textLight,
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-4 top-1/2 -translate-y-1/2"
                  style={{ color: COLORS.textMuted }}
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs" style={{ color: COLORS.textMuted }}>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="rounded" />
                Remember me
              </label>
              <a href="#" className="hover:underline" style={{ color: COLORS.primary }}>
                Forgot password?
              </a>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl text-sm font-bold uppercase tracking-wider transition-all"
              style={{
                background: loading
                  ? COLORS.primaryMedium
                  : COLORS.primary,
                color: COLORS.pureBlack,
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
            <Lock size={12} style={{ color: COLORS.success }} />
            <span className="text-[10px]" style={{ color: COLORS.textMuted }}>
              256-bit encrypted · HIPAA compliant · SOC 2 certified
            </span>
          </div>
        </div>

      </div>
    </div>
  );
}
