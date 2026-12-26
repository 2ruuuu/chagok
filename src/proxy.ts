import type { NextRequest } from "next/server";
import { prelaunchGate } from "@/lib/prelaunch";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return prelaunchGate(request) ?? updateSession(request);
}

export const config = {
  // 정적 파일 · public 폴더 파일(공유 이미지 · 앱 아이콘 · 스플래시) · PWA manifest · 검색 로봇용 파일은 제외 (로그인 전에도 받아야 함)
  // 확장자(.png 등)로 빼지 않기: /movies/x.png처럼 끝만 맞춘 주소로 화면 · 서버 액션이 출시 전 접근 막기를 지나침
  // public에 파일 · 폴더를 새로 두면 여기에도 추가
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|robots.txt|sitemap.xml|og\\.jpg$|icons/|splash/).*)",
  ],
};
