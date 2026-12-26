# design-system.md

화면 · 컴포넌트 만들 때, Figma 시안 옮길 때 읽기
요약은 CLAUDE.md 스타일 참고

## 시안 위치

- Figma ChaGok 파일 (4YdbrF8MOh62HlcTE1nRQV)
- 디자인 시스템 페이지 Foundation 섹션 (node 1:3)
- 토큰은 전부 src/app/globals.css의 @theme

## 시안 수치 뽑기 (tools/figma-spec)

- 캡처로 크기를 재지 말고 이 플러그인으로 뽑은 수치를 기준으로 (캡처는 모양 확인용)
- 설치: Figma 데스크톱 앱에서 Plugins > Development > Import plugin from manifest... -> tools/figma-spec/manifest.json
- 실행: 편집할 수 있는 파일에서만 됨, 보기 권한이면 내 드래프트로 복제하고 실행
- 뽑은 파일은 tools/figma-spec/specs/에 (깃에 안 올라감)
- 대조: 화면을 375 폭으로 띄우고 요소 위치 · 크기 · 글자 · 색을 재서 수치와 비교

## Figma 변수 -> Tailwind 클래스

- 변수명의 / 를 - 로, 소문자로
- 예시: Label/Normal -> text-label-normal
- 예시: Background/Normal/Alternative -> bg-background-alternative
- 예시: Line/Normal -> border-line-normal
- Opacity/* 토큰은 투명도로 (bg-primary-40/8)

## 색

- 시맨틱 먼저: label-*, background-*, fill-*, line-*, status-*, interaction-*, material-dimmer
- 없으면 아토믹: primary-*, secondary-*, neutral-*, cool-neutral-*, common-*, status-{red|yellow|green|blue}-*
- 브랜드 색: primary-40 (#a8342a, 배지 · 체크 · 하단 바 빨간 원 · 포커스 테두리)
- 빨간 버튼: primary-50 (#972f26), hover 60, active 70 (2026-12-20 시안 값으로 앱 전체 변경)
- 다크 모드 토큰은 시안에 아직 없음

## 글자

- text-{display1|display2|heading1~3|body1~3|label1~3|caption1|caption2}
- 클래스 하나에 크기 · 행간 · 자간(-1%) · 기본 굵기 다 들어있음
- Figma랑 굵기만 다르면 font-*로 덮기
- 예시: Heading2/Semibold -> text-heading2 font-semibold
- 예시: Label1/Medium -> text-label1 font-medium
- 폰트는 Pretendard Variable 1.3.9, 기본 font-sans. src/assets/fonts/pretendard/pretendard.css를 layout.tsx에서 불러옴
  - 글자 묶음 92개로 나눈 공식 파일(npm pretendard의 dist/web/variable/woff2-dynamic-subset)이라 화면에 나온 글자가 든 묶음만 받음. next/font/local은 묶음별 글자 범위(unicode-range)를 못 정해서 안 씀
  - ChagokExtra.*: 공식 묶음에 없는 글자(á · ñ, 그리스 · 키릴 문자 등)를 통짜 파일(dist/web/variable/woff2/PretendardVariable.woff2)에서 pyftsubset으로 뽑은 것. 고친 글꼴엔 Pretendard 이름을 못 써서(OFL) 이름이 다름
  - 버전을 올리면 묶음 · unicode-range · ChagokExtra를 같이 새로 만들기
- 랜딩(/welcome) 큰 제목 전용: text-hero1(56, 데스크톱) · text-hero2(44, 태블릿). 앱 화면은 display1까지만 (2026-12-11, 시안 없이 만든 것)

## 그림자 · 블러

- shadow-{xs|sm|md|lg|xl} = Figma Shadow/Normal/*
- shadow-spread-{sm|md} = Figma Shadow/Spread/*
- shadow-drop-100 = Figma Drop Shadow/100 (0 1 4 0, #0c0c0d 5%)
- 블러: backdrop-blur-chrome (64px)

## 간격 · 레이아웃

- Tailwind 기본 spacing(4px 단위) 그대로 씀
- 시안은 8px(가끔 4px) 기준, 미세 조정은 2px · 1px
- 모바일 375px 기준, 좌우 여백 20px(px-5), 4컬럼
- body에 min-w 안 둠 (375 미만 폰에서 페이지가 375로 유지돼서 가로 스크롤 생김)
- 가로 스크롤 상자(overflow-x-auto) 안에 absolute 요소(sr-only 포함)가 있으면 상자에 relative -> 없으면 화면 밖 항목의 absolute가 페이지 폭을 늘려 가로 스크롤 생김
- 폭에 맞춰 늘고 주는 카드는 간격 · 좌우 여백 고정, 남는 폭을 카드가 나눠 가짐 (카드 비율 5:7 유지)
- 브레이크포인트: 기본 375 / md 768 / xl 1440 (sm, lg, 2xl은 꺼져있음)
- 반응형 (시안 없이 만든 것): 모바일 ~767 최대 430 · 좌우 20 / 태블릿 md 화면 폭 · 좌우 32 / 데스크톱 xl 최대 1200 가운데 · 좌우 여백 없음 ((main)/layout.tsx)
- 화면 끝까지 닿게 하는 -mx-*는 위 여백에 맞춰 md · xl도 같이 (HorizontalScroll, 홈 MyCardList)
- 데스크톱 상자 기준: 히어로 · 사이드 패널(수집 현황)은 상자(bg-common-0/4 또는 배경 이미지 + 둥근 모서리), 콘텐츠 목록(인기 · 곧 개봉 등)은 상자 없이 열린 영역
- 컬렉션(/collection) 반응형 (시안 없이 만든 것, 2026-11-22): 카드 그리드 모바일 2열 / md 4열(간격 20 · 32) / xl 6열(간격 24 · 40), 데스크톱은 뒤로가기 숨기고 제목 왼쪽 heading1, 카드 제목 body1 · 정보 label2, 연도 탭은 넘치면 가로 스크롤(HorizontalScroll)
  - 카드 상세(/collection/[cardId], (detail) layout)는 아직 430 고정
- 티켓 인증(/verify) 반응형 (시안 없이 만든 것, 2026-11-22): 입력에 집중하는 흐름이라 가운데 한 열, 상단 헤더 없이 뒤로가기만 (verify/layout.tsx)
  - 로그인 · 회원가입 · 찾기((auth)/layout.tsx), 카드 상세((detail)/layout.tsx)도 같은 규칙 (2026-11-29): 모바일 430 / 태블릿 480 / 데스크톱 높이 최대 768 상자 세로 가운데, 상단 헤더(TopNav) 없음
  - 태블릿(md): 최대 480, 높이는 화면 그대로 (BottomCta 키보드 계산이 화면 아래 기준이라 높이를 줄이지 않음)
  - 데스크톱(xl): 높이 최대 768 상자를 세로 가운데 (버튼이 화면 맨 아래로 멀어지지 않게)
  - md부터 제목 heading2 -> heading1, 예시 카드 · 읽는 중 일러스트 160×224 -> 200×280 (스캔 선 거리 --scan-distance 224px), 글 상자 높이 200 -> 240
- 데스크톱(xl)은 하단 바 대신 상단 헤더 components/top-nav/TopNav (chagok 로고 · 글자 메뉴 · 알림 · [티켓 인증]), 메뉴 목록은 constants/nav.ts (BottomNav와 같이 씀)
- 화면 제목 정렬 (2026-12-12): 모바일 · 태블릿은 상단 바 가운데, 데스크톱(xl)은 제목이 무엇이냐로 나눔
  - 화면 이름이 제목 (설정 · 알림 · 연결된 계정 · 랭킹 · 컬렉션 · 인기/곧 개봉 전체 보기 등): 데스크톱은 왼쪽 heading1, 본문 왼쪽 끝과 한 선 (PageHeader 기본값)
  - 내용 이름이 제목 (실관람 리뷰 전체보기의 영화 제목): 데스크톱도 가운데 (PageHeader centerTitleOnDesktop)
  - 상단 바가 아닌 본문 제목은 이 규칙 밖: 티켓 인증 · 로그인 · 가입처럼 가운데 한 열에 집중하는 흐름의 가운데 제목, 영화 상세의 포스터 아래 제목
  - 새 화면은 직접 header를 만들지 말고 PageHeader 쓰기 (랭킹 · 컬렉션 · 전체 보기의 직접 만든 header도 같은 규칙으로 맞춰져 있음)

## cn()

- 클래스 합칠 땐 cn() (src/lib/cn.ts)
- globals.css에 텍스트 · 그림자 · 블러 토큰 추가하면 cn.ts의 extendTailwindMerge에도 추가 (안 하면 tailwind-merge가 클래스 잘못 지움)

## 카드 효과 (src/app/card-effects.css)

Tailwind로 쓰기 힘든 효과(포인터 따라 움직이는 그라디언트, mask, ::before/::after, @property, 키프레임)는 여기에 @utility로 만들고 클래스처럼 씀

- 티켓 카드: card-scene, card-tilt, card-parallax, card-face, card-holo, card-glare, card-glare-back, card-sheen, card-back-bg, card-guilloche, card-notched, foil-text, holo-text, holo-ring
- 카드 묶음: card-stack-item(왼쪽 · 아래 그림자), card-holo-static, holo-border
- 작은 카드 그림자: card-mini-shadow (아래 그림자 + 흰 10% 테두리, 관람 리뷰 · 컬렉션)
- 테마: ease-spring, animate-card-wobble, animate-card-sheen
- 랜딩: landing-reveal (스크롤해서 화면에 들어올 때 아래에서 떠오름). animation-timeline: view()를 아는 브라우저만 움직이고 모르면 그대로 보임, 동작 줄이기면 없음
- 홀로그램 색은 :root의 --holo-*
  - card-holo-static(컬렉션 · 카드 묶음 작은 카드)만 초록을 회색 쪽으로 낮춤(green-30 45% + neutral-50) + 투명도 0.3 (2026-12-02): 초록이 제일 밝아 color-dodge에서 카드 왼쪽 위가 초록빛으로 번졌음
- card-scene 붙은 바깥 요소에 포인터 값(--px, --py, --rx, --ry, --hyp, --lift)이 들어가고 안쪽 레이어가 읽어서 움직임
- 새로 만들 땐 Tailwind 기본 클래스랑 이름 안 겹치게 (ring 같은 이름은 holo- 붙이기, text-로 시작하면 tailwind-merge가 헷갈려서 foil-text)
- 움직이는 효과는 prefers-reduced-motion일 때 멈추는 것까지 같이 작성
- 계속 도는 효과는 transform · opacity로만 (background-position · 커스텀 속성(@property) 애니메이션은 매 프레임 다시 그려서 렉)
- 카드 앞면 VERIFIED 배지는 없앰 (2026-12-06, MiniCard · TicketCard · 공유 이미지 전부): 인증 표시는 뒷면 "관람 인증" + 인증번호로. 배지용 회전 테두리(holo-ring · animate-holo-ring)도 같이 지움
- TicketCard active=false(캐러셀 옆 카드)면 빛 쓸기 없음, 가운데 카드만 움직임
- 카드 등급 테두리 (2026-12-02, 6단계, 등급 규칙은 product.md 카드 등급)
  - card-frame: 금속 테두리 바탕. 색 --frame-dark/mid/light/ink, 반사 세기 --frame-shine, 헤어라인 --frame-grain (포인터 따라 반사 줄 이동)
  - frame-bronze · frame-silver · frame-gold · frame-diamond · frame-red 가 이 변수만 바꿈
  - 재질로 구분: 브론즈 어두운 구리(반사 10%, 무광) < 실버 무채색 은(45%) < 골드 노란 금(55%) + 반짝이 < 다이아 푸른 얼음빛(45%) + card-frame-prism(은은한 무지개, color 블렌드) < 레드 와인빛(28%) + 포스터 창 가는 금 테 + holo-gold + 금박 글자
  - 다이아 · 레드는 브론즈 · 실버처럼 은은하게 (2026-12-02): 커팅 면 · 진한 무지개 · 센 반짝이를 넣었더니 너무 화려해서 뺌, 반짝이는 --sparkle-base · --sparkle-gain으로 약하게
  - card-frame-sparkle: 골드 · 다이아 · 레드, 색 · 블렌드 · 세기는 --sparkle-color · --sparkle-blend · --sparkle-base · --sparkle-gain (레드 금가루, 다이아 normal, 둘 다 약하게)
  - card-art-window: 포스터 창 테두리 색 · 두께는 --window-rim · --window-rim-width (기본 검은 1px, 레드 금 1px)
  - 명판 글자: plate-engrave(--frame-ink + 흰 하이라이트), 레드만 foil-gold. 브론즈는 바탕이 어두워서 ink를 밝게
  - 등급 뒷면 (브론즈 · 실버 · 골드 · 레드, 노테두리 · 다이아는 기본 뒷면): TicketCard backTierVariants
    - back-*: 바탕(card-back-bg의 --back-base) + 금속 글자 색(--foil), 글자가 흰색이라 등급 색을 neutral-99에 섞어 어둡게
    - holo-bronze · holo-silver · holo-gold · holo-wine: 뒷면 무지개 띠 · 홀로그램(--holo-*)을 등급 색 한 계열로
    - 머리글(CHAGOK TICKET, 레드는 CHAGOK LANDMARK) · 포맷은 foil-metal (--foil 색 금속 글자, 레드 명판도 이걸 씀)
    - 레드 뒷면은 holo-wine: holo-gold를 쓰면 금 띠가 섞여 바탕이 갈색으로 보였음
  - 레드는 쨍한 red-60 대신 red-80 · red-99(와인 · 버건디), 밝은 쪽만 금을 살짝 섞음 (red-60은 싸 보였음)
  - 다이아는 blue-15 · blue-30으로 푸르게: 흰색 위주면 실버랑 비슷해 보였음
  - 반사 줄(card-frame 첫 레이어)은 좁게(45~55%) 유지: 넓히면 쉬고 있을 때 테두리 전체가 하얗게 떠서 글자가 안 보였음
  - 골드는 yellow-40 · yellow-20으로 채도 높게: medal-gold 그대로면 브론즈랑 비슷한 갈색으로 보였음

## 아이콘

- 시안 아이콘은 Figma에서 svg로 받아 src/assets/icons/에 두고 next/image로
- svg import는 컴포넌트가 아니라 이미지 객체 -> <Icon /> 말고 <Image src={Icon} />
- 색이 파일에 박혀 있어서 text-*로 색 안 바뀜
- 상태따라 색이 바뀌면 색별로 svg 따로 받아서 바꿔 끼우기 (check / check-active, eye / eye-off)
- 꾸밈 아이콘은 alt="" + aria-hidden

## 공통 컴포넌트 (src/components/)

- Button: 기본 type="submit" -> 폼 안 일반 버튼은 type="button", 페이지 이동은 <Link className={buttonVariants()}>
- Button variant: primary, disable, outline, secondary(어두운 보조, 이미지로 저장), neutral(확인 창 취소), light(밝은 버튼, 인증번호 재전송), google, kakao / size: xl
- CircleButton: 동그란 소셜 로그인 버튼 (provider: google, kakao), type="button"
- BackButton: onClick 없으면 router.back()
- AuthHeader (app/(auth)/_components): 로그인 · 가입 · 비밀번호 재설정 · 약관 상세의 뒤로가기 줄, 높이 48. 동작은 onBack으로 넘김
- TextInput: labelText, error, helperText(에러 있으면 에러로 바뀜), suffix
- TextInput suffix는 기본 pointer-events-none -> 버튼 넣으면 pointer-events-auto
- TextInput 나머지 props는 input으로 넘어감 -> {...register()} 바로 사용
- TextInput은 반투명 어두운 입력창 하나 (흰 입력창은 프로필 편집까지 어둡게 통일해서 없앰), 라벨과 입력창 간격을 바꿀 땐 labelClassName
- TextInput onClear: 넘기면 포커스 없을 때 × 지우기 버튼 (입력 중엔 숨김), 값 있을 때만 넘기기 (`onClear={email ? clearEmail : undefined}`)
- 지우기 핸들러는 setValue("") + clearErrors + setFocus
- PasswordInput: 눈 아이콘(보기/숨기기, 버튼 32 · 오른쪽 끝에서 8) 붙은 비밀번호 칸, TextInput props 그대로 받음 (type · suffix 빼고)
- BottomCta: 하단 버튼 영역, 키보드 올라오면 키보드 위로 같이 올라감 (화면 높이 안 넘는 페이지 전제). 올리면 입력칸을 덮는 작은 화면에서는 안 올림 (입력칸 아래 안내 문구는 덮을 수 있음). 버튼 위 여백(pt)은 빈자리로 보고 입력칸과 10만 남기고 올림
  - 큰 글 상자(인증 리뷰 · 메모, 리뷰 · 메모 수정)는 키보드가 열린 동안 모바일에서 200 -> 144로 줄여 버튼 자리를 만듦 (안 줄이면 iPhone 17 · 17e에서 버튼이 키보드 뒤에 가려짐, 2026-12-26)
  - 키보드 높이는 useKeyboardInset: clientHeight - visualViewport(height + pageTop). window.innerHeight는 iOS에서 같이 줄어서 안 씀 (2026-12-23)
- BottomSheet: open, onClose, labelledBy, dismissible(false면 배경 탭 · ESC · 뒤로가기로 안 닫힘), above(시트 위에 붙는 토스트 등). 위 모서리 20 (시안, 2026-12-20)
- 포커스 테두리: `outline-none focus-visible:outline-2 focus-visible:outline-primary-40`. Tailwind v4의 outline-none은 테두리 모양 변수까지 none으로 바꿔서 outline-2가 안 그려짐 -> globals.css의 `.outline-none`에서 변수를 되돌림 (지우면 전부 안 보임)
- 버튼으로 만든 라디오(별점 · 좌석): radiogroup에 onKeyDown={handleRadioKeyDown}(lib/radio-keys.ts), 항목 tabIndex는 고른 것(없으면 첫 항목)만 0
- BottomSheet는 포커스 가두기 · 스크롤 잠금 · 닫히면 포커스 복귀까지 처리함
- 창(시트 · 전체 화면 오버레이)을 새로 만들면 hooks/useCloseRequest로 닫기: ESC + 안드로이드 뒤로가기(CloseWatcher, 이전 화면으로 안 가고 맨 위 창만 닫힘). BottomSheet · 약관 본문이 씀, Dialog는 네이티브 dialog라 브라우저가 해줌 (2026-12-26)
- Toast: message가 null이면 숨김, 위치 · 시간은 쓰는 쪽에서 정함. 모서리 4 · cool-neutral-80 90% · label2 · shadow-xl (시안, 2026-12-20)
- TermsContent: constants/terms.ts의 약관 데이터를 그려줌
- TicketCard compact: 모바일에서 280×392 · 모서리 16 · 뒷면 제목 text-ticket-title(22), 카드 상세 · 홈 캐러셀 (발급 완료는 300×420 그대로)
- TicketCard 뒷면 원제: 길면 제목 아래 한 줄로 내리고 넘치면 …, 제목은 낱말 단위로 줄바꿈 · 최대 두 줄 (md부터 전부 + 모바일 compact, 2026-12-21). 모바일 300 카드는 아직 제목 옆
- TicketCard: flipped, onFlippedChange 넘기면 밖에서 앞뒷면 제어, 안 넘기면 알아서 관리
- TicketCarousel: 가운데 카드에 포커스, scroll-snap + 스크롤 위치로 크기 · 어둡기 직접 바꿈 (리렌더 없음, 크기는 안쪽 상자에만: snap 칸에 걸면 중앙에서 비켜 멈춤), 뒤집힌 카드는 하나만
- TicketCarousel 데스크톱(xl): 캐러셀 영역 양 끝(16 안쪽)에 좌우 화살표(chevron-right.svg, 왼쪽은 rotate-180), 첫 · 마지막 카드면 그쪽 화살표 숨김
- CardStack: 최신순 카드 중 앞 5장만 겹쳐서 보여줌 (13장 넘겨도 5장), 클릭 없음, 카드는 MiniCard
- CardStack은 상자 좌우 폭에 꽉 참: 묶음 <ul>은 폭 100% + 비율 296:112, 카드는 그 안에 absolute로 % 배치 (시안 카드 80, 한 장씩 54씩 오른쪽, 296 기준)
- CardFrame: 등급 테두리 공통 (TicketCard 앞면 · MiniCard가 같이 씀). tier가 standard(노테두리)가 아닐 때만 감싸고, 노테두리는 지금처럼 꽉 찬 포스터. 크기는 @container + cqw라 80px 카드부터 큰 카드까지 같은 비율, 각인 글자는 8.75rem 넘어야 보이고 극장 이름은 15rem 넘어야 보임
- MiniCard: 기본 80×112 작은 인증 카드 (요즘 내가 본은 100×140으로 className · sizes 덮어씀) (포스터 + 고정 홀로그램), CardStack · 최근 남긴 관람 리뷰 · 컬렉션 그리드에서 씀. 크게 쓰면 sizes 넘기기
- Dialog: 화면 가운데 확인 창 (네이티브 <dialog> showModal). open, onClose, labelledBy, describedBy. 폭 최대 313 · 모서리 8 · 안쪽 24/16/16, 글자 body2 가운데, 버튼은 16 아래 · 간격 8 (시안, 2026-12-21). 앱의 확인 창 전부 이 모양
- Dialog 버튼 순서: 왼쪽 회색 [취소] · 오른쪽 빨강 [삭제하기]. 삭제 시안은 반대(왼쪽 삭제 · 오른쪽 빨강 취소)지만 다른 확인 창과 같은 순서로 두기로 함 (2026-12-21)
- PageHeader: 모바일 높이 48 (시안, 2026-12-21. 예전 56). 알림 탭 sticky 위치(top-12)도 같이 맞추기
- TicketInfo: 티켓 카드 아래 제목 + 개봉일 | 국가 | 장르 (홈 캐러셀 · 카드 상세)
- 어두운 화면의 바텀시트는 className="bg-neutral-80 px-5 text-static-white"로 덮어씀 (정렬 · 카드 메뉴)
- 데스크톱(xl) 시트 · 메뉴 (2026-12-05, 시안 없이 만든 것): 아래에서 올라오는 시트는 터치 화면 방식이라 데스크톱은 바꿈
  - 버튼에 붙은 짧은 메뉴(정렬 · 카드 ⋮): 버튼 바로 아래 드롭다운 components/dropdown-menu (DropdownMenu · DropdownMenuItem · DropdownMenuSeparator)
    - 오른쪽 맞춤 min-w-40 · neutral-80 상자 + neutral-75 테두리, 항목 h-10 body2, 고른 항목 · 호버 neutral-75, 삭제는 구분선 아래 빨간 글자
    - 열리면 고른 항목(없으면 첫 항목)으로 포커스, 위아래 화살표 이동, 바깥 클릭 · ESC · Tab으로 닫힘 (role menu · menuitem · menuitemradio)
    - 어느 쪽을 열지는 hooks/useMediaQuery(XL_QUERY), 버튼 aria-haspopup도 menu / dialog로 바뀜
  - 그 외 바텀시트(약관 · 가입 그만두기 · 인증번호 도움말 · 정보가 다른가요 · 프로필 사진 · 공유): BottomSheet가 xl에서 가운데 팝업 (최대 400, 네 모서리 둥글게, 손잡이 숨김, 화면보다 길면 안에서 스크롤)
  - 태블릿은 터치라 바텀시트 그대로
- HorizontalScroll: 화면 끝까지 닿는 가로 스크롤 <ul> (레이아웃 px-5를 -mx-5로 상쇄), 각 <li>에 snap-start, 간격 · grid는 className으로
- HorizontalScroll <ul>에 relative 있음 -> 안의 sr-only가 스크롤 밖으로 안 빠짐 (빼지 않기)
- Avatar: 동그란 프로필 사진 (src 없으면 assets/imgs/profile.png), size는 sizes용 px, 크기는 className으로
- BottomNav: (main) 레이아웃 공통 하단 바 (시안 Tab Bar / Liquid Glass). 343×64 어두운 유리 알약(glass-bar), 화면 아래에서 34 띄움(시안 홈 바 영역, 안전 영역이 더 크면 그 값), 아이콘만(글자는 aria-label) → (main) 레이아웃 아래 여백은 40 + 안전 영역만 (바가 스크롤하면 숨어서 바 높이만큼 안 비움)
- BottomNav 칸: 5칸 균등(grid-cols-5), 현재 탭 뒤 밝은 알약(glass-pressed)은 칸 폭 × 52 하나만 두고 탭이 바뀌면 미끄러져 이동(누르는 순간 출발), 아래로 스크롤하면 숨김 · 위로 올리면 다시
- BottomNav 아이콘: 평소 xxx-gray.svg, 현재 탭 xxx-white.svg (home, collection, ranking, my), 인증은 48 빨간 원(bg-primary-40 + tab-primary: 흰 30% 0.5 테두리 · 안쪽 흰 12% · 바깥 0 4 14 primary-40 35%) 안의 certification.svg

## 로그인 · 비밀번호 재설정 (2026-12-20 시안 수치로 맞춤)

- 시안 좌표는 상태 바 56이 포함된 값 -> 화면에서 잰 값과 비교할 때 56 빼기
- (auth) 레이아웃 하단 여백 44 (시안: 버튼 아래 10 + 홈 바 34), BottomCta의 AUTH_LAYOUT_BOTTOM_SPACE와 같이 바꾸기
- /login: 소셜 버튼 글자 label2, 링크 아래로 화면 끝까지 104, "또는" · 링크 label3 neutral-70 (명암비 약 2.3:1인 걸 알고 시안대로 하기로 함)
- 구분선은 line-normal
- 시안과 다른 것: "자동 로그인 설정" 없음(auth.md), 뒤로가기 왼쪽 여백은 20으로 통일(시안은 화면마다 16 · 20)
- 시안과 다른 것: 아래 링크(이메일 로그인 | 회원가입, 비밀번호 재설정 | 회원가입)는 글자 전체를 한 덩어리로 가운데 (시안은 왼쪽으로 11~12 치우침)
- 문구 (시안과 다름, 2026-12-20): 로그인 · 가입 화면 제목(h1)은 마침표 없음, "인증번호"는 붙여 씀, 비밀번호 길이는 "8~20자"
- 설치한 앱(PWA) 창: 데스크톱 크롬 · 엣지는 minimal-ui라 창 위에 뒤로가기 · 새로고침, 폰은 standalone 그대로 (app/manifest.ts, 2026-12-22). 앱으로 열었는지는 lib/installed-app.ts
- 스플래시 로고 폭 130 (Splash.tsx), 검은 배경 + 흰 로고

## 회원가입 (2026-12-20 시안 수치로 맞춤)

- 인증번호 제목은 "{이메일} / 주소로 인증번호를 보냈어요" (긴 이메일은 줄바꿈), 재전송 버튼은 비밀번호 재설정과 같은 모양 (CodeForm)
- 비밀번호 불일치 에러가 뜨면 "비밀번호 일치" 규칙 줄은 숨김
- 가입 완료 로고 폭 130 (스플래시와 같게, 시안은 빈 상자)
- 약관 시트 · 도움말 · 가입 그만두기 시트 제목: heading2 bold neutral-80
- 시안과 다른 것
  - 약관 시트에 "만 14세 이상입니다 (필수)" 있음
  - 도움말 시트 내용은 우리 것 그대로 (시안의 "문의를 남겨주세요"는 문의하기가 로그인 뒤에만 열려서 못 씀)
  - 이메일 화면 버튼은 늘 "다음" (시안은 빈 화면만 "인증 번호 전송"), "이미 계정이 있으신가요?"는 버튼 위 20 (시안은 화면마다 20 · 40), 키보드가 올라오면 숨김 (시안과 같음)
  - 닉네임 예시는 "촉촉한초코칩" (띄어쓰기를 막는 규칙이라)

## 홈 (/, 2026-12-21 시안 수치로 맞춤)

- 맨 위 줄(모바일 · 태블릿): 왼쪽 chagok 로고 32 높이(시안은 점선 임시 칸) · 오른쪽 검색 · 알림, 그 아래 인사. 데스크톱은 TopNav에 있어서 없음
- 내 카드: TicketCard compact(모바일 280×392), 옆 카드는 260/280 크기 + 배경색 막 60% (흐림 없음). 시안의 VERIFIED 배지 · 포스터 위 10% 막은 안 넣음
- 배경 main-bg.png는 모바일에서 375:460 비율 그대로, 상태 바 56만큼 위에서 시작
- 섹션: MyCardList(캐러셀) -> CollectedCardInMonth -> PopularMovies(요즘 인기 있는 🔥) -> UpcomingMovies(곧 개봉해요 🎬), 1 · 2번 섹션 사이 40 (캐러셀 아래 여백 30 + mt-2.5), 2번부터 섹션 사이 60 (mt-15)
- 태블릿(md): 한 줄 그대로, 가로 스크롤 유지(인기 영화 항목은 300), 이번 달 카드만 왼쪽 글자 · 버튼 / 오른쪽 카드 묶음(296), 히어로 배경은 아래를 흐려서 경계선 없앰
- [박스오피스 순위 더보기]: 모바일은 꽉 차게, 태블릿부터 320 가운데
- 데스크톱(xl): 히어로 둥근 상자 = 왼쪽 360 인사(display1) · 카드 수 · [내 컬렉션 보기] / 오른쪽 캐러셀(양 끝 흐려짐, 스크롤 영역에만 mask, 카드 아래 글자는 가운데 카드만), 히어로 알림 아이콘은 숨김(헤더에 있음)
- 데스크톱(xl) 아래 2단 = 왼쪽 360 "내 수집 현황" 패널 · 오른쪽 인기(5줄 2열, 포스터 100×150) + 곧 개봉(5열 그리드)
- 내 수집 현황(CollectedCardInMonth의 xl): 제목 · 카드 묶음 · 올해 누적/지난달보다 큰 숫자 · 월별 막대(MonthlyCountChart, 최근 6개월, 이번 달만 primary-40) · 많이 본 포맷(TopFormats) · 버튼. 약 730 높이, 화면 높이 848 이상일 때만 sticky
- 내 카드 · 수집 현황은 cards 실데이터 (2026-11-23): page.tsx에서 getMyCards 한 번 → (main)/_data/home-cards.ts buildHomeCards로 계산
  - 수집 현황(이번 달 · 올해 누적 · 지난달보다 · 카드 묶음 · 월별 막대 · 많이 본 포맷)은 카드 받은 날(cards.created_at, KST) 기준 ("모은" 기록이라서, 컬렉션 연도 탭은 관람일 기준이라 다름), 이번 달 · 올해는 KST 오늘 기준
  - 캐러셀: 최근 관람순 10장, 카드 누르면 뒤집기만 (상세 이동 없음)
  - 많이 본 포맷: 올해 받은 카드의 format(2D 포함) 상위 3개, 같은 수면 이름순
  - 카드 묶음은 이번 달에 받은 카드 최근 받은순
  - 0장 (시안 없이 만든 것): 캐러셀 자리에 같은 크기 점선 빈 칸 + [티켓 인증하기](/verify), 이번 달 0장이면 카드 묶음 자리에 점선 빈 칸, 버튼 문구는 카드 0장이면 "티켓 인증하기"
  - [다른 티켓 인증하기] → /verify
- 데스크톱(xl) 글자 한 단계 크게: 섹션 제목 heading3 semibold, 영화 제목 body1 semibold, 부가 정보 caption1 -> label2
- 인사: 닉네임 없으면 "안녕하세요!", 카드 수는 cards 전체 장수
- 섹션 제목 + 화살표는 (main)/_components/SectionHeader, 전체 보기 페이지 생기면 href 넘기기 (인기 영화는 /movies/popular 연결, [박스오피스 순위 더보기]도 같은 곳 ("랭킹"은 카드 랭킹 탭과 헷갈려서) · 곧 개봉은 /movies/upcoming)
- 인기 영화 · 곧 개봉은 실제 데이터: src/lib/movies/home.ts (getPopularMovies, getUpcomingMovies), 타입은 lib/movies/types.ts, 기준은 product.md 영화 데이터
- 영화 포스터는 (main)/_components/MoviePosterImage (못 찾으면 회색 빈 칸)
- 불러오기 실패 · 0편이면 섹션 안에 안내 문구 (곧 개봉은 둘을 다르게: 실패 "개봉 예정 영화를 불러오지 못했어요.", 0편 "30일 안에 개봉하는 영화 정보가 없어요.")
- 요즘 내가 본(RecentReviews): 홈에서 뺌, 안 써서 컴포넌트 · 목데이터((main)/_mocks/home.ts)도 지움 (2026-12-24, 다시 쓰면 git 기록에서 꺼내기). 상자 276×132 · 안쪽 여백 16, MiniCard 100×140이 위로 24 튀어나옴, 글자는 왼쪽 140부터 (제목 label2 · 빨간 별 star-red.svg + 별점 label2 · 공유 리뷰 body2 최대 2줄), 누르는 동작 없음
- 곧 개봉 뱃지: 개봉까지 남은 날, 당일은 D-Day, D-7 이하 primary-40, 그 위는 neutral-70 (전체 보기와 같은 기준)
- 아직 없는 아이콘 (자리만 비워둠): 별(관람 리뷰 별점, 컬렉션 카드 아래 별점)

비로그인 홈 (로그인 없이 둘러보기, 2026-12-24, 시안 없이 만든 것)

- 인사 "안녕하세요!" + "본 영화를 티켓으로 인증하고 카드로 모아요", 카드 자리는 빈 카드와 같은 상자에 [로그인하고 시작하기] · 글자 링크 [차곡 알아보기](/welcome)
- 이번 달 카드 섹션 · 데스크톱 [내 컬렉션 보기]는 숨김 -> 데스크톱 영화 섹션은 2단 대신 폭 1200 한 줄

## 컬렉션 (/collection, 2026-12-21 시안 수치로 맞춤)

- (main) 안이라 하단 바 있음, 헤더는 BackButton + 가운데 "컬렉션"
- 연도 탭: 관람한 해 기준, 카드 있는 해만 최신 해부터 (전체 · 2026 · 2025), 고르면 제목이 "2026 n장"
- 정렬: "최근 관람순 ∨" 누르면 바텀시트 (최근 관람순 · 오래된 관람순 · 별점 높은순 · 등급 높은순 · 등급 낮은순), 기본은 최근 관람순, 고른 항목은 흰색 8% 배경
  - 시트 줄 높이 52 · 간격 없음 · label1 medium, 첫 줄은 시트 위에서 42
  - 등급순 (2026-12-05): 같은 등급끼리는 최근 관람순, URL은 ?sort=tier-high · tier-low
  - 데스크톱(xl)은 바텀시트 대신 버튼 바로 아래 드롭다운 (2026-12-05, 시안 없이 만든 것): 열리면 화살표 180도
    - 공통 드롭다운(components/dropdown-menu) 사용, 동작은 위 "데스크톱(xl) 시트 · 메뉴"
- 별점이 같으면 최근 관람순
- 연도 · 정렬은 URL 쿼리 (?year=2026&sort=rating), 기본값은 쿼리에서 뺌 -> 상세 갔다 와도 유지
- 정렬 옵션 · URL 만드는 함수는 constants/collection.ts (SORT_OPTIONS, collectionHref)
- 그리드: 2열, 좌우 간격 15.5px · 상하 24px, 카드는 폭에 맞춰 커짐 (375에서 약 160×224, 430에서 약 187×262)
- 모바일 수치: 헤더 48, 연도 탭 높이 34 · 최소 폭 70 · label2, 제목 heading3 · 장수 label3 neutral-50, 정렬 label2. 제목 줄 좌우는 시안이 24지만 탭 · 그리드와 같은 20으로 (2026-12-21)
- 시안에 없지만 남긴 것: [테두리 가이드] · 등급순 정렬 · 카드 아래 정보 · 등급 테두리. 시안의 VERIFIED 배지는 안 넣음 (위 카드 효과 참고)
- 카드 아래: 제목 + 포맷 뱃지, 관람일 · 별점 (시안 없이 추가한 것)
- 카드 + 아래 정보 전체가 상세 링크, 0장이면 "아직 모은 카드가 없어요"
- 데이터: cards 테이블 (src/lib/cards/my-cards.ts getMyCards · getMyCard, 컬렉션 · 상세 같이 씀), 목데이터 mocks/cards.ts는 삭제 (2026-11-22)

## 카드 상세 (/collection/[cardId], 2026-12-21 시안 수치로 맞춤)

- app/(detail) 안이라 하단 바 없음 (같은 경로를 (main)에 또 만들면 충돌)
- 반응형: 티켓 인증과 같은 가운데 한 열 (태블릿 480, 데스크톱 높이 768 상자 세로 가운데), 카드는 TicketCard가 md부터 360
- 헤더: X(닫기) · ⋮(카드 메뉴), 높이 48
- 모바일 수치: 안내 문구 body2 (헤더 아래 16) · 카드 280×392 (문구 아래 40) · 제목 (카드 아래 20) · 버튼 아래 44
- 시안과 일부러 다른 것: 안내 문구 색(시안 #303030은 안 보여서 neutral-60) · 버튼 위치(시안 690 -> 다른 화면과 같은 720) · 뒷면(시안은 관람 리뷰 · 바코드, 우리는 카드 메모. 글자도 제목만 줄이고 나머지는 읽히는 크기로)
- 카드 탭하면 뒤집힘, 위 안내 문구도 같이 바뀜 (탭하면 뒷면으로 / 다시 탭하면 앞면으로)
- X · [확인]: 컬렉션으로 (히스토리 있으면 router.back, 링크로 바로 들어왔으면 replace("/collection"))
- [이미지로 저장] · 공유하기: hooks/useCardImage (발급 완료와 같음). 공유 실패 안내는 시트 위에 (화면 아래 토스트는 시트에 가려짐)
- ⋮ 메뉴 시트 (시안 2026-12-20): 관람 리뷰 수정 · 메모 수정(memo.svg) · 이미지로 저장 · 공유하기(되는 브라우저만) / 구분선 / 카드 삭제 (빨간 글자). 줄 높이 52, 누르거나 올리면 common-0/8 배경. 데스크톱은 ⋮ 아래 드롭다운 (2026-12-05)
- 카드 삭제 -> 시트 닫고 화면 가운데 Dialog "카드를 삭제할까요? / 삭제한 카드는 30일 동안 휴지통에 보관돼요." [취소] [삭제하기] -> 휴지통으로(trash_card) + 보던 목록(연도 · 정렬 그대로)으로 router.back + 토스트 "카드를 휴지통으로 옮겼어요.", 실패하면 창 안에 빨간 안내 (2026-12-22)
  - trashCard는 revalidatePath 안 함 (하면 지운 카드 화면이 먼저 404로 바뀜) -> 뒤로 간 뒤 DeleteCardDialog가 router.refresh()
- 없는 cardId면 notFound()

## 관람 리뷰 · 나의 감상 수정 (/collection/[cardId]/review · /memo, 2026-12-21 시안 수치로 맞춤)

- 이름은 "관람 리뷰"로 통일 (2026-12-21, 예전 "관람평"). 영화 상세에서 다른 사람 것까지 모아 보는 목록은 "실관람 리뷰" (시안은 "실관람평")
- 들어오는 곳: 카드 상세 ⋮ 메뉴 [관람 리뷰 수정] · [메모 수정], 마이 > 나의 기록 목록의 한 줄
- (sub) 테마 화면 (카드 상세는 (detail)이지만 글 쓰는 화면이라 프로필 편집 · 문의하기 쪽), 없는 카드 · 남의 카드 · 휴지통 카드 · 비로그인은 404
- 공통 틀 _components/EditScreen: 작은 카드 60×84(등급 테두리 그대로) · 제목 body2 medium neutral-30 · 관람일 caption1 neutral-40, 헤더 아래 32, 글 상자 EditTextField(높이 200, 글자 body2 medium, 쓰는 중 흰 테두리), [저장하기]
  - [저장하기]는 BottomCta: 키보드가 열리면 글 상자를 줄이고 키보드 위로 (2026-12-26)
- 관람 리뷰 수정: 별점(components/star-rating/StarRating 32, 인증 별점 화면과 같이 씀) + 관람 리뷰 (필수)
- 나의 감상 수정: 카드 메모 (선택), 비우고 저장하면 메모가 지워지고 마이 "나의 감상" 개수에서 빠짐. 화면 제목은 "나의 감상 수정", 메뉴 · 토스트는 "메모". 아직 쓴 감상이 없는 카드면 제목 "나의 감상 남기기" · 토스트 "감상을 남겼어요."
- [저장하기]는 바꾼 내용이 있고 규칙에 맞을 때만 켜짐 (앞뒤 공백만 바꾼 건 안 바꾼 것으로 봄)
- 저장: updateReview · updateMemo -> 들어온 화면(카드 상세 · 나의 기록)으로 router.back + 토스트 "관람 리뷰를 수정했어요." · "메모를 수정했어요." (lib/cards/edit-toast.ts로 넘김)
  - ?edited= 주소로 안 넘기는 이유: 카드 상세가 방문 기록에 두 번 쌓여 X를 눌러도 같은 카드가 또 나옴
  - back은 저장 응답이 화면에 반영된 뒤에 (useSaveEdit의 saved): revalidatePath 하는 액션 바로 뒤에 router.back을 부르면 Next가 수정 화면 주소를 다시 쌓아서 같은 문제가 남
- 저장 안 하고 헤더 뒤로가기: 확인 창 "수정을 그만할까요? / 바꾼 내용은 저장되지 않아요." [나가기] [계속 수정] (시안 없음, 카드 삭제 창과 같은 모양). 브라우저 뒤로가기 · 스와이프는 안 물어봄
- 저장하는 동안은 글 · 별점 · 헤더 뒤로가기 잠금, 그사이 브라우저 뒤로가기로 나가면 저장은 되고 토스트는 안 뜸 (2026-12-22)
- 영화 상세 실관람 리뷰에 "수정됨" 표시는 안 함 (2026-12-20 결정), reviews.updated_at은 남음
- 반응형 (시안 없이 만든 것): md부터 카드 80×112 · 별 40 · 글 상자 240 · 글자 한 단계 크게, 데스크톱은 [저장하기]를 글 상자 바로 아래에

## 랭킹 (/ranking, 2026-12-21 시안 수치로 맞춤)

- (main) 안이라 하단 바 있음, 헤더는 BackButton + 가운데 "랭킹" (컬렉션과 같은 모양)
- 반응형 (시안 없이 만든 것, 2026-12-21 다시 정리)
  - 태블릿(md, 768~1439): 기준 시각 · 내 순위 · 시상대 · 목록 · 안내를 가운데 한 열 640으로 (화면 끝까지 늘리면 닉네임과 장수가 너무 멀어짐), 내 순위는 띠 대신 둥근 상자 144
  - 데스크톱(xl): 컬렉션처럼 뒤로가기 숨기고 제목 왼쪽 heading1, 아래 2단 = 왼쪽 360 내 순위 패널 · 오른쪽 시상대(가운데 최대 560) + 목록 (홈 아래 2단과 같은 비율)
  - 내 순위 글자(md부터): body1 · display2 · label2. 데스크톱 패널은 트로피 128을 위 가운데에 선명하게, sticky top-26 (홈 수집 현황과 같은 위치)
  - 시상대(md부터): 최대 560, 왕관 64 · 사진 80 · 이름 body1 · 장수 label2 · 받침 56 높이 heading3
  - 목록(md부터): 줄 80 · px-6, 사진 48
- 순서: "YYYY.MM.DD 00:00 기준" (caption1 neutral-50) -> 내 순위 띠 -> 1~3위 시상대 -> 4~100위 목록
- 기준: 받은 카드 전체 누적 장수, 매일 00:00(KST) 집계, 0장은 빠짐, 공동 순위(4 · 4 · 4 · 7), 같은 순위 안에서는 그 장수에 먼저 도달한 사람이 위. 월별 · 분기별은 사용자 생긴 뒤
- 데이터: src/lib/ranking/get-ranking.ts (rankings · ranking_runs, supabase.md)
- 내 순위(MyRankBox): 화면 끝까지 닿는 띠 122 높이, bg-common-0/10, 왼쪽 trophy.png 160 · 투명도 20%(시안 값, 띠 아래로 잘림) + 뒤 trophy-glow.png는 투명도 그대로 (같이 20%로 하면 안 보임), 글자 가운데
  - "{닉네임}님 현재 랭킹" label2 medium / "N위" heading2 bold (시안은 16이지만 가장 중요한 정보라 20 유지) / "상위 N% · {위 순위}위까지 N장 남았어요" body3 (강조는 yellow-50)
  - 시안 없이 만든 것: 1위면 상위 % 없이 "지금 1위예요!", 카드는 있는데 집계 전이면 "집계 전 / 매일 00:00 집계에 들어가요", 0장이면 "순위 없음" + /verify 링크
  - 상위 N% = 올림(내 순위 / 순위에 든 사람 수 × 100), 최소 1
- 시상대(Podium): 3칸 grid 간격 14.5 (md부터 16), DOM은 1 · 2 · 3위 순서 그대로 두고 칸만 2 · 1 · 3으로 (col-start). 가운데 칸만 20 위로(mb-5) + shadow-medal-gold(0 -8 32 #e3a948 22%) + 뒤에 podium-glow.png(모바일 화면 폭 · md부터 시상대 폭, 투명도 그대로)
  - 왕관 crown-{gold|silver|bronze}.png 56 (숫자 그려져 있음), 칸 위로 37 튀어나옴
  - 위 칸: 사진 60 · 이름 label1 semibold (시안은 폭 60이지만 안 잘리게 칸 폭까지) · 장수 label2 medium neutral-20 (1위만 semibold yellow-50), 배경 색 16% -> 흰 4% 세로 그라디언트 + 테두리 색 45%
  - 받침: 높이 46, 투명도 90%, neutral-85(시안 1D1C1B) 위에 색 34% -> 12% + 테두리 45%(위 없음), 숫자 body1 semibold (금 · 흰 · 동)
  - 메달 색은 순위로 정함 (공동 1위면 금 · 금 · 동)
  - 색 토큰: medal-gold #e3a948, medal-silver #c3c8d0, medal-bronze #c98b5a (globals.css, 시맨틱 없음). medal-gold는 테두리 · 빛만, 금색 글자는 전부 yellow-50 (시안은 세 가지 금색이 섞여 있어 통일)
- 목록(RankingList): bg-common-0/4 둥근 상자(12), 줄 72 + 구분선 1, 순위 label1 neutral-10 (w-8, 100까지 들어가게) · 사진 40 · 이름 label1 semibold · 오른쪽 장수 label2 medium neutral-20, 줄 사이 line-alternative
- 아무도 없으면(집계 전 · 0명) "아직 랭킹에 오른 사람이 없어요"
- 추가 (시안 없이 만든 것, 2026-11-23)
  - 순위 변화 RankChangeBadge: ▲N(red-40) · ▼N(blue-40) · NEW(yellow-50), 그대로면 안 보임(sr-only만), 첫 집계면 안 보임. 내 순위 숫자 옆 · 시상대 장수 옆 · 목록 순위 아래
  - 내 줄: 목록에서 bg-common-0/8 + 이름 옆 "나"(primary-40 작은 뱃지), id="my-rank" (scroll-mt 모바일 16 · xl 112)
  - [내 순위로 이동]: 내 줄이 목록(4~100위)에 있을 때만. 모바일 · 태블릿은 기준 시각 줄 오른쪽 글자 링크, 데스크톱은 내 순위 패널 안 outline 버튼. 시상대 · 100위 밖 · 집계 전이면 없음. 주소에 #을 안 붙이고 스크롤만 (_components/MyRankButton, 붙이면 뒤로가기를 두 번 눌러야 함)
  - 랭킹 기준 안내 RankingGuide: 모바일 · 태블릿은 목록 아래, 데스크톱은 내 순위 패널 아래 (패널과 같이 sticky)
- 페이지 배경은 시안(아래로 밝아지는 그라디언트)과 달리 다른 탭과 같은 단색 유지

## 요즘 인기 있는 영화 (/movies/popular, 2026-12-21 시안 수치로 맞춤)

- 홈 "요즘 인기 있는 🔥" 전체 보기: 섹션 화살표 · [박스오피스 순위 더보기] 둘 다 여기로 (constants/nav.ts POPULAR_MOVIES_HREF)
- (main) 안이라 하단 바 있음, 하단 바 · TopNav에서 홈이 현재 탭 (nav.ts HOME_SUB_PATHS에 /movies)
- 헤더: BackButton + 가운데 "요즘 인기 있는 영화" (시안 "있는영화"는 띄어 씀)
- "YYYY.MM.DD 기준"(박스오피스 집계 날짜, 보통 어제) · 오른쪽 "영화진흥위원회 통합전산망", caption1 neutral-50
  - 시안은 "2026.10.20 19:00 기준"이지만 KOBIS 일별 박스오피스는 하루 단위라 시각 없이 날짜만
- 목록: KOBIS 일별 박스오피스 1~10위, 한 줄 158(구분선 line-neutral 포함), 포스터를 누르면 영화 상세
  - 순위 heading2 왼쪽 정렬(w-5, 시안은 폭 14 가운데지만 10위가 안 들어가서), 1~3위 흰색 · 4위부터 neutral-20
  - 포스터 88×126 rounded-lg, 제목 label1 흰색, 개봉일 · 장르 · 상영시간 caption1 neutral-15, "누적 관객수" neutral-15 + 값 흰색
  - 개봉일 없으면 빼고 장르 · 상영시간만
- 데이터: lib/movies/home.ts getBoxOffice (집계 날짜 + 목록), 홈 · 인증은 getPopularMovies(목록만), 누적 관객수 글자는 lib/movies/format.ts
- 불러오기 실패 · 0편이면 "박스오피스 정보를 불러오지 못했어요."
- 반응형 (시안 없이 만든 것, 2026-12-02)
  - 태블릿(md): 한 줄 목록 그대로, 포스터 100×140 · 순위 heading1 · 제목 heading3 · 정보 · 기준 줄 label2 · 줄 위아래 20 (768에서 2열이면 제목이 많이 잘려서 한 줄 유지)
  - 데스크톱(xl): 같은 크기로 2열(1~5위 · 6~10위, 열 간격 40, 5위 아래 줄 지움), 뒤로가기 유지(홈 하위 화면) + 제목 왼쪽 heading1
- 모바일 수치: 헤더 48, 기준 줄은 헤더 아래 32, 첫 포스터는 기준 줄 아래 40
- 열린 질문 (TODO, 디자이너랑 정하기)
  - 홈 "요즘 인기 있는 🔥"랑 내용이 거의 같음: 홈도 1~10위 다 보여줌 (데스크톱은 5줄 2열 그대로), 페이지에만 있는 건 기준 날짜 · 출처 · 개봉 월일뿐
  - A (이걸로 가고 싶음): 페이지에 홈에 없는 정보 넣기. 박스오피스 응답에 이미 오는 값이라 호출 안 늘어남 (지금은 kobis.ts 스키마에서 버림)
    - 순위 변동: rankInten(전일 대비) · rankOldAndNew(OLD/NEW) -> 카드 랭킹 RankChangeBadge(▲N · ▼N · NEW) 그대로 써서 앱 안 표현 맞추기
    - 어제 관객 수: audiCnt (+ audiInten 전일 대비), 예: "어제 3만 명 · 누적 86만 명"
    - 그 외 오는 값: scrnCnt(스크린 수) · showCnt(상영 횟수) · salesShare(매출 점유율)
    - 홈은 "요즘 뭐가 인기인지 훑어보기", 페이지는 "박스오피스 자세히 보기"로 역할 나눔
  - B: 홈은 1~4위 정도만, 나머지는 페이지에서. 단순하지만 10편뿐이라 더보기로 6편 더 보는 셈 + 홈 레이아웃 바뀜
  - 나중에: 주간 · 주말 박스오피스 탭, 내가 인증한 영화에 "봤어요" 표시 (KOBIS 영화코드 ↔ movies 테이블 연결 방법 먼저 확인)
  - 정해지면 순위 변동 · 어제 관객 수부터

## 곧 개봉하는 영화 (/movies/upcoming, 2026-12-21 시안 수치로 맞춤)

- 홈 "곧 개봉해요 🎬" 화살표로 들어옴 (constants/nav.ts UPCOMING_MOVIES_HREF), (main) 안이라 하단 바 있음 · 홈이 현재 탭
- 헤더: 인기 영화 페이지와 같은 규칙 (BackButton + 가운데 "곧 개봉하는 영화", 데스크톱은 왼쪽 heading1)
- 30일 안 개봉작 전부, 달 -> 개봉일 순으로 묶음
  - 달 제목 "N월 개봉 예정 N편": heading3 -> md heading2, 헤더(48) 아래 20
  - 날짜 줄 "12월 9일 수요일" + D-day 배지(당일 D-Day): label1 -> md heading3, 달 제목 아래 24, 배지 caption2 보통 굵기 -> md caption1 (모서리는 홈 배지와 같은 2, 시안 4), D-7 이내 primary-40 · 그 외 neutral-70
  - 같은 날은 TMDB 인기순, 0편이면 "30일 안에 개봉하는 영화 정보가 없어요.", 불러오기 실패면 "개봉 예정 영화를 불러오지 못했어요."
- 그리드: 2열(모바일) · 3열(md) · 4열(xl), 포스터 5:7 rounded-lg (MoviePosterImage, w500)
- 카드 글자 (없는 정보는 줄째 빼거나 그 값만 뺌, 포스터를 누르면 영화 상세)
  - 관람 등급 아이콘 18px(assets/icons/age-all · 12 · 15 · 18 · restricted.svg, alt에 등급 이름) + 제목 한 줄 label1 -> md heading3
  - "장르(첫 번째만) · N분", "감독 · 출연 3명" 한 줄씩 caption1 neutral-30 -> md label2
  - 줄거리 2줄 caption1 neutral-10 -> md label2
- 시안에서 뺀 것: 알림 버튼, "예매 중" 배지 (예매 데이터 없음)
- 데이터: lib/movies/home.ts getUpcomingMovieDetails, 기준은 product.md 영화 데이터

## 카드 테두리 가이드 (/collection/tiers, 2026-12-21 시안 수치로 맞춤)

- (sub) 테마 화면 (앱 다크 배경, 시안의 회색 그라데이션 배경 · 하단 바는 안 넣음), 헤더 PageHeader "카드 테두리 가이드" 뒤로가기 -> 이전 화면 (없으면 /collection)
- 순서: 소개 문구 -> 입체 캐러셀 -> 썸네일 6칸 -> < 등급 이름 > -> 정보 상자 -> 자주 묻는 질문 (_components/TierGuide · TierStack · TierFaq)
- 소개 문구: 헤더 아래 20, heading3 (md heading2) + body2 neutral-20 (md body1), 사이 4, 가운데 카드까지 37 (md 40)
- 입체 캐러셀 (TierStack): 가운데 카드 뒤로 양옆 2장씩 겹쳐 쌓임, 6장이라 반대편 한 장은 숨김, 끝없이 돎
  - 카드 196 (md 240), 가까운 카드 ±22.5% · 90% · 검은 막 25%, 먼 카드 ±45% · 80% · 50% (옮기는 거리는 카드 폭 대비 %라 크기 바뀌어도 같은 비율)
  - 좌우로 밀어서 넘김 (40px, 마우스 끌기도), 세로 스크롤은 브라우저에 둠 (touch-pan-y), 화면 읽기에선 숨김 (썸네일 · 화살표가 같은 일)
  - 넘김 300ms (translate · scale · opacity), 움직임 줄이기면 바로 바뀜
  - 카드는 MiniCard 그대로 (명판), 기울이기 · 뒤집기 없음. 바깥 상자에 isolate (없으면 스크롤할 때 카드가 헤더를 덮음)
- 썸네일: 가운데 카드 아래 33, 6칸을 똑같이 나눈 grid (최대 336 · md 384, 간격 2), 안쪽 3 띄움, 고른 것만 바깥 흰 테두리 2px, 나머지 45% 흐리게 (호버 80%), 좁은 폰에선 작아짐
- < 등급 이름 >: 위아래 20, 줄 높이 28, 화살표 16 (누르는 영역은 40, 시안 28은 작아서), 이름 label1 (md heading3) · 칸 72 고정이라 화살표가 안 움직임, aria-live로 바뀐 등급 읽음
- 정보 상자: common-0/8, 둥글기 8, 안쪽 18/20 (md 24), 줄 간격 8, 최소 높이 250 (기본처럼 내용이 길면 아래로만 늘어남)
  - 이름 label1 -> 설명 body3 neutral-20 -> 구분선 line-alternative -> "해당 상영관" caption1 neutral-50 -> 칩 (높이 24, 간격 4, common-0/10, label3, 둥글기 6) -> 덧붙임 body3 neutral-30
- 자주 묻는 질문 (TierFaq): 정보 상자 아래 24 (md 40), 제목 label2 (md heading3), 목록까지 16, 항목 사이 8 (md 12)
  - 항목: common-0/8, 둥글기 8, 브라우저 기본 <details> (처음 닫힘, 하나씩 따로 열림), 열리면 chevron-bottom-white(16)가 180도
  - 질문 label2 · 답 body2 neutral-20 / md label1 · body1 / xl heading3 · body1, 여백 16/20 -> md 20/24 -> xl 24/28
- 시안과 일부러 다른 것
  - 카드 테두리: 시안은 이름판 없는 얇은 테두리, 지금 CardFrame 유지 (컬렉션 · 홈 · 랜딩이 같이 씀)
  - 정보 상자 둥글기: 시안은 랜드마크 8 · 나머지 16이라 8로 통일. 배경도 시안 7% · 8%를 8%로 통일
  - 덧붙임 색: 시안 neutral-50은 읽기 어려워서 neutral-30
  - 실버 · 브론즈 설명은 시안에 없지만 넣음, 썸네일 순서 고정 (시안은 등급마다 랜드마크 자리가 바뀜)
  - 태블릿 · 데스크톱: 시안엔 질문 칸만 있음(폭 688 · 1040), 가운데 한 열(560 · 640)에 글자 · 여백만 맞춤

## 랜딩 (/welcome, 2026-12-11, 시안 없이 만든 것)

- 로그인 전 소개 화면 (결정 이유는 product.md 랜딩). app/welcome, 하단 바 · TopNav 없음
- ThemedScreen(dark) 안이라 시맨틱 토큰으로 칠함, 버튼은 전부 로그인 화면으로 (welcome/_constants.ts START_HREF), 첫 화면 버튼 아래 글자 링크 [먼저 둘러보기]만 홈으로 (/browse)
- 순서: 헤더 → 첫 화면 → 문제 → 이용 방법 → 왜 티켓인지 → 카드 테두리 → 모으면 생기는 것 → 자주 묻는 질문 → 마지막 버튼 → 푸터
- 폭 · 여백: (main) 레이아웃과 같은 규칙 (LANDING_CONTAINER), 섹션 위아래 64 · md 96 · xl 112 (SECTION_SPACE)
- 섹션 제목(SectionHeading): 가운데 정렬, 섹션 이름 primary-30 → 제목 heading1 · md display2 · xl display1 → 설명 label-alternative
- 헤더(LandingHeader): sticky 어두운 유리(흐림 12px), 로고 · [로그인], 태블릿부터 [시작하기] 버튼
- 첫 화면(Hero): 모바일 · 태블릿은 글자 → 카드 한 열(버튼이 카드보다 먼저 보이게), 데스크톱은 왼쪽 글자 · 오른쪽 카드
  - 제목 display1 → md hero2 → xl hero1, "카드"만 foil-metal(금박)
  - 버튼 아래 근거 한 줄 "CGV · 롯데시네마 · 메가박스 티켓은 바로 인증돼요" (circle-check-green)
  - 카드: TicketCard 그대로 (기울이기 · 반짝임 · 누르면 뒷면). 랜드마크 예시 카드 = 어제 박스오피스 1위 제목 · 포스터(w780) + 예시 극장 · 좌석 · 메모 (_data/sample-ticket.ts), 아래 "예시 카드 · 누르면 뒷면을 볼 수 있어요"
  - 박스오피스를 못 불러오면 가상 포스터 "마지막 회차" (원제는 비움: 뒷면에서 제목 옆에 붙어 제목이 두 줄로 쪼개짐)
  - 뒤에 MiniCard 2장(다이아 · 골드) 기울여 겹침, 모바일은 화면 밖으로 잘림 (섹션 overflow-x-clip)
  - 카드 뒤 빛은 그림 파일 대신 radial 그라디언트(medal-gold · primary-40): main-bg.png를 쓰면 LCP로 잡히고 파일이 큼
- 문제(ProblemSection): 종이 티켓 · 인스타 스토리 · 별점 3칸 (모바일 한 열 · md 3칸), 위 작은 그림은 CSS로 그림 (바래는 종이 티켓 · 스토리 진행 막대 · 회색 별), 아래 "차곡은 극장에 다녀온 증거, 티켓에서 시작해요"
- 이용 방법(HowItWorks): 인증 화면 읽는 중 일러스트 + 스캔 선 그대로 (--scan-distance 모바일 168 · md 224 · xl 280) + 3단계 (번호 원 + 절취선 같은 점선)
- 왜 티켓인지(Manifesto): 큰 티켓 모양 판 (card-notched, 노치 높이 = 아래 꼬리표 위), 꼬리표는 카드 뒷면과 같은 말 CHAGOK TICKET · 관람 인증
- 카드 테두리(TierShowcase): 테두리 가이드와 같은 문구 (constants/card-tiers.ts), 대표 상영관은 앞에서 두 개만
  - 모바일 가로 스크롤 (화면 끝까지, 키보드로 밀 수 있게 목록에 tabIndex) · md 3칸 2줄 · xl 6칸 한 줄
- 모으면 생기는 것(ArchiveFeatures): 컬렉션(CardStack) · 수집 현황(막대 · 포맷 칩) · 공유 이미지(9:16 흐린 포스터 + 카드) · 랭킹(왕관 시상대), 그림 숫자는 예시 값. 모바일 한 열 · md 2칸 · xl 4칸
- 자주 묻는 질문(LandingFaq): TierFaq와 같은 <details>, 데스크톱은 왼쪽 제목 · 오른쪽 목록
- 마지막 버튼(FinalCta): "서랍 속 티켓부터 꺼내 보세요", 바탕은 아래에서 올라오는 따뜻한 빛
- 푸터(LandingFooter): 로고 · 소개 · 연도, TMDB 로고 · 문구 + 영화진흥위원회 출처 + 포스터 저작권 문구 (설정 화면과 같은 출처 표시)
- 모바일 하단 고정 버튼(StickyCta, md부터 없음): 첫 화면 버튼을 지나면 올라오고, 마지막 버튼이 보이거나 지나가면 내려감 (IntersectionObserver, 헤더 높이만큼 빼고 봄), 숨었을 때 inert
- 버튼 문구는 하나로: "첫 카드 받으러 가기" (CTA_LABEL)
- 글자색: 정보가 있는 글자는 label-alternative까지만 (label-assistive는 어두운 바탕에서 대비 2.4라 안 씀)

## 테마 화면 ((main)/(themed) · (sub))

- 하단 바 있음 (main)/(themed): 마이 /my
- 하단 바 없음 (sub): 검색 /search, 영화 상세 /movies/[TMDB id], 프로필 편집 /my/edit, 알림 /notifications, 나의 기록 /my/records, 설정 /settings와 하위 페이지, 카드 등급 안내 /collection/tiers (컬렉션 하위라 데스크톱 TopNav는 컬렉션이 현재 탭)
- (main)/(themed) · (sub) layout 모두 components/themed-screen/ThemedScreen: data-theme(지금은 dark) + 글자색 text-label-normal
- globals.css [data-theme="dark"]가 시맨틱 토큰(label · background · fill · line · interaction)을 어두운 값(hex 직접)으로 덮어씀 -> 이 화면들은 시맨틱 토큰만 쓰기 (bg-common-0 같은 아토믹 X)
  - 페이지 배경 background-alternative(#161514 = secondary-100), 카드 · 메뉴 상자 background-elevated-normal + border line-alternative, 목록 호버 fill-normal
  - body:has([data-theme="dark"])가 body 배경도 같은 색으로 (Safari 툴바 색)
  - 바텀시트 · 다이얼로그는 body 포털이라 테마 밖 -> 앱 공통 흰 시트 그대로
  - 화이트 모드 넣을 때: [data-theme="light"]는 @theme 기본값 그대로 쓰면 됨, 아이콘(흰색)은 테마별로 나눠야 함
- 반응형 (시안 없이 만든 것, 2026-11-23): 가운데 한 열, 모바일 최대 430 / 태블릿(md) 560 / 데스크톱(xl) 640
  - (sub) layout은 데스크톱에 TopNav (하단 바 대신), 좌우 여백 20 · 아래 여백 40(xl 80)
  - md부터 글자 · 간격만 키움: 마이 사진 72->88 · 닉네임 heading2 · 숫자 heading2, 마이 메뉴 줄 높이 56->64 · 설정 줄 48->56 · body1, 프로필 편집 사진 96->120, 알림 탭 높이 48->56
  - 메뉴 · 설정 줄은 호버하면 bg-fill-alternative (상자 overflow-hidden)
- 헤더는 components/page-header/PageHeader (데스크톱은 고정 안 함 · 제목 왼쪽 heading1, 뒤로가기는 하위 화면만 — 마이는 hideBackOnDesktop, 마이 종은 TopNav와 겹쳐서 xl:hidden): 페이지 배경색 sticky, back={{ href }}(그 경로로) 또는 back={{ fallback }}(이전 화면, 없으면 fallback으로 replace), right에 아이콘 · 버튼
- 빈 화면 문구는 components/empty-state/EmptyState
- 아이콘(흰색): 뒤로가기 back.svg, 종은 components/notification-bell/NotificationBell (bell.svg / 안 읽음 있으면 bell-ring-white.svg, 홈 · 마이 · TopNav 공통, 값은 lib/notifications getHasUnreadNotifications), 톱니 setting-white.svg, 메뉴 > chevron-right.svg
  - 어두운 버전(setting-black.svg · bell-dark.svg · chevron-left-black.svg)은 화이트 모드 · 흰 시트용으로 남겨둠

## 로그인할지 묻는 화면 (/login-required, 2026-12-24, 시안 없이 만든 것)

- 비로그인이 막힌 화면을 열면 proxy가 주소 그대로 보여줌 (auth.md 상태별 접근). (main)/(themed)라 하단 바 · TopNav가 그대로 보임
- PageHeader 제목은 막힌 화면 이름 (SCREEN_TITLES, 새로 막히는 화면이 생기면 추가. 없으면 "로그인")
- 가운데 heading3 "로그인해야 이용할 수 있는 서비스예요" · body2 "로그인할까요?" (md 한 단계 크게), 아래 버튼 폭 최대 320 [로그인] · [홈으로 가기]
- 화면 안에서 누르는 것(공감)은 이 화면 대신 확인 창 (영화 상세 공감)

## 마이 (/my, 2026-12-21 시안 수치로 맞춤)

- 헤더: < (홈으로) · 마이 · 종(/notifications, 안 읽은 알림 있으면 빨간 점) · 톱니(/settings)
- 프로필: 사진 · 닉네임 · 회색 연필(/my/edit)
- 보유 카드 · 나의 감상 개수는 cards 테이블 (getMyCardCounts, 나의 감상 = 카드 메모가 있는 카드)
- 메뉴: "나의 기록 (감상과 관람 리뷰)" -> /my/records, "기타" 제목 아래 "공지사항" -> /notices (2026-12-21 시안). 상자는 따로, 제목은 설정 섹션과 같은 모양(왼쪽 10 · 위아래 20)
- 사진 60 (md 72) · 닉네임까지 20 · 상자 사이 24, 상자는 설정과 같은 모양 (둥글기 8 · common-0/10 · line-normal, 줄 48 · md 56)
- 시안은 메뉴 상자 아래 테두리가 빠져 있어서 네 면 다 그림
- 버전: constants/app.ts APP_VERSION

## 나의 기록 (/my/records, 디자이너 시안 2026-12-21)

- 탭: 나의 감상(기본, 카드 메모) · 관람 리뷰(?tab=review). my/records/_components/PageTabs (안 고른 탭은 시안 neutral-70이 안 보여서 neutral-50)
- 나의 감상 안에 "감상을 남기지 않은 카드 N장" 줄 -> ?view=unwritten 목록, 거기선 "< 남긴 감상 N개 보기"로 돌아옴. 다 남겼으면 줄 숨김
- 탭 · 보기 이동은 전부 replace라 헤더 뒤로가기는 한 번에 마이로
- 줄을 누르면 관람 리뷰 수정 · 나의 감상 수정, 저장하면 보던 목록으로 돌아와 토스트 (components/return-toast, 컬렉션 · 알림도 같이 씀)
- 데이터: getMyCards 한 번으로 나눔 (휴지통 카드 빠짐), 관람일 최신순 (같은 날은 늦은 회차 먼저)
- 모바일 수치: 개수 줄은 탭 아래 32 (caption1 neutral-50), 안내 줄 48 · 그 아래 목록까지 20씩, 한 줄 117 (여백 16/32 · 카드 60×84 · 간격 12 · 구분선 line-normal 화면 끝까지), 글은 3줄까지 · 낱말 단위로 줄바꿈
- 시안과 일부러 다른 것: 감상 없는 카드 목록의 개수는 "카드 N장" (시안 "감상 6개"), 첫 줄만 밝은 바탕은 누르거나 올렸을 때로, 테두리는 실제 카드 등급
- 빈 화면 (시안 없음): 카드 0장 "아직 모은 카드가 없어요" · 감상 0개 "아직 남긴 감상이 없어요" · 감상 없는 카드 0장 "모든 카드에 감상을 남겼어요"
- 반응형 (시안 없이 만든 것): md부터 카드 80×112 · 글자 한 단계 크게, 구분선은 가운데 열 안에만

## 프로필 편집 (/my/edit, 2026-12-21 시안 수치로 맞춤)

- 사진 100 (md 120) · 닉네임까지 20 · 라벨과 입력창 사이 10. 시안의 흰 입력창 · 검은 라벨은 어두운 배경이랑 안 맞아서 다른 입력창처럼 어둡게
- [저장]은 헤더 버튼 (form 속성으로 폼 제출), 바뀐 게 있고 닉네임 규칙에 맞을 때만(입력하는 동안 바로 반영) 파란색(status-info), 아니면 interaction-inactive
- 저장하면 updateProfile 액션 -> /my로 redirect(replace)
- 닉네임: 가입과 같은 규칙(nicknameField, 한글 · 영문 · 숫자 2~20자, 띄어쓰기 X), onBlur 검사 + 입력하면 에러 지움, 중복이면 "이미 사용 중인 닉네임이에요."
- 사진 연필 배지(profile-edit.svg) -> 바텀시트: 앨범에서 선택 / 기본 이미지로 변경(지금 기본 이미지면 숨김)
- 고른 사진은 미리보기만, [저장] 때 업로드 (크롭 없음, 가운데 정사각형으로 자름)
- 카카오 프로필 사진은 안 씀

## 알림 (/notifications, 2026-12-21 시안 수치로 맞춤)

- 탭 없음 (2026-12-21 시안 변경): 알림 + 공지사항을 한 목록에 최근 것부터, 합쳐서 최근 50개
- 알림: 검수 대상 티켓 확인 완료 · 확인 실패만 (카드 발급 알림은 안 보냄), 빨간 종 bell-red.svg
- 공지사항: 점검 · 업데이트 · 장애 안내(info), 회색 확성기 megaphone.svg. 이벤트 · 혜택(promotion, 마케팅 동의한 사람만)은 실제로 할 때
  - 가입한 뒤에 올라온 공지만 보임 (lib/notifications.ts에서 거름), 누르면 /notices/[id]
  - 올리는 법: 관리자 화면 /admin/notices (admin.md)
- 한 줄: 아이콘 16(자리 24) · 종류(caption1 neutral-15) · 내용(label1 medium) · 시각(caption2 semibold, lib/relative-time: 방금 전 · N분 · N시간 · N일 전, 30일 넘으면 날짜), 호버하면 bg-fill-normal (화면 끝까지)
- 하나도 없으면 "도착한 알림이 없어요"
- 알림은 notifications, 공지는 notices 테이블 (lib/notifications.ts getMyNotifications가 합침), 알림 문구는 DB에 저장된 body 그대로
  - 누르면: 확인 완료 -> 별점부터 이어 쓰기 (홈 "확인 중인 티켓"과 같음), 이미 카드를 받았으면 카드 상세, 확인 실패 -> /verify. 받은 카드를 지웠거나 티켓 정보가 파기됐으면 안 눌림
  - 화면을 열면 알림 · 공지 모두 화면에 보인 것까지 읽음 처리 + router.refresh()로 종 빨간 점 끔 (components/mark-as-read/MarkAsRead, 공지 목록과 같이 씀). 안 읽은 줄은 바탕 neutral-10/6, 읽음 처리 뒤에도 목록을 보는 동안은 남김 (components/unread-row/UnreadRow). 좌우 여백은 시안 24 대신 앱 공통 20
- 종 빨간 점(getHasUnreadNotifications)을 레이아웃 TopNav에서 조회해서 (main) · (sub) 화면은 전부 요청 때마다 그림 (정적 페이지 아님)

## 공지사항 (/notices · /notices/[noticeId], 2026-12-21)

- 들어오는 곳: 알림 목록의 공지 -> 바로 그 공지, 마이 [공지사항] -> 목록 -> 공지. 뒤로가기는 들어온 곳으로
- 목록 (시안 없이 만든 것): 제목(label1 medium) · 날짜(caption1 neutral-30, 2026.08.21), 확성기 · 종류 글자는 뺌. 가입하기 전 공지도 보임
  - 열면 공지만 읽음 처리 (notices/actions.ts markNoticesRead), 티켓 알림의 읽음은 그대로
- 읽는 화면 (시안 수치): 헤더 아래 20 확성기 줄(caption1 neutral-15) · 16 · 제목 label1 semibold(왼쪽 8) · 4 · 날짜 caption1 cool-neutral-7 · 16 · 선 line-normal · 16 · 본문 body2 cool-neutral-8(좌우 10). md부터 글자 한 단계 크게
- 본문은 줄바꿈만 되는 글 (사진 · 링크는 나중에)

## 설정 (/settings)

- 설정 묶음 공통 (2026-12-21 시안 수치로 맞춤: 설정 · 연결된 계정 · 서비스 알림 · 문의하기 · 휴지통 · 탈퇴)
  - 첫 섹션 제목은 헤더 아래 30(pt-7.5)으로 통일 (시안은 설정만 20), 제목 neutral-15 · 왼쪽 10 들여쓰기(px-2.5), 제목 위아래 20 (md 섹션 사이 32). 탈퇴 화면만 들여쓰기 없음 · 제목 아래 10
  - 상자: 둥글기 8 · bg-common-0/10 · border line-normal. 설정 · 탈퇴의 줄은 테두리를 줄마다 그려서 48에 포함 (md 56)
  - 상자 아래 안내 글: 간격 10 · caption1 neutral-40 · px-0.5 (시안 문의하기는 20이라 통일)
  - 칩(문의 유형 · 탈퇴 이유)은 components/chip/chipVariants 하나로: 높이 36 · 좌우 10 (md 40 · 20), 시안은 두 화면이 달랐음
  - 입력 글자는 14px(label2 medium, md 16). layout.tsx의 maximumScale: 1 덕분에 iOS가 확대하지 않음 (시뮬레이터에서 확인)
  - 아래 고정 버튼: 화면 아래에서 44 (pb-[max(2.75rem,safe-area)], 카드 상세 · 티켓 인증과 같음)
    - 문의하기 · 탈퇴는 components/fixed-cta/FixedCta: 키보드가 열린 채 끝까지 내리면 버튼이 키보드 위 10에 옴. 올리지는 않음 (입력칸을 덮어서)
      - iOS 사파리는 키보드가 열리면 문서 끝보다 100쯤 더 내려가서 손을 떼면 문서 끝으로 되돌림. window.innerHeight는 키보드랑 같이 줄어서 clientHeight로 계산 (iOS 27 시뮬레이터에서 확인)
  - 밑줄 글자(로그아웃 · 탈퇴하기)는 보통 굵기로 통일, 확인 창 설명은 body3
- (sub) 안이라 하단 바 없음
- 메뉴는 settings/_constants.ts SETTINGS_SECTIONS (계정 · 알림 · 기록 관리 · 도움말)
- 프로필 편집 -> /my/edit, 개인정보 처리방침 -> 공개 페이지 /privacy, 나머지는 /settings/... (카드 내보내기는 2026-12-21 없앰)
- 로그아웃 (2026-12-15): 메뉴 아래 · 출처 표시(footer) 위 밑줄 글자 -> Dialog "로그아웃할까요? / 다시 로그인하면 모은 카드와 기록을 그대로 볼 수 있어요." [취소] [로그아웃], 실패하면 창 안에 안내 (_components/LogoutButton)

## 개인정보 처리방침 (/privacy, 2026-12-21 시안 수치로 맞춤)

- 로그인 전 · 가입 중에도 열리는 공개 문서 (proxy OPEN_DOCUMENT_PATHS). app/privacy, (sub)와 같은 가운데 한 열(ThemedScreen), TopNav 없음
- PageHeader 제목 "개인정보 처리방침"(화면 이름이라 데스크톱 왼쪽), 뒤로가기 이전 화면 없으면 /
- 내용은 시안(6개 항목)을 안 따름: 법 · 실제 업체에 맞춘 우리 글이 기준 (제목도 법에서 쓰는 "처리방침"). 시안은 순서 · 간격 · 색만
- 수치: 첫 줄은 헤더 아래 30, 시행일 caption1 neutral-30, 본문 body2 neutral-20, 제목 아래 8, 항목 사이 32 (시안 24, 상자 · 표가 많아서 넓게), 상자 · 표는 설정 상자와 같은 모양 (둥글기 8 · bg-common-0/10 · line-normal)
- 순서: 시행일 · 소개 -> 한눈에 보기(박스) -> 목차(md부터 2열, 섹션 앵커, 모바일 sticky 헤더에 안 가리게 scroll-mt-18) -> 섹션 15개 -> 부칙
- 본문은 constants/privacy-policy.ts 블록 데이터(p · list · cards · table · note), _components/PolicyBlockView가 그림. 카드는 설정 카드와 같은 모양, md부터 라벨 · 값 두 열
- 표는 375에서 주소가 안 끊기게 2열까지만 (구제 기관은 연락처 칸에 전화 · 누리집 두 줄)
- 링크: 앱 안(/...)은 Link, 메일 · 외부 주소는 a (외부는 새 탭)
- 랜딩 푸터에도 링크 (굵게 · label-normal, 법: 다른 고지와 구분). 가입 동의서 상세(TermsContent link 블록)에서는 새 탭

## 검색 (/search, 2026-12-21 시안 수치로 맞춤)

- 들어가는 곳: 홈 오른쪽 위 돋보기(모바일 · 태블릿, 종 왼쪽) / 데스크톱 TopNav 돋보기(종 왼쪽), 아이콘 search.svg
- (sub) 테마 화면, 헤더는 PageHeader 대신 search/_components/SearchBar (뒤로가기 + 검색창, 데스크톱은 고정 안 함 · 위 여백 40)
- 검색어 없음: 최근 검색어(이 기기 localStorage, 최대 10, 없으면 섹션 숨김, 로그아웃 · 탈퇴하면 지움, hooks/useRecentSearches) · 인기 영화(어제 박스오피스 1~8위, 2열, 1~3위 primary-40, 누르면 영화 상세 · TMDB에 없으면 링크 없음, 못 불러오면 숨김)
- ?q=: TMDB 제목 검색 상위 10편 (lib/movies/search.ts), 결과 없음 · 불러오기 실패는 가운데 두 줄 안내, 검색 중엔 회색 줄 3개
- 검색창: 비었을 땐 돋보기 + 안내 문구, 입력하면 돋보기 빼고 오른쪽 지우기(clear.svg), 글자 16px (iOS 확대 방지), 엔터로 검색. 지우기는 바로 앞이 /search면 router.back, 아니면 replace (/search가 두 번 쌓이지 않게)
- 반응형 (시안 없이 만든 것, 2026-12-12): (sub) 가운데 한 열 그대로, 최근 검색어 칩은 md부터 가로 스크롤 대신 줄바꿈, 결과 포스터 88×126 -> md 100×140 (인기 영화 전체 보기와 같게)
- 모바일 수치: 뒤로가기는 앱 공통 20 · 검색창은 시안처럼 50부터 (간격 6), 첫 제목은 헤더(64) 아래 24
  - 최근 검색어: 칩 34 · × 버튼은 칩 높이만큼 눌림(30×32), [전체 삭제] body3 neutral-30. 인기 영화: 줄 44 · label2 medium, 섹션 사이 36
  - 결과: 첫 줄 제목 아래 28, 정보 세 줄 caption1 neutral-15 간격 4 (md는 body2)
- 시안과 일부러 다른 것: 인기 1~3위 숫자는 primary-40 (시안 primary-50은 어두운 배경에서 더 안 보임), 숫자 글꼴은 Pretendard, 관람등급은 곧 개봉과 같은 아이콘 18
- 시안은 "인기 검색어"였는데 사용자가 적으면 집계가 의미 없고 검색 기록도 안 모으려고 박스오피스로 바꿈 (2026-12-23). 사용자가 늘면 다시 검토

## 영화 상세 (/movies/[TMDB id], 2026-12-21 시안 수치로 맞춤)

- (sub) 테마 화면 (하단 바 없음, 같은 /movies 아래인 인기 · 곧 개봉 전체 보기는 (main)), 주소는 TMDB id (검색 · 곧 개봉 · 인기 영화 모두 TMDB id가 있음)
- 들어오는 곳: 검색 결과(한 편 전체), 인기 영화 전체 보기 · 곧 개봉 전체 보기의 포스터. 홈 섹션에서는 안 들어감 (사용자 결정 2026-12-12), 인기 영화는 TMDB에서 못 찾은 영화면 포스터 링크 없음
- 헤더: 뒤로가기만 (제목은 포스터 아래에 있어서), 이전 화면 없으면 홈으로 replace
- 헤더 48, 포스터 160×224(헤더 아래 20) · 제목 heading3(시안은 16이지만 화면에서 제일 중요한 이름이라 18) · 연도 · 국가 · 장르 · 러닝타임 / 관람등급 아이콘 + 이름 · 개봉일 (한국 개봉일, 없으면 TMDB 대표 개봉일)
- 장르 · 러닝타임: 박스오피스 1~10위 영화는 홈과 같은 KOBIS 값, 아니면 TMDB (2026-12-23)
- 통계 3칸: 박스 오피스 · 누적 관객 = 어제 KOBIS 1~10위 안일 때만 (getBoxOffice의 tmdbId로 찾음, 밖이면 "-"), 관람객 평점 = get_movie_rating (관람 리뷰 없음 · 불러오기 실패면 "-")
- 모바일 수치: 정보 줄 neutral-30, 통계 상자 80 · 둥글기 8 · common-0/10 · line-normal (세로줄 40), 섹션 사이 32, 본문 neutral-10, 본문과 [더보기] 사이 10 (시안 줄거리만 14라 통일)
- 줄거리: 3줄 + 더보기 / 펼치면 접기 (_components/ExpandableText, 실제로 잘렸을 때만 버튼). 감독(여러 명이면 ·) · 출연(크레딧 순 3명, ·로 이음) 따로
- 실관람 리뷰: 제목 + 정렬(최신순 기본 · 공감순 · 별점 높은순 · 별점 낮은순, ?sort=, 바텀시트/데스크톱 드롭다운은 컬렉션 정렬과 같은 방식) + 카드 3개, 4개 이상이면 [실관람 리뷰 전체보기](outline), 없으면 "아직 실관람 리뷰가 없어요"
- 카드(ReviewCard): 둥글기 8 · common-0/4 · line-normal, 여백 16/20, 안쪽 간격 · 카드 사이 16. 사진 32 · 닉네임 / 별점, 본문 3줄 + 더보기 · 접기, 공감은 늘 왼쪽 (시안은 카드마다 섞여 있음, heart-empty.svg / 공감하면 heart-red.svg). 누르면 리뷰 상세는 나중에
- 공감: 로그인한 사람 누구나 (내 관람 리뷰도), 누르면 바로 바뀌고 저장 실패 · 연결 끊김이면 되돌리고 토스트, 비로그인은 되돌리고 확인 창 "로그인할까요?" (LoginDialog, toggleReviewLike의 needsLogin)
  - 뒤로가기로 돌아오면 Next가 예전 화면을 다시 그림 -> 이 탭에서 저장한 공감(savedAt)이 조회 시각(fetchedAt)보다 나중이면 그 값을 씀 (LikeButton)
  - useTransition은 안 씀 (저장 응답이 늦으면 다른 화면으로 이동도 멈춤)
- 실관람 리뷰 전체보기(/movies/[id]/reviews): PageHeader 제목 = 영화 제목, "실관람 리뷰 N" + 정렬(상세에서 고른 정렬 이어받음), 바닥 400px 전에 20개씩 더 (불러오는 동안 빈 카드 2개, 실패 · 연결 끊김이면 [다시 시도]). 긴 제목은 뒤로가기 옆에서 말줄임, 개수를 못 불러오면 숫자만 뺌
- 하단 고정 [티켓 인증하고 리뷰 쓰기] -> /verify, 상세 · 전체보기 둘 다 항상 보임, 화면 아래에서 44 (_components/MovieDetailCta). 버튼 높이까지는 불투명한 배경 (글자가 버튼 밑으로 비치지 않게)
- 시안 없이 정한 것: 국가 이름은 Intl 한국어 이름 (KR만 시안대로 "한국"), 전체보기의 정렬 버튼도 상세와 같게 꺾쇠 표시
- 반응형 (시안 없이 만든 것, 2026-12-12): (sub) 가운데 한 열 그대로 (실관람 리뷰 카드도 한 열, 데스크톱 내용 폭 640이라 2열이면 3줄 카드가 너무 좁음)
  - md부터: 포스터 160 -> 200 (xl 220), 제목 heading2, 정보 · 본문 body1, 섹션 제목 heading3, 통계 값 heading3 · 이름 label2, 카드 여백 20 · 본문 body1
  - 헤더는 데스크톱에서 고정 안 함 (TopNav 아래로 가려지지 않게, PageHeader와 같은 규칙)
  - 하단 고정 버튼 폭은 가운데 한 열 내용 폭에 맞춤: 390 / md 560 / xl 640
- 아직: 리뷰 상세(카드 누르면 · 조회수), 스포일러 가리기(has_spoiler)

## 404 (없는 주소 · notFound(), 2026-12-22 시안 수치로 맞춤)

- 내용은 components/not-found-view/NotFoundView 하나: 뒤로가기(이전 화면 없으면 홈) · error.png 100 · "오류가 발생했어요." · 안내 두 줄 · [홈으로 돌아가기](replace)
- 페이지에서 notFound()를 부르면 그 그룹의 레이아웃이 남음 -> 여백이 겹치지 않게 not-found.tsx를 나눠 둠
  - app/not-found.tsx: 없는 주소 / (sub): 없는 영화 · 공지 · 수정할 카드 / (detail): 없는 카드
  - 다른 그룹에서 notFound()를 새로 쓰면 그 그룹에도 추가
- 수치: 헤더 48, 그림 위 180 · 아래 40, 제목과 안내 사이 10, 버튼은 화면 아래에서 44. 뒤로가기 왼쪽은 시안 16 대신 앱 공통 20
- 반응형 (시안 없이 만든 것): md부터 글자 한 단계 크게, 폭은 없는 주소 · 카드는 티켓 인증과 같은 480 상자, (sub)는 레이아웃 폭 · 데스크톱 TopNav 그대로

## 불러오기 실패 (error.tsx, 2026-12-22)

- 모양은 티켓 인증 "연결이 불안정해요" 시안 그대로 (components/status-notice/StatusNotice를 같이 씀), 문구만 "불러오지 못했어요" (서버 문제일 수도 있어서)
- 내용은 components/load-error-view/LoadErrorView: [다시 시도](retry, 불러오는 동안 회색) · [홈으로 돌아가기](replace)
- (main) 탭 화면은 하단 바 · TopNav가 남아서 뒤로가기 · [홈으로 돌아가기] 없이 [다시 시도]만, 버튼은 하단 바 위로
- error.tsx 위치: app(그룹 밖 · 레이아웃 에러) / (main) / (sub) / (detail), 상자는 같은 자리 not-found.tsx와 같음
- 화면의 주 내용을 조회하는 함수는 실패하면 빈 값 대신 throw: 내 카드 · 카드 수 · 휴지통 · 랭킹 · 알림 · 공지 · 영화 상세(TMDB, 없는 영화만 404)
- 곁들이는 내용은 지금처럼 그 부분만 비움: 종 빨간 점 · 홈 확인 중인 티켓 · 영화 섹션

## 연결된 계정 (/settings/connected-accounts)

- 계정은 보기만 (다른 소셜 계정 연결 · 해제는 아직 없음, 하려면 Supabase 수동 계정 연결 설정 + 버튼 시안 필요)
- supabase.auth.getUser()의 identities를 카드로: 카카오 · 구글 · 이메일 이름 + "로그인 계정" 배지(neutral-70), 아래 "로그인에 쓰는 계정은 해제할 수 없어요."
- 섹션 제목: 소셜 계정만이면 "소셜 로그인"(시안), 이메일 가입이면 "로그인 방식"
- 둘째 줄: 이메일 앞 3글자 + ***(3글자 이하면 첫 글자만, 도메인 그대로, lib/mask-email.ts), 카카오 이메일 미동의면 카카오 닉네임, 둘 다 없으면 줄 숨김
- 맨 아래 밑줄 글자 [탈퇴하기] (시안) -> 탈퇴하기 페이지
- 반응형: (sub) 가운데 한 열, md부터 설정 화면처럼 섹션 제목 heading3 · 이름 body1 · 여백 20

## 서비스 알림 (/settings/notifications)

- 섹션 영화(개봉 알림 · 랭킹 소식) / 활동(리뷰 반응) / 혜택(이벤트·혜택 알림), 줄마다 제목 · 설명 + 스위치(_components/SettingSwitch, role="switch", 44×26, 켜짐 primary-40 · 꺼짐 neutral-40)
- 개봉 · 랭킹 · 리뷰 반응: profiles notify_release · notify_ranking · notify_review_like (기본 켜짐). 아직 보내는 기능은 없어서 값만 저장, 보낼 때 이 값을 봄
- 리뷰 반응 설명은 시안 "좋아요나 댓글" 대신 "공감" (댓글 기능 없음, 2026-12-12 결정)
- 이벤트·혜택 = marketing_agreed (가입 때 받은 광고성 정보 수신 동의와 같은 값, record_signup_agreements로 바꿈). 바꾸면 "YYYY.MM.DD 광고성 정보 수신에 동의했어요 / 철회했어요" 토스트 (처리 결과 통지)
- 누르면 바로 바뀌고 저장 실패하면 되돌림 + 토스트, 저장 중인 스위치만 잠금
- 하단 "기기 설정에서 차곡 알림이 꺼져 있으면…"은 시안 그대로 (웹 푸시는 아직 없음)
- 반응형: 설정 화면과 같은 규칙 (md부터 섹션 제목 heading3 · 제목 body1 · 설명 label2 · 여백 20)

## 탈퇴하기 (/settings/connected-accounts/withdraw · /withdrawn)

- 시안 확정 (2026-12-15), 흐름 · 데이터는 auth.md 회원 탈퇴
- 안내 페이지: 안내 글 · 사라지는 기록 · 탈퇴하는 이유(선택) · 동의 체크 + 아래 고정 [탈퇴하기] (체크 전 회색, 체크하면 primary)
  - 사라지는 기록은 모은 카드(휴지통 빼고, 마이 보유 카드와 같은 수) · 카드 랭킹(마지막 집계, 없으면 "순위 없음") 두 줄. 시안의 "관람 기록·리뷰"는 빼기로 함
  - 이유 칩은 하나만, 다시 누르면 해제. '기타'를 고르면 글 칸(200자, 비워도 됨)
  - 안내 글 셋째 줄 "이미 인증한 티켓은 다시 가입해도 인증되지 않을 수 있어요."는 시안에 없던 것 (추가하기로 함)
- 확인 창: Dialog "정말 탈퇴할까요?" [취소] [탈퇴], 카드가 0장이면 "모든 기록이 삭제되고,"만. 실패하면 창 안에 빨간 안내
- 완료 화면(/withdrawn): 헤더 없이 가운데 글 + [처음 화면으로] -> /welcome
- 시안 없이 정한 것: 체크된 모양(휴지통과 같은 빨강 + 흰 체크), 태블릿 · 데스크톱(설정 하위 화면과 같은 한 열)

## 휴지통 (/settings/trash)

- 카드 상세에서 삭제한 카드 (cards.deleted_at), 30일 보관 뒤 매일 랭킹 cron이 완전 삭제. 먼저 지운 것부터 (완전 삭제가 가까운 순)
- 휴지통 카드는 컬렉션 · 홈 · 마이 장수 · 랭킹(다음 집계부터)에서 바로 빠짐, 이미지 저장 · 공유도 안 됨. 관람 리뷰는 그대로 공개 (product.md), 티켓 지문도 남아 재인증 불가
- 줄: 높이 96 · 간격 16, 포스터 48×70 투명도 60%(md 60×84) · 제목 · "YYYY.MM.DD 삭제" · "N일 후 완전 삭제"(7일 이하 빨강 red-40, 0이면 "오늘 완전 삭제"). 보통 모드는 오른쪽 [복구], 카드를 눌러도 동작 없음
- 헤더 오른쪽 [선택] -> 선택 모드: [취소], 안내 줄 오른쪽 [전체 선택]/[선택 해제], 줄 전체가 체크박스(label + sr-only checkbox), 고르면 primary-40 테두리 · bg-primary-40/12 · 빨간 동그라미 체크
- 선택 모드 아래 고정 [복구](어두운 회색) [영구 삭제](고르면 빨강), 아무것도 안 고르면 둘 다 잠김 (시안은 골라도 [복구]가 회색이라, 고르면 글자를 밝게). 안내 줄 높이는 고정 (선택 모드에서 카드가 안 밀리게). 폭은 가운데 한 열 폭 (390 / md 560 / xl 640)
- 영구 삭제는 Dialog "카드를 삭제할까요?(여러 장이면 카드 N장을…) / 삭제한 카드는 복구할 수 없어요. / 관람 리뷰는 영화 상세에 남아요." [취소] [영구 삭제]
- 끝나면 "카드 N장을 복구했어요 / 영구 삭제했어요" 토스트 + 선택 모드 닫힘, 이미 처리됐거나 기간이 지나 0장이면 "이미 처리했거나 보관 기간이 지난 카드예요.", 영구 삭제 실패는 확인 창 안에 빨간 안내. 다 비면 빈 화면 "휴지통이 비어있어요. / 삭제한 카드는 30일 동안 여기에 보관돼요." (헤더 [선택] 숨김)
- 시안 없이 정한 것: 선택된 동그라미의 흰 체크는 check.svg를 흰색으로 바꿔 씀 (흰 체크 아이콘 받으면 교체), 전부 고르면 [선택 해제]

## 문의하기 (/settings/contact)

- 문의 유형 칩 4개(이용 문의 · 오류 신고 · 기능 제안 · 기타, 하나만, 기본 이용 문의, 고른 칩은 흰 바탕 · 검은 글자) · 문의 내용(최대 500자, 오른쪽 아래 글자 수) · 답변 받을 이메일(로그인 이메일로 채워 둠, 고칠 수 있음, 카카오 이메일 미동의면 빈 칸)
- 폼: react-hook-form + zod (contact/schemas.ts, 서버와 같은 스키마), onBlur 검사 + 입력하면 에러 지움, 내용 · 이메일이 맞아야 [보내기] 켜짐 (입력할 때마다 바로 반영)
- 보내기 -> inquiries 저장 + 디스코드 알림(검수 요청과 같은 채널, "📮 새 문의: 유형"만, 개인정보 안 보냄) -> 들어온 화면(설정 · 티켓 인증)으로 router.back + "문의를 보냈어요" 토스트 (lib/cards/edit-toast.ts -> ReturnToast). 설정으로 replace하면 방문 기록에 설정이 두 번 남아서 안 씀
- 실패하면 폼에 남아서 토스트
- 아래 고정 [보내기] 폭은 가운데 한 열 폭, 반응형은 설정 화면과 같은 규칙 (md부터 제목 heading3 · 칩 높이 40)
- 문의 답변은 reply_email로 직접 보냄 (조회는 Supabase 대시보드). 처리방침에 문의 응대 · Gmail 위탁 적어 둠, 1년 보관 (privacy.md)

