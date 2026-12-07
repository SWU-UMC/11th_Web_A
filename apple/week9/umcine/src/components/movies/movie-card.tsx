import Image from "next/image";
import Link from "next/link";
import { ListBookmarkButton } from "../bookmarks/list-bookmark-button";
import type { TmdbMovieListItem } from "../../api/movies/models";
import { getTmdbPosterUrl } from "@/utils/tmdb-image";

// MovieCard 컴포넌트 규칙
interface MovieCardProps {
  movie: TmdbMovieListItem; // 영화 객체
}

// MovieCard 컴포넌트
export default function MovieCard({ movie }: MovieCardProps) {
  const posterUrl = getTmdbPosterUrl(movie.poster_path);

  return (
    <div className="relative">
      <Link
        href={`/movies/${movie.id}`}
        className="flex flex-col no-underline"
      >
        <div className="relative w-full aspect-2/3 rounded-xl overflow-hidden bg-gray-200">
          {posterUrl ? (
            <Image
              fill
              sizes="(max-width: 768px) 33vw, 240px"
              src={posterUrl}
              alt={`${movie.title} 포스터`}
              className="w-full h-full object-cover block"
            />
          ) : null}
        </div>
        <div className="mt-2.5">
          <h3 className="text-sm font-bold text-[#111111] truncate mb-1">
            {movie.title}
          </h3>
          <p className="text-[13px] text-[#888888]">{movie.release_date}</p>
        </div>
      </Link>
      <ListBookmarkButton movieId={movie.id} />
    </div>
  );
}
