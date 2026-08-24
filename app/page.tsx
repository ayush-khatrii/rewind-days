"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import {
  RiArrowRightLine,
  RiMapPin2Line,
  RiPlayCircleLine,
  RiFilmLine,
} from "@remixicon/react";

const currentYear = new Date().getFullYear();
const years = Array.from(
  { length: currentYear - 1950 + 1 },
  (_, index) => currentYear - index,
);

export default function Home() {
  const router = useRouter();
  const [year, setYear] = useState("2002");

  function discover(event: FormEvent) {
    event.preventDefault();
    router.push(
      `/movies?primary_release_year=${year}&region=IN&with_original_language=hi&language=en-US`,
    );
  }

  return (
    <main className="min-h-screen bg-background text-foreground font-sans">
      <section className="relative overflow-hidden">
        {/* Ambient glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 top-20 size-96 rounded-full bg-primary/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-20 bottom-10 size-72 rounded-full bg-amber-500/5 blur-3xl"
        />

        <div className="relative mx-auto max-w-6xl  px-6 py-16 sm:py-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
            {/* Left — Copy */}
            <div>
              <span className="inline-block rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-primary">
                Bollywood, one year at a time
              </span>

              <h1 className=" font-heading text-4xl font-bold tracking-tight sm:text-5xl lg:text-7xl">
                Press play on
                <br />
                <em className="not-italic font-medium text-primary">
                  the years that made you.
                </em>
              </h1>

              <p className="mt-2 max-w-md text-base leading-relaxed text-muted-foreground">
                Find the films that were on every TV, in every theatre queue,
                and woven into the best parts of growing up.
              </p>

              {/* Trust strip */}
              <div className="mt-2 flex items-center gap-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-bold text-foreground">
                    75+
                  </span>
                  <span>Years of cinema</span>
                </div>
                <div className="h-4 w-px bg-border" />
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-bold text-foreground">
                    10K+
                  </span>
                  <span>Films archived</span>
                </div>
              </div>
            </div>

            {/* Right — Form Card */}
            <form
              onSubmit={discover}
              className="rounded-xl border border-border bg-card p-6 shadow-2xl sm:p-8"
            >
              {/* Card header */}
              <div className="mb-6 flex items-center gap-3 border-b border-border pb-5">
                <span className="grid size-10 place-items-center rounded-full bg-primary text-primary-foreground">
                  <RiPlayCircleLine size={20} />
                </span>
                <div>
                  <p className="m-0 font-heading text-lg font-bold">
                    Find a memory
                  </p>
                  <span className="text-xs text-muted-foreground">
                    Choose a year and we&apos;ll take it from there.
                  </span>
                </div>
              </div>

              {/* Year selector */}
              <div className="mb-5">
                <label
                  htmlFor="year"
                  className="mb-2 block text-xs font-semibold text-muted-foreground"
                >
                  Release year
                </label>
                <div className="relative">
                  <select
                    id="year"
                    value={year}
                    onChange={(event) => setYear(event.target.value)}
                    className="h-12 w-full appearance-none rounded-lg border border-border bg-background px-4 pr-10 font-heading text-xl font-bold outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20"
                  >
                    {years.map((item) => (
                      <option value={item} key={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                  <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </span>
                </div>
              </div>

              {/* Language & Region */}
              <div className="mb-6 grid grid-cols-2 gap-4">
                <div>
                  <span className="mb-2 block text-xs font-semibold text-muted-foreground">
                    Language
                  </span>
                  <div className="flex h-10 items-center rounded-lg border border-border bg-background px-3 text-sm font-medium">
                    Hindi
                  </div>
                </div>
                <div>
                  <span className="mb-2 block text-xs font-semibold text-muted-foreground">
                    Region
                  </span>
                  <div className="flex h-10 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-sm font-medium">
                    <RiMapPin2Line
                      size={15}
                      className="text-muted-foreground"
                    />
                    India
                  </div>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Discover films
                <RiArrowRightLine size={18} />
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-6 py-5 text-xs text-muted-foreground sm:flex-row">
          <span>Made for the moments worth replaying.</span>
          <span>India · Hindi cinema</span>
        </div>
      </footer>
    </main>
  );
}
