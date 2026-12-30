
import {
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";

import { Toaster } from "sonner";

import AppRouter from "./app/router";

import AuthProvider from "./features/auth/context/AuthProvider";
import { useInitialNotifications } from "./hooks/useInitialNotifications";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
  },
});

function AppContent() {
  useInitialNotifications();

  return (
    <>
      <AppRouter />

      <Toaster
        position="bottom-left"
        dir="rtl"
        closeButton
        toastOptions={{
          style: {
            background: "#18221c",
            color: "#edf2ee",
            border: "1px solid #2b3a31",
            fontFamily: "Vazirmatn Variable, sans-serif",
          },
        }}
      />
    </>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </QueryClientProvider>
  );
}
