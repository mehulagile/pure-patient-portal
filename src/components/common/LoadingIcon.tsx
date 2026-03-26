import React from "react";

export const LoadingIcon = () => (
  <svg width="48" height="48" viewBox="0 0 50 50" className="animate-spin text-white">
    <circle
      cx="25"
      cy="25"
      r="20"
      fill="none"
      strokeWidth="4"
      stroke="currentColor"
      strokeLinecap="round"
      strokeDasharray="31.4 31.4"
      style={{ opacity: 0.8 }}
    />
  </svg>
);
