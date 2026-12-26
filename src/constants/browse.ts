/**
 * 로그인 없이 둘러보기 (product.md). 쿠키는 lib/supabase/proxy.ts가 정함
 * 비로그인이 /에 오면 처음엔 랜딩, 둘러보기를 시작한 브라우저는 홈
 */

/**
 * 랜딩 [먼저 둘러보기]가 가는 주소: 쿠키를 남기고 /(홈)로 돌려보냄.
 * next/link로 걸지 않기 (미리 불러오기만 해도 쿠키가 남음) -> <a>
 */
export const BROWSE_HREF = "/browse";

/** 둘러보기를 시작한 브라우저 표시 (값은 "1"뿐, 개인정보 아님). 처리방침 쿠키 항목과 이름 · 기간 맞추기 */
export const BROWSE_COOKIE = "chagok-browse";
export const BROWSE_COOKIE_MAX_AGE = 365 * 24 * 60 * 60;

/** 로그인할지 물어보는 화면. 주소는 원래 화면 그대로 두고 proxy가 rewrite로 보여줌 */
export const LOGIN_REQUIRED_PATH = "/login-required";
