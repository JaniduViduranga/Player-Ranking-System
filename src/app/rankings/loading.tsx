export default function RankingsLoading() {
  return (
    <main className="w-full bg-light-surface text-deep-ink">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-4 py-8 sm:px-8 lg:px-16">
        <div className="h-12 w-72 animate-pulse rounded-[6px] bg-soft-neutral" />

        <div className="flex gap-1">
          <div className="h-11 w-36 animate-pulse rounded-[6px] bg-soft-neutral" />
          <div className="h-11 w-36 animate-pulse rounded-[6px] bg-soft-neutral" />
        </div>

        <div className="flex flex-wrap gap-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-11 w-44 animate-pulse rounded-[6px] bg-soft-neutral"
            />
          ))}
        </div>

        <div className="overflow-hidden rounded-[4px] border border-soft-neutral bg-background">
          <div className="h-14 w-full animate-pulse bg-deep-ink/80" />
          {Array.from({ length: 7 }).map((_, index) => (
            <div
              key={index}
              className="h-[72px] w-full animate-pulse border-b border-soft-neutral bg-soft-neutral/40"
            />
          ))}
        </div>
      </div>
    </main>
  );
}
