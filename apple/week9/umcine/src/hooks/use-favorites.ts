import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getFavorites, getFavoriteStatus, updateFavorite } from "@/api/favorites/favorites";
import { useAuthStore } from "@/stores/auth-store";

export const favoritesQueryKey = ["favorites"] as const;

export function useFavoritesQuery() {
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery({
    queryKey: [...favoritesQueryKey, "list"],
    queryFn: ({ signal }) => getFavorites(signal),
    enabled: Boolean(accessToken),
    retry: false,
  });
}

export function useFavoriteStatusQuery(movieId: number) {
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery({
    queryKey: [...favoritesQueryKey, "status", movieId],
    queryFn: ({ signal }) => getFavoriteStatus(movieId, signal),
    enabled: Boolean(accessToken),
    retry: false,
  });
}

export function useFavoriteMutation(movieId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (isFavorite: boolean) => updateFavorite(movieId, isFavorite),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: favoritesQueryKey }),
  });
}
