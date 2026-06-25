import Link from "next/link";
import { navLinks } from "@/lib/navigation";

export function NavBar() {
  return (
    <header className="sticky top-0 z-50 border-b border-sky-200/70 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-2.5 rounded-lg outline-offset-4 focus-visible:outline-2 focus-visible:outline-sky-500"
          aria-label="Swachh Hawa — Home"
        >
          <span
            className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-mist-400 to-sky-500 shadow-sm shadow-sky-200"
            aria-hidden
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-5 w-5 text-white"
              stroke="currentColor"
              strokeWidth="1.75"
            >
              <path
                d="M4 12c3-4 6-4 9 0s6 4 9 0"
                strokeLinecap="round"
              />
              <path
                d="M2 16c2.5-3 5-3 7.5 0s5 3 7.5 0"
                strokeLinecap="round"
                opacity="0.7"
              />
            </svg>
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-lg font-semibold tracking-tight text-sky-900 transition-colors group-hover:text-sky-600">
              Swachh Hawa
            </span>
            <span className="hidden text-[10px] font-medium uppercase tracking-widest text-mist-600 sm:block">
              Clean Air Platform
            </span>
          </span>
        </Link>

        <nav
          className="flex flex-1 items-center justify-end gap-0.5 overflow-x-auto sm:gap-1"
          aria-label="Main navigation"
        >
          {navLinks.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="whitespace-nowrap rounded-md px-2.5 py-2 text-sm font-medium text-sky-700 transition-colors hover:bg-sky-50 hover:text-sky-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 sm:px-3"
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
