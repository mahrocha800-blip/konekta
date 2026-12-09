import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AuthCard from "@/components/AuthCard";
import SignupForm from "./SignupForm";

export const metadata: Metadata = {
  title: "Criar conta — KONEKTA",
  description: "Crie sua conta na KONEKTA: rede social, chat, vídeos, comunidades, comércio e IA.",
};

// A página lê a sessão (cookies) — conteúdo por request, não prerender.
export const instant = false;

export default async function CadastroPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) redirect("/");

  return (
    <AuthCard
      title="Crie sua conta"
      subtitle="Seu mundo em um só lugar — leva menos de um minuto."
    >
      <SignupForm />
    </AuthCard>
  );
}
