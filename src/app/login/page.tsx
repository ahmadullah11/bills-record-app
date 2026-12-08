import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import LoginForm from "@/components/LoginForm";
import { Layers, FileText, BadgeCheck, Pickaxe } from "lucide-react";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sign In" };

function LogoMark({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <rect x="1" y="1" width="46" height="46" rx="11" fill="#d9a441" />
      <path
        d="M10 33.5L19.5 15l6.2 10.4L29.5 20l8.5 13.5H10z"
        fill="#081a2b"
        stroke="#081a2b"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="36.5" cy="12.5" r="2.6" fill="#081a2b" />
    </svg>
  );
}

const FEATURES = [
  {
    icon: Layers,
    title: "Master–detail linkage",
    body: "One head per bill — click it and the S.No · P.Id ledger opens underneath: Tickets, Taxi, Bottles, Food…",
  },
  {
    icon: FileText,
    title: "Attachments ride with the bill",
    body: "Scanned invoices and site photos stay attached to their Bill No. — view or download in one click.",
  },
  {
    icon: BadgeCheck,
    title: "Proof, always",
    body: "The sub-details must add up to the head amount. Balanced books, every single entry, every time.",
  },
];

export default async function LoginPage() {
  const session = await getSession();
  if (session) redirect("/dashboard");

  return (
    <main className="grid min-h-screen lg:grid-cols-[1.15fr_1fr]">
      {/* ============ Brand panel ============ */}
      <section className="ledger-dots relative hidden flex-col justify-between overflow-hidden bg-navy-950 p-10 text-slate-300 lg:flex xl:p-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 top-1/4 size-[560px] rounded-full bg-gold-400/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-40 bottom-10 size-[440px] rounded-full bg-navy-600/20 blur-3xl"
        />

        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-4">
            <LogoMark size={48} />
            <div className="leading-tight">
              <p className="font-display text-xl font-semibold tracking-[0.22em] text-gold-200">GULFAM</p>
              <p className="font-mono text-[9px] uppercase tracking-[0.35em] text-slate-400">
                Bills &amp; Expense Ledger
              </p>
            </div>
          </div>
          <span className="font-mono text-[9px] uppercase tracking-[0.3em] text-slate-500">EST. FY 2025–26</span>
        </div>

        <div className="relative max-w-xl">
          <p className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.35em] text-gold-300/90">
            <span className="inline-block size-1.5 rounded-full bg-gold-400" />
            Project Gulfam · M01-A Mine
          </p>
          <h2 className="mt-5 font-display text-5xl font-semibold leading-[1.04] text-[#f7f3e8] xl:text-6xl">
            Every rupee on site,{" "}
            <span className="italic text-gold-300">accounted for.</span>
          </h2>
          <p className="mt-6 max-w-md text-[15px] leading-relaxed text-slate-400">
            The digital books of the Gulfam books record — bills, sub-details, attachments and notes,
            replacing the paper register with a ledger that never loses a line.
          </p>

          <ul className="mt-10 space-y-5">
            {FEATURES.map(({ icon: Icon, title, body }) => (
              <li key={title} className="flex items-start gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-gold-400/30 bg-gold-400/10 text-gold-300">
                  <Icon size={20} strokeWidth={1.8} />
                </span>
                <span>
                  <p className="text-sm font-bold text-slate-100">{title}</p>
                  <p className="mt-1 max-w-md text-[12.5px] leading-relaxed text-slate-400">{body}</p>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative flex items-center justify-between border-t border-white/10 pt-6 font-mono text-[8.5px] uppercase tracking-[0.3em] text-slate-500">
          <span className="flex items-center gap-2">
            <Pickaxe size={12} className="text-gold-400" /> Project Gulfam · M01-A Mine · Rawalpindi
          </span>
          <span>JWT · MongoDB Atlas</span>
        </div>
      </section>

      {/* ============ Sign-in panel ============ */}
      <section className="relative flex items-center justify-center overflow-hidden bg-paper px-6 py-12 sm:px-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-0 size-72 rounded-full bg-gold-200/40 blur-3xl"
        />
        {/* Mobile brand */}
        <div className="absolute left-6 top-6 flex items-center gap-3 lg:hidden">
          <LogoMark size={38} />
          <div className="leading-tight">
            <p className="font-display text-lg font-semibold tracking-[0.2em] text-navy-900">GULFAM</p>
            <p className="font-mono text-[8px] uppercase tracking-[0.3em] text-slate-500">Bills &amp; Expense Ledger</p>
          </div>
        </div>
        <div className="relative flex w-full justify-center">
          <LoginForm />
        </div>
      </section>
    </main>
  );
}
