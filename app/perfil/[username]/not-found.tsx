import Link from "next/link";

// Exibido quando o perfil visitado não existe.
// (Com Cache Components o shell estático já foi enviado, então o
// notFound() da página renderiza esta UI no lugar da página.)
export default function NotFound() {
  return (
    <main className="relative flex flex-1 flex-col items-center justify-center overflow-hidden bg-[#050505] px-6 py-16 font-sans text-zinc-100">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-purple-600/25 blur-[120px]"
      />
      <div className="relative flex w-full max-w-md flex-col items-center text-center">
        <div
          className="flex h-16 w-16 items-center justify-center rounded-full text-4xl font-black text-white"
          style={{
            background:
              "linear-gradient(135deg, #a855f7 0%, #3b82f6 55%, #22d3ee 100%)",
          }}
        >
          ?
        </div>
        <h1 className="mt-6 text-3xl font-black text-white">
          Perfil não encontrado
        </h1>
        <p className="mt-3 leading-7 text-zinc-400">
          Esse nome de usuário não existe na KONEKTA (ainda).
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="rounded-full border border-white/15 px-6 py-3 text-sm font-medium text-zinc-200 hover:text-white"
          >
            Voltar para o início
          </Link>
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
        </div>
      </div>
    </main>
  );
}
