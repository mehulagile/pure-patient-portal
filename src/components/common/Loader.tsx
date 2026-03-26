import React from "react";
import { LoadingIcon } from "./LoadingIcon";
import { useAuthStore } from "@/services/authStore";

interface Props {
  children?: React.ReactNode;
}

export const LoaderWrapper: React.FC<Props> = ({ children }) => {
  return <div className="min-h-screen w-full flex items-center justify-center">{children}</div>;
};

export const Loader: React.FC<Props> = ({ children }) => {
  const isLoading = useAuthStore((state) => state.isLoading);

  if (!isLoading) return null;

  return (
    <div className="fixed inset-0 z-[999999] flex flex-col items-center justify-center bg-[#111111]/80 backdrop-blur-sm transition-all duration-300">
      <div className="flex flex-col items-center gap-4">
        <LoadingIcon />
        {children && <div className="text-white text-sm font-medium animate-pulse">{children}</div>}
      </div>
    </div>
  );
};
