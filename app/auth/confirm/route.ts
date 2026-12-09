import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const OTP_TYPES = [
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
] as const;
type OtpType = (typeof OTP_TYPES)[number];

// Recebe o link do e-mail de confirmação:
// /auth/confirm?token_hash=...&type=email
// Confirma a conta e leva para completar o perfil.
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const token_hash = searchParams.get("token_hash");
  const rawType = searchParams.get("type");
  const next = searchParams.get("next") ?? "/perfil/editar";

  const type: OtpType = OTP_TYPES.includes(rawType as OtpType)
    ? (rawType as OtpType)
    : "email";

  if (token_hash) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash });
    if (!error) {
      return NextResponse.redirect(
        new URL(`${next}?confirmado=1`, request.url)
      );
    }
  }

  return NextResponse.redirect(
    new URL("/login?erro=confirmacao", request.url)
  );
}
