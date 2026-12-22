/**
 * 설치한 앱(PWA)으로 열었는지 확인하는 미디어 쿼리.
 * - standalone: 폰 · 태블릿 홈 화면 앱
 * - minimal-ui: 데스크톱 크롬 · 엣지 앱 (창 위에 뒤로가기 · 새로고침이 있음, app/manifest.ts)
 * Splash.tsx의 Tailwind 클래스는 이 값을 못 읽어서 직접 적혀 있음 -> 바꾸면 같이
 */
export const INSTALLED_APP_QUERY =
  "(display-mode: standalone), (display-mode: minimal-ui)";

/** 설치한 앱으로 열었는지 (브라우저에서만 부름). iOS 예전 버전은 navigator.standalone만 있음 */
export const isInstalledApp = () =>
  window.matchMedia(INSTALLED_APP_QUERY).matches ||
  ("standalone" in navigator && navigator.standalone === true);
