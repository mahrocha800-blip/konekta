"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const inputClass =
  "w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-500/30";
const labelClass = "mb-1.5 block text-sm font-medium text-zinc-300";
const buttonClass =
  "w-full rounded-full py-3 text-sm font-bold text-white disabled:opacity-60";

// Nome de usuário: minúsculas, 3 a 20 caracteres, letras, números e _ .
const USERNAME_REGEX = /^[a-z0-9_]{3,20}$/;

export default function SignupForm() {
  const router = useRouter();
  const [nome, setNome] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [criada, setCriada] = useState(false);

  async function cadastrar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setCarregando(true);

    const nomeLimpo = nome.trim();
    const usuario = username.trim().toLowerCase();
    const emailLimpo = email.trim();

    if (nomeLimpo.length < 2) {
      setErro("Digite seu nome de exibição.");
      setCarregando(false);
      return;
    }
    if (!USERNAME_REGEX.test(usuario)) {
      setErro(
        "O nome de usuário precisa ter 3 a 20 caracteres, só letras minúsculas, números e _ ."
      );
      setCarregando(false);
      return;
    }
    if (senha.length < 6) {
      setErro("A senha precisa ter pelo menos 6 caracteres.");
      setCarregando(false);
      return;
    }
    if (senha !== confirmarSenha) {
      setErro("As senhas não conferem. Digite a mesma senha nos dois campos.");
      setCarregando(false);
      return;
    }

    const supabase = createClient();

    // Confere se o nome de usuário já existe (perfis são públicos para leitura).
    const { data: existente } = await supabase
      .from("profiles")
      .select("username")
      .eq("username", usuario)
      .maybeSingle();
    if (existente) {
      setErro("Esse nome de usuário já está em uso. Escolha outro.");
      setCarregando(false);
      return;
    }

    const { data, error } = await supabase.auth.signUp({
      email: emailLimpo,
      password: senha,
      options: {
        data: { username: usuario, display_name: nomeLimpo },
        emailRedirectTo: `${window.location.origin}/auth/confirm`,
      },
    });

    if (error) {
      setCarregando(false);
      if (error.message.toLowerCase().includes("already registered")) {
        setErro("Já existe uma conta com esse e-mail. Tente entrar.");
      } else {
        setErro(`Não consegui criar a conta: ${error.message}`);
      }
      return;
    }

    // Com a confirmação de e-mail ligada, o cadastro não devolve sessão:
    // a conta só é liberada depois de clicar no link do e-mail.
    if (data.session) {
      router.push("/perfil/editar");
      router.refresh();
      return;
    }
    setCriada(true);
    setCarregando(false);
  }

  if (criada) {
    return (
      <div className="flex flex-col gap-4 text-center">
        <p className="rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-4 py-4 text-sm leading-6 text-cyan-200">
          Conta criada! <strong>Confira seu e-mail para confirmar a conta</strong>{" "}
          — enviamos um link para <strong>{email.trim()}</strong>. Depois de
          confirmar, é só entrar e completar seu perfil.
        </p>
        <p className="text-sm text-zinc-400">
          Não achou o e-mail? Confira a caixa de spam e de promoções.
        </p>
        <Link
          href="/login"
          className="rounded-full py-3 text-sm font-bold text-white"
          style={{
            background:
              "linear-gradient(135deg, #a855f7 0%, #3b82f6 55%, #22d3ee 100%)",
          }}
        >
          Ir para o login
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={cadastrar} className="flex flex-col gap-4">
      <div>
        <label htmlFor="nome" className={labelClass}>
          Nome de exibição
        </label>
        <input
          id="nome"
          type="text"
          required
          autoComplete="name"
          placeholder="Ex.: Mah Rocha"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="username" className={labelClass}>
          Nome de usuário
        </label>
        <div className="flex items-center gap-2">
          <span className="text-zinc-500">@</span>
          <input
            id="username"
            type="text"
            required
            autoComplete="username"
            placeholder="mahrocha"
            value={username}
            onChange={(e) =>
              setUsername(e.target.value.toLowerCase().replace(/\s/g, ""))
            }
            className={inputClass}
          />
        </div>
        <p className="mt-1.5 text-xs text-zinc-500">
          3 a 20 caracteres, só letras minúsculas, números e _ . É o endereço
          do seu perfil: konekta.app/perfil/seu-nome
        </p>
      </div>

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
          autoComplete="new-password"
          placeholder="Mínimo de 6 caracteres"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="confirmar-senha" className={labelClass}>
          Confirmar senha
        </label>
        <input
          id="confirmar-senha"
          type="password"
          required
          autoComplete="new-password"
          placeholder="Digite a senha de novo"
          value={confirmarSenha}
          onChange={(e) => setConfirmarSenha(e.target.value)}
          className={inputClass}
        />
      </div>

      {erro && (
        <p className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {erro}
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
        {carregando ? "Criando conta…" : "Criar conta"}
      </button>

      <p className="text-center text-sm text-zinc-400">
        Já tem conta?{" "}
        <Link
          href="/login"
          className="font-medium text-purple-300 hover:text-purple-200"
        >
          Entrar
        </Link>
      </p>
    </form>
  );
}
