"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { cn } from "cn";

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
        <div className="mx-auto flex h-22 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-8 lg:px-16">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-3 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-surface focus-visible:ring-offset-2 focus-visible:ring-offset-deep-ink sm:gap-5"
          >
            <Image
              src="/images/sabra-carrom-logo.png"
              alt="Sabra Carrom Portal logo"
              width={40}
              height={40}
              className="size-10 shrink-0 object-contain"
              priority
            />
            <span className="font-display text-base font-extrabold leading-7 tracking-[0.03em] text-light-surface uppercase whitespace-nowrap sm:text-xl">
              Sabra Carrom Portal
            </span>
          </Link>

          <div className="flex items-center gap-3 sm:gap-4">
            <span className="hidden rounded-full border border-muted-slate bg-soft-neutral px-3.5 py-2 font-label text-sm font-bold leading-5 tracking-[0.04em] text-deep-ink uppercase whitespace-nowrap sm:inline-flex">
              Admin Dashboard
            </span>
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-[4px] bg-gradient-to-t from-muted-slate to-soft-neutral px-4.5 py-2.5 font-label text-sm font-bold leading-5 tracking-[0.04em] text-deep-ink uppercase whitespace-nowrap transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-surface focus-visible:ring-offset-2 focus-visible:ring-offset-deep-ink"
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
      <div className="mx-auto flex h-22 max-w-[1440px] items-center justify-between gap-7 px-4 sm:px-8 lg:px-16">
        <Link
          href="/"
          onClick={() => setIsMenuOpen(false)}
          className="flex shrink-0 items-center gap-3 sm:gap-5 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-surface focus-visible:ring-offset-2 focus-visible:ring-offset-deep-ink"
        >
          <Image
            src="/images/sabra-carrom-logo.png"
            alt="Sabra Carrom Portal logo"
            width={40}
            height={40}
            className="size-10 shrink-0 object-contain"
            priority
          />
          <span className="font-display text-base font-extrabold leading-7 tracking-[0.03em] text-light-surface uppercase whitespace-nowrap sm:text-xl">
            Sabra Carrom Portal
          </span>
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden flex-1 items-center justify-end gap-7 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = isLinkActive(pathname, item);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "inline-flex shrink-0 flex-col items-start justify-center border-b-4 pt-1 font-label text-sm font-bold leading-5 tracking-[0.04em] text-light-surface uppercase whitespace-nowrap transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-surface focus-visible:ring-offset-2 focus-visible:ring-offset-deep-ink",
                  isActive ? "border-light-surface" : "border-transparent"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => setIsMenuOpen((prev) => !prev)}
          aria-expanded={isMenuOpen}
          aria-controls={MOBILE_MENU_ID}
          aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-md text-light-surface transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-surface focus-visible:ring-offset-2 focus-visible:ring-offset-deep-ink md:hidden"
        >
          {isMenuOpen ? (
            <X className="size-6" aria-hidden="true" />
          ) : (
            <Menu className="size-6" aria-hidden="true" />
          )}
        </button>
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
