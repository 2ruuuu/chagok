# infra.md

환경 변수 · 배포 · cron · 폰으로 개발 서버 접속할 때 읽기

## 환경 변수

- 목록은 .env.example, 실제 값은 .env.local (git에 안 올라감)
- NEXT_PUBLIC_SUPABASE_URL: 공개 가능, Vercel Config
- NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 공개 가능, Vercel Config
- SUPABASE_SECRET_KEY: 비공개 (RLS 우회 키), Vercel Secret (넣어 둠, 2026-12-24 확인)
- CRON_SECRET: 비공개, Vercel Secret
- DISCORD_WEBHOOK_URL: 비공개, 새 검수 요청 알림용 디스코드 웹훅 (src/lib/discord.ts, 서버에서만), Vercel에도 넣어야 함
- KOBIS_API_KEY: 비공개, 영화진흥위원회 오픈API 키 (kobis.or.kr/kobisopenapi), Vercel에도 넣어야 함
- TMDB_ACCESS_TOKEN: 비공개, TMDB API Read Access Token (비상업 개인 용도로 발급), Vercel에도 넣어야 함
- TEAM_ACCESS_KEY: 비공개, 출시 전 우리 팀 비밀 링크 키 (아래 "출시 전 접근 막기")
- SITE_OPEN: 배포 환경에서 true면 모두에게 열림
- ANTHROPIC_API_KEY: 비공개, 티켓 사진 인식용 Claude API 키 (src/lib/ticket/extract.ts, 서버에서만), Vercel에도 넣어야 함
- NEXT_PUBLIC_ 붙은 건 빌드할 때 번들에 박힘 -> Vercel에서 값 바꾸면 재배포해야 적용
- 코드에서 꺼낼 땐 src/lib/env.ts의 getSupabaseEnv() / requireEnv(process.env.XXX, "XXX") 사용 (`!` 금지)
- process.env[name]처럼 동적으로 꺼내지 않기 (NEXT_PUBLIC_ 값이 번들에 안 박혀서 브라우저에서 undefined)

## 배포

- main에 push하면 Vercel Production으로 바로 배포 (chagokmovie.site, 가비아에서 삼 · www는 여기로 리다이렉트)
- Vercel Hobby 플랜
- 함수 리전 icn1(서울): vercel.json regions. Supabase가 ap-northeast-2(서울)라 맞춤 (기본값 iad1이면 DB 조회마다 미국 왕복)

## 출시 전 접근 막기 (2026-12-23)

- 배포 환경은 기본이 닫힘: 랜딩(/ 에 rewrite · /welcome) · /privacy만 열리고, 나머지 화면은 /로, API · 서버 액션은 403 (src/lib/prelaunch.ts, proxy.ts에서 로그인 검사보다 먼저). cron은 통과
- 개발 서버(NODE_ENV=development)는 항상 열림
- 우리 팀: https://<주소>/team-access?key=<TEAM_ACCESS_KEY>를 한 번 열면 그 브라우저에서 90일 동안 앱을 씀 (로그인은 따로). 키를 바꾸고 재배포하면 예전 링크 · 쿠키는 못 씀
- 배포하기 전에 Vercel에 TEAM_ACCESS_KEY를 넣어야 함 (없으면 우리도 못 들어감)
- 관리자 화면(/admin)도 출시 전에는 팀 링크로 들어온 브라우저에서만 열림 (admin.md)
- 출시 직전에 데모 데이터 지우기 (아직): scripts/clean-demo.sql을 Supabase SQL Editor에서 실행
  - 관람 리뷰를 로그인 없이도 볼 수 있어서, 안 지우면 데모 유저 리뷰가 누구에게나 "실관람 리뷰"로 보임. 랭킹에도 데모 유저가 나옴
  - 시연용으로 우리 계정에 넣은 데모 카드 · 리뷰도 같이 지워지고 되돌릴 수 없음
- 출시: Vercel에 SITE_OPEN=true 넣고 재배포 (랜딩이 빌드 때 만들어져서 재배포해야 버튼이 바뀜)
- 화면만 막는 것이라 Supabase 가입 API는 따로: 대시보드 Authentication에서 새 가입 끄기, 출시 때 다시 켜기

## 메일 (SMTP)

- Supabase Auth 메일(가입 · 비밀번호 재설정 인증번호)은 Resend SMTP로 보냄 (Supabase 대시보드 Authentication SMTP 설정, 코드엔 안 남음)
- Resend 도메인: mail.chagokmovie.site (Verified, 2026-12-22 추가). 보내는 주소는 꼭 @mail.chagokmovie.site (@chagokmovie.site는 인증 안 돼서 실패)
- 보내는 주소가 resend.dev면 테스트 발송이라 Resend 계정 이메일로만 감, 다른 주소는 실패 (토스트 "인증번호를 보내지 못했어요.")
- 메일 본문은 대시보드 Authentication > Emails 템플릿, 번호는 {{ .Token }}. 재설정은 Reset Password 템플릿을 씀 (2026-12-23 한국어 + {{ .Token }}으로 바꿈, Reset template을 누르면 링크만 있는 기본으로 돌아가니 누르지 않기)
- 커스텀 SMTP를 쓰면 Supabase 조직 멤버 초대로는 안 풀림 (그건 기본 메일 서버 제한)
- Supabase SMTP: noreply@mail.chagokmovie.site · 이름 "차곡" · smtp.resend.com:465 (2026-12-23 화면 확인). 네이버 주소로 재설정 메일 도착 확인 (2026-12-23)
- 도메인 이름 · vercel.app 리다이렉트 · 검색엔진 등록은 seo.md

- 랭킹 cron(/api/cron/rankings, 매일 00:00 KST)은 집계 전에 개인정보 보유 기간 정리도 함 (lib/retention/daily-cleanup.ts: 휴지통 카드 · 티켓 사진 · 티켓 정보 · 문의 · 로그인 기록, 실패해도 집계는 함, 로그 [cleanup], privacy.md)

## keep-alive cron

Supabase 무료 플랜은 한동안 안 쓰면 일시정지됨 -> 매일 한 번 DB 조회해서 막음

- Supabase Cron(pg_cron)이 아니라 Vercel Cron 씀 (Supabase Integrations의 Cron은 "not installed"가 정상)
- vercel.json: 매일 03:00 UTC (한국 정오쯤), Hobby라 최대 1시간 늦을 수 있음
- src/app/api/cron/keep-alive/route.ts: Authorization: Bearer $CRON_SECRET 확인 후 keep_alive 테이블 조회
- auth.getSession()은 쿠키만 읽고 Supabase에 요청 안 보냄 -> keep-alive로 못 씀, 꼭 실제 테이블 조회

잘 돌고 있는지 확인

- Vercel -> Settings -> Cron Jobs에서 Run 누르고 Logs에서 확인
- Runtime Logs는 console 출력만 보임 (성공하면 아무것도 안 찍어서 비어있음)
- Request Logs에서 requestPath:/api/cron/keep-alive 로 보면 상태 코드 나옴
- 200 정상 / 401 CRON_SECRET 문제 / 500 Supabase 조회 실패
- Hobby는 로그가 최근 1시간만 남음 -> 정오에 돈 건 오후엔 안 보임

로컬에서 확인

curl -H "Authorization: Bearer $(grep '^CRON_SECRET=' .env.local | cut -d= -f2-)" http://localhost:3000/api/cron/keep-alive

## 랭킹 집계 cron

- vercel.json: 매일 15:00 UTC (한국 00:00), Hobby라 최대 1시간 늦을 수 있음 -> 기준 시각은 refresh_rankings가 00:00으로 고정
- src/app/api/cron/rankings/route.ts: CRON_SECRET 확인 후 admin-client로 보유 기간 정리(runDailyCleanup) -> refresh_rankings 호출 (Hobby라 cron을 더 늘리지 않고 여기에 붙임)
- 확인 방법은 keep-alive와 같음 (Request Logs requestPath:/api/cron/rankings)
- 로컬: curl -H "Authorization: Bearer $(grep '^CRON_SECRET=' .env.local | cut -d= -f2-)" http://localhost:3000/api/cron/rankings

## iframe 막기

- next.config.ts headers: 모든 주소에 frame-ancestors 'none' · X-Frame-Options DENY (2026-12-24). 다른 사이트에 차곡을 iframe으로 넣어야 하면 여기를 풀기

## 폰으로 개발 서버 접속

- next.config.ts의 allowedDevOrigins랑 Supabase Redirect URLs에 같은 사설 IP가 있어야 함
- 지금 값: 192.168.*.*, 172.*.*.*, 10.64.120.123, 192.0.*.* (Redirect URLs는 Supabase 대시보드에서 확인)
- iPhone Safari가 예전 CSS를 계속 쓸 때가 있음 (새로고침해도 그대로) -> 새로 만든 클래스만 안 먹어서 크기 0 · 간격 없음처럼 보임
- 폰에서만 깨지면 코드 고치기 전에 개인정보 보호 탭이나 새 탭으로 먼저 확인
- 아이폰 핫스팟(통신사 데이터)에 맥북을 붙이면 IPv6 전용이라 맥북에 IPv4 주소가 없음 (ipconfig getifaddr en0이 비어 있음)
  - next dev의 Network 주소 192.0.0.x는 맥북 안의 가상 주소라 폰에서 안 닿음
  - 이럴 땐 맥북과 폰을 같은 일반 Wi-Fi에 붙이고 ipconfig getifaddr en0로 나온 주소:3000으로 접속 (터널은 안 쓰기로 함, 2026-12-06)
- 학교 · 회사 · 카페 Wi-Fi는 기기끼리 통신을 막는 경우가 많음 (같은 Wi-Fi여도 폰에서 안 열림)
- 그래도 이상하면 화면에 측정값 띄우는 임시 컴포넌트로 확인 (getComputedStyle, document.styleSheets에 새 클래스 있는지)

## Claude Code 설정

- CLAUDE.md, .claude/docs, .claude/skills, .agents/, skills-lock.json, .mcp.json은 커밋함
- 개인 설정(.claude/settings.local.json, .claude/backup/, CLAUDE.local.md)만 .gitignore
- .mcp.json: Figma MCP (https://mcp.figma.com/mcp)
- .claude/skills/agent-browser: 외부에서 설치한 브라우저 확인용 스킬 (.agents/에 실제 파일)
