# seo.md

검색 노출 작업할 때 읽기
코드 · 도메인 · 옛 주소 리다이렉트 끝 (2026-12-23). 구글 · 네이버 등록은 진행 중, 검색에 나오는지 확인 남음 (site:chagokmovie.site)

## 목표

- "chagok" · "차곡 영화" · "차곡 티켓" 검색 1등: 도메인 + 기본 설정만으로 가능
- 그냥 "차곡" 1등은 보장 못 함
  - '차곡차곡'이 흔한 말
  - 같은 이름 앱이 이미 있음: 일정 · 감정 기록 앱 '차곡', 링크 모음 앱 '차곡차곡', 자산 앱 '차곡차곡' (2026-12 앱스토어 기준)
  - 태그보다 바깥 링크 · 실사용자가 순위를 정함 -> 사용자 늘면서 올라가게

## 왜 지금 안 하나

- 베타 사용자 30명은 직접 모음 (인터뷰한 관람객 -> 영화 커뮤니티 -> 영화관 앞), 검색으로 들어올 사람 거의 없음
- 등록 · 설정은 30분이면 끝, 검색 반영은 2주쯤 걸림 -> 출시 날 등록하면 충분

## 지금 막혀 있는 것 (2026-12-23)

- 없음. 새 도메인은 등록 직후 하루쯤 구글이 robots.txt를 못 읽을 수 있음 (12-23 저녁에 저절로 풀림)

## 출시 전 (어차피 할 일을 SEO에 맞춰서)

도메인

- 끝: chagokmovie.site (2026-12-23 연결 확인, constants/site.ts SITE_URL도 바꿈). Resend 도메인 인증은 infra.md 메일
- vercel.app 주소로 베타 링크를 뿌리면, 나중에 바꿀 때 퍼진 링크 · 홈 화면 앱이 옛 주소에 남음
- 끝: Vercel에서 chagok-eight.vercel.app -> 새 도메인 308
- 로그인 설정에 새 도메인 추가 (auth.md)

랜딩 연결: 끝 (2026-12-23)

- 비로그인으로 /에 처음 오면 /welcome으로 리다이렉트 말고 rewrite (주소는 / 그대로). 둘러보기 쿠키가 있으면 홈, 검색 로봇은 쿠키를 안 남겨서 늘 랜딩 (auth.md 상태별 접근). 출시 전은 lib/prelaunch.ts, 출시 후는 lib/supabase/proxy.ts
  - 구글은 사이트 이름을 도메인 루트(/)에 있는 WebSite 구조화 데이터로 정함 -> 랜딩이 /에 떠야 함
  - 개발 서버도 똑같음 (전에는 홈이 떴음)
- /welcome의 canonical은 /
- 설치한 앱을 로그아웃 상태로 /에서 열면 /browse를 거쳐 홈으로 (welcome/_components/InstalledAppRedirect.tsx)
- 로그인 없이 열리는 화면 중 회원 리뷰가 있는 /movies/[id] · /reviews와 로그인할지 묻는 화면은 noindex
- proxy matcher에서 robots.txt|sitemap.xml 제외 (네이버 소유 확인을 html 파일로 하면 그 파일도)

## 코드 (끝, 2026-12-23)

- app/robots.ts: /api · /card-demo 막기, sitemap 주소
- app/sitemap.ts: / 하나
- 루트 metadata: metadataBase, title 기본 "차곡" · template "%s | 차곡" -> 새 화면은 title에 화면 이름만
  - 긴 제목 "차곡(chagok) - 영화 티켓으로 인증하는 관람 기록"은 랜딩에만 (앱 화면 탭 제목은 "차곡" 그대로)
- 로그인 · 가입 · 비밀번호 재설정은 (auth)/layout.tsx에서 noindex. robots.txt로는 안 막음 (막으면 로봇이 noindex를 못 읽음)
- 랜딩에 WebSite JSON-LD (welcome/_components/SiteJsonLd.tsx), alternateName "chagok"은 대표 이름이 안 뽑힐 때 구글이 쓸 예비 이름
- 랜딩 헤더 로고 alt="차곡" (꾸밈이 아니라 브랜드라 꾸밈 이미지 규칙 예외)
- metadata API 써도 됨
  - layout.tsx는 streaming metadata 때문에 OG를 head에 직접 씀 (iOS · 카카오톡용)
  - Next는 HTML만 읽는 봇(네이버 Yeti · Bingbot 등)에는 metadata를 첫 HTML head에 넣어 줌 (next/dist/shared/lib/router/utils/html-bots.js HTML_LIMITED_BOT_UA_RE)
  - Googlebot은 JS를 실행해서 상관없음
  - Next 올리면 이 목록 다시 확인

문구 · 소유 확인

- 첫 화면 설명에 '차곡' 한 번: 끝 (Hero.tsx "차곡에서 극장 티켓으로 ..."), 문구 바꿀 때 빼지 않기
- 소유 확인: 네이버는 태그 넣음 (app/layout.tsx verification, 지우면 확인이 풀림), 구글은 도메인 속성이라 가비아 DNS TXT로 (태그 필요 없음)

## 도메인 붙인 뒤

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
