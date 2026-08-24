"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useMemo, useState } from "react";
import { format, isValid, parseISO } from "date-fns";
import {
  RiArrowLeftSLine,
  RiArrowRightSLine,
  RiCloseLine,
  RiCalendarLine,
  RiHeartLine,
  RiStarFill,
  RiArrowRightSLine as RiArrowRightSLineIcon,
} from "@remixicon/react";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
} from "@/components/ui/pagination";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

type Movie = {
  id: number;
  title: string;
  poster_path: string | null;
  release_date: string;
  vote_average: number;
  overview: string;
};

type MovieResponse = {
  results: Movie[];
  page: number;
  total_pages: number;
  source: "tmdb" | "sample";
};

type FilterValues = Record<string, string>;

type FilterField = {
  key: string;
  label: string;
  example: string;
  type?: "select" | "number" | "date";
};

const filterGroups: { label: string; fields: FilterField[] }[] = [
  {
    label: "Release & region",
    fields: [
      {
        key: "primary_release_year",
        label: "Primary release year",
        example: "Example: 2014",
        type: "number",
      },
      { key: "year", label: "Year", example: "Example: 2014", type: "number" },
      {
        key: "primary_release_date.gte",
        label: "Primary release date from",
        example: "Example: 2014-01-01",
        type: "date",
      },
      {
        key: "primary_release_date.lte",
        label: "Primary release date to",
        example: "Example: 2014-12-31",
        type: "date",
      },
      {
        key: "release_date.gte",
        label: "Release date from",
        example: "Example: 2014-01-01",
        type: "date",
      },
      {
        key: "release_date.lte",
        label: "Release date to",
        example: "Example: 2014-12-31",
        type: "date",
      },
      { key: "certification", label: "Certification", example: "Example: U/A" },
      {
        key: "certification.gte",
        label: "Certification minimum",
        example: "Example: U",
      },
      {
        key: "certification.lte",
        label: "Certification maximum",
        example: "Example: A",
      },
      {
        key: "certification_country",
        label: "Certification country",
        example: "Example: IN",
      },
      {
        key: "with_release_type",
        label: "Release type",
        example: "Example: 2|3",
      },
    ],
  },
  {
    label: "Discovery & ratings",
    fields: [
      {
        key: "include_adult",
        label: "Include adult",
        example: "Example: false",
        type: "select",
      },
      {
        key: "include_video",
        label: "Include video",
        example: "Example: false",
        type: "select",
      },
      {
        key: "sort_by",
        label: "Sort by",
        example: "Example: popularity.desc",
        type: "select",
      },
      {
        key: "vote_average.gte",
        label: "Vote average minimum",
        example: "Example: 7.0",
        type: "number",
      },
      {
        key: "vote_average.lte",
        label: "Vote average maximum",
        example: "Example: 9.0",
        type: "number",
      },
      {
        key: "vote_count.gte",
        label: "Vote count minimum",
        example: "Example: 100",
        type: "number",
      },
      {
        key: "vote_count.lte",
        label: "Vote count maximum",
        example: "Example: 1000",
        type: "number",
      },
    ],
  },
  {
    label: "People & categories",
    fields: [
      { key: "with_cast", label: "With cast", example: "Example: 500" },
      { key: "with_crew", label: "With crew", example: "Example: 500" },
      { key: "with_people", label: "With people", example: "Example: 500|600" },
      {
        key: "with_companies",
        label: "With companies",
        example: "Example: 420",
      },
      {
        key: "without_companies",
        label: "Without companies",
        example: "Example: 420",
      },
      { key: "with_genres", label: "With genres", example: "Example: 35|18" },
      {
        key: "without_genres",
        label: "Without genres",
        example: "Example: 27",
      },
      {
        key: "with_keywords",
        label: "With keywords",
        example: "Example: 9715",
      },
      {
        key: "without_keywords",
        label: "Without keywords",
        example: "Example: 9715",
      },
      {
        key: "with_origin_country",
        label: "Origin country",
        example: "Example: IN",
      },
    ],
  },
  {
    label: "Runtime & watch",
    fields: [
      {
        key: "with_runtime.gte",
        label: "Runtime minimum",
        example: "Example: 90",
        type: "number",
      },
      {
        key: "with_runtime.lte",
        label: "Runtime maximum",
        example: "Example: 180",
        type: "number",
      },
      { key: "watch_region", label: "Watch region", example: "Example: IN" },
      {
        key: "with_watch_monetization_types",
        label: "Watch monetization",
        example: "Example: flatrate|rent",
      },
      {
        key: "with_watch_providers",
        label: "Watch providers",
        example: "Example: 8|119",
      },
      {
        key: "without_watch_providers",
        label: "Without watch providers",
        example: "Example: 8",
      },
    ],
  },
];

const sortOptions = [
  "popularity.desc",
  "popularity.asc",
  "primary_release_date.desc",
  "primary_release_date.asc",
  "vote_average.desc",
  "vote_average.asc",
  "vote_count.desc",
  "vote_count.asc",
  "revenue.desc",
  "revenue.asc",
  "title.asc",
  "title.desc",
  "original_title.asc",
  "original_title.desc",
];

const filterKeys = new Set(
  filterGroups.flatMap((group) => group.fields.map((field) => field.key)),
);

const fieldClass = "block min-w-0";
const fieldLabelClass = "mb-1 block text-xs font-bold text-[#e5ddd2]";
const fieldControlClass =
  "h-8 w-full rounded border border-border bg-input px-2 text-xs text-foreground outline-primary";
const eyebrowClass =
  "text-xs font-extrabold uppercase tracking-widest text-primary";
const iconButtonClass =
  "grid size-9 place-items-center rounded border border-white/15 bg-[#211d18] text-[#f7f0e5] transition hover:border-primary hover:bg-primary hover:text-white";

function filtersFromSearchParams(searchParams: URLSearchParams): FilterValues {
  const filters: FilterValues = {
    primary_release_year:
      searchParams.get("primary_release_year") ||
      searchParams.get("year") ||
      "2002",
    region: "IN",
    with_original_language: "hi",
    language: "en-US",
    include_adult: searchParams.get("include_adult") || "false",
    include_video: searchParams.get("include_video") || "false",
    sort_by: searchParams.get("sort_by") || "popularity.desc",
  };
  for (const key of filterKeys) {
    const value = searchParams.get(key);
    if (value !== null) filters[key] = value;
  }
  return filters;
}

function FilterFieldInput({
  field,
  value,
  onChange,
}: {
  field: FilterField;
  value: string;
  onChange: (value: string) => void;
}) {
  if (field.key === "sort_by")
    return (
      <label className={fieldClass}>
        <span className={fieldLabelClass}>{field.label}</span>
        <select
          className={fieldControlClass}
          value={value || "popularity.desc"}
          onChange={(event) => onChange(event.target.value)}
        >
          {sortOptions.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
        <small className="mt-1 block text-[10px] text-[#91877c]">
          {field.example}
        </small>
      </label>
    );

  if (field.type === "select")
    return (
      <label className={fieldClass}>
        <span className={fieldLabelClass}>{field.label}</span>
        <select
          className={fieldControlClass}
          value={value || "false"}
          onChange={(event) => onChange(event.target.value)}
        >
          <option value="false">false</option>
          <option value="true">true</option>
        </select>
        <small className="mt-1 block text-[10px] text-[#91877c]">
          {field.example}
        </small>
      </label>
    );

  if (field.type === "date") {
    const parsedDate = value ? parseISO(value) : undefined;
    const selectedDate =
      parsedDate && isValid(parsedDate) ? parsedDate : undefined;
    return (
      <label className={fieldClass}>
        <span className={fieldLabelClass}>{field.label}</span>
        <Popover>
          <PopoverTrigger asChild>
            <button
              type="button"
              className="flex h-8 w-full items-center gap-2 rounded border border-border bg-input px-2 text-left text-xs text-foreground outline-primary hover:border-primary"
            >
              <RiCalendarLine size={14} />
              {selectedDate
                ? format(selectedDate, "yyyy-MM-dd")
                : "Pick a date"}
            </button>
          </PopoverTrigger>
          <PopoverContent
            className="z-50 w-auto border-border bg-[#211c17] p-2 text-foreground shadow-2xl"
            align="start"
          >
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={(date) =>
                onChange(date ? format(date, "yyyy-MM-dd") : "")
              }
              defaultMonth={selectedDate}
              className="bg-transparent text-foreground"
            />
          </PopoverContent>
        </Popover>
        <small className="mt-1 block text-[10px] text-[#91877c]">
          {field.example}
        </small>
      </label>
    );
  }

  return (
    <label className={fieldClass}>
      <span className={fieldLabelClass}>{field.label}</span>
      <input
        className={fieldControlClass}
        type={field.type || "text"}
        value={value || ""}
        placeholder={field.example.replace("Example: ", "")}
        onChange={(event) => onChange(event.target.value)}
      />
      <small className="mt-1 block text-[10px] text-[#91877c]">
        {field.example}
      </small>
    </label>
  );
}

function FilterSheet({
  open,
  values,
  onSave,
  onClose,
}: {
  open: boolean;
  values: FilterValues;
  onSave: (values: FilterValues) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState(values);
  const [openGroup, setOpenGroup] = useState("Release & region");

  useEffect(() => {
    if (open) setDraft(values);
  }, [open, values]);

  function submit(event: FormEvent) {
    event.preventDefault();
    onSave(
      Object.fromEntries(
        Object.entries(draft).filter(([, value]) => value !== ""),
      ),
    );
  }

  if (!open) return null;

  return (
    <>
      <button
        aria-label="Close filters"
        className="fixed inset-0 z-40 bg-black/60"
        onClick={onClose}
      />
      <aside className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-[#4c4238] bg-[#191613] shadow-2xl">
        <form onSubmit={submit} className="flex h-full flex-col">
          <header className="flex items-center justify-between border-b border-white/15 px-5 py-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-widest text-primary">
                Discover movies
              </p>
              <h2 className="font-heading text-xl font-bold tracking-tight sm:text-2xl">
                Fine tune your reel
              </h2>
            </div>
            <button
              type="button"
              className={iconButtonClass}
              aria-label="Close filters"
              onClick={onClose}
            >
              <RiCloseLine size={19} />
            </button>
          </header>

          <div className="flex-1 overflow-y-auto px-5 py-4">
            {filterGroups.map((group) => (
              <section className="border-b border-white/15 py-3" key={group.label}>
                <button
                  type="button"
                  className="flex w-full items-center justify-between py-2 text-left text-sm font-bold text-foreground"
                  onClick={() =>
                    setOpenGroup(openGroup === group.label ? "" : group.label)
                  }
                  aria-expanded={openGroup === group.label}
                >
                  {group.label}
                  <span className="text-lg font-normal text-primary">
                    {openGroup === group.label ? "−" : "+"}
                  </span>
                </button>
                {openGroup === group.label && (
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    {group.fields.map((field) => (
                      <FilterFieldInput
                        key={field.key}
                        field={field}
                        value={draft[field.key] || ""}
                        onChange={(value) =>
                          setDraft((old) => ({ ...old, [field.key]: value }))
                        }
                      />
                    ))}
                  </div>
                )}
              </section>
            ))}
          </div>

          <footer className="border-t border-white/15 bg-[#191613] p-4">
            <button
              type="submit"
              className="h-10 w-full rounded bg-primary text-xs font-extrabold text-white transition hover:bg-[#d33e2d]"
            >
              Save to filter results
            </button>
          </footer>
        </form>
      </aside>
    </>
  );
}

function MoviePreview({
  movie,
  onClose,
}: {
  movie: Movie | null;
  onClose: () => void;
}) {
  if (!movie) return null;

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4"
      role="presentation"
      onMouseDown={onClose}
    >
      <section
        className="relative grid w-full max-w-xl grid-cols-1 gap-4 rounded border border-border bg-[#1d1915] p-6 shadow-2xl sm:grid-cols-[160px_1fr]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="movie-preview-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button
          className={`${iconButtonClass} absolute right-3 top-3`}
          onClick={onClose}
          aria-label="Close movie preview"
        >
          <RiCloseLine size={19} />
        </button>

        {movie.poster_path && (
          <img
            src={`https://image.tmdb.org/t/p/w342${movie.poster_path}`}
            className="w-32 aspect-[2/3] rounded object-cover sm:w-40"
            alt=""
          />
        )}
        <div>
          <p className="mb-1 text-xs font-extrabold uppercase tracking-widest text-primary">
            {movie.release_date?.slice(0, 4) || "Release date unknown"}
          </p>
          <h2
            id="movie-preview-title"
            className="mb-2 pr-8 font-heading text-2xl font-semibold leading-tight sm:text-3xl"
          >
            {movie.title}
          </h2>
          <p className="mb-3 flex items-center gap-1 text-xs text-[#e8ad33]">
            <RiStarFill size={14} />{" "}
            {movie.vote_average?.toFixed(1) || "Not rated"}
          </p>
          <p className="mb-4 text-xs leading-relaxed text-[#b9afa4]">
            {movie.overview || "A film waiting for its story to be rediscovered."}
          </p>
          <Link
            href={`/movies/${movie.id}`}
            className="inline-flex items-center gap-1 rounded bg-primary px-3 py-2 text-xs font-extrabold text-white transition hover:bg-[#d33e2d]"
          >
            View more <RiArrowRightSLineIcon size={18} />
          </Link>
        </div>
      </section>
    </div>
  );
}

function MovieResults() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const searchSnapshot = searchParams.toString();
  const initialYear =
    searchParams.get("primary_release_year") || searchParams.get("year") || "2002";
  const [page, setPage] = useState(() => Number(searchParams.get("page") || "1"));
  const [favorites, setFavorites] = useState<number[]>([]);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [filters, setFilters] = useState<FilterValues>(() =>
    filtersFromSearchParams(searchParams),
  );

  useEffect(() => {
    function handleOpenFilters() {
      setSheetOpen(true);
    }
    window.addEventListener("open-filter-sheet", handleOpenFilters);
    return () => window.removeEventListener("open-filter-sheet", handleOpenFilters);
  }, []);

  useEffect(() => {
    const nextSearchParams = new URLSearchParams(searchSnapshot);
    const nextFilters = filtersFromSearchParams(nextSearchParams);
    setFilters(nextFilters);
    const nextPage = Number(nextSearchParams.get("page") || "1");
    const safePage = Number.isInteger(nextPage) && nextPage > 0 ? nextPage : 1;
    setPage(safePage);
    const canonicalParams = new URLSearchParams(nextFilters);
    canonicalParams.set("page", String(safePage));
    if (canonicalParams.toString() !== searchSnapshot) {
      router.replace(`/movies?${canonicalParams.toString()}`, { scroll: false });
    }
  }, [router, searchSnapshot]);

  const queryString = useMemo(
    () => new URLSearchParams({ ...filters, page: String(page) }).toString(),
    [filters, page],
  );

  const query = useQuery<MovieResponse>({
    queryKey: ["movies", queryString],
    queryFn: async () => {
      const response = await fetch(`/api/movies?${queryString}`);
      if (!response.ok) throw new Error();
      return response.json();
    },
  });

  const totalPages = Math.min(query.data?.total_pages || 1, 500);
  const displayYear =
    filters.primary_release_year || filters.year || initialYear;
  const visiblePages = Array.from(
    { length: Math.min(5, totalPages) },
    (_, index) => Math.max(1, Math.min(page - 2, totalPages - 4)) + index,
  );

  function changePage(nextPage: number) {
    setPage(nextPage);
    const nextParams = new URLSearchParams(filters);
    nextParams.set("page", String(nextPage));
    router.replace(`/movies?${nextParams.toString()}`, { scroll: false });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function saveFilters(nextFilters: FilterValues) {
    setFilters(nextFilters);
    setPage(1);
    setSheetOpen(false);
    const nextParams = new URLSearchParams(nextFilters);
    nextParams.set("page", "1");
    router.replace(`/movies?${nextParams.toString()}`, { scroll: false });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <>
      <main className="min-h-screen bg-background pb-16">
        <section className="mx-auto my-8 max-w-5xl px-4 sm:my-12">
          <p className={eyebrowClass}>
            {filters.with_original_language === "hi"
              ? "Hindi cinema"
              : `${(filters.with_original_language || "hi").toUpperCase()} cinema`}{" "}
            · {filters.region || "IN"}
          </p>
          <h1 className="font-heading text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">
            {displayYear}
            <em className="opacity-75"> on the big screen.</em>
          </h1>
          <p className="mt-3 text-sm text-[#aaa197] sm:text-base">
            The films that made this year feel like yours.
          </p>
        </section>

        {query.isLoading ? (
          <div className="mx-auto grid max-w-5xl grid-cols-2 gap-4 px-4 sm:grid-cols-4">
            {Array.from({ length: 8 }, (_, i) => (
              <div
                className="aspect-[2/3] animate-pulse rounded bg-[#27221d]"
                key={i}
              />
            ))}
          </div>
        ) : query.isError ? (
          <div className="mx-auto mb-8 max-w-5xl px-4">
            <div className="border-l-4 border-[#e8ad33] bg-[#29231d] p-4 text-xs text-[#d7cec1]">
              Something interrupted the reel. Please try another filter.
            </div>
          </div>
        ) : (
          <>
            {query.data?.source === "sample" && (
              <div className="mx-auto mb-8 max-w-5xl px-4">
                <p className="border-l-4 border-[#e8ad33] bg-[#29231d] p-4 text-xs leading-relaxed text-[#d7cec1]">
                  Showing a preview collection. Add your TMDB token to{" "}
                  <code>.env.local</code> to explore the live catalogue.
                </p>
              </div>
            )}
            <section
              className={`mx-auto grid max-w-5xl grid-cols-2 gap-4 px-4 transition-opacity sm:grid-cols-4 ${
                query.isFetching ? "opacity-60" : ""
              }`}
            >
              {query.data?.results.map((movie) => (
                <article
                  className="group cursor-pointer min-w-0"
                  key={movie.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedMovie(movie)}
                  onKeyDown={(event) =>
                    event.key === "Enter" && setSelectedMovie(movie)
                  }
                >
                  <div className="relative aspect-[2/3] overflow-hidden rounded bg-[#302a23]">
                    {movie.poster_path ? (
                      <img
                        src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                        className="size-full object-cover transition duration-300 group-hover:scale-105"
                        alt={`${movie.title} poster`}
                      />
                    ) : (
                      <div className="flex size-full items-end bg-gradient-to-br from-[#56201d] via-[#ad432c] to-[#d99e2e] p-4 font-heading text-xl font-bold leading-tight text-white">
                        {movie.title}
                      </div>
                    )}
                    <button
                      className={
                        favorites.includes(movie.id)
                          ? "absolute right-2 top-2 z-10 grid size-8 place-items-center rounded-full bg-white text-primary"
                          : "absolute right-2 top-2 z-10 grid size-8 place-items-center rounded-full bg-[#f7f0e5] text-[#2a241e]"
                      }
                      onClick={(event) => {
                        event.stopPropagation();
                        setFavorites((old) =>
                          old.includes(movie.id)
                            ? old.filter((id) => id !== movie.id)
                            : [...old, movie.id],
                        );
                      }}
                      aria-label={`Save ${movie.title}`}
                    >
                      <RiHeartLine size={16} />
                    </button>
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/40 to-transparent" />
                  </div>
                  <div className="pt-3">
                    <h2 className="truncate font-heading text-base font-semibold tracking-tight sm:text-lg">
                      {movie.title}
                    </h2>
                    <div className="mt-1 flex items-center justify-between text-xs text-[#aaa197]">
                      <span>
                        {movie.release_date
                          ? new Date(movie.release_date).getFullYear()
                          : displayYear}
                      </span>
                      <span className="flex items-center gap-1 text-[#e8ad33]">
                        <RiStarFill size={13} />{" "}
                        {movie.vote_average
                          ? movie.vote_average.toFixed(1)
                          : "-"}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </section>
            {totalPages > 1 && (
              <div className="mx-auto mt-10 max-w-5xl px-4 flex flex-col items-center gap-3">
                <Pagination
                  className={query.isFetching ? "opacity-55" : undefined}
                >
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationLink
                        onClick={() => changePage(page - 1)}
                        disabled={page === 1}
                        aria-label="Previous page"
                      >
                        <RiArrowLeftSLine size={19} />
                      </PaginationLink>
                    </PaginationItem>
                    {visiblePages.map((pageNumber) => (
                      <PaginationItem key={pageNumber}>
                        <PaginationLink
                          active={page === pageNumber}
                          onClick={() => changePage(pageNumber)}
                        >
                          {pageNumber}
                        </PaginationLink>
                      </PaginationItem>
                    ))}
                    <PaginationItem>
                      <PaginationLink
                        onClick={() => changePage(page + 1)}
                        disabled={page === totalPages}
                        aria-label="Next page"
                      >
                        <RiArrowRightSLine size={19} />
                      </PaginationLink>
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
                <p className="text-xs text-[#aaa197]">
                  Page {page} of {totalPages}
                </p>
              </div>
            )}
          </>
        )}
      </main>
      <FilterSheet
        open={sheetOpen}
        values={filters}
        onSave={saveFilters}
        onClose={() => setSheetOpen(false)}
      />
      <MoviePreview
        movie={selectedMovie}
        onClose={() => setSelectedMovie(null)}
      />
    </>
  );
}

export default function MoviesPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-background pb-16">
          <div className="mx-auto grid max-w-5xl grid-cols-2 gap-4 px-4 pt-8 sm:grid-cols-4">
            {Array.from({ length: 8 }, (_, i) => (
              <div
                className="aspect-[2/3] animate-pulse rounded bg-[#27221d]"
                key={i}
              />
            ))}
          </div>
        </main>
      }
    >
      <MovieResults />
    </Suspense>
  );
}
