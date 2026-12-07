"use client";

import Image from "next/image";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import {
  createRating,
  deleteRating,
  getMemberRatings,
  updateRating,
  type Rating,
  type RatingInput,
} from "@/api/ratings/ratings";
import { useAuthStore } from "@/stores/auth-store";
import { getTokenMemberId } from "@/utils/get-token-member-id";

const scores = [1, 2, 3, 4, 5];
const maxCommentLength = 500;

export function MovieRatingPanel({ movieId }: { movieId: number }) {
  const accessToken = useAuthStore((state) => state.accessToken);
  const memberId = accessToken ? getTokenMemberId(accessToken) : null;

  return (
    <aside className="pt-6">
      <h3 className="mb-1 text-base font-bold">내 평점</h3>
      {!accessToken ? (
        <Link href="/login" className="text-sm text-blue-600 underline">
          로그인하고 평점 남기기
        </Link>
      ) : memberId === null ? (
        <p role="alert" className="text-sm text-red-600">
          로그인 정보를 확인할 수 없어요. 다시 로그인해 주세요.
        </p>
      ) : (
        <MovieRatingForm key={`${memberId}:${movieId}`} memberId={memberId} movieId={movieId} />
      )}
    </aside>
  );
}

function MovieRatingForm({ memberId, movieId }: { memberId: number; movieId: number }) {
  const queryClient = useQueryClient();
  const queryKey = ["ratings", "member", memberId] as const;
  const ratingsQuery = useQuery({
    queryKey,
    queryFn: ({ signal }) => getMemberRatings(memberId, signal),
    retry: false,
  });
  const rating = ratingsQuery.data?.find((item) => item.movieId === movieId);
  const [draftScore, setDraftScore] = useState<number | null>(null);
  const [draftComment, setDraftComment] = useState<string | null>(null);
  const score = draftScore ?? rating?.score ?? 0;
  const comment = draftComment ?? rating?.comment ?? "";

  async function applyRating(saved: Rating | null) {
    await queryClient.cancelQueries({ queryKey, exact: true });
    queryClient.setQueryData<Rating[]>(queryKey, (ratings) => {
      if (!ratings) return undefined;
      const otherRatings = ratings.filter((item) => item.movieId !== movieId);
      return saved ? [saved, ...otherRatings] : otherRatings;
    });
    setDraftScore(null);
    setDraftComment(null);
    await queryClient.invalidateQueries({ queryKey, exact: true });
  }

  const save = useMutation({
    mutationFn: (input: RatingInput) =>
      rating ? updateRating(rating.ratingId, input) : createRating(movieId, input),
    onSuccess: applyRating,
    onError: () => queryClient.invalidateQueries({ queryKey, exact: true }),
  });
  const remove = useMutation({
    mutationFn: deleteRating,
    onSuccess: () => {
      save.reset();
      return applyRating(null);
    },
    onError: () => queryClient.invalidateQueries({ queryKey, exact: true }),
  });
  const busy = save.isPending || remove.isPending;

  if (ratingsQuery.isPending) {
    return <p role="status" className="text-sm text-gray-500">평점을 불러오는 중이에요.</p>;
  }

  if (!ratingsQuery.data) {
    return (
      <p role="alert" className="text-sm text-red-600">
        평점을 불러오지 못했어요.{" "}
        <button type="button" className="underline" onClick={() => void ratingsQuery.refetch()}>
          다시 시도
        </button>
      </p>
    );
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (busy || score === 0) return;
        remove.reset();
        save.mutate({ score, comment: comment.trim() || undefined });
      }}
    >
      <fieldset disabled={busy}>
        <legend className="mb-4 text-xs text-[#888]">별점은 필수, 후기는 선택이에요.</legend>
        <div className="mb-4 flex gap-2">
          {scores.map((value) => (
            <label key={value} className="cursor-pointer">
              <input
                type="radio"
                name="movie-rating"
                value={value}
                aria-label={`${value}점`}
                checked={score === value}
                onChange={() => setDraftScore(value)}
                className="peer sr-only"
              />
              <Image width={24} height={24}
                src="/icons/star.svg"
                alt=""
                className={`size-6 rounded-sm peer-focus-visible:outline-2 ${value > score ? "opacity-20" : ""}`}
              />
            </label>
          ))}
        </div>
        <textarea
          aria-label="후기"
          value={comment}
          onChange={(event) => setDraftComment(event.target.value)}
          maxLength={maxCommentLength}
          className="mb-4 h-22.5 w-full resize-none rounded-md border border-gray-200 bg-[#fafafa] p-3 text-[13px] focus:border-[#111] focus:bg-white"
          placeholder="영화를 보고 느낀 점을 남겨보세요."
        />
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={score === 0 || busy}
            className="h-11 flex-1 rounded-md bg-gray-800 text-sm font-semibold text-white disabled:opacity-50"
          >
            {save.isPending ? "저장 중" : rating ? "평점 수정" : "평점 저장"}
          </button>
          {rating && (
            <button
              type="button"
              className="rounded-md border border-gray-200 px-4 text-sm font-semibold text-red-600"
              onClick={() => {
                save.reset();
                remove.mutate(rating.ratingId);
              }}
            >
              {remove.isPending ? "삭제 중" : "삭제"}
            </button>
          )}
        </div>
      </fieldset>
      {(save.isError || remove.isError) && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {save.isError ? "평점을 저장하지 못했어요." : "평점을 삭제하지 못했어요."} 다시 시도해 주세요.
        </p>
      )}
    </form>
  );
}
