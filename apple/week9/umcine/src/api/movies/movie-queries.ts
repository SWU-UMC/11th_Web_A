import ky from "ky";
import type { GetMovieDetailResponse } from "./get-movie-detail";
import type { GetMoviesRequest, GetMoviesResponse } from "./get-movies";
import type { SearchMoviesRequest, SearchMoviesResponse } from "./search-movies";

const movieEndpoint = "/api/movies";

export function getMovies({ page = 1 }: GetMoviesRequest, signal?: AbortSignal) {
  return ky.get(movieEndpoint, { searchParams: { page }, signal }).json<GetMoviesResponse>();
}

export function searchMovies({ query, page = 1 }: SearchMoviesRequest, signal?: AbortSignal) {
  return ky.get(movieEndpoint, { searchParams: { query, page }, signal }).json<SearchMoviesResponse>();
}

export function getMovieDetail(id: number, signal?: AbortSignal) {
  return ky.get(movieEndpoint, { searchParams: { id }, signal }).json<GetMovieDetailResponse>();
}
