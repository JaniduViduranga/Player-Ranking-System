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
      <section className="relative mx-auto w-full max-w-[1440px] overflow-hidden bg-light-surface">
        <div className="relative min-h-[460px] w-full sm:min-h-[540px] lg:min-h-[626px]">
          <Image
            src="/images/about-squad-photo.png"
            alt="Sabaragamuwa University carrom squad"
            fill
            sizes="(min-width: 1440px) 1440px, 100vw"
            className="object-cover object-top"
            priority
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent from-[17%] to-light-surface"
          />

          <div className="relative z-10 flex min-h-[460px] flex-col justify-end px-4 pb-8 pt-64 sm:min-h-[540px] sm:px-8 sm:pb-10 lg:min-h-[626px] lg:px-16 lg:pb-10">
            <div className="flex flex-col gap-4">
              <h1 className="font-display text-3xl font-bold leading-tight tracking-[0.03em] text-primary-navy uppercase sm:text-[40px] sm:leading-[42px]">
                One Squad. Two Divisions.
              </h1>
              <p className="font-label text-base font-normal leading-6 text-deep-ink">
                The Men&apos;s and Women&apos;s university carrom teams share a
                commitment to disciplined practice, fair competition and
                representing the university at the Inter-University Games.
              </p>
              <p className="font-label text-base font-normal leading-6 text-deep-ink">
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
        className="mx-auto w-full max-w-[1440px] px-4 py-10 sm:px-8 lg:px-16 lg:py-12"
      >
        <div className="flex flex-col gap-7 rounded-[8px] bg-gradient-to-b from-brand-blue to-deep-ink p-6 text-light-surface sm:p-8">
          <div className="flex flex-col gap-3">
            <h2
              id="open-trials-heading"
              className="font-display text-3xl font-normal leading-tight tracking-[0.03em] uppercase sm:text-[40px] sm:leading-12"
            >
              How to Join Open Trials
            </h2>
            <p className="font-label text-base font-normal leading-6">
              Take the next step from practice to competition.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
            <div className="flex flex-col gap-4">
              <p className="font-label text-xs font-bold leading-4 text-muted-slate uppercase">
                Draft Guidance · Confirm Trial Details
              </p>
              <ol className="flex flex-col gap-4">
                {TRIAL_STEPS.map((item) => (
                  <li key={item.step} className="flex items-start gap-4">
                    <span className="font-label text-sm font-bold leading-5 tracking-[0.04em] uppercase whitespace-nowrap">
                      {item.step}
                    </span>
                    <span className="font-label text-base font-normal leading-6">
                      {item.description}
                    </span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-2 border-b border-muted-slate pb-4">
                <p className="font-label text-xs font-bold leading-4 text-muted-slate uppercase">
                  Official WhatsApp Group
                </p>
                <p className="font-label text-base font-normal leading-6 text-light-surface">
                  [Official squad email to be provided]
                </p>
              </div>

              <div className="flex flex-col gap-2 border-b border-muted-slate pb-4">
                <p className="font-label text-xs font-bold leading-4 text-muted-slate uppercase">
                  Practice Desk
                </p>
                <div className="font-label text-base font-normal leading-6 text-light-surface">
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
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-7 px-4 py-10 sm:px-8 lg:px-16">
          <h2
            id="achievements-heading"
            className="font-display text-2xl font-normal leading-9 tracking-[0.03em] text-deep-ink uppercase sm:text-[28px]"
          >
            Recent Achievements &amp; Milestones
          </h2>

          <div className="flex flex-col gap-4">
            {MILESTONES.map((milestone) => (
              <article
                key={milestone.year}
                className="flex flex-col gap-4 rounded-[6px] bg-light-surface px-6 py-5 sm:flex-row sm:items-start sm:gap-6"
              >
                <div className="flex items-center gap-4 sm:gap-6">
                  <span className="font-display text-2xl font-normal leading-9 tracking-[0.03em] text-muted-slate uppercase sm:text-[28px]">
                    {milestone.year}
                  </span>
                  <Image
                    src="/images/timeline-marker.svg"
                    alt=""
                    width={16}
                    height={36}
                    className="h-9 w-4 shrink-0"
                  />
                </div>

                <div className="flex flex-col gap-2 text-deep-ink">
                  <h3 className="font-display text-xl font-normal leading-7 tracking-[0.03em] uppercase">
                    {milestone.title}
                  </h3>
                  <p className="font-label text-base font-normal leading-6">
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
