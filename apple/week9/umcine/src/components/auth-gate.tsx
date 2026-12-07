"use client";

import { useRouter } from "next/navigation";
import { useContext, useEffect, type ReactNode } from "react";
import { useAuthStore } from "@/stores/auth-store";
import { StorageReadyContext } from "./providers";

export function AuthGate({
  children,
  guestOnly = false,
}: {
  children: ReactNode;
  guestOnly?: boolean;
}) {
  const router = useRouter();
  const storageReady = useContext(StorageReadyContext);
  const authenticated = useAuthStore((state) => Boolean(state.accessToken));
  const allowed = guestOnly ? !authenticated : authenticated;

  useEffect(() => {
    if (storageReady && !allowed) {
      router.replace(guestOnly ? "/" : "/login");
    }
  }, [allowed, guestOnly, router, storageReady]);

  if (!storageReady || !allowed) {
    return <main className="py-15 text-center text-[#888]">로그인 상태를 확인하는 중이에요.</main>;
  }

  return children;
}
