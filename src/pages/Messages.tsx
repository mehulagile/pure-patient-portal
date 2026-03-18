import { Shield } from "lucide-react";
import MessageThread from "@/components/MessageThread";
import { COLORS } from "@/lib/colors";

export default function MessagesPage() {
  return (
    <div className="flex flex-col flex-1 max-w-4xl mx-auto w-full">
      {/* Header */}
      <div className="px-4 sm:px-6 py-4 lg:py-6" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <h1 className="text-xl font-bold" style={{ color: COLORS.textLight }}>Secure Messages</h1>
        <div className="flex items-center gap-2 mt-1">
          <Shield size={12} style={{ color: COLORS.success }} />
          <span className="text-xs" style={{ color: COLORS.textMuted }}>
            HIPAA-compliant encrypted messaging
          </span>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 flex flex-col min-h-0">
        <MessageThread />
      </div>
    </div>
  );
}
