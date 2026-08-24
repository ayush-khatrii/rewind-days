import { NextRequest, NextResponse } from "next/server";
import { getTmdbJson } from "@/lib/tmdb";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ movieId: string }> },
) {
  const { movieId } = await params;
  if (!/^\d+$/.test(movieId))
    return NextResponse.json({ error: "Invalid movie id" }, { status: 400 });
  const token =
    process.env.TMDB_API_ACCESS_TOKEN || process.env.TMDB_READ_ACCESS_TOKEN;
  if (!token)
    return NextResponse.json(
      { error: "Add a TMDB token to view movie details." },
      { status: 503 },
    );
  const language = new URL(request.url).searchParams.get("language") || "en-US";
  try {
    const response = await getTmdbJson<unknown>(
      `https://api.themoviedb.org/3/movie/${movieId}?language=${encodeURIComponent(language)}&append_to_response=credits`,
      token,
    );
    if (!response.ok)
      return NextResponse.json(
        { error: "TMDB request failed" },
        { status: response.status },
      );
    return NextResponse.json(response.data);
  } catch {
    return NextResponse.json(
      { error: "TMDB is temporarily unavailable. Please try again shortly." },
      { status: 502 },
    );
  }
}
