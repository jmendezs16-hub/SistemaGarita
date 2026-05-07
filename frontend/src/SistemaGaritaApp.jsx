import { RouterProvider } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "./auth/context/AuthProvider";
import { appRouter } from "./router/appRouter";
import "./config/AxiosConfig";

const queryClient = new QueryClient();

export const SistemaGarita = () => {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={appRouter} />
      </QueryClientProvider>
    </AuthProvider>
  );
};
