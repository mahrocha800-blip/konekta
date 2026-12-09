import type { ReactNode } from "react";

// Cartão central usado pelas telas de login e cadastro.
export default function AuthCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <main className="relative flex flex-1 flex-col items-center justify-center overflow-hidden bg-[#050505] px-6 py-12 font-sans text-zinc-100">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-purple-600/25 blur-[120px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-40 -left-20 h-80 w-80 rounded-full bg-cyan-500/15 blur-[100px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-40 -right-20 h-80 w-80 rounded-full bg-blue-600/20 blur-[100px]"
      />

      <div className="relative flex w-full max-w-md flex-col items-center text-center">
        <div
          className="flex h-16 w-16 items-center justify-center rounded-full text-4xl font-black text-white shadow-2xl shadow-purple-500/40"
          style={{
            background:
              "linear-gradient(135deg, #a855f7 0%, #3b82f6 55%, #22d3ee 100%)",
          }}
        >
          K
        </div>
        <h1 className="mt-6 text-3xl font-black text-white">{title}</h1>
        <p className="mt-2 text-sm text-zinc-400">{subtitle}</p>
        <div className="mt-8 w-full text-left">{children}</div>
      </div>
    </main>
  );
}
