"use client";

import { useRouter } from "next/navigation";
import {
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { useAuthStore } from "../../stores/auth-store";

interface AuthGuardProps {
  children: ReactNode;
}

function subscribeToHydration(
  onStoreChange: () => void,
) {
  const unsubscribeHydrate =
    useAuthStore.persist.onHydrate(onStoreChange);

  const unsubscribeFinish =
    useAuthStore.persist.onFinishHydration(
      onStoreChange,
    );

  return () => {
    unsubscribeHydrate();
    unsubscribeFinish();
  };
}

function getHydrationSnapshot() {
  return useAuthStore.persist.hasHydrated();
}

function getServerHydrationSnapshot() {
  return false;
}

export function AuthGuard({
  children,
}: AuthGuardProps) {
  const router = useRouter();

  const accessToken = useAuthStore(
    (state) => state.accessToken,
  );

  const hasHydrated = useSyncExternalStore(
    subscribeToHydration,
    getHydrationSnapshot,
    getServerHydrationSnapshot,
  );

  useEffect(() => {
    if (hasHydrated && !accessToken) {
      router.replace("/login");
    }
  }, [accessToken, hasHydrated, router]);

  if (!hasHydrated || !accessToken) {
    return (
      <main className="mx-auto w-[min(1160px,calc(100%-48px))] py-16">
        <p className="text-gray-500">
          로그인 상태를 확인하는 중이에요.
        </p>
      </main>
    );
  }

  return children;
}