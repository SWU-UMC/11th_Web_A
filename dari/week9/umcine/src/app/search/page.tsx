import { Suspense } from "react";
import { SearchPage } from "../../screens/movies/search-page";

export default function SearchRoute() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-[min(1160px,calc(100%-48px))] py-10">
          검색 화면을 불러오는 중이에요.
        </main>
      }
    >
      <SearchPage />
    </Suspense>
  );
}