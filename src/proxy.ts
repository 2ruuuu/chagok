import type { NextRequest } from "next/server";
import { prelaunchGate } from "@/lib/prelaunch";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return prelaunchGate(request) ?? updateSession(request);
}

export const config = {
  // 정적 파일·이미지 · PWA manifest · 검색 로봇용 파일은 제외 (로그인 전에도 받아야 함)
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|robots.txt|sitemap.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
