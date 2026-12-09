"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { ensureMyProfile, type Profile } from "@/lib/supabase/profile";

function AvatarCircle({ profile }: { profile: Profile | null }) {
  const label = (
    profile?.display_name ??
    profile?.username ??
    "?"
  )
    .trim()
    .charAt(0)
    .toUpperCase();

  if (profile?.avatar_url) {
    return (
      <img
        src={profile.avatar_url}
        alt={profile.display_name ?? profile.username}
        className="h-9 w-9 rounded-full object-cover ring-2 ring-purple-500/60"
      />
    );
  }
  return (
    <span
      className="flex h-9 w-9 items-center justify-center rounded-full text-base font-bold text-white ring-2 ring-purple-500/60"
      style={{
        background:
          "linear-gradient(135deg, #a855f7 0%, #3b82f6 55%, #22d3ee 100%)",
      }}
    >
      {label}
    </span>
  );
}

export default function Header() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    let mounted = true;

    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!mounted) return;
      setUser(user);
      if (user) {
        const p = await ensureMyProfile(supabase, user);
        if (mounted) setProfile(p);
      }
      setLoading(false);
    }
    load();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user ?? null;
      setUser(u);
      setLoading(false);
      if (u) {
        ensureMyProfile(supabase, u).then((p) => {
          if (mounted) setProfile(p);
        });
      } else {
        setProfile(null);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  async function sair() {
    const supabase = createClient();
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#050505]/90 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2.5">
          <span
            className="flex h-9 w-9 items-center justify-center rounded-full text-xl font-black text-white"
            style={{
              background:
                "linear-gradient(135deg, #a855f7 0%, #3b82f6 55%, #22d3ee 100%)",
            }}
          >
            K
          </span>
          <span className="text-lg font-black tracking-[0.18em] text-white">
            KONEKTA
          </span>
        </Link>

        {loading ? (
          <span className="text-sm text-zinc-500">Carregando…</span>
        ) : user ? (
          <nav className="flex items-center gap-3">
            <Link
              href={
                profile ? `/perfil/${profile.username}` : "/perfil/editar"
              }
              className="flex items-center gap-2 text-sm font-medium text-zinc-200 hover:text-white"
            >
              <AvatarCircle profile={profile} />
              <span className="hidden sm:inline">
                {profile?.display_name ?? profile?.username ?? "Meu perfil"}
              </span>
            </Link>
            <Link
              href="/perfil/editar"
              className="hidden rounded-full border border-white/15 px-3 py-1.5 text-sm text-zinc-300 hover:text-white md:inline-block"
            >
              Editar perfil
            </Link>
            <button
              type="button"
              onClick={sair}
              className="rounded-full border border-white/15 px-3 py-1.5 text-sm text-zinc-300 hover:text-white"
            >
              Sair
            </button>
          </nav>
        ) : (
          <nav className="flex items-center gap-2">
            <Link
              href="/login"
              className="rounded-full px-3 py-1.5 text-sm font-medium text-zinc-200 hover:text-white"
            >
              Entrar
            </Link>
            <Link
              href="/cadastro"
              className="rounded-full px-4 py-1.5 text-sm font-bold text-white"
              style={{
                background:
                  "linear-gradient(135deg, #a855f7 0%, #3b82f6 55%, #22d3ee 100%)",
              }}
            >
              Criar conta
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
