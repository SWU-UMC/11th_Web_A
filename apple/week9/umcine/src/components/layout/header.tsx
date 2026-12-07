"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { useMeQuery } from "@/hooks/use-me-query";
import { useAuthStore } from "@/stores/auth-store";

// 상단 Header 컴포넌트
export function Header() {
  const accessToken = useAuthStore((state) => state.accessToken);
  const meQuery = useMeQuery();

  return (
    <header className="w-full bg-white border-b border-[#eaeaea] sticky top-0 z-100">
      <div className="max-w-300 mx-auto h-16 px-6 flex items-center justify-between">
        <div className="flex items-center gap-10">
          <Link href="/" className="flex items-center gap-2 no-underline">
            <div className="flex items-center justify-center p-0.5 border-2 border-black rounded-lg bg-white">
              <Image width={24} height={24} src="/icons/movie.svg" alt="로고 이미지" className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-[#111111]">UMCine</h3>
          </Link>
          <Suspense fallback={<Navigation />}>
            <ActiveNavigation />
          </Suspense>
        </div>
        <div className="flex items-center gap-4">
          <Link
            href="/search"
            className="flex items-center justify-center p-2 border border-gray-200 rounded-lg bg-white"
            aria-label="검색"
          >
            <Image width={20} height={20} src="/icons/search.svg" alt="검색 아이콘" className="w-5 h-5" />
          </Link>
          {!accessToken ? (
            <Link href="/login" className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors duration-200 hover:bg-blue-700 no-underline">로그인</Link>
          ) : meQuery.isLoading ? (
            <span className="h-10 w-24 animate-pulse rounded-lg bg-gray-200" />
          ) : (
            <Link href="/my_page" className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors duration-200 hover:bg-blue-700 no-underline">마이페이지</Link>
          )}
        </div>
      </div>
    </header>
  );
}

function ActiveNavigation() {
  return <Navigation pathname={usePathname()} />;
}

function Navigation({ pathname }: { pathname?: string }) {
  const links = [
    { href: "/", label: "영화" },
    { href: "/search", label: "검색" },
    { href: "/my_page", label: "내 정보" },
  ];

  return (
    <nav className="flex items-center gap-6">
      {links.map(({ href, label }) => {
        const active = pathname === href ||
          (href === "/my_page" && pathname?.startsWith("/my_page/"));
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            data-status={active ? "active" : undefined}
            className="text-[15px] font-medium text-[#555555] transition-colors duration-200 hover:text-[#111111] no-underline data-[status=active]:text-[#111111] data-[status=active]:underline data-[status=active]:underline-offset-4"
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
