"use client";

import Image from "next/image";
import { useState } from "react";
import Link from "next/link";
import { useQueries } from "@tanstack/react-query";
import { useMeQuery } from "@/hooks/use-me-query";
import { useFavoritesQuery } from "@/hooks/use-favorites";
import { getMovieDetail } from "@/api/movies/movie-queries";
import { getTmdbPosterUrl } from "@/utils/tmdb-image";
import { cn } from "@/utils/cn";
import { ProfileAvatar } from "@/components/my-page/profile-avatar";

const PAGE_SIZE = 10;

export default function Page() {
  const { data: user, isError } = useMeQuery();
  const favoritesQuery = useFavoritesQuery();
  const bookmarkedIds = favoritesQuery.data?.map(({ movieId }) => movieId) ?? [];
  const [page, setPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(bookmarkedIds.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages); // 즐겨찾기 해제로 페이지가 줄어든 경우 보정
  const pageIds = bookmarkedIds.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const movieQueries = useQueries({
    queries: pageIds.map((id) => ({
      queryKey: ["movies", "detail", id], // 영화 상세 페이지와 같은 키 → 캐시 공유
      queryFn: ({ signal }) => getMovieDetail(id, signal),
    })),
  });

  if (!user) {
    return <p role="status">{isError ? "내 정보를 불러오지 못했어요." : "내 정보를 불러오는 중이에요."}</p>;
  }

  return (
    <div className="flex flex-1 flex-col">
      <main className="mx-auto w-full max-w-300 flex-1 px-6 pt-8 pb-16">
        {/* 제목 + 정보 수정 버튼 */}
        <div className="flex items-center justify-between pb-8">
          <h1 className="text-4xl font-extrabold tracking-tight text-gray-900">
            내 정보
          </h1>
          <Link
            href="/my_page/edit"
            className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-bold text-white no-underline transition-colors hover:bg-blue-700"
          >
            정보 수정
          </Link>
        </div>

        {/* 기본 정보 */}
        <section className="border-y border-gray-200 py-6">
          <h2 className="mb-5 text-lg font-bold text-gray-900">기본 정보</h2>
          <div className="flex items-center gap-12">
            <ProfileAvatar src={null} />
            <dl className="grid flex-1 grid-cols-2">
              <div>
                <dt className="text-xs text-gray-400">닉네임</dt>
                <dd className="mt-1 text-lg font-semibold text-gray-900">
                  {user.nickname}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-gray-400">이메일</dt>
                <dd className="mt-1 text-lg font-semibold text-gray-900">
                  {user.email}
                </dd>
              </div>
            </dl>
          </div>
        </section>

        {/* 내 즐겨찾기 */}
        <section className="pt-8">
          <h2 className="mb-5 text-lg font-bold text-gray-900">내 즐겨찾기</h2>

          {favoritesQuery.isError ? (
            <p role="alert" className="py-16 text-center text-red-600">
              즐겨찾기 목록을 불러오지 못했어요.{" "}
              <button type="button" className="underline" onClick={() => void favoritesQuery.refetch()}>
                다시 시도
              </button>
            </p>
          ) : favoritesQuery.isPending ? (
            <p role="status" className="py-16 text-center text-gray-400">
              즐겨찾기 목록을 불러오는 중이에요.
            </p>
          ) : bookmarkedIds.length === 0 ? (
            <p className="py-16 text-center text-gray-400">
              아직 즐겨찾기한 영화가 없어요.
            </p>
          ) : (
            <>
              <div className="grid grid-cols-5 gap-5">
                {movieQueries.map((query, index) => {
                  const movie = query.data;
                  if (!movie) {
                    // 로딩/실패 시 자리 유지용 스켈레톤
                    return (
                      <div
                        key={pageIds[index]}
                        className="aspect-2/3 animate-pulse rounded-xl bg-gray-200"
                      />
                    );
                  }
                  const posterUrl = getTmdbPosterUrl(movie.poster_path);
                  return (
                    <Link
                      key={movie.id}
                      href={`/movies/${movie.id}`}
                      className="flex flex-col no-underline"
                    >
                      <div className="relative aspect-2/3 w-full overflow-hidden rounded-xl bg-gray-200">
                        {posterUrl ? (
                          <Image
                            fill
                            sizes="(max-width: 768px) 33vw, 240px"
                            src={posterUrl}
                            alt={`${movie.title} 포스터`}
                            className="size-full object-cover"
                          />
                        ) : null}
                      </div>
                      <h3 className="mt-2.5 mb-1 truncate text-sm font-bold text-gray-900">
                        {movie.title}
                      </h3>
                      <p className="text-[13px] text-gray-400">
                        {movie.release_date.replaceAll("-", ".")}
                      </p>
                    </Link>
                  );
                })}
              </div>

              {/* 페이지네이션 */}
              <nav className="mt-10 flex items-center justify-center gap-2">
                <button
                  type="button"
                  aria-label="이전 페이지"
                  disabled={currentPage === 1}
                  onClick={() => setPage(currentPage - 1)}
                  className="flex size-9 items-center justify-center disabled:opacity-40"
                >
                  <Image width={20} height={20} src="/icons/chevron-left.svg" alt="" className="size-5" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPage(p)}
                    className={cn(
                      "flex size-9 items-center justify-center rounded-lg text-sm font-semibold text-gray-600",
                      currentPage === p && "bg-gray-900 text-white",
                    )}
                  >
                    {p}
                  </button>
                ))}
                <button
                  type="button"
                  aria-label="다음 페이지"
                  disabled={currentPage === totalPages}
                  onClick={() => setPage(currentPage + 1)}
                  className="flex size-9 items-center justify-center disabled:opacity-40"
                >
                  <Image width={20} height={20} src="/icons/chevron-right.svg" alt="" className="size-5" />
                </button>
              </nav>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
