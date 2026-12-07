import { isHTTPError } from "ky";
import { type NextRequest, NextResponse } from "next/server";
import { getMovieDetail } from "@/api/movies/get-movie-detail";
import { getMovies } from "@/api/movies/get-movies";
import { searchMovies } from "@/api/movies/search-movies";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const id = params.get("id");
  const query = params.get("query")?.trim();
  const page = Number(params.get("page") ?? 1);

  if (id !== null && (!Number.isSafeInteger(Number(id)) || Number(id) < 1)) {
    return NextResponse.json({ message: "올바르지 않은 영화 번호예요." }, { status: 400 });
  }

  if (!Number.isSafeInteger(page) || page < 1 || page > 500) {
    return NextResponse.json({ message: "올바르지 않은 페이지 번호예요." }, { status: 400 });
  }

  try {
    if (id !== null) return NextResponse.json(await getMovieDetail(Number(id)));
    if (query) return NextResponse.json(await searchMovies({ query, page }));
    return NextResponse.json(await getMovies({ page }));
  } catch (error) {
    if (id !== null && isHTTPError(error) && error.response.status === 404) {
      return NextResponse.json({ message: "영화를 찾을 수 없어요." }, { status: 404 });
    }
    return NextResponse.json({ message: "영화 정보를 불러오지 못했어요." }, { status: 502 });
  }
}
