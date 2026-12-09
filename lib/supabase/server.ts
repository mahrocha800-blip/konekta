import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Client Supabase para Server Components, Server Actions e Route Handlers.
// Usa apenas a chave pública anon — nunca a service_role key no código.
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // setAll chamado de um Server Component — ignorar.
          }
        },
      },
    }
  );
}
