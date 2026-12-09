import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Perfil — KONEKTA",
};

// A página lê o perfil e a sessão (params + cookies) — por request, não prerender.
export const instant = false;

function AvatarGrande({
  avatarUrl,
  displayName,
  username,
}: {
  avatarUrl: string | null;
  displayName: string | null;
  username: string;
}) {
  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={displayName ?? username}
        className="h-24 w-24 rounded-full object-cover ring-4 ring-purple-500/50"
      />
    );
  }
  return (
    <span
      className="flex h-24 w-24 items-center justify-center rounded-full text-4xl font-black text-white ring-4 ring-purple-500/50"
      style={{
        background:
          "linear-gradient(135deg, #a855f7 0%, #3b82f6 55%, #22d3ee 100%)",
      }}
    >
      {(displayName ?? username).trim().charAt(0).toUpperCase()}
    </span>
  );
}

export default async function PerfilPage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const supabase = await createClient();

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("username", username.toLowerCase())
    .maybeSingle();

  if (!profile) notFound();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const isOwner = user?.id === profile.id;

  const membroDesde = new Date(profile.created_at).toLocaleDateString(
    "pt-BR",
    { month: "long", year: "numeric" }
  );

  return (
    <main className="relative flex flex-1 flex-col items-center overflow-hidden bg-[#050505] px-6 py-12 font-sans text-zinc-100">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-purple-600/25 blur-[120px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-40 -right-20 h-80 w-80 rounded-full bg-blue-600/20 blur-[100px]"
      />

      <div className="relative flex w-full max-w-2xl flex-col items-center text-center">
        <AvatarGrande
          avatarUrl={profile.avatar_url}
          displayName={profile.display_name}
          username={profile.username}
        />

        <h1 className="mt-6 text-3xl font-black text-white">
          {profile.display_name ?? profile.username}
        </h1>
        <p className="mt-1 text-purple-300">@{profile.username}</p>

        {profile.bio && (
          <p className="mt-4 max-w-md leading-7 text-zinc-300">{profile.bio}</p>
        )}

        <p className="mt-4 text-sm text-zinc-500">
          Na KONEKTA desde {membroDesde}
        </p>

        {isOwner ? (
          <Link
            href="/perfil/editar"
            className="mt-8 rounded-full px-6 py-3 text-sm font-bold text-white"
            style={{
              background:
                "linear-gradient(135deg, #a855f7 0%, #3b82f6 55%, #22d3ee 100%)",
            }}
          >
            Editar perfil
          </Link>
        ) : (
          <p className="mt-8 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-zinc-400">
            Seguir e posts chegam na Fase 2
          </p>
        )}
      </div>
    </main>
  );
}
