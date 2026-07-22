export default function DashboardOverview() {
  return (
    <div>
      <h1 className="font-display text-2xl">Overview</h1>
      <p className="mt-2 text-paper/60">
        This is the shell. Analytics widgets, the content calendar, and the
        approval queue get built here in the next phase.
      </p>
      <p className="mt-6 text-sm text-paper/40">
        Try the AI employees that are live so far →{" "}
        <a href="/dashboard/trends" className="text-signal">
          /dashboard/trends
        </a>
        ,{" "}
        <a href="/dashboard/scripts" className="text-signal">
          /dashboard/scripts
        </a>
        ,{" "}
        <a href="/dashboard/designer" className="text-signal">
          /dashboard/designer
        </a>
        , and{" "}
        <a href="/dashboard/captions" className="text-signal">
          /dashboard/captions
        </a>
      </p>
    </div>
  );
}
