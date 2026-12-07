import { authApi } from "../auth-api";

interface FavoriteResponse<T> {
  result: T;
}

interface Favorite {
  movieId: number;
}

export async function getFavorites(signal: AbortSignal) {
  const { result } = await authApi
    .get("favorites", { signal })
    .json<FavoriteResponse<Favorite[]>>();
  return result;
}

export async function getFavoriteStatus(movieId: number, signal: AbortSignal) {
  const { result } = await authApi
    .get(`favorites/${movieId}`, { signal })
    .json<FavoriteResponse<{ isFavorite: boolean }>>();
  return result.isFavorite;
}

export async function updateFavorite(movieId: number, isFavorite: boolean) {
  if (isFavorite) {
    await authApi.post("favorites", { json: { movieId }, retry: 0 });
  } else {
    await authApi.delete(`favorites/${movieId}`, { retry: 0 });
  }
}
