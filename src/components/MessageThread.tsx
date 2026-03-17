"use client";

import { useState } from "react";
import { Send, Paperclip, Shield } from "lucide-react";
import { messages, careTeam, type Message } from "@/data/mockMessages";
import { patient } from "@/data/mockLabs";

export default function MessageThread() {
  const [newMessage, setNewMessage] = useState("");
  const [localMessages, setLocalMessages] = useState<Message[]>(messages);

  const handleSend = () => {
    if (!newMessage.trim()) return;
    const msg: Message = {
      id: `msg-${Date.now()}`,
      senderId: patient.id,
      senderName: patient.name,
      senderRole: "patient",
      content: newMessage.trim(),
      timestamp: new Date().toISOString(),
      read: true,
    };
    setLocalMessages([msg, ...localMessages]);
    setNewMessage("");
  };

  const sortedMessages = [...localMessages].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  const formatTime = (ts: string) => {
    const d = new Date(ts);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - d.getTime()) / 86400000);
    const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    if (diffDays === 0) return `Today at ${time}`;
    if (diffDays === 1) return `Yesterday at ${time}`;
    return `${d.toLocaleDateString("en-US", { month: "short", day: "numeric" })} at ${time}`;
  };

  const getInitials = (name: string) => {
    return name.split(" ").map((n) => n[0]).join("").slice(0, 2);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Care team */}
      <div className="px-4 sm:px-6 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <h3 className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: "#8b95a8" }}>
          Your Care Team
        </h3>
        <div className="flex gap-3 overflow-x-auto pb-2">
          {careTeam.map((member) => (
            <div key={member.id} className="flex flex-col items-center gap-1.5 flex-shrink-0">
              <div className="relative">
                <div
                  className="w-11 h-11 rounded-full flex items-center justify-center text-xs font-bold"
                  style={{ background: "linear-gradient(135deg, #1e2d56, #2a3d6e)", color: "#C8DFD6", border: "1px solid rgba(201,168,76,0.2)" }}
                >
                  {member.avatarInitials}
                </div>
                <div
                  className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2"
                  style={{ borderColor: "#0f1629", background: member.available ? "#34d399" : "#8b95a8" }}
                />
              </div>
              <span className="text-[10px] text-center max-w-[60px] truncate" style={{ color: "#a8b2c4" }}>
                {member.name.split(" ")[0]}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-4">
        {sortedMessages.map((msg) => {
          const isPatient = msg.senderRole === "patient";
          return (
            <div key={msg.id} className={`flex ${isPatient ? "justify-end" : "justify-start"} animate-fade-in`}>
              <div className={`flex gap-3 max-w-[85%] sm:max-w-[75%] ${isPatient ? "flex-row-reverse" : ""}`}>
                {!isPatient && (
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0"
                    style={{ background: "linear-gradient(135deg, #1e2d56, #2a3d6e)", color: "#C8DFD6" }}
                  >
                    {getInitials(msg.senderName)}
                  </div>
                )}
                <div>
                  <div className={`flex items-center gap-2 mb-1 ${isPatient ? "justify-end" : ""}`}>
                    <span className="text-xs font-medium" style={{ color: isPatient ? "#C8DFD6" : "#a8b2c4" }}>
                      {isPatient ? "You" : msg.senderName}
                    </span>
                    <span className="text-[10px]" style={{ color: "#8b95a8" }}>
                      {formatTime(msg.timestamp)}
                    </span>
                  </div>
                  <div
                    className="rounded-2xl px-4 py-3 text-sm leading-relaxed"
                    style={
                      isPatient
                        ? { background: "rgba(201,168,76,0.1)", color: "#e2e8f0", border: "1px solid rgba(201,168,76,0.15)" }
                        : { background: "rgba(255,255,255,0.04)", color: "#c8d0e0", border: "1px solid rgba(255,255,255,0.06)" }
                    }
                  >
                    {msg.content}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Input */}
      <div className="px-4 sm:px-6 py-4" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="flex items-center gap-2 mb-2">
          <Shield size={12} style={{ color: "#34d399" }} />
          <span className="text-[10px]" style={{ color: "#8b95a8" }}>
            End-to-end encrypted · HIPAA compliant
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button className="p-2.5 rounded-xl transition-colors hover:bg-white/5" style={{ color: "#8b95a8" }}>
            <Paperclip size={18} />
          </button>
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Type a message..."
            className="flex-1 rounded-xl px-4 py-3 text-sm outline-none"
            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "#e2e8f0" }}
          />
          <button
            onClick={handleSend}
            disabled={!newMessage.trim()}
            className="p-2.5 rounded-xl transition-all"
            style={{
              background: newMessage.trim() ? "linear-gradient(135deg, #ADC9BF, #C8DFD6)" : "rgba(255,255,255,0.04)",
              color: newMessage.trim() ? "#111111" : "#8b95a8",
            }}
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
