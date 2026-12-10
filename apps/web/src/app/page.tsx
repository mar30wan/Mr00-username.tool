import {
  Activity,
  ArrowUpRight,
  CheckCircle2,
  CircleDot,
  Clock3,
  Command,
  Fingerprint,
  Search,
  ShieldCheck,
  Sparkles,
  Zap
} from "lucide-react";

const usernameTypes = [
  { name: "ثنائي", example: "ab", description: "رمزان" },
  { name: "شبه ثنائي", example: "a.b", description: "رمزان مع فاصل" },
  { name: "ثلاثي", example: "abc", description: "ثلاثة رموز" },
  { name: "شبه ثلاثي", example: "ab.c", description: "ثلاثة رموز مع فاصل" },
  { name: "رباعي", example: "a7bc", description: "أربعة رموز" },
  { name: "رباعي مكرر", example: "aabb", description: "أربعة رموز مع تكرار" }
];

const statistics = [
  {
    label: "Total Checked",
    value: "0",
    icon: Search
  },
  {
    label: "Available",
    value: "0",
    icon: CheckCircle2
  },
  {
    label: "Taken",
    value: "0",
    icon: Fingerprint
  },
  {
    label: "Running Time",
    value: "00:00:00",
    icon: Clock3
  }
];

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <header className="border-b border-white/[0.06] bg-[#0b0d15]/80 backdrop-blur-xl">
        <div className="app-container flex min-h-[76px] items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-400/20 bg-violet-500/10 text-violet-300">
              <Command size={21} />
            </div>

            <div>
              <h1 className="text-[15px] font-bold tracking-tight">
                Mr00 <span className="text-violet-400">Username</span>
              </h1>
              <p className="text-[10px] text-[#777f91]">
                DISCORD USERNAME TOOL
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-emerald-400/15 bg-emerald-400/[0.06] px-3 py-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <span className="text-[11px] font-semibold text-emerald-300">
              System Ready
            </span>
          </div>
        </div>
      </header>

      <div className="app-container py-8 md:py-12">
        <section className="mb-8 animate-fade-in">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-400/15 bg-violet-400/[0.07] px-3 py-1.5 text-[11px] font-medium text-violet-300">
            <Sparkles size={13} />
            Professional Username Generator
          </div>

          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <h2 className="text-3xl font-bold tracking-tight md:text-5xl">
                Find Your Next
                <br />
                <span className="text-gradient">Discord Username.</span>
              </h2>

              <p className="mt-4 max-w-xl text-sm leading-7 text-[#9299aa]">
                Generate unique username candidates, monitor checking
                sessions and collect confirmed availability results
                in one professional workspace.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs text-[#9299aa]">
              <ShieldCheck size={16} className="text-emerald-400" />
              Discord only
            </div>
          </div>
        </section>

        <section className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {statistics.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="surface surface-hover p-4 md:p-5"
              >
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-xs text-[#9299aa]">
                    {stat.label}
                  </span>

                  <Icon size={17} className="text-violet-400" />
                </div>

                <div className="stat-value">{stat.value}</div>
              </div>
            );
          })}
        </section>

        <section className="mb-6 grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="surface p-5 md:p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h3 className="font-bold">Generator Settings</h3>
                <p className="mt-1 text-xs text-[#777f91]">
                  Choose the username generation system
                </p>
              </div>

              <Zap size={19} className="text-violet-400" />
            </div>

            <div className="mb-5 rounded-xl border border-violet-400/15 bg-violet-400/[0.05] p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold">
                    Random Mixed Generation
                  </p>
                  <p className="mt-1 text-xs text-[#9299aa]">
                    All six username types are mixed randomly.
                  </p>
                </div>

                <div className="rounded-full border border-violet-400/20 bg-violet-400/10 px-3 py-1 text-[10px] font-bold text-violet-300">
                  ENABLED
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {usernameTypes.map((type) => (
                <div
                  key={type.name}
                  className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-semibold">
                      {type.name}
                    </span>
                    <CircleDot size={14} className="text-violet-400" />
                  </div>

                  <div className="font-mono text-lg font-bold tracking-wider text-violet-300">
                    {type.example}
                  </div>

                  <p className="mt-1 text-[10px] text-[#777f91]">
                    {type.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-5 rounded-xl border border-white/[0.06] bg-[#0b0e16] p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold">
                  Generation Mode
                </span>

                <span className="text-[10px] text-emerald-400">
                  Continuous
                </span>
              </div>

              <p className="text-xs leading-6 text-[#777f91]">
                The worker will generate mixed candidates continuously
                during an active session. The session ends when you
                request a stop.
              </p>
            </div>
          </div>

          <div className="surface flex flex-col p-5 md:p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h3 className="font-bold">Checker Control</h3>
                <p className="mt-1 text-xs text-[#777f91]">
                  Manage your checking session
                </p>
              </div>

              <Activity size={19} className="text-violet-400" />
            </div>

            <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-[#0b0e16] px-4 py-9 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-400/15 bg-violet-400/[0.08]">
                <Activity size={25} className="text-violet-300" />
              </div>

              <h4 className="text-sm font-bold">
                Worker Not Connected
              </h4>

              <p className="mt-2 max-w-[230px] text-xs leading-6 text-[#777f91]">
                The checking engine has not been connected yet.
                Session controls will be enabled after integration.
              </p>
            </div>

            <div className="mt-4 flex gap-3">
              <button
                type="button"
                disabled
                className="btn-primary flex-1 opacity-50"
              >
                <Zap size={16} />
                START
              </button>

              <button
                type="button"
                disabled
                className="btn-secondary flex-1 opacity-50"
              >
                STOP
              </button>
            </div>

            <p className="mt-3 text-center text-[10px] text-[#687184]">
              Controls activate after worker integration.
            </p>
          </div>
        </section>

        <section className="surface overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] p-5">
            <div>
              <h3 className="font-bold">Username Results</h3>
              <p className="mt-1 text-xs text-[#777f91]">
                Confirmed availability results
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-lg border border-white/[0.07] bg-white/[0.025] px-3 py-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#687184]" />
              <span className="text-[10px] text-[#9299aa]">
                Waiting for session
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-left">
              <thead>
                <tr className="border-b border-white/[0.05] text-[10px] uppercase tracking-wider text-[#777f91]">
                  <th className="px-5 py-4 font-medium">Username</th>
                  <th className="px-5 py-4 font-medium">Type</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 font-medium">Time</th>
                </tr>
              </thead>

              <tbody>
                <tr>
                  <td colSpan={4} className="px-5 py-14 text-center">
                    <div className="flex flex-col items-center">
                      <Search size={23} className="mb-3 text-[#687184]" />

                      <p className="text-xs font-semibold text-[#9299aa]">
                        No results yet
                      </p>

                      <p className="mt-1 text-[10px] text-[#687184]">
                        Confirmed results will appear here.
                      </p>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between border-t border-white/[0.06] px-5 py-4">
            <span className="text-[10px] text-[#777f91]">
              0 confirmed results
            </span>

            <span className="flex items-center gap-1 text-[10px] text-violet-300">
              Live results
              <ArrowUpRight size={12} />
            </span>
          </div>
        </section>

        <footer className="flex flex-col items-center justify-between gap-2 py-8 text-[10px] text-[#687184] sm:flex-row">
          <span>Mr00 Username Tool</span>
          <span>Discord Username Workspace</span>
        </footer>
      </div>
    </main>
  );
}
