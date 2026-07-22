import Link from "next/link";

const NAV = [
  { label: "Overview", href: "/dashboard" },
  { label: "Trend Research", href: "/dashboard/trends" },
  { label: "Scripts", href: "/dashboard/scripts" },
  { label: "Designer", href: "/dashboard/designer" },
  { label: "Captions", href: "/dashboard/captions" },
  { label: "Content Calendar", href: "/dashboard" },
  { label: "Analytics", href: "/dashboard" },
  { label: "Community", href: "/dashboard" },
  { label: "Monetization", href: "/dashboard" },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <aside className="w-60 shrink-0 border-r border-paper/10 px-4 py-6">
        <div className="mb-8 px-2 font-display text-lg">CreatorOS</div>
        <nav className="flex flex-col gap-1 text-sm">
          {NAV.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="rounded-lg px-3 py-2 text-paper/70 hover:bg-paper/5 hover:text-paper"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>
      <div className="flex-1 px-8 py-6">{children}</div>
    </div>
  );
}
