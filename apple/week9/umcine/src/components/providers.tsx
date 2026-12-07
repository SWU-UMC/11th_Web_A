"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { createContext, useEffect, useState, type ReactNode } from "react";
import { favoritesQueryKey } from "@/hooks/use-favorites";
import { useAuthStore } from "@/stores/auth-store";
import { initializeBrowserStorage } from "@/stores/browser-storage";

export const StorageReadyContext = createContext(false);

export function Providers({ children }: { children: ReactNode }) {
  const [storageReady, setStorageReady] = useState(false);
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { staleTime: 60_000 } } }),
  );

  useEffect(() => {
    const unsubscribe = useAuthStore.subscribe((state, previousState) => {
      if (state.accessToken !== previousState.accessToken) {
        queryClient.removeQueries({ queryKey: favoritesQueryKey });
      }
    });
    initializeBrowserStorage();
    let active = true;
    void Promise.resolve(useAuthStore.persist.rehydrate())
      .catch(() => undefined)
      .then(() => {
        if (active) setStorageReady(true);
      });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      <StorageReadyContext.Provider value={storageReady}>
        {children}
      </StorageReadyContext.Provider>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
