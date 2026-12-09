"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { ensureMyProfile } from "@/lib/supabase/profile";

const inputClass =
  "w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-500/30";
const labelClass = "mb-1.5 block text-sm font-medium text-zinc-300";
const buttonClass =
  "w-full rounded-full py-3 text-sm font-bold text-white disabled:opacity-60";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const confirmado = searchParams.get("confirmado") === "1";
  const erroConfirmacao = searchParams.get("erro") === "confirmacao";

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [emailNaoConfirmado, setEmailNaoConfirmado] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [reenvio, setReenvio] = useState<string | null>(null);

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setEmailNaoConfirmado(false);
    setReenvio(null);
    setCarregando(true);

    const supabase = createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: senha,
    });

    if (error) {
      setCarregando(false);
      if (error.message.toLowerCase().includes("email not confirmed")) {
        setEmailNaoConfirmado(true);
        setErro(
          "Você ainda não confirmou seu e-mail. Confira sua caixa de entrada (e o spam) e clique no link de confirmação."
        );
      } else {
        setErro("E-mail ou senha incorretos. Confira e tente de novo.");
      }
      return;
    }

    if (data.user) {
      await ensureMyProfile(supabase, data.user);
    }
    router.push("/");
    router.refresh();
  }

  async function reenviarConfirmacao() {
    setReenvio(null);
    const supabase = createClient();
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: email.trim(),
    });
    if (error) {
      setReenvio("Não consegui reenviar agora. Tente de novo em instantes.");
    } else {
      setReenvio("Novo link enviado! Confira seu e-mail (e o spam).");
    }
  }

  return (
    <form onSubmit={entrar} className="flex flex-col gap-4">
      {confirmado && (
        <p className="rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-4 py-3 text-sm text-cyan-200">
          E-mail confirmado! Agora faça login com sua conta.
        </p>
      )}
      {erroConfirmacao && (
        <p className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
          O link de confirmação expirou ou é inválido. Digite seu e-mail
          abaixo e peça um novo link.
        </p>
      )}

      <div>
        <label htmlFor="email" className={labelClass}>
          E-mail
        </label>
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          placeholder="voce@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="senha" className={labelClass}>
          Senha
        </label>
        <input
          id="senha"
          type="password"
          required
          autoComplete="current-password"
          placeholder="Sua senha"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          className={inputClass}
        />
      </div>

      {erro && (
        <p className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {erro}
        </p>
      )}

      {emailNaoConfirmado && email.trim() && (
        <button
          type="button"
          onClick={reenviarConfirmacao}
          className="rounded-full border border-cyan-500/50 px-4 py-2 text-sm font-medium text-cyan-200 hover:bg-cyan-500/10"
        >
          Reenviar link de confirmação
        </button>
      )}
      {reenvio && (
        <p className="rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-4 py-3 text-sm text-cyan-200">
          {reenvio}
        </p>
      )}

      <button
        type="submit"
        disabled={carregando}
        className={buttonClass}
        style={{
          background:
            "linear-gradient(135deg, #a855f7 0%, #3b82f6 55%, #22d3ee 100%)",
        }}
      >
        {carregando ? "Entrando…" : "Entrar"}
      </button>

      <p className="text-center text-sm text-zinc-400">
        Ainda não tem conta?{" "}
        <Link
          href="/cadastro"
          className="font-medium text-purple-300 hover:text-purple-200"
        >
          Criar conta
        </Link>
      </p>
    </form>
  );
}
