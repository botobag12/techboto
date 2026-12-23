/**
 * Admin loading skeleton: the shell streams immediately while the
 * dashboard/directory queries run, instead of a blank wait —
 * especially noticeable in dev, where route compilation adds to
 * the first-hit latency. No data is implied by the placeholders.
 * @returns {import("react").JSX.Element}
 */
export default function AdminLoading() {
  return (
    <div aria-busy="true" aria-label="Loading admin">
      <div className="h-7 w-44 animate-pulse rounded bg-line" />
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((index) => (
          <div key={index} className="rounded-lg border border-line bg-white p-5">
            <div className="h-5 w-32 animate-pulse rounded bg-line" />
            <div className="mt-4 space-y-3">
              <div className="h-4 animate-pulse rounded bg-line" />
              <div className="h-4 animate-pulse rounded bg-line" />
              <div className="h-4 w-2/3 animate-pulse rounded bg-line" />
            </div>
          </div>
        ))}
      </div>
      <p className="mt-4 text-sm text-muted">Loading admin data…</p>
    </div>
  );
}
