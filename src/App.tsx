import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import LoginPage from "./app/login/page";
import DashboardPage from "./app/dashboard/page";
import InsightsPage from "./app/dashboard/insights/page";
import LabsPage from "./app/dashboard/labs/page";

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
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="insights" element={<InsightsPage />} />
          <Route path="labs" element={<LabsPage />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
