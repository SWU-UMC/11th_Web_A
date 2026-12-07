"use client";

import Image from "next/image";
import Link from "next/link";
import { useFavoriteMutation, useFavoriteStatusQuery } from "@/hooks/use-favorites";
import { useAuthStore } from "@/stores/auth-store";
import type { BookmarkButtonProps } from "@/types/bookmark-button";

const buttonClass =
  "w-28 h-9 flex items-center justify-center gap-x-2 rounded-lg bg-blue-600 text-white font-medium";

export function DetailBookmarkButton({ movieId }: BookmarkButtonProps) {
  const accessToken = useAuthStore((state) => state.accessToken);
  const favoriteQuery = useFavoriteStatusQuery(movieId);
  const mutation = useFavoriteMutation(movieId);
  const isFavorite = favoriteQuery.data === true;

  if (!accessToken) {
    return (
      <Link href="/login" className={buttonClass}>
        즐겨찾기
      </Link>
    );
  }

  return (
    <>
      <button
        type="button"
        className={`${buttonClass} disabled:opacity-50`}
        aria-pressed={isFavorite}
        disabled={favoriteQuery.data === undefined || mutation.isPending}
        onClick={() => mutation.mutate(!isFavorite)}
      >
        <Image width={20} height={20}
          src={isFavorite ? "/icons/bookmark.svg" : "/icons/bookmark-outline.svg"}
          alt=""
          className="w-5 h-5 invert brightness-0"
        />
        즐겨찾기
      </button>
      {favoriteQuery.isError ? (
        <p role="alert" className="mt-2 text-sm text-red-600">
          즐겨찾기 상태를 불러오지 못했어요.{" "}
          <button type="button" onClick={() => void favoriteQuery.refetch()} className="underline">
            다시 시도
          </button>
        </p>
      ) : mutation.isError ? (
        <p role="alert" className="mt-2 text-sm text-red-600">
          즐겨찾기 변경에 실패했어요. 다시 시도해 주세요.
        </p>
      ) : null}
    </>
  );
}
