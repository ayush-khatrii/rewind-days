import { cn } from "@/lib/utils";

export function Pagination({ className, ...props }: React.ComponentProps<"nav">) {
  return <nav aria-label="Movie pages" className={cn("mx-auto mt-12 flex w-[calc(100%_-_2rem)] items-center justify-between border-t border-white/15 pt-6 transition-opacity sm:w-[calc(100%_-_3rem)] sm:max-w-[1200px]", className)} {...props} />;
}

export function PaginationContent({ className, ...props }: React.ComponentProps<"ul">) {
  return <ul className={cn("m-0 flex list-none gap-1.5 p-0", className)} {...props} />;
}

export function PaginationItem(props: React.ComponentProps<"li">) {
  return <li {...props} />;
}

export function PaginationLink({ active, className, ...props }: React.ComponentProps<"button"> & { active?: boolean }) {
  return <button className={cn("grid size-8 place-items-center rounded border border-white/15 bg-transparent text-[13px] font-bold text-[#f7f0e5] transition hover:border-primary hover:bg-primary hover:text-white disabled:cursor-not-allowed disabled:opacity-35 sm:size-9", active && "border-primary bg-primary text-white", className)} aria-current={active ? "page" : undefined} {...props} />;
}
