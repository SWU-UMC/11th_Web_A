import "server-only";
import ky from "ky";

export function createTmdbClient() {
  const baseUrl = process.env.TMDB_API_BASE_URL;
  const accessToken = process.env.TMDB_ACCESS_TOKEN;

  if (!baseUrl || !accessToken) {
    throw new Error("TMDB 환경 변수가 필요해요.");
  }

  return ky.create({
    baseUrl: baseUrl.replace(/\/+$/, "") + "/",
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}
