import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { SITE_DESCRIPTION, SITE_NAME } from "@/constants/site";

/**
 * 데스크톱(맥 · 윈도우 · 크롬북) 크롬 · 엣지인지.
 * 아이패드는 "Macintosh"로 오지만 Chrome이 없고(CriOS), 안드로이드 태블릿은 "X11; Linux"로 올 수 있어서 리눅스는 뺌
 */
const isDesktopChromium = (userAgent: string) =>
  /Macintosh|Windows NT|CrOS/.test(userAgent) && /Chrome\//.test(userAgent);

/**
 * PWA 설정 (홈 화면에 추가했을 때).
 * display: 데스크톱은 minimal-ui -> 창 위에 뒤로가기 · 새로고침이 생김 (⋮ 메뉴 · 앱 제거는 브라우저 것이라 못 바꿈)
 *   폰은 standalone 그대로: 안드로이드는 minimal-ui면 주소 막대가 생기고, iOS는 지원하지 않아 사파리로 열릴 수 있음
 *   앱으로 열었는지는 lib/installed-app.ts로 확인 (display-mode가 둘 중 하나)
 * background_color: 앱을 열 때 안드로이드가 그리는 시작 화면 배경 -> 스플래시와 같은 검정
 * 아이콘: public/icons (원본 src/assets/imgs/chagok-app-logo.png 4096px을 크기별로 줄인 것)
 * 시안은 마크가 34%라 작아서, 가운데를 잘라 마크가 50%가 되게 키움 (icon-32는 70%)
 * maskable: 안드로이드가 원 · 둥근 사각형으로 자르는 버전. 마크 50%여도 안전 영역(80%) 안이라 같은 그림 사용
 */
const manifest = async (): Promise<MetadataRoute.Manifest> => ({
  name: SITE_NAME,
  short_name: SITE_NAME,
  description: SITE_DESCRIPTION,
  start_url: "/",
  display: isDesktopChromium((await headers()).get("user-agent") ?? "")
    ? "minimal-ui"
    : "standalone",
  background_color: "#000000",
  theme_color: "#000000",
  icons: [
    { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    {
      src: "/icons/icon-maskable-512.png",
      sizes: "512x512",
      type: "image/png",
      purpose: "maskable",
    },
  ],
});

export default manifest;
