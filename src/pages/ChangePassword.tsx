import { useState } from "react";
import { Lock, Eye, EyeOff, CheckCircle } from "lucide-react";
import { COLORS } from "@/lib/colors";
import { authAPI } from "@/services/auth";
import toast from "react-hot-toast";
import {ClimbingBoxLoader} from "react-spinners";

export default function ChangePasswordPage() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  
  const [loading, setLoading] = useState(false);
  
  const passwordRequirements = [
    { label: "Minimum 12 characters", test: (pw: string) => pw.length >= 12 },
    { label: "At least one uppercase letter", test: (pw: string) => /[A-Z]/.test(pw) },
    { label: "At least one lowercase letter", test: (pw: string) => /[a-z]/.test(pw) },
    { label: "At least one number", test: (pw: string) => /\d/.test(pw) },
    { label: "At least one special character", test: (pw: string) => /[^A-Za-z0-9]/.test(pw) },
  ];

  const isPasswordValid = (pw: string) => passwordRequirements.every(req => req.test(pw));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("Please fill in all fields.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("New password and confirm password do not match.");
      return;
    }

    if (!isPasswordValid(newPassword)) {
      toast.error("New password does not meet all requirements.");
      return;
    }

    setLoading(true);
    try {
      const response = await authAPI.changePassword({
        current_password: currentPassword,
        new_password: newPassword,
      });
      console.log("response",response)
      if (response && response.data?.success) {
        toast.success(response?.message || "Password changed successfully!");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        toast.error(response?.message || "Failed to change password.");
      }
    } catch (error: any) {
      console.error("Change password failed:", error);
      const errorMessage = error.response?.data?.message || "An error occurred, please try again.";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl mx-auto">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold" style={{ color: COLORS.textLight }}>
          Change Password
        </h1>
        <p className="text-sm mt-1" style={{ color: COLORS.textMuted }}>
          Update your password for enhanced protection.
        </p>
      </div>

      <div className="glass-card p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Current Password */}
          <div>
            <label className="text-xs font-medium uppercase tracking-wider mb-2 block" style={{ color: COLORS.textMuted }}>
              Current Password
            </label>
            <div className="relative">
              <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: COLORS.textMuted }} />
              <input
                type={showCurrentPw ? "text" : "password"}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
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
                onClick={() => setShowCurrentPw(!showCurrentPw)}
                className="absolute right-4 top-1/2 -translate-y-1/2"
                style={{ color: COLORS.textMuted }}
              >
                {showCurrentPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* New Password */}
          <div>
            <label className="text-xs font-medium uppercase tracking-wider mb-2 block" style={{ color: COLORS.textMuted }}>
              New Password
            </label>
            <div className="relative">
              <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: COLORS.textMuted }} />
              <input
                type={showNewPw ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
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
                onClick={() => setShowNewPw(!showNewPw)}
                className="absolute right-4 top-1/2 -translate-y-1/2"
                style={{ color: COLORS.textMuted }}
              >
                {showNewPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            {/* Password Requirements UI */}
            {newPassword && (
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 p-4 rounded-xl" 
                style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)" }}>
                {passwordRequirements.map((req, idx) => {
                  const met = req.test(newPassword);
                  return (
                    <div key={idx} className="flex items-center gap-2 transition-all">
                      <div className="flex-shrink-0">
                        {met ? (
                          <CheckCircle size={14} className="text-emerald-400" />
                        ) : (
                          <div className="w-3.5 h-3.5 rounded-full border border-current opacity-30" style={{ color: COLORS.textMuted }} />
                        )}
                      </div>
                      <span className="text-[11px] leading-tight transition-colors" 
                        style={{ color: met ? "#10b981" : COLORS.textMuted, opacity: met ? 1 : 0.7 }}>
                        {req.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <label className="text-xs font-medium uppercase tracking-wider mb-2 block" style={{ color: COLORS.textMuted }}>
              Confirm Password
            </label>
            <div className="relative">
              <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: COLORS.textMuted }} />
              <input
                type={showConfirmPw ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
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
                onClick={() => setShowConfirmPw(!showConfirmPw)}
                className="absolute right-4 top-1/2 -translate-y-1/2"
                style={{ color: COLORS.textMuted }}
              >
                {showConfirmPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl text-sm font-bold uppercase tracking-wider transition-all"
              style={{
                background: loading ? COLORS.primaryMedium : COLORS.primary,
                color: COLORS.pureBlack,
              }}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  Updating...
                </span>
              ) : (
                "Update Password"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
