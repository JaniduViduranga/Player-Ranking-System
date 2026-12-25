import Image from "next/image";

interface TrialStep {
  step: string;
  description: string;
}

interface Milestone {
  year: string;
  title: string;
  description: string;
}

const TRIAL_STEPS: readonly TrialStep[] = [
  {
    step: "01",
    description: "Contact the squad to ask about the next open trials.",
  },
  {
    step: "02",
    description: "Confirm eligibility, trial dates and what to bring.",
  },
  {
    step: "03",
    description: "Attend the confirmed trial session at the Carrom Room",
  },
];

const MILESTONES: readonly Milestone[] = [
  {
    year: "2025",
    title: "Inter-University Games appearance",
    description:
      "Sample milestone. Add the confirmed tournament, division and result.",
  },
  {
    year: "2024",
    title: "Inter-University podium finish",
    description:
      "Sample milestone. Add the confirmed tournament, division and result.",
  },
  {
    year: "2023",
    title: "Championship participation",
    description:
      "Sample milestone. Add the confirmed tournament, division and result.",
  },
];

export function AboutPage() {
  return (
    <main className="w-full bg-light-surface text-deep-ink">
      {/* Hero overview with squad photo */}
      <section className="relative w-full overflow-hidden bg-light-surface">
        <div className="relative min-h-[360px] w-full sm:min-h-[420px] lg:min-h-[460px]">
          <Image
            src="/images/about-squad-photo.png"
            alt="Sabaragamuwa University carrom squad"
            fill
            sizes="100vw"
            className="object-cover object-top"
            priority
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent from-[10%] via-light-surface/75 via-[48%] to-light-surface sm:from-[17%] sm:via-transparent"
          />

          <div className="relative z-10 mx-auto flex min-h-[360px] w-full max-w-7xl flex-col justify-end px-4 pb-6 pt-48 sm:min-h-[420px] sm:px-6 sm:pb-8 lg:min-h-[460px] lg:px-8">
            <div className="flex flex-col gap-3">
              <h1 className="font-display text-2xl font-bold leading-tight tracking-[0.03em] text-primary-navy uppercase sm:text-3xl">
                One Squad. Two Divisions.
              </h1>
              <p className="font-label text-sm font-normal leading-6 text-deep-ink sm:text-[15px]">
                The Men&apos;s and Women&apos;s university carrom teams share a
                commitment to disciplined practice, fair competition and
                representing the university at the Inter-University Games.
              </p>
              <p className="font-label text-sm font-normal leading-6 text-deep-ink sm:text-[15px]">
                Our training culture centres on precision, consistency and
                respect across the board. Focused practice and ranking matches
                help players develop their technique, learn from each other and
                prepare for competition.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Join the squad and contact */}
      <section
        aria-labelledby="open-trials-heading"
        className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10"
      >
        <div className="flex flex-col gap-6 rounded-[8px] bg-gradient-to-b from-brand-blue to-deep-ink p-6 text-light-surface sm:p-7">
          <div className="flex flex-col gap-2">
            <h2
              id="open-trials-heading"
              className="font-display text-2xl font-normal leading-tight tracking-[0.03em] uppercase sm:text-3xl"
            >
              How to Join Open Trials
            </h2>
            <p className="font-label text-sm font-normal leading-6 sm:text-[15px]">
              Take the next step from practice to competition.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-10">
            <div className="flex flex-col gap-3.5">
              <p className="font-label text-[11px] font-bold leading-4 text-muted-slate uppercase">
                Draft Guidance · Confirm Trial Details
              </p>
              <ol className="flex flex-col gap-3">
                {TRIAL_STEPS.map((item) => (
                  <li key={item.step} className="flex items-start gap-3.5">
                    <span className="font-label text-xs font-bold leading-5 tracking-[0.04em] uppercase whitespace-nowrap sm:text-[13px]">
                      {item.step}
                    </span>
                    <span className="font-label text-sm font-normal leading-6 sm:text-[15px]">
                      {item.description}
                    </span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-1.5 border-b border-muted-slate pb-3.5">
                <p className="font-label text-[11px] font-bold leading-4 text-muted-slate uppercase">
                  Official WhatsApp Group
                </p>
                <p className="font-label text-sm font-normal leading-6 text-light-surface sm:text-[15px]">
                  [Official squad email to be provided]
                </p>
              </div>

              <div className="flex flex-col gap-1.5 border-b border-muted-slate pb-3.5">
                <p className="font-label text-[11px] font-bold leading-4 text-muted-slate uppercase">
                  Practice Desk
                </p>
                <div className="font-label text-sm font-normal leading-6 text-light-surface sm:text-[15px]">
                  <p>Carrom Room</p>
                  <p>[Practice desk contact to be provided]</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Recent achievements and milestones */}
      <section
        aria-labelledby="achievements-heading"
        className="w-full bg-gradient-to-t from-muted-slate to-soft-neutral"
      >
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-8 sm:px-6 lg:px-8">
          <h2
            id="achievements-heading"
            className="font-display text-xl font-normal leading-8 tracking-[0.03em] text-deep-ink uppercase sm:text-2xl"
          >
            Recent Achievements &amp; Milestones
          </h2>

          <div className="flex flex-col gap-3.5">
            {MILESTONES.map((milestone) => (
              <article
                key={milestone.year}
                className="flex flex-col gap-3 rounded-[6px] bg-light-surface px-5 py-4 sm:flex-row sm:items-start sm:gap-5"
              >
                <div className="flex items-center gap-4">
                  <span className="font-display text-xl font-normal leading-7 tracking-[0.03em] text-muted-slate uppercase sm:text-2xl">
                    {milestone.year}
                  </span>
                  <Image
                    src="/images/timeline-marker.svg"
                    alt=""
                    width={14}
                    height={32}
                    className="h-8 w-3.5 shrink-0"
                  />
                </div>

                <div className="flex flex-col gap-1 text-deep-ink">
                  <h3 className="font-display text-lg font-normal leading-6 tracking-[0.03em] uppercase">
                    {milestone.title}
                  </h3>
                  <p className="font-label text-sm font-normal leading-5 sm:text-[15px]">
                    {milestone.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
