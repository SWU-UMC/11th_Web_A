import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import "../index.css";
import { Header } from "../components/layout/header";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "UMCine",
  description:
    "영화를 검색하고 평점과 즐겨찾기를 기록하는 서비스",
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({
  children,
}: RootLayoutProps) {
  return (
    <html lang="ko">
      <body>
        <Providers>
          <Suspense
            fallback={
              <div
                className="h-16 border-b border-gray-200 bg-white"
                aria-label="헤더 불러오는 중"
              />
            }
          >
            <Header />
          </Suspense>

          {children}
        </Providers>
      </body>
    </html>
  );
}