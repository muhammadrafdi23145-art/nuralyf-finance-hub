import Link from "next/link";
import {
  Calculator,
  FileSpreadsheet,
  Handshake,
  SearchCheck,
  Tag,
  Presentation,
  ArrowRight,
  Sparkles,
} from "lucide-react";

const modules = [
  {
    id: "dcf-model",
    title: "dcf-model",
    subtitle: "Discounted cash-flow value",
    href: "/dcf",
    icon: Calculator,
    status: "Active",
    color: "bg-amber-100 text-amber-800 border-amber-300",
    badge: "bg-lime-500 text-zinc-900",
  },
  {
    id: "3-statements",
    title: "3-statements",
    subtitle: "Full 3-statement model",
    href: "/statements",
    icon: FileSpreadsheet,
    status: "Active",
    color: "bg-sky-100 text-sky-900 border-sky-300",
    badge: "bg-lime-500 text-zinc-900",
  },
  {
    id: "lbo-model",
    title: "lbo-model",
    subtitle: "Leveraged-buyout math",
    href: "/lbo",
    icon: Handshake,
    status: "Active",
    color: "bg-orange-100 text-orange-800 border-orange-300",
    badge: "bg-lime-500 text-zinc-900",
  },
  {
    id: "comps-analysis",
    title: "comps-analysis",
    subtitle: "Comparable-company set",
    href: "/comps",
    icon: SearchCheck,
    status: "Active",
    color: "bg-stone-200 text-stone-800 border-stone-300",
    badge: "bg-lime-500 text-zinc-900",
  },
  {
    id: "pricing",
    title: "pricing",
    subtitle: "Packaging + monetization",
    href: "/pricing",
    icon: Tag,
    status: "Active",
    color: "bg-amber-100 text-amber-800 border-amber-300",
    badge: "bg-lime-500 text-zinc-900",
  },
  {
    id: "pitch-deck",
    title: "pitch-deck",
    subtitle: "Investor narrative & deck",
    href: "/pitch",
    icon: Presentation,
    status: "Active",
    color: "bg-purple-100 text-purple-900 border-purple-300",
    badge: "bg-lime-500 text-zinc-900",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-[#3d1e07] via-[#5c2c0b] to-[#261103] text-amber-50 px-6 py-12">
      <div className="max-w-5xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center gap-6 mb-12">
          <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-lime-400 to-emerald-600 flex items-center justify-center shadow-[0_0_30px_rgba(132,204,22,0.4)] border-2 border-lime-300 shrink-0">
            <Calculator className="w-12 h-12 text-zinc-950" strokeWidth={2.2} />
          </div>
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase bg-zinc-900/70 border border-lime-400/80 text-lime-300 mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              Department 05 / 07
            </span>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white">
              Finance
            </h1>
            <p className="text-amber-100/90 text-lg mt-1">
              Model the numbers before you spend. —{" "}
              <span className="text-lime-300 font-semibold">Nuralyf Group</span>
            </p>
          </div>
        </div>

        {/* 6 Modules Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {modules.map((mod) => {
            const Icon = mod.icon;
            const isActive = mod.status === "Active";

            const CardContent = (
              <div
                className={`group relative rounded-3xl p-6 bg-[#fff3dc] text-zinc-900 border-2 transition-all duration-200 ${
                  isActive
                    ? "border-amber-300 hover:border-lime-400 hover:-translate-y-1 hover:shadow-[0_12px_35px_rgba(251,191,36,0.3)] cursor-pointer"
                    : "border-amber-200/60 opacity-85 cursor-not-allowed"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-16 h-16 rounded-2xl border flex items-center justify-center shrink-0 ${mod.color}`}
                    >
                      <Icon className="w-8 h-8" strokeWidth={2} />
                    </div>
                    <div>
                      <h2 className="text-xl font-extrabold tracking-tight">
                        {mod.title}
                      </h2>
                      <p className="text-sm text-zinc-600 mt-0.5">
                        {mod.subtitle}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wide shrink-0 ${mod.badge}`}
                  >
                    {mod.status}
                  </span>
                </div>

                {isActive && (
                  <div className="mt-4 pt-3 border-t border-amber-200 flex items-center justify-between text-xs font-bold text-amber-800">
                    <span>Deterministic Engine + Gemini AI</span>
                    <span className="inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                      Buka Modul <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                )}
              </div>
            );

            return isActive ? (
              <Link key={mod.id} href={mod.href}>
                {CardContent}
              </Link>
            ) : (
              <div key={mod.id}>{CardContent}</div>
            );
          })}
        </div>

        {/* Footer Tagline */}
        <div className="mt-12 flex items-center justify-between">
          <div className="inline-block px-5 py-2 rounded-xl bg-lime-400 text-zinc-950 font-extrabold text-sm shadow-lg -rotate-1">
            Your CFO on call
          </div>
          <p className="text-xs text-amber-200/70">
            Powered by FastAPI · Pandas · Gemini AI
          </p>
        </div>
      </div>
    </main>
  );
}