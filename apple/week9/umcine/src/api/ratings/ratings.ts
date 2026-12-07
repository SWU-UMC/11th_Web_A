import { apiClient } from "../api-client";
import { authApi } from "../auth-api";

export interface RatingInput {
  score: number;
  comment?: string;
}

export interface Rating {
  ratingId: number;
  movieId: number;
  score: number;
  comment: string | null;
}

export function getMemberRatings(memberId: number, signal: AbortSignal) {
  return apiClient.get(`members/${memberId}/ratings`, { signal }).json<Rating[]>();
}

export async function createRating(movieId: number, input: RatingInput) {
  const { result } = await authApi
    .post("ratings", { json: { movieId, ...input }, retry: 0 })
    .json<{ result: Rating }>();
  return result;
}

export async function updateRating(ratingId: number, input: RatingInput) {
  const { result } = await authApi
    .patch(`ratings/${ratingId}`, { json: input, retry: 0 })
    .json<{ result: Rating }>();
  return result;
}

export async function deleteRating(ratingId: number) {
  await authApi.delete(`ratings/${ratingId}`, { retry: 0 });
}
