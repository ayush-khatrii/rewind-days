"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  RiArrowLeftLine,
  RiCalendarLine,
  RiStarFill,
  RiTimeLine,
} from "@remixicon/react";

type Details = {
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  runtime: number;
  vote_average: number;
  genres: { id: number; name: string }[];
  credits?: { cast?: { id: number; name: string; character: string }[] };
};

const backClass =
  "inline-flex items-center gap-2 text-sm text-[#f7f0e5] transition-colors hover:text-primary";

function DetailContent() {
  const { movieId } = useParams<{ movieId: string }>();
  const query = useQuery<Details>({
    queryKey: ["movie-details", movieId],
    queryFn: async () => {
      const response = await fetch(`/api/movies/${movieId}`);
      if (!response.ok) throw new Error();
      return response.json();
    },
  });

  if (query.isLoading) {
    return (
      <main className="min-h-screen pb-16">
        <div className="mx-auto max-w-5xl px-4 py-8">
          <div className="h-96 w-full animate-pulse rounded-lg bg-[#27221d]" />
        </div>
      </main>
    );
  }

  if (query.isError || !query.data) {
    return (
      <main className="min-h-screen px-4 py-8">
        <div className="mx-auto max-w-5xl px-4">
          <Link href="/movies" className={backClass}>
            <RiArrowLeftLine size={18} />
            Back to films
          </Link>
          <div className="mt-8 border-l-4 border-[#e8ad33] bg-[#29231d] p-4 text-sm text-[#d7cec1]">
            This movie&apos;s details are unavailable right now.
          </div>
        </div>
      </main>
    );
  }

  const movie = query.data;

  return (
    <main className="min-h-screen pb-16 pt-6">
      <div className="mx-auto mb-6 max-w-5xl px-4">
        <Link href="/movies" className={backClass}>
          <RiArrowLeftLine size={18} />
          Back to films
        </Link>
      </div>

      <section className="relative mx-auto max-w-5xl overflow-hidden rounded-lg border border-white/15 bg-[#1b1713]">
        {movie.backdrop_path && (
          <img
            className="absolute inset-0 size-full object-cover opacity-30"
            src={`https://image.tmdb.org/t/p/original${movie.backdrop_path}`}
            alt=""
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#11100ef5] to-[#11100e8a]" />

        <div className="relative z-10 grid grid-cols-1 items-end gap-6 p-6 sm:grid-cols-[200px_1fr] sm:p-10">
          {movie.poster_path && (
            <img
              className="w-36 aspect-[2/3] rounded object-cover shadow-lg sm:w-48"
              src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
              alt={`${movie.title} poster`}
            />
          )}
          <div>
            <p className="mb-2 text-xs font-extrabold uppercase tracking-widest text-primary">
              Movie details
            </p>
            <h1 className="font-heading text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">
              {movie.title}
            </h1>
            <div className="my-4 flex flex-wrap gap-4 text-xs text-[#d7cec2]">
              <span className="flex items-center gap-1.5">
                <RiCalendarLine size={15} />
                {movie.release_date?.slice(0, 4) || "Unknown"}
              </span>
              <span className="flex items-center gap-1.5">
                <RiTimeLine size={15} />
                {movie.runtime ? `${movie.runtime} min` : "Runtime unknown"}
              </span>
              <span className="flex items-center gap-1.5 text-[#e8ad33]">
                <RiStarFill size={15} />
                {movie.vote_average?.toFixed(1) || "Not rated"}
              </span>
            </div>
            <p className="max-w-xl text-sm leading-relaxed text-[#d0c6ba]">
              {movie.overview || "No overview is available for this title."}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {movie.genres?.map((genre) => (
                <span
                  className="rounded border border-[#675b4d] px-2.5 py-1 text-xs text-[#d8cec1]"
                  key={genre.id}
                >
                  {genre.name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {movie.credits?.cast?.length ? (
        <section className="mx-auto mt-10 max-w-5xl px-4">
          <p className="mb-4 text-xs font-extrabold uppercase tracking-widest text-primary">
            Featured cast
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
            {movie.credits.cast.slice(0, 6).map((person) => (
              <div
                className="rounded border border-white/10 bg-[#191613] p-4"
                key={person.id}
              >
                <strong className="block truncate text-sm font-semibold">
                  {person.name}
                </strong>
                <span className="mt-1 block truncate text-xs text-[#978d82]">
                  {person.character || "Cast"}
                </span>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}

export default function MovieDetailPage() {
  return <DetailContent />;
}
