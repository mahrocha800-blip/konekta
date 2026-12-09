import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ensureMyProfile } from "@/lib/supabase/profile";
import EditProfileForm from "./EditProfileForm";

export const metadata: Metadata = {
  title: "Editar perfil — KONEKTA",
  description: "Edite seu nome, sua bio e sua foto na KONEKTA.",
};

// A página lê a sessão (cookies) — conteúdo por request, não prerender.
export const instant = false;

export default async function EditarPerfilPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const profile = await ensureMyProfile(supabase, user);
  const defaultUsername = (
    user.user_metadata?.username as string | undefined
  )?.toLowerCase();
  const defaultDisplayName =
    (user.user_metadata?.display_name as string | undefined) ?? "";

  if (!profile && !defaultUsername) {
    // Conta sem nome de usuário nos metadados: não dá para criar o perfil.
    redirect("/login");
  }

  return (
    <main className="relative flex flex-1 flex-col items-center overflow-hidden bg-[#050505] px-6 py-12 font-sans text-zinc-100">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-purple-600/25 blur-[120px]"
      />
      <div className="relative flex w-full max-w-md flex-col items-center">
        <h1 className="text-3xl font-black text-white">Editar perfil</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Seu perfil é público — só você pode editá-lo.
        </p>
        <div className="mt-8 w-full">
          <Suspense
            fallback={
              <p className="text-center text-sm text-zinc-500">Carregando…</p>
            }
          >
            <EditProfileForm
              userId={user.id}
              userEmail={user.email ?? ""}
              initialProfile={profile}
              defaultUsername={defaultUsername ?? profile?.username ?? ""}
              defaultDisplayName={defaultDisplayName}
            />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
