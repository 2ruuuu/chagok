# CLAUDE.md

차곡 작업할 때 매번 지킬 것만 적어둠
자세한 건 .claude/docs/ 에 있음

## 프로젝트

차곡: 영화 티켓으로 관람 인증하고, 본 영화를 카드로 모으는 아카이브
인증이 번거로운 건 일부러 그런 것
쉽게 얻으면 모을 이유가 없음
"더 편하게" 바꾸자는 제안은 이 방향이랑 안 부딪히는지 먼저 생각하기

## 명령어

npm run dev
npm run build
npm run lint(biome check)
npm run format(biome check --write, 포맷 + import 정렬)
npx tsc --noEmit
npm test (vitest run)

- Biome만 씀 (ESLint, Prettier 없음)
- 테스트는 Vitest, 티켓 판정 코드(티켓 글자 정리 · 지점 대조 · 영화 대조 · 카드 등급)와 접근 규칙(proxy matcher · 출시 전 접근 막기 · 비로그인 접근 · 로그인 뒤 돌아갈 주소), 가입 미완료 계정 파기, 관리자 확인 · 승인 폼. 코드 옆에 xxx.test.ts로 두고, 외부 API는 fetch를 가짜로 바꿔서 실제로 안 부름
- lib/ticket · lib/cards/tier.ts · constants/theaters.ts · src/proxy.ts · lib/supabase/proxy.ts · lib/retention · lib/admin.ts · app/admin/tickets/schemas.ts를 고치면 npm test 돌리기 (hook은 테스트를 안 돌림)
- Stop hook(.claude/hooks/check.sh)이 끝낼 때 Biome 자동 수정 후 tsc · lint 검사, 실패하면 고치고 다시 끝내기
- git pre-commit hook(.githooks/pre-commit)이 커밋할 때 스테이징된 파일을 Biome으로 자동 수정, 못 고치는 에러면 커밋 막음 (npm install 때 prepare가 core.hooksPath 설정)

## 기술 스택

- Next.js 16 App Router(src/)
- React 19 + React Compiler
- TS strict
- Tailwind v4
- Supabase
- Vercel
- Zustand (티켓 인증 진행 상태, app/verify/_stores/useVerifyStore.ts)
- 별칭 @/* = src/*

## 폴더 구조

- app/(auth): 로그인 · 회원가입
- app/(main): 로그인 이후 메인 화면
- components/: 공통 컴포넌트
- lib/supabase/: 클라이언트 4개 + proxy
- app/(detail): 하단 바 없는 전체 화면 (카드 상세 /collection/[cardId])
- app/(main)/(themed): 테마 화면 + 하단 바 (마이 · 로그인할지 묻는 화면 /login-required)
- app/(sub): 테마 화면, 하단 바 없음, 데스크톱은 TopNav (프로필 편집 · 알림 · 나의 기록 · 설정 · 카드 등급 안내 · 관람 리뷰/메모 수정)
- 테마 화면은 ThemedScreen(data-theme) 안이라 시맨틱 토큰이 테마 값으로 바뀜, 지금은 dark만 (화이트 · 나이트 모드는 나중에)
- app/admin: 관리자 화면 (admins에 있는 회원만, admin.md)
- mocks/: 여러 라우트가 같이 쓰는 목데이터 (DB 생기면 교체)
- hooks: 훅들
- constants: 상수들
- 한 라우트에서만 사용하면 _components/
- 여러 곳에서 사용하면 components/

## 코드 규칙

- 폴더: kebab-case, 예시(ticket-card)
- 컴포넌트: PascalCase, 예시(TicketCard.tsx)
- 대소문자만 바꿀 땐 git mv (안 할 시 Vercel 빌드 깨짐)
- UI 라이브러리 안씀, variant는 cva + cn()
- 서버 액션: Promise<{ error }> 반환, 성공 시 redirect. 액션 안에서도 권한 체크
- 폼: react-hook-form + zod, 스키마는 클라이언트 · 서버 공유. watch 대신 useWatch
- 한글 입력: mode "onBlur" + 입력 시 clearErrors
- props 타입은 컴포넌트 바로 위에 interface XxxProps {} 로 작성, (props가 유니온이어야 하는 경우만 type)
- 그 외 타입(데이터 모델, 유니온, z.infer 등)은 type
- 컴포넌트는 화살표 함수로 만들고 파일 맨 아래에서 export default
- 사용자에게 보이는 문구는 해요체
- 뒤로가기로 돌아오면 안 되는 이동은 router.replace
- 환경 변수는 src/lib/env.ts의 getSupabaseEnv() / requireEnv()로 꺼내기 (`!` 금지)
- useMemo, useCallback은 안 씀 (React Compiler가 해줌)
- 꾸밈 이미지는 alt="" + aria-hidden, 아이콘만 있는 버튼은 aria-label
- 개인정보가 바뀌는 작업(새 수집 항목 · 외부 서비스 · 보관 기간 · 공개 범위)이면 처리방침 · 가입 동의서도 같이 (privacy.md)

## 스타일

- Tailwind 클래스만
- CSS 모듈, 인라인 style 안 씀 (JS로 계산하는 동적 값만 예외)
- 복잡한 효과는 @utility로 (src/app/card-effects.css), 토큰은 src/app/globals.css
- 기본 색 · 글자 크기 · 그림자 · 브레이크포인트가 꺼져있음
- text-sm, bg-[#...] 금지 -> 토큰 사용
- 색은 시맨틱 토큰 먼저, 없으면 아토믹
- 글자는 text-heading2 같은 클래스 하나로, 굵기만 font-*로 덮기
- 모바일 퍼스트 (기본 375 / md 768 / xl 1440), 좌우 여백 px-5
- 가로 스크롤 상자 안에 absolute(sr-only 포함) 있으면 상자에 relative (없으면 페이지 가로 스크롤)
- 폰에서만 깨지면 Safari CSS 캐시부터 의심 (infra.md 폰 접속 참고)
- 토큰 추가하면 cn.ts의 extendTailwindMerge에도 추가

## 아이콘 규칙

- 시안에 있는 아이콘은 Figma에서 svg로 받아 assets/icons/에 두고 next/image로
- 시안에 없는 아이콘이 나오면 물어보기

## Supabase

- 브라우저 client.ts / 서버 server.ts(await) / RLS 우회 admin-client.ts (서버만) / 비밀번호 재설정 전용 stateless-client.ts (서버만)
- 새 테이블은 RLS + 정책 + grant 같이 (grant 없으면 42501)
- 스키마는 마이그레이션으로만
- SQL Editor에서 테이블 건드리지 않기

## 문서

- 기획 판단 필요할 때: .claude/docs/product.md
- 티켓 인증 (화면 · API · 테이블): .claude/docs/ticket-verify.md
- 화면 · 컴포넌트 · Figma: .claude/docs/design-system.md (랜딩 /welcome 포함)
- 관리자 화면 (/admin 검수 · 막힌 회원 · 문의 · 공지 · 리뷰): .claude/docs/admin.md
- DB: .claude/docs/supabase.md
- 로그인 · 회원가입: .claude/docs/auth.md
- 환경 변수 · 배포 · cron · 출시 전 접근 막기(lib/prelaunch.ts): .claude/docs/infra.md
- 분석 · 에러 · 성능 도구 (Amplitude · Sentry · Speed Insights): .claude/docs/monitoring.md
- 검색 노출 (SEO · 도메인 · 검색엔진 등록): .claude/docs/seo.md
- 개인정보 처리방침 · 보유 기간 자동 파기: .claude/docs/privacy.md
- 점검 기록 (확인한 것 · 아직 안 한 것): .claude/docs/checks.md, 점검 전에 먼저 보고, 점검할 때마다 결과를 꼭 적기

## 물어보고 할 것 / 하지 말 것

- db push, git push는 먼저 물어보기 (main push = 바로 배포)
- .env.local 건드리지 않기, 시크릿 키 코드에 넣지 않기
- admin-client.ts를 @supabase/ssr로 바꾸지 않기

## 버전 주의

- Next 16: middleware.ts 대신 src/proxy.ts
- Next 16: Image의 priority 대신 preload
- Next 16: params, searchParams는 await 해서 씀. 타입은 PageProps<"/경로">, LayoutProps<"/경로">
- Zod 4: z.string().email() 대신 z.email(), 에러 문구는 message 대신 error

## 지금 상태

- 끝: 이메일 가입/로그인, 티켓 카드 · 캐러셀 · 카드 묶음, 홈(내 카드 · 이번 달 수집 현황 cards 실데이터), 하단 바 아이콘, 랭킹(매일 00:00 집계 · 순위 변화 · 반응형), 컬렉션 · 카드 상세(cards 실데이터, 이미지로 저장 · 공유), 마이 · 프로필 편집(닉네임 · 사진) · 설정 다크 테마(ThemedScreen) · 반응형(가운데 한 열), 알림(검수 결과 + 공지사항 한 목록 · 읽음 처리 · 종 빨간 점), 공지사항(/notices 목록 · 읽는 화면, 알림 · 마이에서 들어옴), 홈 인기 영화(KOBIS) · 곧 개봉(TMDB) 실데이터, 인기 영화 전체 보기(/movies/popular), 곧 개봉 전체 보기(/movies/upcoming, 30일 안 전부 · 관람 등급 아이콘), 카드 등급 테두리(노테두리 · 브론즈 · 실버 · 골드 · 다이아 · 레드, product.md 카드 등급), 전체 화면 반응형(로그인 · 가입 · 카드 상세 포함), 티켓 인증 서버(인식 · 3사 지점 대조 · 확인 요청 · 카드 발급 · 검수 승인/반려, ticket-verify.md 구현 상태), 랜딩(/welcome, 로그인 전 소개 · 반응형, design-system.md 랜딩), 개인정보 처리방침(/privacy 공개 · 보유 기간 매일 자동 파기, privacy.md), 검색(/search, 반응형 · TMDB 제목 검색 상위 10편 · 최근 검색어는 기기 localStorage · 인기 영화는 어제 박스오피스), 영화 상세(/movies/[TMDB id] · 실관람 리뷰 전체보기 /reviews, 반응형 · 실관람 리뷰 정렬 · 공감 실제 저장, design-system.md 영화 상세), 설정 로그아웃 · 연결된 계정(보기 · 반응형) · 탈퇴(안내 · 이유 익명 저장 · 완료 화면 · 반응형) · 서비스 알림(설정값 저장 · 반응형) · 휴지통(카드 상세 삭제 -> 휴지통 30일 · 복구 · 영구 삭제 · 반응형) · 문의하기(inquiries + 디스코드 알림 · 반응형), 관람 리뷰 · 메모 수정(카드 상세 ⋮ 메뉴 · 나의 기록 -> /collection/[cardId]/review · /memo, 반응형), 나의 기록(/my/records, 나의 감상 · 관람 리뷰 탭 · 감상 없는 카드 목록, 반응형), 404 화면(없는 주소 · 카드 · 영화 · 공지, 반응형), 불러오기 실패 화면(다시 시도, 반응형), 로그인 없이 둘러보기(홈 · 검색 · 영화 상세는 열림, 나머지는 로그인할지 묻는 화면, product.md), 관리자 화면(/admin, 티켓 검수 · 인증 취소 · 막힌 회원 풀기 · 문의 · 공지 · 리뷰 가리기 · 처리 기록, admin.md)
- 남음 (auth.md 할 일 참고)
  - 랜딩: 로그인한 사람이 /welcome에 오면 /로, 첫 카드 직후 홈 화면 추가 안내 (product.md 랜딩)
  - 소셜 로그인 실제 테스트 (코드 연결 · 약관 동의 · 가입 완료 기준 변경은 끝)
  - 비밀번호 재설정: 끝까지 확인함 (2026-12-24), 소셜 계정 이메일 안내까지 (2026-12-26)
  - 영화 상세: 리뷰 상세 · 스포일러 가리기 · 목데이터(mocks/movie-reviews.ts) 지우기
  - 별 아이콘 (관람 리뷰 · 컬렉션 별점, 지금은 자리 비움 / "별점" 글자)
  - 본격 배포 전 Amplitude · Sentry · Speed Insights 붙이기 (monitoring.md)
  - SEO: 코드 · 도메인은 끝, 남은 건 검색에 나오는지 확인 (seo.md)
  - 인기 영화 전체 보기: 홈 섹션이랑 내용 겹침 -> 디자이너랑 방향 정하기 (design-system.md 열린 질문)
  - 카드 등급: 1차 구현 끝(/card-demo에서 확인) · 등급 안내(/collection/tiers) · 공유 이미지 테두리, 디자이너 확인 · 보조 배지(음향 · 좌석)는 아직 (product.md 카드 등급)


- Codex 리뷰 결과가 나와도, 내가 요청하기 전에는 코드를 수정하지 않는다. 결과 요약과 수정 제안만 한다.