export default function RankingsLoading() {
  return (
    <main className="w-full bg-light-surface text-deep-ink">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-7 sm:px-6 lg:px-8">
        <div className="h-9 w-64 animate-pulse rounded-[6px] bg-soft-neutral" />

        <div className="flex gap-1">
          <div className="h-10 w-32 animate-pulse rounded-[6px] bg-soft-neutral" />
          <div className="h-10 w-32 animate-pulse rounded-[6px] bg-soft-neutral" />
        </div>

        <div className="flex flex-wrap gap-2.5">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-10 w-40 animate-pulse rounded-[6px] bg-soft-neutral"
            />
          ))}
        </div>

        <div className="overflow-hidden rounded-[4px] border border-soft-neutral bg-background">
          <div className="h-11 w-full animate-pulse bg-deep-ink/80" />
          {Array.from({ length: 7 }).map((_, index) => (
            <div
              key={index}
              className="h-12 w-full animate-pulse border-b border-soft-neutral bg-soft-neutral/40"
            />
          ))}
        </div>
      </div>
    </main>
  );
}
