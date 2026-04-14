import { useEffect, useState, useRef, FormEvent, KeyboardEvent } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import { COLORS } from "@/lib/colors";
import { authAPI } from "@/services/auth";
import { useAuthStore } from "@/services/authStore";
import { bootstrapNotifications } from "@/services/notifications";
import toast from "react-hot-toast";

const OTP_LOCK_PREFIX = "otp_locked_session";

export default function OtpPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { authSuccess, updateFcmToken } = useAuthStore((state) => state.actions);

  const pendingLoginData = location.state?.pendingLoginData;
  const otpSessionKey = pendingLoginData
    ? `${OTP_LOCK_PREFIX}:${pendingLoginData.patient_id}:${pendingLoginData.accessToken}`
    : null;

  const isOtpSessionLocked = (sessionKey: string | null): boolean => {
    if (!sessionKey) return false;
    return sessionStorage.getItem(sessionKey) === "true";
  };

  const lockOtpSession = (sessionKey: string | null): void => {
    if (!sessionKey) return;
    sessionStorage.setItem(sessionKey, "true");
  };

  const clearOtpSessionLock = (sessionKey: string | null): void => {
    if (!sessionKey) return;
    sessionStorage.removeItem(sessionKey);
  };

  useEffect(() => {
    // If accessed directly without pending user payload, kick them back to login securely.
    if (!pendingLoginData) {
      navigate("/login", { replace: true });
      return;
    }

    if (isOtpSessionLocked(otpSessionKey)) {
      toast.error("OTP is invalidated. Please login again to continue.");
      navigate("/login", { replace: true });
    }
  }, [pendingLoginData, otpSessionKey, navigate]);

  const [loading, setLoading] = useState(false);
  const [otp, setOtp] = useState<string[]>(new Array(6).fill(""));
  const [otpAttempts, setOtpAttempts] = useState(0);
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes in seconds
  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Timer logic
  useEffect(() => {
    if (!pendingLoginData) return;

    if (timeLeft > 0) {
      const timerId = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(timerId);
    } else {
      handleOtpFailure("OTP has expired. Please log in again.");
    }
  }, [timeLeft, pendingLoginData]);

  const handleOtpFailure = (message: string) => {
    toast.error(message);
    navigate("/login", { replace: true });
  };

  const verifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    const otpValue = otp.join("");
    
    if (otpValue.length !== 6) {
      toast.error("Please enter all 6 digits.");
      return;
    }

    setLoading(true);

    try {
      const response = await authAPI.verifyLoginOtp({
        email: pendingLoginData.email,
        otp: otpValue,
        fcmToken: "",
      });

      const verifiedData = response?.data;
      const verifiedAccessToken = verifiedData?.accessToken ?? pendingLoginData.accessToken;
      const verifiedEmail = verifiedData?.email ?? pendingLoginData.email;
      const verifiedPatientId = verifiedData?.patient_id ?? pendingLoginData.patient_id;
      const verifiedFirstName = verifiedData?.firstName ?? pendingLoginData.firstName;
      const verifiedLastName = verifiedData?.lastName ?? pendingLoginData.lastName;

      if (!verifiedAccessToken || !verifiedEmail || !verifiedPatientId) {
        throw new Error("Invalid verification response payload.");
      }

      clearOtpSessionLock(otpSessionKey);
      authSuccess({
        id: verifiedPatientId,
        name: `${verifiedFirstName} ${verifiedLastName}`.trim(),
        email: verifiedEmail,
        accessToken: verifiedAccessToken,
      });

      void bootstrapNotifications()
        .then((fcmToken: string | null) => {
          if (!fcmToken) {
            console.warn("FCM token not generated. Notification permission may be denied.");
            return;
          }

          updateFcmToken(fcmToken);
          console.info("FCM token:", fcmToken);
        })
        .catch((notificationError: unknown) => {
          const message =
            notificationError instanceof Error
              ? notificationError.message
              : "Notification bootstrap failed";
          console.warn(message);
        });

      toast.success(response?.message || "Login entirely successful!");
      navigate("/dashboard");
    } catch (error: unknown) {
      const newAttempts = otpAttempts + 1;
      if (newAttempts >= 5) {
        lockOtpSession(otpSessionKey);
        handleOtpFailure("Maximum OTP attempts reached. Please login again.");
      } else {
        setOtpAttempts(newAttempts);
        const failureMessage =
          error instanceof Error
            ? error.message
            : "Invalid OTP. Please try again.";
        toast.error(`${failureMessage} Attempts remaining: ${5 - newAttempts}`);
        setOtp(new Array(6).fill(""));
        otpInputRefs.current[0]?.focus();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const validValue = e.target.value.replace(/[^0-9]/g, ""); 
    if (!validValue && e.target.value !== "") return; 

    const text = validValue.substring(validValue.length - 1); 
    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);

    if (text !== "" && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && otp[index] === "" && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").replace(/[^0-9]/g, "").slice(0, 6);
    if (!pastedData) return;
    
    const newOtp = new Array(6).fill("");
    for (let i = 0; i < pastedData.length; i++) {
      newOtp[i] = pastedData[i];
    }
    setOtp(newOtp);
    
    const nextIndex = Math.min(pastedData.length, 5);
    otpInputRefs.current[nextIndex]?.focus();
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  if (!pendingLoginData) return null; // Avoid rendering flash before redirect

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
          <h2 className="text-lg font-semibold text-center mb-1" style={{ color: COLORS.textLight }}>
            Two-Factor Authentication
          </h2>
          <p className="text-sm text-center mb-8" style={{ color: COLORS.textMuted }}>
            Enter the 6-digit code sent to your email.
          </p>

          <form onSubmit={verifyOtp} className="space-y-6">
            <div className="flex justify-center gap-2" onPaste={handleOtpPaste}>
              {otp.map((digit, index) => (
                <input
                  key={index}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  ref={(el) => { otpInputRefs.current[index] = el; }}
                  onChange={(e) => handleOtpChange(index, e)}
                  onKeyDown={(e) => handleOtpKeyDown(index, e)}
                  className="w-12 h-14 rounded-xl text-center text-lg font-bold outline-none transition-all focus:ring-1 focus:scale-105"
                  style={{
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    color: COLORS.textLight,
                    borderColor: digit ? COLORS.primary : "rgba(255,255,255,0.08)",
                  }}
                />
              ))}
            </div>

            {/* Expiry Timer */}
            <div className="flex bg-opacity-10 rounded-lg p-3 justify-center items-center gap-2 mt-4" style={{ background: "rgba(0,0,0,0.2)"}}>
              <ShieldAlert size={16} style={{ color: COLORS.textMuted }} />
              <span className="text-sm font-medium tracking-wide" style={{ color: COLORS.textMuted }}>
                Code expires in <span style={{ color: COLORS.primary }}>{formatTime(timeLeft)}</span>
              </span>
            </div>

            <button
              type="submit"
              disabled={loading || otp.join("").length < 6}
              className="w-full py-3.5 rounded-xl text-sm font-bold uppercase tracking-wider transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                background: loading ? COLORS.primaryMedium : COLORS.primary,
                color: COLORS.pureBlack,
              }}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  Verifying...
                </span>
              ) : (
                "Verify Code"
              )}
            </button>
            
            <div className="text-center mt-4">
              <button 
                type="button" 
                onClick={() => handleOtpFailure("Login cancelled.")}
                className="text-xs hover:underline" 
                style={{ color: COLORS.textMuted }}
              >
                Back to Login
              </button>
            </div>
          </form>

          {/* Security note */}
          <div className="flex items-center justify-center gap-2 mt-6 pt-6"
            style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
            <ShieldCheck size={12} style={{ color: COLORS.success }} />
            <span className="text-[10px]" style={{ color: COLORS.textMuted }}>
              256-bit encrypted · HIPAA compliant · SOC 2 certified
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
