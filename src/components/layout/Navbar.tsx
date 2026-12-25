"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, User, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
  matchPrefix?: string;
}

export interface NavbarProps {
  isAuthenticated?: boolean;
  isAdmin?: boolean;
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

export function Navbar({
  isAuthenticated = false,
  isAdmin = false,
}: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");

  const handleSignOut = async () => {
    setIsSigningOut(true);
    setIsMenuOpen(false);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.push("/");
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  };

  const navItems: readonly NavItem[] = isAdmin
    ? [...NAV_ITEMS, { label: "Admin", href: "/admin" }]
    : NAV_ITEMS;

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
            <button
              type="button"
              onClick={handleSignOut}
              disabled={isSigningOut}
              className="inline-flex cursor-pointer items-center justify-center rounded-[4px] bg-gradient-to-t from-muted-slate to-soft-neutral px-4 py-2 font-label text-xs font-bold leading-4 tracking-[0.04em] text-deep-ink uppercase whitespace-nowrap transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-surface focus-visible:ring-offset-2 focus-visible:ring-offset-deep-ink disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSigningOut ? "Signing out..." : "Sign out"}
            </button>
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
          {navItems.map((item) => {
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

          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <Link
                href="/profile"
                aria-label="Student profile"
                aria-current={pathname === "/profile" ? "page" : undefined}
                title="Student Profile"
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 font-label text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-surface focus-visible:ring-offset-2 focus-visible:ring-offset-deep-ink",
                  pathname === "/profile"
                    ? "border-light-surface bg-light-surface text-deep-ink"
                    : "border-light-surface/30 bg-light-surface/10 text-light-surface hover:bg-light-surface/20"
                )}
              >
                <User className="size-3.5" aria-hidden="true" />
                <span>Profile</span>
              </Link>

              <button
                type="button"
                onClick={handleSignOut}
                disabled={isSigningOut}
                className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-[4px] border border-light-surface/30 bg-light-surface/10 px-3 py-1.5 font-label text-xs font-semibold text-light-surface whitespace-nowrap transition-colors hover:bg-light-surface/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-surface focus-visible:ring-offset-2 focus-visible:ring-offset-deep-ink disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSigningOut ? "Signing out..." : "Sign out"}
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              aria-current={pathname === "/login" ? "page" : undefined}
              className="inline-flex shrink-0 items-center justify-center rounded-[4px] bg-gradient-to-t from-muted-slate to-soft-neutral px-3.5 py-1.5 font-label text-xs font-bold leading-4 tracking-[0.04em] text-deep-ink uppercase whitespace-nowrap transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-surface focus-visible:ring-offset-2 focus-visible:ring-offset-deep-ink"
            >
              Sign in
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          {isAuthenticated ? (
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
          ) : (
            <Link
              href="/login"
              onClick={() => setIsMenuOpen(false)}
              className="inline-flex shrink-0 items-center justify-center rounded-[4px] bg-gradient-to-t from-muted-slate to-soft-neutral px-3 py-1.5 font-label text-xs font-bold leading-4 tracking-[0.04em] text-deep-ink uppercase whitespace-nowrap transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-surface focus-visible:ring-offset-2 focus-visible:ring-offset-deep-ink"
            >
              Sign in
            </Link>
          )}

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
            {navItems.map((item) => {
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

            {isAuthenticated && (
              <>
                <li>
                  <Link
                    href="/profile"
                    aria-current={pathname === "/profile" ? "page" : undefined}
                    onClick={() => setIsMenuOpen(false)}
                    className={cn(
                      "block border-l-4 px-3 py-2.5 font-label text-sm font-bold leading-5 tracking-[0.04em] text-light-surface uppercase transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-surface focus-visible:ring-inset",
                      pathname === "/profile"
                        ? "border-light-surface bg-light-surface/10"
                        : "border-transparent"
                    )}
                  >
                    Profile
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    disabled={isSigningOut}
                    className="block w-full cursor-pointer border-l-4 border-transparent px-3 py-2.5 text-left font-label text-sm font-bold leading-5 tracking-[0.04em] text-light-surface uppercase transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-surface focus-visible:ring-inset disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSigningOut ? "Signing out..." : "Sign out"}
                  </button>
                </li>
              </>
            )}
          </ul>
        </nav>
      )}
    </header>
  );
}
