import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AuthCard from "@/components/AuthCard";
import LoginForm from "./LoginForm";

export const metadata: Metadata = {
  title: "Entrar — KONEKTA",
  description: "Entre na sua conta KONEKTA.",
};

// A página lê a sessão (cookies) — conteúdo por request, não prerender.
export const instant = false;

export default async function LoginPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) redirect("/");

  return (
    <AuthCard title="Bem-vinda de volta" subtitle="Entre com seu e-mail e senha.">
      <Suspense
        fallback={
          <p className="text-center text-sm text-zinc-500">Carregando…</p>
        }
      >
        <LoginForm />
      </Suspense>
    </AuthCard>
  );
}
