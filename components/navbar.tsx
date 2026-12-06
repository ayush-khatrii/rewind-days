"use client";

import Link from "next/link";
import { DownloadApp } from "./download-app";
import { usePathname } from "next/navigation";
import { RiMenuLine, RiArrowLeftLine, RiFilmLine } from "@remixicon/react";

export function Navbar() {
  const pathname = usePathname();
  const isMoviesListPage = pathname === "/movies";
  const isMovieDetailPage = pathname.startsWith("/movies/");

  function openFilters() {
    window.dispatchEvent(new CustomEvent("open-filter-sheet"));
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/15 bg-[#11100e]/95 backdrop-blur-md">
      <nav className="mx-auto flex h-20 max-w-5xl items-center justify-between px-4">
        {/* Bold Text Logo with Spaced-Out Characters */}
        <Link
          href="/"
          className="font-heading text-lg font-black  text-[#f7f0e5] transition-colors hover:text-primary sm:text-2xl"
        >
          rewindDays
        </Link>

        {/* Right Side Navigation Actions */}
        <div className="flex items-center gap-3 sm:gap-6">
          <DownloadApp />
          {isMoviesListPage ? (
            <>
              <button
                type="button"
                onClick={openFilters}
                className="inline-flex items-center gap-2 rounded border border-white/15 bg-[#211d18] px-3 py-2 text-xs font-extrabold text-[#f7f0e5] transition hover:border-primary hover:bg-primary hover:text-white"
                aria-label="Open movie filters"
              >
                <RiMenuLine size={16} />
                <span>Filters</span>
              </button>
              <Link
                href="/"
                className="hidden text-xs font-bold text-[#aaa197] transition hover:text-[#f7f0e5] sm:inline-block"
              >
                Start over
              </Link>
            </>
          ) : isMovieDetailPage ? (
            <>
              <Link
                href="/movies"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#f7f0e5] transition hover:text-primary"
              >
                <RiArrowLeftLine size={16} />
                <span>Back to films</span>
              </Link>
            </>
          ) : (
            <Link
              href="/movies"
              className="inline-flex items-center gap-2 rounded bg-primary px-4 py-2 text-xs font-extrabold text-white transition hover:bg-[#d33e2d]"
            >
              <RiFilmLine size={16} />
              <span>Explore films</span>
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
