import { MovieDetailPage } from "../../../screens/movies/movie-detail-page";

interface MovieDetailRouteProps {
  params: Promise<{
    movieId: string;
  }>;
}

export default async function MovieDetailRoute({
  params,
}: MovieDetailRouteProps) {
  const { movieId } = await params;

  return <MovieDetailPage movieIdParam={movieId} />;
}