import { type NextRequest, NextResponse } from "next/server";
import { saveSignupNext } from "@/app/(auth)/signup-next";
import {
  LOGIN_NEXT_COOKIE,
  LOGIN_NEXT_COOKIE_PATH,
  safeNextPath,
} from "@/lib/login-next";
import { createClient } from "@/lib/supabase/server";

/**
 * OAuth(카카오·구글) 로그인 후 Supabase가 돌려보내는 주소.
 * ?code= 를 세션으로 교환한 뒤, 로그인하기 전에 가려던 화면(useOauthLogin이 쿠키에 적음, 기본 /)으로 이동.
 * 처음 가입하는 사람은 가입을 마친 뒤 그 화면으로 가게 signup-next 쿠키에도 적음
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = safeNextPath(request.cookies.get(LOGIN_NEXT_COOKIE)?.value);

  const redirectTo = (path: string) => {
    const response = NextResponse.redirect(`${origin}${path}`);
    response.cookies.set(LOGIN_NEXT_COOKIE, "", {
      path: LOGIN_NEXT_COOKIE_PATH,
      maxAge: 0,
    });
    return response;
  };

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      // 처음 가입하는 사람은 proxy가 가입 단계로 보냄 -> 가입을 마친 뒤 가려던 화면으로 가게 적어 둠
      const { data: profile } = await supabase
        .from("profiles")
        .select("nickname")
        .eq("id", data.user.id)
        .maybeSingle();
      if (!profile?.nickname) await saveSignupNext(next);
      return redirectTo(next);
    }
  }

  // 다시 로그인해도 가려던 화면으로 가게 이어 줌
  return redirectTo(`/login?${new URLSearchParams({ error: "auth", next })}`);
}
