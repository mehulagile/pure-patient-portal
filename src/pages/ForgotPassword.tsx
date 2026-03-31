import { useState, FormEvent } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Mail, ArrowLeft, CheckCircle } from "lucide-react";
import { COLORS } from "@/lib/colors";
import { authAPI } from "@/services/auth";
import toast from "react-hot-toast";

export default function ForgotPasswordPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!email.trim()) {
      toast.error("Please enter your email");
      return;
    }

    setLoading(true);
    try {
      const response = await authAPI.forgotPassword({ email });
      if (response && (response.data || response.message)) {
        toast.success(
          response.message || response.data?.message ||
            "We have sent you an email for the reset password request, follow the steps to reset your password."
        );
        setIsSuccess(true);
      } else {
        toast.error("Unexpected response from server.");
      }
    } catch (error: any) {
      console.error("Forgot password failed:", error);
      const errorMessage =
        error.response?.data?.message || "Failed to submit request. Please try again.";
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
            <img src="/pure-logo.png" alt="PURE" className="h-20 w-auto" />
          </div>
        </div>

        {/* Card */}
        <div className="glass-card p-8">
          {isSuccess ? (
            <div className="text-center py-6">
              <div className="flex justify-center mb-4">
                <CheckCircle size={48} style={{ color: COLORS.success }} />
              </div>
              <h2 className="text-xl font-bold mb-2" style={{ color: COLORS.textLight }}>
                Reset Password
              </h2>
              <p className="text-sm mb-8" style={{ color: COLORS.textMuted }}>
                Check your inbox for a password reset link. Follow the instructions to reset your password.
              </p>
              <button
                onClick={() => navigate("/login")}
                className="w-full py-3.5 rounded-xl text-sm font-bold uppercase tracking-wider transition-all"
                style={{ background: COLORS.primary, color: COLORS.pureBlack }}
              >
                Return to Login
              </button>
            </div>
          ) : (
            <>
              <h2 className="text-lg font-semibold text-center mb-1" style={{ color: COLORS.textLight }}>
                Forgot Password
              </h2>
              <p className="text-sm text-center mb-8" style={{ color: COLORS.textMuted }}>
                Provide email id for account verification
              </p>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label
                    className="text-xs font-medium uppercase tracking-wider mb-2 block"
                    style={{ color: COLORS.textMuted }}
                  >
                    Email
                  </label>
                  <div className="relative">
                    <Mail
                      size={16}
                      className="absolute left-4 top-1/2 -translate-y-1/2"
                      style={{ color: COLORS.textMuted }}
                    />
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

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-xl text-sm font-bold uppercase tracking-wider transition-all"
                  style={{
                    background: loading ? COLORS.primaryMedium : COLORS.primary,
                    color: COLORS.pureBlack,
                  }}
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                      Sending...
                    </span>
                  ) : (
                    "Submit"
                  )}
                </button>

                <div className="text-center mt-4">
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 text-xs hover:underline transition-all"
                    style={{ color: COLORS.textMuted }}
                  >
                    <ArrowLeft size={14} /> Back to Login
                  </Link>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
