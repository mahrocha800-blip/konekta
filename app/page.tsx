import Link from "next/link";

const MODULES = [
  "Rede social",
  "Chat",
  "Vídeos",
  "Comunidades",
  "Market",
  "IA",
];

export default function Home() {
  return (
    <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden bg-[#050505] px-6 py-16 font-sans text-zinc-100">
      {/* Brilhos de fundo: roxo, azul e ciano */}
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

      <main className="relative flex w-full max-w-2xl flex-col items-center text-center">
        {/* Logotipo C em gradiente roxo → azul → ciano */}
        <div
          className="flex h-24 w-24 items-center justify-center rounded-full text-6xl font-black text-white shadow-2xl shadow-purple-500/40"
          style={{
            background:
              "linear-gradient(135deg, #a855f7 0%, #3b82f6 55%, #22d3ee 100%)",
          }}
        >
          K
        </div>

        <h1 className="mt-8 text-5xl font-black tracking-[0.18em] text-white sm:text-6xl">
          KONEKTA
        </h1>
        <p className="mt-3 text-xl text-zinc-300">
          Seu mundo em um só lugar
        </p>
        <p className="mt-2 text-sm tracking-wide text-zinc-500">
          Conecte • Compartilhe • Descubra • Evolua
        </p>

        <p className="mt-8 inline-flex items-center gap-2 rounded-full border border-purple-500/40 bg-purple-500/10 px-4 py-1.5 text-sm font-medium text-purple-200">
          <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400" />
          Fase 1: Cadastro, login e perfil
        </p>

        <p className="mt-8 max-w-md leading-7 text-zinc-400">
          A KONEKTA está sendo construída por etapas. Cadastro, login e
          perfil já estão no ar — crie sua conta e monte seu perfil.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/cadastro"
            className="rounded-full px-6 py-3 text-sm font-bold text-white"
            style={{
              background:
                "linear-gradient(135deg, #a855f7 0%, #3b82f6 55%, #22d3ee 100%)",
            }}
          >
            Criar conta
          </Link>
          <Link
            href="/login"
            className="rounded-full border border-white/15 px-6 py-3 text-sm font-medium text-zinc-200 hover:text-white"
          >
            Entrar
          </Link>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
          {MODULES.map((m) => (
            <span
              key={m}
              className="rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-sm text-zinc-300"
            >
              {m}
            </span>
          ))}
        </div>
      </main>

      <footer className="relative mt-16 text-center text-xs text-zinc-600">
        <p>© 2026 KONEKTA</p>
        <a
          className="mt-1 inline-block underline underline-offset-4 hover:text-zinc-400"
          href="https://github.com/mahrocha800-blip"
          target="_blank"
          rel="noopener noreferrer"
        >
          github.com/mahrocha800-blip
        </a>
      </footer>
    </div>
  );
}
