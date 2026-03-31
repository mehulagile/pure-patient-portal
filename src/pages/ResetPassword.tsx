import { useState, FormEvent } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { Lock, Eye, EyeOff, CheckCircle, ArrowLeft } from "lucide-react";
import { COLORS } from "@/lib/colors";
import { authAPI } from "@/services/auth";
import toast from "react-hot-toast";

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const { token } = useParams<{ token: string }>();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const validatePasswordComplexity = (pw: string) => {
    if (pw.length < 12) return "Password must be at least 12 characters long.";
    if (!/[A-Z]/.test(pw)) return "Password must contain at least one uppercase letter.";
    if (!/[a-z]/.test(pw)) return "Password must contain at least one lowercase letter.";
    if (!/[0-9]/.test(pw)) return "Password must contain at least one number.";
    if (!/[^A-Za-z0-9]/.test(pw)) return "Password must contain at least one special character.";
    return null;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!password || !confirmPassword) {
      toast.error("Please fill in both password fields.");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    const complexityError = validatePasswordComplexity(password);
    if (complexityError) {
      toast.error(complexityError);
      return;
    }

    if (!token) {
      toast.error("Invalid or missing reset token. Please request a new link.");
      return;
    }

    setLoading(true);
    try {
      const response = await authAPI.resetPassword({ 
        resetPasswordToken: token, 
        password 
      });
      
      // We check for success in data or base response similar to forgotPassword
      if (response && (response.data || response.message)) {
        toast.success(
          response.message || response.data?.message || "Password successfully reset."
        );
        setIsSuccess(true);
      } else {
        toast.error("Unexpected response from server.");
      }
    } catch (error: any) {
      console.error("Reset password failed:", error);
      const errorMessage =
        error.response?.data?.message || "Failed to reset password. Token may be invalid or expired.";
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
                Password Reset Successfully
              </h2>
              <p className="text-sm mb-8" style={{ color: COLORS.textMuted }}>
                Your password has been successfully reset. Please continue tracking to the Sign In page to access your account securely.
              </p>
              <button
                onClick={() => navigate("/login")}
                className="w-full py-3.5 rounded-xl text-sm font-bold uppercase tracking-wider transition-all"
                style={{ background: COLORS.primary, color: COLORS.pureBlack }}
              >
                Go to Sign In
              </button>
            </div>
          ) : (
            <>
              <h2 className="text-lg font-semibold text-center mb-1" style={{ color: COLORS.textLight }}>
                Reset Password
              </h2>
              <p className="text-sm text-center mb-8" style={{ color: COLORS.textMuted }}>
                Create a new password to secure your account
              </p>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label
                    className="text-xs font-medium uppercase tracking-wider mb-2 block"
                    style={{ color: COLORS.textMuted }}
                  >
                    New Password
                  </label>
                  <div className="relative">
                    <Lock
                      size={16}
                      className="absolute left-4 top-1/2 -translate-y-1/2"
                      style={{ color: COLORS.textMuted }}
                    />
                    <input
                      type={showPw ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full rounded-xl pl-11 pr-11 py-3.5 text-sm outline-none transition-all focus:ring-1"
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

                <div>
                  <label
                    className="text-xs font-medium uppercase tracking-wider mb-2 block"
                    style={{ color: COLORS.textMuted }}
                  >
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock
                      size={16}
                      className="absolute left-4 top-1/2 -translate-y-1/2"
                      style={{ color: COLORS.textMuted }}
                    />
                    <input
                      type={showConfirmPw ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full rounded-xl pl-11 pr-11 py-3.5 text-sm outline-none transition-all focus:ring-1"
                      style={{
                        background: "rgba(255,255,255,0.04)",
                        border: "1px solid rgba(255,255,255,0.08)",
                        color: COLORS.textLight,
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPw(!showConfirmPw)}
                      className="absolute right-4 top-1/2 -translate-y-1/2"
                      style={{ color: COLORS.textMuted }}
                    >
                      {showConfirmPw ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div className="text-[10px]" style={{ color: COLORS.textMuted, opacity: 0.8 }}>
                  Password must be at least 12 characters and contain uppercase, lowercase, numbers, and special characters.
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
                      Resetting...
                    </span>
                  ) : (
                    "Reset Password"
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
