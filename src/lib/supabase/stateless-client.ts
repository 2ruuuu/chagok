import { createClient } from "@supabase/supabase-js";
import { getSupabaseEnv } from "@/lib/env";

/**
 * 로그인 쿠키를 읽지도 쓰지도 않는 서버용 클라이언트 (publishable key, RLS 적용).
 * 비밀번호 재설정 전용: 인증번호를 확인하면 Supabase가 세션을 만드는데, server.ts로 받으면
 * 새 비밀번호를 저장하기 전에 이미 로그인된 상태가 되어 버림.
 * 일반적인 조회 · 작성은 server.ts를 쓸 것
 */
export function createStatelessClient() {
  const { url, publishableKey } = getSupabaseEnv();

  return createClient(url, publishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
