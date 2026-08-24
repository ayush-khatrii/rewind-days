import { NextRequest, NextResponse } from "next/server";
import { getTmdbJson } from "@/lib/tmdb";
const allowedFilters = new Set([
  "certification", "certification.gte", "certification.lte", "certification_country",
  "include_adult", "include_video", "language", "page", "primary_release_year",
  "primary_release_date.gte", "primary_release_date.lte", "region", "release_date.gte",
  "release_date.lte", "sort_by", "vote_average.gte", "vote_average.lte", "vote_count.gte",
  "vote_count.lte", "watch_region", "with_cast", "with_companies", "with_crew",
  "with_genres", "with_keywords", "with_origin_country", "with_original_language",
  "with_people", "with_release_type", "with_runtime.gte", "with_runtime.lte",
  "with_watch_monetization_types", "with_watch_providers", "without_companies",
  "without_genres", "without_keywords", "without_watch_providers", "year",
]);
const samples = [
  ["Kabhi Khushi Kabhie Gham", null, 7.7],
  ["Devdas", null, 7.5],
  ["Saathiya", null, 6.4],
  ["Hum Tumhare Hain Sanam", null, 5.3],
  ["Raaz", null, 6.0],
  ["Company", null, 6.8],
  ["Kaante", null, 6.4],
  ["Awara Paagal Deewana", null, 6.3],
].map(([title, poster_path, vote_average], index) => ({
  id: 9900 + index,
  title,
  poster_path,
  vote_average,
  release_date: "2002-01-01",
}));
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const year = searchParams.get("year") || "2002";
  const language = "en-US";
  const originalLanguage = "hi";
  const region = "IN";
  const page = Number(searchParams.get("page") || "1");
  if (!/^\d{4}$/.test(year) || !/^[a-z]{2}$/.test(originalLanguage))
    return NextResponse.json({ error: "Invalid filters" }, { status: 400 });
  if (!Number.isInteger(page) || page < 1 || page > 500)
    return NextResponse.json({ error: "Invalid page" }, { status: 400 });
  const token =
    process.env.TMDB_API_ACCESS_TOKEN || process.env.TMDB_READ_ACCESS_TOKEN;
  if (!token)
    return NextResponse.json({
      results: page === 1 ? samples : [],
      page,
      total_pages: 1,
      source: "sample",
    });
  const params = new URLSearchParams();
  for (const [key, value] of searchParams.entries()) {
    if (allowedFilters.has(key) && value) params.set(key, value);
  }
  if (!params.has("include_adult")) params.set("include_adult", "false");
  if (!params.has("include_video")) params.set("include_video", "false");
  params.set("language", language);
  if (!params.has("primary_release_year")) params.set("primary_release_year", year);
  params.set("region", region);
  if (!params.has("sort_by")) params.set("sort_by", "popularity.desc");
  params.set("with_original_language", originalLanguage);
  params.set("page", String(page));
  try {
    const response = await getTmdbJson<{ results: unknown[]; page: number; total_pages: number }>(
      `https://api.themoviedb.org/3/discover/movie?${params}`,
      token,
    );
    if (!response.ok)
      return NextResponse.json(
        { error: "TMDB request failed" },
        { status: response.status },
      );
    const data = response.data;
    return NextResponse.json({
      results: data.results,
      page: data.page,
      total_pages: data.total_pages,
      source: "tmdb",
    });
  } catch {
    return NextResponse.json(
      { error: "TMDB is temporarily unavailable. Please try again shortly." },
      { status: 502 },
    );
  }
}
