# seo.md

검색 노출 작업할 때 읽기
아직 안 함 -> 출시 전엔 도메인 · 랜딩 연결만 SEO에 맞춰 하고, 나머지는 출시 직후 (2026-12-11 결정)

## 목표

- "chagok" · "차곡 영화" · "차곡 티켓" 검색 1등: 도메인 + 기본 설정만으로 가능
- 그냥 "차곡" 1등은 보장 못 함
  - '차곡차곡'이 흔한 말
  - 같은 이름 앱이 이미 있음: 일정 · 감정 기록 앱 '차곡', 링크 모음 앱 '차곡차곡', 자산 앱 '차곡차곡' (2026-12 앱스토어 기준)
  - 태그보다 바깥 링크 · 실사용자가 순위를 정함 -> 사용자 늘면서 올라가게

## 왜 지금 안 하나

- 베타 사용자 30명은 직접 모음 (인터뷰한 관람객 -> 영화 커뮤니티 -> 영화관 앞), 검색으로 들어올 사람 거의 없음
- 등록 · 설정은 30분이면 끝, 검색 반영은 2주쯤 걸림 -> 출시 날 등록하면 충분

## 지금 막혀 있는 것 (2026-12-11 확인)

- 비로그인 -> /login 리다이렉트: 검색 로봇도 비로그인이라 로그인 화면만 색인됨
  - 지금 dev는 PUBLIC_PATHS의 "" (임시) 때문에 전부 열려 있음, 이건 빼야 하는 값
- proxy matcher가 이미지 · manifest만 제외 -> robots.txt · sitemap.xml도 로그인 검사를 거쳐 /login으로 감
- 주소가 chagok-eight.vercel.app
- 홈에 '차곡' 글자가 거의 없음: 루트 title "차곡" 한 단어, h1 "극장에서 본 영화만 카드가 돼요", 로고 alt=""
- 없음: canonical, metadataBase, robots, sitemap, 구조화 데이터, 소유 확인 태그

## 출시 전 (어차피 할 일을 SEO에 맞춰서)

도메인

- 출시 전에 사기 (infra.md 메일: Resend 인증이랑 같이)
- 이름에 chagok 넣기 -> "chagok" 검색은 거의 이걸로 끝
- vercel.app 주소로 베타 링크를 뿌리면, 나중에 바꿀 때 퍼진 링크 · 홈 화면 앱이 옛 주소에 남음
- 붙인 뒤: Vercel에서 chagok-eight.vercel.app -> 새 도메인 리다이렉트, constants/site.ts SITE_URL만 바꾸기

랜딩 연결 (product.md 랜딩 남음)

- 비로그인으로 /에 오면 /welcome으로 리다이렉트 말고 rewrite (주소는 / 그대로)
  - 구글은 사이트 이름을 도메인 루트(/)에 있는 WebSite 구조화 데이터로 정함 -> 랜딩이 /에 떠야 함
  - 작업량은 리다이렉트랑 같음, 나중에 proxy 다시 안 고쳐도 됨
- /welcome의 canonical은 /
- matcher 제외에 robots.txt|sitemap.xml 추가 (네이버 소유 확인을 html 파일로 하면 그 파일도)
- PUBLIC_PATHS의 "" 임시는 빼기 (모든 경로 로그인 검사 꺼짐, Codex 리뷰에서 잡힌 것)

## 출시 직후

코드 (PR 하나)

- app/robots.ts: /api · /card-demo 막기, sitemap 주소 적기
- app/sitemap.ts: 공개 페이지는 사실상 / 하나
- 루트 metadata
  - metadataBase: SITE_URL
  - title 기본 "차곡(chagok) - 영화 티켓으로 인증하는 관람 기록", template "%s | 차곡"
  - 로그인 · 가입 화면은 robots noindex
  - verification: google, other에 naver-site-verification
- 홈(랜딩)에 WebSite JSON-LD: name "차곡", alternateName ["chagok"], url SITE_URL
  - alternateName: 대표 이름이 안 뽑힐 때 구글이 쓸 예비 이름
- 랜딩 문구
  - 로고 alt="차곡" (꾸밈이 아니라 브랜드라 꾸밈 이미지 규칙 예외)
  - 첫 화면 작은 문구(지금 "티켓으로 인증하는 관람 기록")에 '차곡' 한 번
- metadata API 써도 됨
  - layout.tsx는 streaming metadata 때문에 OG를 head에 직접 씀 (iOS · 카카오톡용)
  - Next 16.3.4는 HTML만 읽는 봇(네이버 Yeti · Bingbot 등)에는 metadata를 첫 HTML head에 넣어 줌 (next/dist/shared/lib/router/utils/html-bots.js HTML_LIMITED_BOT_UA_RE)
  - Googlebot은 JS를 실행해서 상관없음
  - Next 올리면 이 목록 다시 확인

배포 후 확인

- 로그아웃 상태로 / 가 200인지 (307 -> /login 아님), 주소창이 / 그대로인지
- /robots.txt · /sitemap.xml 200
- 페이지 소스에 title · canonical · JSON-LD · 소유 확인 태그 있는지

검색엔진 등록

- Google Search Console: 도메인 속성(DNS 인증) -> sitemap 제출 -> URL 검사로 색인 요청
- 네이버 서치어드바이저: 구글이랑 별개라 따로. 사이트 등록 -> 소유 확인(메타 태그) -> 사이트맵 제출 -> 웹페이지 수집 요청
- (선택) Bing 웹마스터 도구: Search Console에서 사이트 가져오기 가능
- 반영까지 2주쯤, 등록했다고 위에 뜨는 건 아님

## 그 뒤 ("차곡" 순위)

- 링크 걸 수 있는 곳에 다 걸기: GitHub README, 인스타 프로필, 디자이너 포트폴리오, 런칭 커뮤니티(디스콰이엇 등)
- 개발기 글 (블로그 · velog) -> 링크도 생기고 포트폴리오도 됨
- Search Console에서 "차곡" · "chagok" 순위 따로 보기
