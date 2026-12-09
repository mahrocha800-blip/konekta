import type { SupabaseClient, User } from "@supabase/supabase-js";

export type Profile = {
  id: string;
  username: string;
  display_name: string | null;
  bio: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
};

// Garante que o usuário logado tenha uma linha em public.profiles.
// Como o "Confirm email" está ligado, o perfil não pode ser criado no
// momento do cadastro (ainda não há sessão); ele é criado aqui, no
// primeiro acesso logado, a partir dos metadados salvos no Auth
// (username e display_name informados no cadastro).
// Retorna o perfil ou null (ex.: username dos metadados já foi usado).
export async function ensureMyProfile(
  supabase: SupabaseClient,
  user: User
): Promise<Profile | null> {
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();
  if (data) return data as Profile;

  const username = (
    user.user_metadata?.username as string | undefined
  )?.toLowerCase();
  const displayName =
    (user.user_metadata?.display_name as string | undefined) ?? null;
  if (!username) return null;

  const { data: created, error } = await supabase
    .from("profiles")
    .insert({ id: user.id, username, display_name: displayName })
    .select("*")
    .single();
  if (error) return null;
  return created as Profile;
}
