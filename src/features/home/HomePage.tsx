import Image from "next/image";
import Link from "next/link";

interface SquadStat {
  label: string;
  value: string;
  caption: string;
}

interface PointAward {
  label: string;
  spanFull?: boolean;
}

// Static placeholder figures matching the Figma frame until Supabase data is wired.
const SQUAD_STATS: readonly SquadStat[] = [
  {
    label: "Active Squad Players",
    value: "50",
    caption: "Awaiting squad data",
  },
  {
    label: "Ranking Matches Played",
    value: "20",
    caption: "Awaiting match data",
  },
  {
    label: "Inter-University Games Countdown",
    value: "365",
    caption: "Date not provided",
  },
];

// Matches AGENTS.md §6 & FR-4.10: missed weekly matches are ignored (no Absent tile).
const POINT_AWARDS: readonly PointAward[] = [
  { label: "Win = +3 PTS" },
  { label: "Draw = +2 PTS" },
  { label: "Loss = +1 PT", spanFull: true },
];

export function HomePage() {
  return (
    <main className="w-full bg-light-surface text-deep-ink">
      {/* Hero section */}
      <section className="relative mx-auto w-full max-w-[1440px] overflow-hidden bg-light-surface lg:min-h-[543px]">
        <div className="relative z-10 flex flex-col items-start gap-5 px-4 py-12 sm:px-8 lg:max-w-[950px] lg:px-[70px] lg:py-[119px]">
          <span className="border border-muted-slate px-3 py-2 font-label text-xs font-bold leading-4 text-deep-ink uppercase whitespace-nowrap">
            Team Carrom
          </span>

          <h1 className="font-display text-3xl font-bold leading-tight text-deep-ink uppercase sm:text-4xl lg:text-[42px] lg:leading-[54px]">
            University Carrom Squad Official Rankings &amp; Live Scoreboard
          </h1>

          <p className="max-w-[640px] font-label text-base font-normal leading-6 text-deep-ink">
            One squad. Every point. Follow the official rankings and take every
            match to the live ICF scoreboard.
          </p>

          <div className="flex flex-wrap gap-4">
            <Link
              href="/rankings"
              className="inline-flex min-h-14 items-center justify-center rounded-[4px] bg-gradient-to-b from-brand-blue to-deep-ink px-6 py-4 font-label text-sm font-bold leading-5 tracking-[0.04em] text-light-surface uppercase whitespace-nowrap transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface"
            >
              View Squad Rankings
            </Link>
            <Link
              href="/scoreboard/simple"
              className="inline-flex min-h-14 items-center justify-center rounded-[4px] border border-primary-navy bg-light-surface px-6 py-4 font-label text-sm font-bold leading-5 tracking-[0.04em] text-primary-navy uppercase whitespace-nowrap transition-colors hover:bg-soft-neutral/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface"
            >
              Launch Live Scoreboard
            </Link>
          </div>
        </div>

        <div className="relative aspect-[702/543] w-full lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:h-full lg:w-[48.75%] lg:max-w-[702px]">
          <Image
            src="/images/hero-carrom-board.png"
            alt="Carrom board during a match"
            fill
            sizes="(min-width: 1024px) 702px, 100vw"
            className="object-cover object-bottom"
            priority
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 hidden w-1/4 bg-gradient-to-r from-light-surface to-transparent lg:block"
          />
        </div>
      </section>

      {/* The Squad at a Glance */}
      <section className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-4 py-6 sm:px-8 lg:px-16">
        <h2 className="font-label text-sm font-bold leading-5 tracking-[0.04em] text-deep-ink uppercase">
          The Squad at a Glance
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,448px)_repeat(3,minmax(0,1fr))]">
          <article className="relative flex min-h-[164px] flex-col gap-3 overflow-hidden rounded-[8px] bg-gradient-to-b from-brand-blue to-deep-ink p-6 shadow-sm">
            <span
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-1 bg-primary-navy"
            />
            <p className="font-label text-sm font-bold leading-5 tracking-[0.04em] text-light-surface uppercase">
              Next Ranking Match Day:
            </p>
            <p className="font-display text-2xl font-normal leading-9 tracking-[0.03em] text-light-surface uppercase sm:text-[28px]">
              Saturday, 9:00 AM
            </p>
            <p className="font-label text-base font-normal leading-6 text-light-surface">
              Carrom Room
            </p>
          </article>

          {SQUAD_STATS.map((stat) => (
            <article
              key={stat.label}
              className="flex min-h-[164px] flex-col gap-2 overflow-hidden rounded-[8px] bg-gradient-to-t from-muted-slate to-soft-neutral px-5 py-4 text-deep-ink"
            >
              <p className="font-label text-xs font-bold leading-4 uppercase">
                {stat.label}
              </p>
              <p className="font-display text-5xl font-normal leading-14 tracking-[0.02em] uppercase">
                {stat.value}
              </p>
              <p className="font-label text-sm font-normal leading-5">
                {stat.caption}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Official Match Format */}
      <section className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-4 pb-10 pt-[18px] sm:px-8 lg:px-16">
        <div className="flex flex-col gap-2 uppercase">
          <p className="font-label text-sm font-bold leading-5 tracking-[0.04em] text-deep-ink">
            Official Match Format
          </p>
          <h2 className="font-display text-3xl font-normal leading-tight tracking-[0.03em] text-deep-ink sm:text-[40px] sm:leading-12">
            The Standard Behind Every Point.
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <article className="flex min-h-[300px] flex-col gap-5 rounded-[8px] bg-gradient-to-t from-muted-slate to-soft-neutral p-6">
            <div className="flex flex-col gap-3 uppercase">
              <p className="font-label text-xs font-bold leading-4 text-primary-navy">
                01 / Compete
              </p>
              <h3 className="font-display text-[28px] font-normal leading-9 tracking-[0.03em] text-deep-ink">
                Match Standard
              </h3>
            </div>

            <div className="flex items-center gap-3 text-deep-ink uppercase whitespace-nowrap">
              <span className="font-display text-5xl font-normal leading-14 tracking-[0.02em]">
                25
              </span>
              <span className="font-label text-xs font-bold leading-4">
                Point Target
              </span>
            </div>

            <p className="font-label text-sm font-bold leading-5 tracking-[0.04em] text-deep-ink uppercase">
              1 Single Round Match
            </p>

            <p className="font-label text-base font-normal leading-6 text-deep-ink">
              First to 25 Points, 8 Boards, or 60-Minute Limit.
            </p>
          </article>

          <article className="flex min-h-[300px] flex-col gap-5 rounded-[8px] bg-gradient-to-t from-muted-slate to-soft-neutral p-6">
            <div className="flex flex-col gap-3 uppercase">
              <p className="font-label text-xs font-bold leading-4 text-primary-navy">
                02 / Climb
              </p>
              <h3 className="font-display text-[28px] font-normal leading-9 tracking-[0.03em] text-deep-ink">
                Ranking Points System
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {POINT_AWARDS.map((award) => (
                <div
                  key={award.label}
                  className={`flex min-h-[72px] items-center justify-center bg-gradient-to-b from-brand-blue to-deep-ink px-2 font-bebas text-xl font-normal leading-7 tracking-[0.03em] text-light-surface uppercase ${
                    award.spanFull ? "sm:col-span-2" : ""
                  }`}
                >
                  {award.label}
                </div>
              ))}
            </div>
          </article>
        </div>
      </section>
    </main>
  );
}
