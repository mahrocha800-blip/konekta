"use client";

import { useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/lib/supabase/profile";

const inputClass =
  "w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-500/30";
const labelClass = "mb-1.5 block text-sm font-medium text-zinc-300";

export default function EditProfileForm({
  userId,
  userEmail,
  initialProfile,
  defaultUsername,
  defaultDisplayName,
}: {
  userId: string;
  userEmail: string;
  initialProfile: Profile | null;
  defaultUsername: string;
  defaultDisplayName: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const confirmado = searchParams.get("confirmado") === "1";

  const [displayName, setDisplayName] = useState(
    initialProfile?.display_name ?? defaultDisplayName
  );
  const [bio, setBio] = useState(initialProfile?.bio ?? "");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(
    initialProfile?.avatar_url ?? null
  );
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const username = initialProfile?.username ?? defaultUsername;

  function escolherArquivo(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErro("Escolha um arquivo de imagem (JPG ou PNG).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErro("A imagem precisa ter no máximo 5 MB.");
      return;
    }
    setErro(null);
    setArquivo(file);
    setPreview(URL.createObjectURL(file));
  }

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setAviso(null);
    setSalvando(true);

    const nome = displayName.trim();
    if (nome.length < 2) {
      setErro("Digite seu nome de exibição.");
      setSalvando(false);
      return;
    }

    const supabase = createClient();
    let novaAvatarUrl = avatarUrl;

    // Envia o avatar, se um novo arquivo foi escolhido.
    if (arquivo) {
      const caminho = `${userId}/avatar.jpg`;
      const { error: erroUpload } = await supabase.storage
        .from("avatars")
        .upload(caminho, arquivo, { upsert: true, contentType: arquivo.type });
      if (erroUpload) {
        // O bucket ainda pode não existir (SQL 002 pendente): salva o
        // resto do perfil e avisa, em vez de travar tudo.
        setAviso(
          "O avatar não foi enviado — o armazenamento de imagens ainda não foi ativado. Seu nome e sua bio foram salvos."
        );
      } else {
        const { data } = supabase.storage
          .from("avatars")
          .getPublicUrl(caminho);
        novaAvatarUrl = `${data.publicUrl}?v=${Date.now()}`;
      }
    }

    const { error } = await supabase
      .from("profiles")
      .upsert(
        {
          id: userId,
          username,
          display_name: nome,
          bio: bio.trim() || null,
          avatar_url: novaAvatarUrl,
        },
        { onConflict: "id" }
      );

    setSalvando(false);
    if (error) {
      if (error.code === "23505") {
        setErro(
          "Esse nome de usuário já está em uso. Fale com a gente para trocar o seu."
        );
      } else {
        setErro(`Não consegui salvar: ${error.message}`);
      }
      return;
    }

    router.push(`/perfil/${username}`);
    router.refresh();
  }

  return (
    <form onSubmit={salvar} className="flex w-full flex-col gap-5">
      {confirmado && (
        <p className="rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-4 py-3 text-sm text-cyan-200">
          E-mail confirmado! Complete seu perfil abaixo.
        </p>
      )}

      <div className="flex flex-col items-center gap-3">
        {preview || avatarUrl ? (
          <img
            src={preview ?? avatarUrl ?? ""}
            alt="Seu avatar"
            className="h-24 w-24 rounded-full object-cover ring-4 ring-purple-500/50"
          />
        ) : (
          <span
            className="flex h-24 w-24 items-center justify-center rounded-full text-4xl font-black text-white ring-4 ring-purple-500/50"
            style={{
              background:
                "linear-gradient(135deg, #a855f7 0%, #3b82f6 55%, #22d3ee 100%)",
            }}
          >
            {(displayName || username).trim().charAt(0).toUpperCase()}
          </span>
        )}
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => escolherArquivo(e.target.files?.[0])}
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="rounded-full border border-white/15 px-4 py-2 text-sm text-zinc-200 hover:text-white"
        >
          {preview || avatarUrl ? "Trocar foto" : "Escolher foto"}
        </button>
      </div>

      <div>
        <label htmlFor="nome" className={labelClass}>
          Nome de exibição
        </label>
        <input
          id="nome"
          type="text"
          required
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          className={inputClass}
        />
      </div>

      <div>
        <span className={labelClass}>Nome de usuário</span>
        <p className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-zinc-300">
          @{username}
        </p>
        <p className="mt-1.5 text-xs text-zinc-500">
          O nome de usuário não pode ser trocado nesta versão.
        </p>
      </div>

      <div>
        <label htmlFor="bio" className={labelClass}>
          Bio
        </label>
        <textarea
          id="bio"
          rows={3}
          maxLength={160}
          placeholder="Conte um pouco sobre você…"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          className={`${inputClass} resize-none`}
        />
        <p className="mt-1.5 text-right text-xs text-zinc-500">
          {bio.length}/160
        </p>
      </div>

      <div>
        <span className={labelClass}>E-mail</span>
        <p className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-zinc-400">
          {userEmail}
        </p>
      </div>

      {erro && (
        <p className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {erro}
        </p>
      )}
      {aviso && (
        <p className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
          {aviso}
        </p>
      )}

      <button
        type="submit"
        disabled={salvando}
        className="w-full rounded-full py-3 text-sm font-bold text-white disabled:opacity-60"
        style={{
          background:
            "linear-gradient(135deg, #a855f7 0%, #3b82f6 55%, #22d3ee 100%)",
        }}
      >
        {salvando ? "Salvando…" : "Salvar perfil"}
      </button>
    </form>
  );
}
