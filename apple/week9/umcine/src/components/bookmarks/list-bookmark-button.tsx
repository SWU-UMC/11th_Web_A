"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useFavoriteMutation, useFavoritesQuery } from "@/hooks/use-favorites";
import { useAuthStore } from "@/stores/auth-store";
import { cn } from "@/utils/cn";
import type { BookmarkButtonProps } from "@/types/bookmark-button";

export function ListBookmarkButton({ movieId }: BookmarkButtonProps) {
  const accessToken = useAuthStore((state) => state.accessToken);
  const router = useRouter();
  const favoritesQuery = useFavoritesQuery();
  const mutation = useFavoriteMutation(movieId);
  const isBookmarked = favoritesQuery.data?.some((favorite) => favorite.movieId === movieId) ?? false;

  return (
    <button
      type="button"
      className={cn(
        "absolute top-2.5 right-2.5 w-9 h-9 flex items-center justify-center rounded-lg bg-black/40 transition-colors",
        isBookmarked && "bg-blue-600",
      )}
      aria-label="즐겨찾기"
      aria-pressed={isBookmarked}
      disabled={mutation.isPending || (Boolean(accessToken) && favoritesQuery.isPending)}
      onClick={() => {
        if (!accessToken) {
          router.push("/login");
        } else if (favoritesQuery.isError) {
          void favoritesQuery.refetch();
        } else {
          mutation.mutate(!isBookmarked, {
            onError: () => window.alert("즐겨찾기 변경에 실패했어요. 다시 시도해 주세요."),
          });
        }
      }}
    >
      {isBookmarked ? (
        <Image width={20} height={20}
          src="/icons/bookmark.svg"
          alt="북마크된 영화"
          className="w-5 h-5 invert brightness-0"
        />
      ) : (
        <Image width={20} height={20}
          src="/icons/bookmark-outline.svg"
          alt="북마크 안 된 영화"
          className="w-5 h-5 invert brightness-0"
        />
      )}
    </button>
  );
}
