"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, User, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
  matchPrefix?: string;
}

const NAV_ITEMS: readonly NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Rankings", href: "/rankings" },
  { label: "Scoreboard", href: "/scoreboard/simple", matchPrefix: "/scoreboard" },
  { label: "About", href: "/about" },
];

const MOBILE_MENU_ID = "mobile-nav-menu";

function isLinkActive(pathname: string, item: NavItem): boolean {
  if (item.href === "/") {
    return pathname === "/";
  }
  const prefix = item.matchPrefix ?? item.href;
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

export function Navbar() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");

  if (isAdminRoute) {
    return (
      <header className="w-full bg-gradient-to-b from-brand-blue to-deep-ink">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex min-w-0 shrink items-center gap-3 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-surface focus-visible:ring-offset-2 focus-visible:ring-offset-deep-ink"
          >
            <Image
              src="/images/sabra-carrom-logo.png"
              alt="Sabra Carrom Portal logo"
              width={36}
              height={36}
              className="size-9 shrink-0 object-contain"
              priority
            />
            <span className="truncate font-display text-sm font-extrabold leading-6 tracking-[0.03em] text-light-surface uppercase sm:text-lg">
              Sabra Carrom Portal
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <span className="hidden rounded-full border border-muted-slate bg-soft-neutral px-3 py-1.5 font-label text-xs font-bold leading-4 tracking-[0.04em] text-deep-ink uppercase whitespace-nowrap sm:inline-flex">
              Admin Dashboard
            </span>
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-[4px] bg-gradient-to-t from-muted-slate to-soft-neutral px-4 py-2 font-label text-xs font-bold leading-4 tracking-[0.04em] text-deep-ink uppercase whitespace-nowrap transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-surface focus-visible:ring-offset-2 focus-visible:ring-offset-deep-ink"
            >
              Logout
            </Link>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="w-full bg-gradient-to-b from-brand-blue to-deep-ink">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          onClick={() => setIsMenuOpen(false)}
          className="flex min-w-0 shrink items-center gap-3 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-surface focus-visible:ring-offset-2 focus-visible:ring-offset-deep-ink"
        >
          <Image
            src="/images/sabra-carrom-logo.png"
            alt="Sabra Carrom Portal logo"
            width={36}
            height={36}
            className="size-9 shrink-0 object-contain"
            priority
          />
          <span className="truncate font-display text-sm font-extrabold leading-6 tracking-[0.03em] text-light-surface uppercase sm:text-lg">
            Sabra Carrom Portal
          </span>
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden flex-1 items-center justify-end gap-6 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = isLinkActive(pathname, item);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "inline-flex shrink-0 flex-col items-start justify-center border-b-2 py-1 font-label text-sm font-medium leading-5 text-light-surface whitespace-nowrap transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-surface focus-visible:ring-offset-2 focus-visible:ring-offset-deep-ink",
                  isActive
                    ? "border-light-surface font-semibold"
                    : "border-transparent text-light-surface/85"
                )}
              >
                {item.label}
              </Link>
            );
          })}

          <Link
            href="/profile"
            aria-label="Student profile"
            aria-current={pathname === "/profile" ? "page" : undefined}
            title="Student Profile"
            className={cn(
              "inline-flex size-9 shrink-0 items-center justify-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-surface focus-visible:ring-offset-2 focus-visible:ring-offset-deep-ink",
              pathname === "/profile"
                ? "border-light-surface bg-light-surface text-deep-ink"
                : "border-light-surface/30 bg-light-surface/10 text-light-surface hover:bg-light-surface/20"
            )}
          >
            <User className="size-4" aria-hidden="true" />
          </Link>
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <Link
            href="/profile"
            aria-label="Student profile"
            aria-current={pathname === "/profile" ? "page" : undefined}
            onClick={() => setIsMenuOpen(false)}
            className={cn(
              "inline-flex size-9 shrink-0 items-center justify-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-surface focus-visible:ring-offset-2 focus-visible:ring-offset-deep-ink",
              pathname === "/profile"
                ? "border-light-surface bg-light-surface text-deep-ink"
                : "border-light-surface/30 bg-light-surface/10 text-light-surface hover:bg-light-surface/20"
            )}
          >
            <User className="size-4" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            aria-expanded={isMenuOpen}
            aria-controls={MOBILE_MENU_ID}
            aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-light-surface transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-surface focus-visible:ring-offset-2 focus-visible:ring-offset-deep-ink"
          >
            {isMenuOpen ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <Menu className="size-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <nav
          id={MOBILE_MENU_ID}
          aria-label="Mobile navigation"
          className="border-t border-light-surface/15 px-4 pb-4 pt-2 sm:px-8 md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = isLinkActive(pathname, item);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => setIsMenuOpen(false)}
                    className={cn(
                      "block border-l-4 px-3 py-2.5 font-label text-sm font-bold leading-5 tracking-[0.04em] text-light-surface uppercase transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-surface focus-visible:ring-inset",
                      isActive
                        ? "border-light-surface bg-light-surface/10"
                        : "border-transparent"
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}
