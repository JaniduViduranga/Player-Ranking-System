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

// Static placeholder figures for squad counts until home stats query is wired.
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
];

// Matches AGENTS.md §6 & FR-4.10: missed weekly matches are ignored (no Absent tile).
const POINT_AWARDS: readonly PointAward[] = [
  { label: "Win = +3 PTS" },
  { label: "Draw = +2 PTS" },
  { label: "Loss = +1 PT", spanFull: true },
];

export interface HomeNoticeData {
  sessionAt: string;
  venue: string;
  tournamentDate: string | null;
}

interface HomePageProps {
  notice?: HomeNoticeData;
}

function formatTournamentCaption(isoDate: string): string {
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  return `Target: ${parts[2]}/${parts[1]}/${parts[0]}`;
}

function getCountdownDays(isoDate: string | null): string {
  if (!isoDate) return "365";
  const target = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(target.getTime())) return "365";
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.ceil(
    (target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );
  return String(Math.max(0, diffDays));
}

export function HomePage({
  notice = {
    sessionAt: "Saturday, 9:00 AM",
    venue: "Carrom Room",
    tournamentDate: null,
  },
}: HomePageProps) {
  const squadStats: readonly SquadStat[] = [
    ...SQUAD_STATS,
    {
      label: "Inter-University Games Countdown",
      value: getCountdownDays(notice.tournamentDate),
      caption: notice.tournamentDate
        ? formatTournamentCaption(notice.tournamentDate)
        : "Date not provided",
    },
  ];
  return (
    <main className="w-full bg-light-surface text-deep-ink">
      {/* Hero section */}
      <section className="relative w-full overflow-hidden bg-light-surface lg:min-h-[460px]">
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-7 sm:px-6 sm:py-10 lg:px-8 lg:py-16">
          <div className="flex flex-col items-start gap-3 sm:gap-4 lg:max-w-[650px]">
            <span className="border border-muted-slate px-2.5 py-1.5 font-label text-[11px] font-bold leading-4 text-deep-ink uppercase whitespace-nowrap">
              Team Carrom
            </span>

            <h1 className="font-display text-2xl font-bold leading-tight text-deep-ink uppercase sm:text-3xl lg:text-[34px] lg:leading-[42px]">
              University Carrom Squad Official Rankings &amp; Live Scoreboard
            </h1>

            <p className="max-w-[540px] font-label text-sm font-normal leading-6 text-deep-ink sm:text-[15px]">
              One squad. Every point. Follow the official rankings and take every
              match to the live ICF scoreboard.
            </p>

            <div className="mt-1 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
              <Link
                href="/rankings"
                className="inline-flex min-h-11 w-full items-center justify-center rounded-[4px] bg-gradient-to-b from-brand-blue to-deep-ink px-5 py-2.5 font-label text-xs font-bold leading-5 tracking-[0.04em] text-light-surface uppercase whitespace-nowrap transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface sm:w-auto sm:text-[13px]"
              >
                View Squad Rankings
              </Link>
              <Link
                href="/scoreboard/simple"
                className="inline-flex min-h-11 w-full items-center justify-center rounded-[4px] border border-primary-navy bg-light-surface px-5 py-2.5 font-label text-xs font-bold leading-5 tracking-[0.04em] text-primary-navy uppercase whitespace-nowrap transition-colors hover:bg-soft-neutral/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-navy focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface sm:w-auto sm:text-[13px]"
              >
                Launch Live Scoreboard
              </Link>
            </div>
          </div>
        </div>

        <div className="absolute inset-0 h-full w-full lg:inset-y-0 lg:left-auto lg:right-0 lg:w-[55%]">
          <Image
            src="/images/hero-carrom-board.png"
            alt="Carrom board during a match"
            fill
            sizes="(min-width: 1024px) 55vw, 100vw"
            className="object-cover object-bottom opacity-25 lg:opacity-100"
            priority
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 hidden w-2/5 bg-gradient-to-r from-light-surface via-light-surface/75 to-transparent lg:block"
          />
        </div>
      </section>

      {/* The Squad at a Glance */}
      <section className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 py-4 sm:gap-4 sm:px-6 sm:py-6 lg:px-8">
        <h2 className="font-label text-xs font-bold leading-5 tracking-[0.04em] text-deep-ink uppercase sm:text-[13px]">
          The Squad at a Glance
        </h2>

        <div className="grid grid-cols-3 gap-2.5 sm:gap-4 lg:grid-cols-[minmax(0,360px)_repeat(3,minmax(0,1fr))]">
          <article className="relative col-span-3 flex min-h-[104px] flex-col justify-center gap-1.5 overflow-hidden rounded-[8px] bg-gradient-to-b from-brand-blue to-deep-ink p-4 shadow-sm sm:gap-2 sm:p-5 lg:col-span-1 lg:min-h-[132px]">
            <span
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-1 bg-primary-navy"
            />
            <p className="font-label text-xs font-bold leading-4 tracking-[0.04em] text-light-surface uppercase">
              Next Ranking Match Day:
            </p>
            <p className="font-display text-xl font-normal leading-7 tracking-[0.03em] text-light-surface uppercase sm:text-2xl">
              {notice.sessionAt}
            </p>
            <p className="font-label text-sm font-normal leading-5 text-light-surface">
              {notice.venue}
            </p>
          </article>

          {squadStats.map((stat) => (
            <article
              key={stat.label}
              className="flex min-h-[96px] flex-col justify-center gap-1 overflow-hidden rounded-[8px] bg-gradient-to-t from-muted-slate to-soft-neutral p-3 text-deep-ink sm:min-h-[132px] sm:gap-1.5 sm:px-5 sm:py-4"
            >
              <p className="font-label text-[10px] font-bold leading-3.5 uppercase sm:text-[11px] sm:leading-4">
                {stat.label}
              </p>
              <p className="font-display text-2xl font-normal leading-tight tracking-[0.02em] uppercase tabular-nums sm:text-3xl sm:leading-10 lg:text-4xl">
                {stat.value}
              </p>
              <p className="font-label text-[11px] font-normal leading-3.5 sm:text-xs sm:leading-4 lg:text-[13px]">
                {stat.caption}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Official Match Format */}
      <section className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 pb-6 pt-2 sm:gap-5 sm:px-6 sm:pb-10 sm:pt-4 lg:px-8">
        <div className="flex flex-col gap-1 uppercase sm:gap-1.5">
          <p className="font-label text-xs font-bold leading-4 tracking-[0.04em] text-deep-ink sm:text-[13px]">
            Official Match Format
          </p>
          <h2 className="font-display text-2xl font-normal leading-tight tracking-[0.03em] text-deep-ink sm:text-3xl">
            The Standard Behind Every Point.
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:gap-5 lg:grid-cols-2">
          <article className="flex flex-col justify-between gap-3 rounded-[8px] bg-gradient-to-t from-muted-slate to-soft-neutral p-4 sm:gap-4 sm:p-6 lg:min-h-[240px]">
            <div className="flex flex-col gap-2 uppercase">
              <p className="font-label text-[11px] font-bold leading-4 text-primary-navy">
                01 / Compete
              </p>
              <h3 className="font-display text-xl font-normal leading-7 tracking-[0.03em] text-deep-ink sm:text-2xl">
                Match Standard
              </h3>
            </div>

            <div className="flex items-center gap-3 text-deep-ink uppercase whitespace-nowrap">
              <span className="font-display text-4xl font-normal leading-none tracking-[0.02em]">
                25
              </span>
              <span className="font-label text-xs font-bold leading-4">
                Point Target
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <p className="font-label text-[13px] font-bold leading-5 tracking-[0.04em] text-deep-ink uppercase">
                1 Single Round Match
              </p>
              <p className="font-label text-sm font-normal leading-5 text-deep-ink">
                First to 25 Points, 8 Boards, or 60-Minute Limit.
              </p>
            </div>
          </article>

          <article className="flex flex-col justify-between gap-3 rounded-[8px] bg-gradient-to-t from-muted-slate to-soft-neutral p-4 sm:gap-4 sm:p-6 lg:min-h-[240px]">
            <div className="flex flex-col gap-2 uppercase">
              <p className="font-label text-[11px] font-bold leading-4 text-primary-navy">
                02 / Climb
              </p>
              <h3 className="font-display text-xl font-normal leading-7 tracking-[0.03em] text-deep-ink sm:text-2xl">
                Ranking Points System
              </h3>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:grid-cols-2 sm:gap-2.5">
              {POINT_AWARDS.map((award) => (
                <div
                  key={award.label}
                  className={`flex min-h-12 items-center justify-center rounded-[4px] bg-gradient-to-b from-brand-blue to-deep-ink px-2 text-center font-bebas text-sm font-normal leading-5 tracking-[0.03em] text-light-surface uppercase sm:min-h-14 sm:px-3 sm:text-lg sm:leading-6 ${award.spanFull ? "sm:col-span-2" : ""}`}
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
