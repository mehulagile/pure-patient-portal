import React from "react";
import ReactDOM from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from "./App";
import { setAxiosInterceptor } from "./services/apiInstance";
import ErrorBoundary from "./components/common/ErrorBoundary";
import { useAuthStore } from "./services/authStore";
import { startForegroundNotificationListener } from "./services/notifications";
import "./styles/globals.css";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: false,
    },
  },
});

setAxiosInterceptor();

if (useAuthStore.getState().isLoggedIn) {
  void startForegroundNotificationListener().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : "FCM foreground listener init failed";
    console.warn(message);
  });
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </ErrorBoundary>
  </React.StrictMode>
);
