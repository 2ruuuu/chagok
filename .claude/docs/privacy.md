# privacy.md

개인정보 처리방침(/privacy) · 보유 기간 자동 파기 · 개인정보가 바뀌는 작업할 때 읽기
법률 자문 받은 문서 아님 (2026-12 법령 · 개인정보위 작성지침 보고 작성). 사용자 늘면 전문가 검토 받기

## 어디에 있나

- 본문: src/constants/privacy-policy.ts (화면 src/app/privacy, 블록 렌더러 _components)
- 가입 동의서(개인정보 수집·이용 동의): src/constants/terms.ts privacy -> 처리방침과 항목 · 기간이 같아야 함
- 공개 위치: 랜딩 푸터(굵고 밝게, 다른 글과 구분), 설정 > 개인정보 처리방침, 가입 동의서 상세 안 링크(새 탭)
- /privacy는 로그인 · 가입 상태와 상관없이 열림 (proxy OPEN_DOCUMENT_PATHS, 가입 중에도 열려야 함). 예전 /settings/privacy는 /privacy로 redirect
- 이름은 꼭 "개인정보 처리방침" (법에서 정한 명칭), 링크는 다른 고지와 구분되게 (글자 굵기 · 색)
- 문체는 해요체 (CLAUDE.md 규칙). 약관 · 동의서(terms.ts)는 기존대로 합니다체

## 근거 (2026-12 기준)

- 개인정보 보호법 제30조 필수 항목 + 시행령 제31조 (항목, 국외 이전, 안전성 확보 조치). 2026.9.11 시행 개정법(법률 제21445호)도 필수 항목은 그대로 (새 제30조의3은 대표자 책임 조항)
- 작성지침 2026.4: 처리 근거 구분, 생성형 AI 부록(입력 정보 · 학습 여부 · 보관), 이전 버전 공개
- 처리 근거: 꼭 필요한 정보 = 계약 이행(제15조①4), 선택 = 동의, 접속 기록 = 법령(통신비밀보호법 3개월)
- 위탁: 제26조 (업체 · 업무 공개). 국외 이전: 제28조의8①3 (계약 이행 위한 처리위탁 · 보관 + 처리방침에 공개 -> 따로 동의 안 받음). 받는 자 · 연락처, 국가, 시기 · 방법, 항목, 목적 · 기간, 거부 방법 · 효과 6가지 다 적기
- 자동화된 결정: 제37조의2 (관람 인증 자동 확인의 기준 · 절차 공개, 거부 · 설명 요구는 30일 안에 처리)
- 정보주체 요구(열람 · 정정 · 삭제 · 처리정지): 10일 안에 처리
- 광고성 정보: 정보통신망법 제50조 (2년마다 수신 동의 확인, 동의 · 철회 결과 14일 안에 알림, 21~8시 발송은 따로 동의). 2026.10.1 개정법으로 스팸 과징금 강화
- 구제 기관: 분쟁조정위 1833-6972 kopico.go.kr / 침해신고센터 118 privacy.kisa.or.kr / 대검 1301 spo.go.kr / 경찰청 182 ecrm.police.go.kr

## 맡기는 업체 (전부 해외 -> 위탁 + 국외 이전 둘 다)

| 업체 | 업무 | 국가 · 보관 | 연락처 |
|---|---|---|---|
| Supabase Pte. Ltd. (싱가포르 법인, 2026 약관 기준) | DB · 인증 · Storage | DB · 사진 · 백업은 서울, 시스템 로그는 Google Cloud(BigQuery) 등 해외 (DPA: "logs may be processed in other locations") | privacy@supabase.io |
| Vercel Inc. | 호스팅 | 함수 icn1(서울), 실행 로그 1시간 (Hobby) | privacy@vercel.com |
| Anthropic PBC | 티켓 사진 AI 인식 (Haiku) | 미국, API 입력 30일 안 삭제 (정책 위반 검토 최대 2년), 학습 안 씀 | privacy@anthropic.com |
| Plus Five Five, Inc. (Resend) | Supabase 인증 메일 SMTP | 미국, 30일 | support@resend.com |
| Google LLC (Gmail) | 이메일 문의 받기 · 답변 | 해외, 1년 뒤 수동 삭제 | policies.google.com (한국 안내) |

- 디스코드는 개인정보 안 보내서 목록에 없음: 확인 요청 알림은 영화 제목 · 사유만, 문의 알림은 유형만. 극장 · 좌석 · id · 이메일 · 내용을 다시 넣고 싶으면 처리방침에 Discord Inc. 추가부터
- 개인 Gmail은 위탁 계약(데이터 처리 부속서)이 없음 -> 사용자 늘면 Google Workspace나 문의 답변용 다른 메일로 바꾸기 검토

## 보유 기간과 파기 (처리방침과 같아야 함)

| 정보 | 기간 | 파기 |
|---|---|---|
| 티켓 사진 | 발급(verified_at) 후 90일 (그 뒤 인증이 취소돼도 같은 기준) / 반려(reviewed_at) 후 30일 / released · holding은 올린 날부터 30일 / pending은 검수 끝날 때까지 | cron: Storage 삭제 -> image_path null |
| 티켓 정보(지문) | 카드 · 관람 리뷰가 있는 동안, 둘 다 없으면 상영일(없으면 created_at)부터 1년. pending · 승인됐는데 카드를 안 받은 티켓(탈퇴 전) 제외, 사진 먼저 지워진 행만 | purge_expired_tickets (알림의 ticket_id는 null로) |
| 티켓 인식 횟수 (recognize_usage) | 마지막으로 올린 날 것만, 탈퇴할 때까지 | 날이 바뀌면 덮어씀, 탈퇴하면 cascade |
| 티켓이 안 읽힌 기록 (recognize_failures, 이유 · 시각만) | 30일 (탈퇴하면 cascade) | purge_expired_recognize_failures |
| 앱 문의 (inquiries) | 1년 (탈퇴하면 cascade) | purge_expired_inquiries |
| 탈퇴 이유 (withdrawal_reasons) | 탈퇴한 날부터 1년. user id 없음 · 날짜만 (익명), '기타' 글에 개인정보가 섞일 수 있어서 행째 삭제 | purge_expired_withdrawal_reasons |
| 로그인 기록 auth.audit_log_entries | 3개월 | purge_auth_audit_logs |
| 휴지통 카드 | 30일 | purge_expired_cards |
| 가입을 마치지 않은 계정 (닉네임 없음, 인증번호를 받는 순간 auth.users가 생김) | 계정이 생긴 날(profiles.created_at)부터 7일, 7일 안에 다시 로그인했으면 건너뜀. 닉네임은 있고 약관 기록만 없는 계정은 안 지움 | daily-cleanup.ts purgeUnfinishedSignups (admin deleteUser, 하루 100명) |
| Gmail 문의 메일 | 1년 | 수동: 매달 older_than:1y 검색 -> 삭제 -> 휴지통 비우기 |
| 탈퇴 | 바로 (티켓 사진 포함, 티켓 정보는 연결만 끊고 위 기준) | 설정 > 연결된 계정 > 탈퇴하기 (auth.md 회원 탈퇴). 메일로 요청받으면 10일 안 수동 (아래) |

- 매일 랭킹 cron(/api/cron/rankings, 00:00 KST)이 집계 전에 lib/retention/daily-cleanup.ts로 돌림. 단계마다 따로라 하나가 실패해도 나머지 · 집계는 진행, Vercel 로그 [cleanup]
- 마이그레이션 20261213100000_retention_purge.sql · 20261215090000_withdrawal_reasons.sql · 20261226090000_admin.sql (service_role만 실행)
- 가입 미완료 계정 파기는 service_role의 profiles 조회 권한이 있어야 됨 (없어서 42501로 실패하던 것을 배포 전에 발견, 20261226090000에서 고침 · 2026-12-26 적용)
- 관리자 처리 기록(admin_logs)은 자동 삭제 없음: 회원 정보는 user_id 연결뿐이고 탈퇴하면 끊김
- 사진은 100장씩 최대 20번 (하루 2,000장, 남으면 다음 날 이어서). 100장인 이유: image_path를 비우는 .in()이 id를 URL에 넣어서 Supabase URL 한도 16KB(넘으면 520)에 걸림, 500장이면 약 19.5KB (Codex 리뷰 2026-12-13)
- 카드를 지워도 관람 리뷰는 남음 (ticket-verify.md 6번) -> 처리방침에 적어 둠. 관람 리뷰 삭제는 지금 문의로

메일로 온 탈퇴 요청 (로그인을 못 해서 앱에서 탈퇴할 수 없을 때, 수동)

1. 요청한 이메일이 가입 이메일인지 확인 (다르면 본인 확인 더 하기)
2. Supabase Storage avatars/<user id>/ · ticket-images/<user id>/ 파일 지우기, tickets의 image_path는 null로 · holding · pending은 released로 (SQL Editor)
3. Authentication > Users에서 사용자 삭제 -> profiles · cards · reviews · review_likes · notifications · inquiries cascade, tickets는 user_id null (지문은 위 기준으로 파기)
4. 10일 안에 처리 결과 메일로 알리기

## 바꿀 때

- 새 외부 서비스가 개인정보(IP · 기기 정보 · 이용 기록 포함)를 받으면 (Amplitude · Sentry · Speed Insights 붙일 때 등): PROCESSORS에 추가 + 한눈에 보기의 '분석 도구 안 씀' + 쿠키 항목 + 가입 동의서 고치기
- 수집 항목 · 보유 기간 · 업체가 바뀌면: PRIVACY_POLICY_VERSIONS 맨 앞에 새 버전, 시행 7일 전 공지 (불리한 변경은 30일 전, 필요하면 다시 동의), 이전 버전 본문도 볼 수 있게 남기기 (지금은 첫 버전이라 이력만)
- 공개되는 정보가 바뀌면: '다른 사람에게 보이는 정보' + 가입 동의서 "다른 사람에게 공개되는 정보" 고치기. 지금은 관람 리뷰는 누구나 · 랭킹은 로그인한 회원만 (2026-12-24, product.md 로그인 없이 둘러보기)
- 쿠키가 늘면 '쿠키 등 자동 수집 장치'에 이름 · 기간 추가 (지금: 로그인 · 로그인 이동 10분 · 둘러보기 1년 · 비밀번호 재설정 10분)

## 출시 전 할 일

- [x] db push 20261224090000_review_hardening (2026-12-24, 인식 횟수 · 회차 제한)
- [x] db push 20261224100000_public_movie_reviews (2026-12-24, 실관람 리뷰를 비로그인에게 공개)
- [ ] 시행일 채우기 (PRIVACY_POLICY_VERSIONS, terms.ts TERMS_EFFECTIVE_DATE)
- [ ] db push 20261213100000_retention_purge, 다음 날 Vercel 로그 [cleanup] 확인 (로그인 기록 단계가 권한 오류면 Supabase가 auth 스키마 삭제를 막는 것 -> 대시보드 로그 보관 기간으로 대신할지 정하고 처리방침 고치기)
- [ ] Supabase Authentication > Audit Logs의 "Write audit logs to the database"는 켜 둔 채로 (3개월 파기를 우리가 함)
- [ ] 카카오 디벨로퍼스 · Google Cloud OAuth 동의 화면에 개인정보 처리방침 URL(https://<도메인>/privacy) 등록 (Google은 앱 게시(Publish)할 때 필수)
- [x] 회원 탈퇴 기능 (2026-12-15)
- [x] db push 20261215090000_withdrawal_reasons (2026-12-15)
- [x] 테스트 계정으로 탈퇴 끝까지 해 보기 (2026-12-22, 사진 삭제 · 세션 정리 · /withdrawn 이동 확인)
- [ ] 그때 남긴 withdrawal_reasons 1행(etc, "점검용")을 Supabase 대시보드에서 확인
- [ ] 광고 메일 보내기 전: 가입 때 수신 동의한 사람에게 처리 결과 알림(14일 안), 2년마다 재확인, 야간 발송 동의, 메일 제목 (광고) 표시 · 수신 거부 방법
- [ ] Supabase · Vercel · Google · Anthropic · Resend 운영자 계정 2단계 인증
- [ ] 이용자 늘면 검토: 운영자(관리자) 접속 기록 보관(안전성 확보조치 기준, 지금은 승인 · 반려 등 한 일만 admin_logs에 남고 무엇을 봤는지 · IP는 안 남음), 가입 동의서의 필수 '개인정보 수집·이용 동의'를 계약 이행 고지로 바꿀지(개정법은 필수 정보에 동의를 요구하지 않음)
