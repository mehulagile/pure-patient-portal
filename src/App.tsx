import React, { Suspense } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Sidebar from "./components/Sidebar";
import LoginPage from "./pages/Login";
import ForgotPasswordPage from "./pages/ForgotPassword";
import OtpPage from "./pages/Otp";
import ResetPasswordPage from "./pages/ResetPassword";
import DashboardPage from "./pages/Dashboard";
import InsightsPage from "./pages/Insights";
import LabsPage from "./pages/Labs";
import MessagesPage from "./pages/Messages";
import ChangePasswordPage from "./pages/ChangePassword";
import { Loader, LoaderWrapper } from "./components/common/Loader";
import { LoadingIcon } from "./components/common/LoadingIcon";

import AuthGuard from "./components/common/AuthGuard";

const DashboardLayout = () => {
  return (
    <div className="min-h-screen" style={{ background: "var(--color-pure-black)" }}>
      <Sidebar />
      <main className="lg:ml-72 min-h-screen pt-16 lg:pt-0">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

function App() {
  return (
    <>
      <Router>
        <Suspense
          fallback={
            <LoaderWrapper>
              <LoadingIcon />
            </LoaderWrapper>
          }
        >
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/otp" element={<OtpPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
            <Route
              path="/dashboard"
              element={
                <AuthGuard>
                  <DashboardLayout />
                </AuthGuard>
              }
            >
              <Route index element={<DashboardPage />} />
              <Route path="insights" element={<InsightsPage />} />
              <Route path="labs" element={<LabsPage />} />
              <Route path="messages" element={<MessagesPage />} />
              <Route path="change-password" element={<ChangePasswordPage />} />
            </Route>
            <Route path="/messages" element={<Navigate to="/dashboard/messages" replace />} />
          </Routes>
        </Suspense>
      </Router>
      <Toaster position="top-center" reverseOrder={false} />
      <Loader />
    </>
  );
}

export default App;
