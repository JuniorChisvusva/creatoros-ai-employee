import Link from "next/link";

const ROSTER = [
  { role: "CEO AI", duty: "Oversees operations, assigns work", shift: "Always on" },
  { role: "Trend Research AI", duty: "Finds what's about to go viral", shift: "Always on" },
  { role: "Caption Writer AI", duty: "Writes the words that stop the scroll", shift: "Always on" },
  { role: "Designer AI", duty: "Builds graphics & carousels", shift: "Always on" },
  { role: "Video Editor AI", duty: "Cuts and edits short-form video", shift: "Always on" },
  { role: "Publisher AI", duty: "Schedules & cross-posts everywhere", shift: "Always on" },
  { role: "Community Manager AI", duty: "Answers comments & DMs", shift: "Always on" },
  { role: "Analytics AI", duty: "Reports what's working", shift: "Always on" },
  { role: "Monetization AI", duty: "Finds the money in your audience", shift: "Always on" },
];

export default function LandingPage() {
  return (
    <main className="min-h-screen">
      {/* Nav */}
      <header className="flex items-center justify-between px-6 py-5 md:px-12">
        <span className="font-display text-lg tracking-tight">CreatorOS</span>
        <nav className="flex items-center gap-6 text-sm text-paper/70">
          <Link href="/login" className="hover:text-paper">Log in</Link>
          <Link
            href="/signup"
            className="rounded-full bg-badge px-4 py-2 text-ink font-medium hover:brightness-95"
          >
            Hire your team
          </Link>
        </nav>
      </header>

      {/* Hero */}
      <section className="px-6 pt-10 pb-16 md:px-12 md:pt-16">
        <div className="max-w-3xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-paper/15 px-3 py-1 text-xs text-paper/60">
            <span className="h-1.5 w-1.5 rounded-full bg-online animate-pulse" />
            9 AI employees clocked in right now
          </div>
          <h1 className="font-display text-4xl leading-tight md:text-6xl">
            You don't need a social team.
            <br />
            You need this <span className="text-badge">roster</span>.
          </h1>
          <p className="mt-6 max-w-xl text-paper/70 md:text-lg">
            CreatorOS AI Employee is a full staff of specialist AI agents —
            researcher, writer, designer, editor, publisher, community
            manager, analyst, and a monetization scout — working your
            accounts 24/7. You approve what goes out. They do the rest.
          </p>
          <div className="mt-8 flex gap-4">
            <Link
              href="/signup"
              className="rounded-full bg-signal px-6 py-3 font-medium hover:brightness-110"
            >
              Start free
            </Link>
            <Link
              href="#roster"
              className="rounded-full border border-paper/20 px-6 py-3 font-medium text-paper/80 hover:border-paper/40"
            >
              Meet the team
            </Link>
          </div>
        </div>
      </section>

      {/* Signature element: the staff roster, styled as ID badges */}
      <section id="roster" className="px-6 pb-24 md:px-12">
        <div className="mb-8 flex items-baseline justify-between">
          <h2 className="font-display text-2xl">Today's roster</h2>
          <span className="font-mono text-xs text-paper/40">STAFF · ALL SHIFTS</span>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ROSTER.map((member, i) => (
            <div
              key={member.role}
              className="group rounded-2xl bg-paper p-5 text-ink shadow-[0_1px_0_rgba(0,0,0,0.04)] transition hover:-translate-y-0.5"
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="font-mono text-[11px] text-ink/40">
                  NO. {String(i + 1).padStart(2, "0")}
                </span>
                <span className="flex items-center gap-1.5 text-[11px] text-ink/50">
                  <span className="h-1.5 w-1.5 rounded-full bg-online" />
                  {member.shift}
                </span>
              </div>
              <h3 className="font-display text-lg">{member.role}</h3>
              <p className="mt-1 text-sm text-ink/60">{member.duty}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 text-xs text-paper/40">
          + Script Writer AI, SEO AI, Marketing Manager AI, and Content
          Strategist AI, working behind the scenes on every plan.
        </p>
      </section>

      <footer className="border-t border-paper/10 px-6 py-8 text-xs text-paper/40 md:px-12">
        © {new Date().getFullYear()} CreatorOS AI Employee. Built to respect
        every platform's policies — nothing publishes without your approval
        unless you turn auto-approve on.
      </footer>
    </main>
  );
}
