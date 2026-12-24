# auth.md

로그인 · 회원가입 · proxy · 소셜 로그인 작업 전에 읽기
서버 액션 · 폼 규칙은 CLAUDE.md 코드 규칙 참고

## 세션

- 쿠키에 저장 (sb-<project-ref>-auth-token), 로컬 스토리지 안 씀
- 쿠키 안에 access token(JWT, 1시간) + refresh token
- proxy가 매 요청 getClaims()로 확인하고 만료 전에 갱신 -> 로그아웃 전까지 항상 로그인 유지 (자동 로그인 체크박스 없음)
- getClaims()는 서명만 확인 (계정 삭제돼도 통과), 실제 계정 확인은 getUser()
- RLS의 auth.uid() = JWT의 sub

## proxy

- src/proxy.ts -> src/lib/supabase/proxy.ts의 updateSession
- /auth, /api는 가입 단계 검사 안 함
- profiles 조회가 실패하면 그냥 통과

상태별 접근

- 비로그인 (product.md 로그인 없이 둘러보기)
  - 열림: PUBLIC_PATHS(prefix), PUBLIC_EXACT_PATHS(/signup, /signup/verify), BROWSE_PATHS(/movies · /search · /collection/tiers)
  - /: 쿠키 chagok-browse(1년)가 없으면 랜딩(rewrite), 있으면 홈
  - 쿠키는 /browse(랜딩 [먼저 둘러보기] · 설치 앱) · BROWSE_PATHS · 로그인할지 묻는 화면에서 남김. /browse는 next/link로 걸지 않기 (미리 불러오기만 해도 쿠키가 남음)
  - 나머지 화면: 주소 그대로 /login-required?next=<원래 주소>로 rewrite (로그인할지 묻는 화면). /api는 401, 서버 액션(POST)은 /login
  - 개발 서버도 배포와 똑같음 (전에는 개발 서버만 전부 열려 있었음)
- 로그인 + 가입 미완료(닉네임 또는 terms_agreed_at 없음): /signup/password, /signup/nickname만
  - 이메일 가입자 + 닉네임 없음 -> /signup/password
  - 그 외(OAuth, 닉네임은 있는데 약관 기록만 없음) -> /signup/nickname
- 로그인 + 가입 완료(닉네임 && terms_agreed_at): /login*, /login-required, 가입 단계 빼고 전부 -> 가입 단계 오면 /

- 세션 생긴 뒤 /signup, /signup/verify 막는 이유: 다른 이메일로 다시 인증하면 계정이 하나 더 생김
- 새 화면은 기본이 막힘(로그인할지 물어봄). 비로그인도 볼 화면은 BROWSE_PATHS, 로그인 흐름 화면은 PUBLIC_*에 추가 + proxy.test.ts
- /card-demo도 로그인해야 보임

로그인 뒤 돌아갈 화면 (lib/login-next.ts)

- 묻는 화면 · 공감 확인 창 -> /login?next=<주소> -> 이메일 로그인 · 소셜 로그인 -> 그 주소. 회원가입도 이어받음: [회원가입] -> /signup?next= -> 인증번호 보낼 때 쿠키 chagok-signup-next(1시간, path /signup)에 적음, 소셜 첫 가입은 /auth/callback이 적음 -> 닉네임 저장(updateNickname)이 꺼내 지우고 /signup/complete?next= -> [시작하기] (app/(auth)/signup-next.ts)
- safeNextPath로 우리 사이트 주소만 통과 (다른 사이트로 보내는 링크로 못 쓰게)
- 소셜 로그인은 쿠키 chagok-login-next(10분, /auth/callback에서만 읽고 지움): redirectTo에 ?next=를 붙이면 Supabase Redirect URLs(정확히 같은 주소)에 안 맞아서 Site URL로 가 버림
- 로그인 화면은 방문 기록에 남기지 않음 (뒤로가기 -> 로그인 전 화면): 로그인할지 화면 [로그인] · /login -> /login/email 링크 replace, signIn 성공 redirect replace, 소셜은 skipBrowserRedirect + location.replace. 이메일 로그인 화면 < 는 /login으로 replace

- proxy만 믿지 말고 서버 액션 안에서도 권한 체크 (예: setPassword는 가입 미완료 사용자만)

## 실패 안내 (2026-12-22, 가입 · 로그인 · 재설정 공통)

- 화면에서 서버 액션은 callAction((auth)/call-action.ts)으로 부르기: 연결이 끊기면 액션이 throw라서, 안 감싸면 버튼 · 시트가 잠긴 채 멈춤
- 서버 에러는 setError 대신 serverError state에 (setError로 넣으면 isValid가 false라 같은 값으로 다시 못 누름)
- "올바르지 않아요"는 진짜 틀렸을 때만: 로그인은 invalid_credentials, 인증번호는 429 뺀 4xx. 429 · 서버 오류는 문구 따로 + 로그
- 비밀번호 · 인증번호 칸에 maxLength 쓰지 않기 (붙여넣으면 말없이 잘림)

## 회원가입 (이메일)

1. /signup SignupForm -> checkSignupEmail: 형식 · 중복 확인만 (메일 안 보냄). 가입 여부 함수는 서버(admin-client)만 부를 수 있음 (supabase.md)
2. 약관 시트 AgreementSheet -> sendSignupCode: 필수 항목(만 14세 이상 · 필수 약관) 아니면 서버에서 거부 (만 14세는 확인만 하고 DB에는 안 남김, 소셜 가입 agreeToTerms도 같음), 성공하면 토스트 + /signup/verify?email=...&marketing=1
3. /signup/verify VerifyForm -> verifySignupCode: verifyOtp로 로그인 + record_signup_agreements. redirect 안 하고 AuthSuccess 애니메이션 1.5초 뒤 router.replace("/signup/password")
4. /signup/password PasswordForm((auth)/_components, 재설정과 같이 씀) -> setPassword: 8~20자, 숫자 · 특수문자 (passwordRules로 체크 표시)
5. /signup/nickname NicknameForm -> updateNickname: 한글 · 영문 · 숫자 2~20자, 중복이면 23505 -> /signup/complete
6. /signup/complete: [시작하기] = <Link href="/" replace>

- 인증 화면: email 쿼리 없으면 /signup으로, 5분 타이머(useCountdown), 재전송은 60초 쿨다운 후 sendSignupCode 다시 호출
  - 보낸 시각을 이 탭의 sessionStorage에 남김 ((auth)/code-sent-at.ts, 가입 · 재설정 따로, 인증하면 지움) -> 새로고침해도 타이머가 이어짐
  - 이메일 화면으로 돌아가 60초 안에 같은 이메일로 다시 누르면 새로 보내지 않고 인증 화면으로 (받은 번호를 그대로 씀)
- setPassword: 뒤로 와서 같은 비밀번호 입력하면 same_password 에러 -> 성공으로 처리
- 가입 완료 = 닉네임 && terms_agreed_at (proxy 기준). is_email_registered는 아직 닉네임만 봄 (닉네임 있고 약관 없는 계정은 재가입 대신 로그인하면 proxy가 약관으로 보냄)
- 중간에 나간 계정은 같은 이메일로 다시 가입하면 그 계정 이어서 씀
- 인증번호 화면은 (auth)/_components/CodeForm(입력 · 타이머 · 재전송 · 도움말 시트)을 재설정과 같이 씀, VerifyForm은 문구 · 액션 · 성공 애니메이션만
- Supabase Email OTP 설정(300초, 6자리)이 타이머 · 스키마(EMAIL_CODE_LENGTH · EMAIL_CODE_EXPIRES_IN)랑 맞아야 함, 가입 · 재설정 공통
- /signup/auth-complete는 AuthSuccess 미리보기용 (실제 흐름에선 안 씀, 삭제 가능)

뒤로가기 (SignupHeader)

- 이메일, 인증번호: router.back()
- 비밀번호: 가입 중단 시트(QuitSignupSheet) -> [그만두기] = signOut -> /login
- 닉네임: 이메일 가입자는 router.back(), OAuth 가입자는 가입 중단 시트 (닉네임이 첫 단계라서)
- 완료: router.back() -> proxy가 /로 보냄
- 브라우저 뒤로가기 · 스와이프는 버튼이랑 상관없으니까 proxy가 막음

## 로그인

- /login: 소셜 로그인 버튼(OauthLogin) + 이메일 로그인 · 회원가입 링크
- /login/email EmailLoginForm: 본문 전체가 form 하나 (중간 SNS 버튼 CircleButton은 type="button")
- 로그인 실패하면 어느 칸이 틀렸는지 안 알려줌, 에러는 비밀번호 아래에
- 성공하면 / (가입 미완료면 proxy가 남은 단계로)
- 로그아웃: 설정 맨 아래 [로그아웃] -> 확인 창 -> signOut -> /login (replace)
  - scope local: 이 기기만 로그아웃 (Supabase 기본값 global은 다른 기기까지 전부 로그아웃됨)
  - 작성 중이던 인증(sessionStorage) · 최근 검색어(localStorage)도 비움 (로그아웃 · 탈퇴 모두 성공했을 때만)

## 비밀번호 재설정 (2026-12-15)

로그인 화면 [비밀번호 재설정] -> /find-password

1. /find-password FindPasswordForm -> sendPasswordResetCode: email_login_method로 가입 방법 확인 후 resetPasswordForEmail, 토스트 + /find-password/verify?email=...
   - 가입 안 된(가입 미완료 포함) 이메일 "가입되지 않은 이메일이에요.", 비밀번호 없는 소셜 계정 "카카오로 가입한 계정이에요. ...", 둘 다 메일 안 보냄
   - 가입 여부를 숨기지 않는 이유: 가입 화면(checkSignupEmail)이 이미 알려주고, 오타 낸 사람이 안 오는 메일을 기다리게 됨
2. /find-password/verify ResetVerifyForm -> verifyPasswordResetCode: verifyOtp(type recovery), 성공하면 바로 router.replace("/find-password/password") (가입과 달리 성공 애니메이션 없음)
3. /find-password/password PasswordForm -> resetPassword: 규칙은 가입과 같은 setPasswordSchema, 지금 비밀번호와 같으면 거부(same_password)
4. /find-password/complete -> [로그인하기] /login/email (replace)

- 인증번호를 확인해도 로그인시키지 않음: 세션을 로그인 쿠키 대신 임시 쿠키(chagok-password-reset, httpOnly, /find-password에서만, 10분)에 둠 (find-password/reset-session.ts, lib/supabase/stateless-client.ts)
  - 로그인 쿠키로 받으면 비밀번호를 안 바꾸고 나가도 로그인돼 버리고, 로그인만 된 사람이 resetPassword를 불러 현재 비밀번호 확인 없이 바꿀 수 있게 됨
  - 쿠키 이름 · 시간을 바꾸면 처리방침 쿠키 항목도 같이
- 바꾸면 모든 기기 로그아웃 (signOut scope global, 설정의 로그아웃은 local). 다른 기기의 access token은 만료(최대 1시간)까지 유효
- 뒤로가기(FindPasswordHeader): 완료 화면 · 이전 화면이 없으면 /login/email, 나머지는 router.back()
- Supabase 대시보드 Authentication > Emails > Reset Password 템플릿에 {{ .Token }}이 있어야 번호가 감 (기본 템플릿은 링크만 보냄, infra.md 메일)
- 인증번호 메일 제목은 `[차곡] 회원가입 인증번호` · `[차곡] 비밀번호 재설정 인증번호`로 통일 (대시보드 템플릿, 2026-12-24)
- 아이디 찾기는 안 만듦 (2026-12-15): 이메일이 곧 아이디라, 잊은 사람은 /find-password에 자주 쓰는 이메일을 넣어 가입 여부 · 가입 방법을 확인 (화면에 안내 문구)
  - 닉네임으로 이메일을 보여주면 안 됨: 닉네임이 랭킹에 공개라 남의 이메일이 샘. 이름 · 전화번호를 새로 받는 건 문자 인증 비용 · 처리방침까지 늘어나서 안 함
- 로그인 화면 시안의 "자동 로그인 설정" 체크박스는 안 넣음 (위 세션 참고)

## 회원 탈퇴 (2026-12-15)

- 설정 > 연결된 계정 맨 아래 [탈퇴하기] -> 안내 페이지(/settings/connected-accounts/withdraw, 이유 선택 · 동의 체크) -> 확인 창 -> withdraw (withdraw/actions.ts) -> /withdrawn (replace) -> [처음 화면으로] /welcome
- /withdrawn은 계정이 없는 상태로 열려서 proxy PUBLIC_PATHS에 있어야 함 (빠지면 탈퇴 직후 /login으로 감)
- 탈퇴하는 이유(선택)는 계정 삭제가 끝난 뒤 withdrawal_reasons에 익명으로 저장 (supabase.md). 저장에 실패해도 탈퇴는 성공, 로그 [withdraw] 이유 저장 실패
- 순서: avatars · ticket-images의 <user id>/ 파일 전부 -> tickets 정리 -> admin deleteUser
  - 사진이 먼저인 이유: 본인이 올린 파일이 Storage에 남아 있으면 Supabase가 계정 삭제를 막음
  - tickets: 행은 남기고(재가입 후 같은 티켓 재인증 방지) user_id null · image_path null, holding · pending은 released (주인 없는 티켓이 검수 목록에 안 남게)
  - 나머지(프로필 · 카드 · 관람 리뷰 · 공감 · 알림 · 문의 · 랭킹)는 cascade
- 중간에 실패하면 계정은 남고 창 안에 안내, 다시 누르면 이어서 지움
- 다른 기기의 access token은 만료(최대 1시간)까지 유효함 -> proxy가 프로필이 없어서 가입 단계로 보내고, 만료되면 /login
- 카카오 · 구글 쪽 "연결된 서비스" 목록에는 차곡이 남음 (연결 끊기 API는 안 부름). 다시 로그인하면 새 계정으로 약관부터

## 소셜 로그인 (Google · Kakao)

코드 연결 끝 (실제 로그인 테스트는 아직)

- 버튼: hooks/useOauthLogin.ts 하나를 /login OauthLogin, /login/email CircleButton이 같이 씀
- redirectTo = window.location.origin + /auth/callback -> Supabase Redirect URLs에 없는 주소(Vercel Preview 등)면 Site URL로 감
- 실패 · 취소: /login?error=auth -> 로그인 화면에 안내 문구
- 약관: /signup/nickname 들어오면 terms_agreed_at 없을 때 AgreementSheet("동의하고 계속하기") 자동으로 띄움 -> agreeToTerms 액션 -> record_signup_agreements
- 시트 닫고 [시작하기] 누르면 시트 다시 띄움, updateNickname 액션도 약관 기록 없으면 거부
- 흐름: 버튼 -> signInWithOAuth(redirectTo: /auth/callback) -> 구글/카카오 -> Supabase callback -> src/app/auth/callback/route.ts(exchangeCodeForSession) -> 로그인하기 전에 가려던 화면(위 로그인 뒤 돌아갈 화면, 기본 /) -> 신규면 proxy가 /signup/nickname으로
- Client ID / Secret은 Supabase 대시보드에만, 코드 · .env에 넣지 않기

외부 설정

- Google Cloud(프로젝트 chagok): Testing 상태라 Test users만 로그인 가능 (실사용자 받기 전에 Publish)
- Google JS origins: localhost:3000, chagok-eight.vercel.app / redirect URI는 Supabase callback
- Kakao(앱 차곡): Redirect URI는 Supabase callback, Client Secret 켬, 개인 개발자 비즈 앱 (앱 아이콘 등록 후 전환)
- Kakao 동의항목: 닉네임 · 프로필 사진 · 카카오계정(이메일) 전부 선택 동의
- 이메일 동의항목이 꼭 있어야 함: Supabase가 scope에 account_email을 항상 넣어서 없으면 KOE205
- 선택 동의라 이메일 안 줄 수 있음 -> Supabase Kakao provider의 Allow users without an email 켜 둔 채로 유지
- Supabase Site URL: https://chagokmovie.site
- Supabase Redirect URLs: localhost:3000/auth/callback, chagokmovie.site/auth/callback, chagok-eight.vercel.app/auth/callback, 폰 테스트용 사설 IP 대역

## 테스트 계정

- 지울 땐 Authentication -> Users에서 삭제 (profiles는 cascade로 같이 지워짐)
- profiles만 지우면 auth.users가 남아서 재가입해도 프로필 없는 계정이 됨 -> 닉네임 저장 · 약관 기록 실패
- 이렇게 됐으면 Authentication에서 계정 지우거나 SQL Editor에서
  insert into public.profiles (id) select id from auth.users on conflict (id) do nothing;

## 할 일

- 로그인 없이 둘러보기: 구현 끝 (2026-12-24). 이메일 · 카카오 · 구글(가입 미완료 계정 -> 닉네임 -> 완료) 모두 원래 화면으로 돌아오는 것 확인 (2026-12-24, localhost). LAN IP(192.168.x.x)에서 소셜 로그인하면 Site URL로 감: Redirect URLs에 http://192.168.*.*:3000/** 가 있는데도 그럼 (2026-12-24 대시보드 확인). Supabase가 IP 주소를 안 받는 것으로 추정, 소셜은 localhost에서 테스트
- 소셜 로그인 실제 테스트: Kakao 로그인 확인됨, Google(Test users 계정) · 가입 끝까지(약관 → 닉네임 → 홈) 확인 남음
- 비밀번호 재설정: 끝까지 확인함 (2026-12-24, 테스트 계정: 메일 -> 번호 -> 같은 비밀번호 거부 -> 새 비밀번호 저장 -> 예전 비밀번호 로그인 거부 · 새 비밀번호 로그인). 남은 건 소셜 계정 이메일 안내 확인
- DB 닉네임 제약 2자: 마이그레이션 20261031090000_profile_avatar 작성
- /signup/auth-complete 삭제할지 정하기
- /card-demo 정리 (홈은 더 이상 안 씀, 페이지만 남음)
- 랭킹 공개(닉네임 · 프로필 사진 · 카드 수)는 가입 동의서 · 처리방침에 적어 둠 (2026-12-13). 숨기고 싶다는 반응 나오면 설정에 "랭킹에 나를 보이기"
- 카카오 · 구글 OAuth 설정에 개인정보 처리방침 URL(/privacy) 등록 (출시 전, privacy.md)
