# supabase.md

테이블 · 정책 · RPC 추가할 때, DB 조회 코드 짤 때 읽기
요약은 CLAUDE.md Supabase 참고

## 클라이언트 (src/lib/supabase/)

- client.ts: Client Component(브라우저), publishable key, RLS 적용
- server.ts: Server Component · Route Handler · Server Action, publishable key + 쿠키 세션, RLS 적용
- admin-client.ts: 관리자 기능만 (서버에서만), SUPABASE_SECRET_KEY, RLS 우회
- stateless-client.ts: 비밀번호 재설정 전용 (서버에서만), publishable key, 로그인 쿠키를 안 읽고 안 씀 (auth.md 비밀번호 재설정)

- server.ts는 안에서 cookies() 써서 async -> await createClient()
- admin-client.ts는 @supabase/supabase-js로 쿠키 없이 만듦, 동기 함수라 createAdminClient()
- admin-client.ts를 @supabase/ssr로 바꾸면 로그인 사용자 JWT로 요청이 나가서 RLS 우회 안 됨 -> 바꾸지 않기
- 보안은 키 숨기기가 아니라 RLS로 지킴

## DB 바꾸는 방법

Supabase CLI(devDependency) + supabase/migrations/로 관리, 원격 프로젝트에 link 되어있음

npx supabase migration new <이름>   # supabase/migrations/<타임스탬프>_<이름>.sql 생성
npx supabase db push --dry-run      # 뭐가 반영될지 미리 보기
npx supabase db push                # 원격 DB에 반영 (먼저 물어보기)
npx supabase migration list         # 로컬 · 원격 이력 비교

- Docker 없어서 db pull, supabase start(로컬 DB)는 못 씀
- 테이블 · 제약 · 함수 · 정책은 꼭 마이그레이션으로 (SQL Editor에서 바꾸면 기록이랑 안 맞음)
- 데이터만 고치는 일회성 SQL은 SQL Editor에서 해도 됨
- SQL로 만든 테이블에 anon, authenticated 권한이 자동으로 안 붙음 -> grant 같이 쓰기 (안 하면 42501 permission denied)

## 새 테이블 만들 때 순서

1. create table + 제약 조건
2. alter table ... enable row level security
3. 정책 (조회 · 작성 · 수정 · 삭제 중 필요한 것만)
4. grant (필요한 권한만, 컬럼 단위로 줄 수 있으면 컬럼만)
5. --dry-run으로 확인 -> 물어보고 db push
6. 아래 "지금 있는 테이블"에 추가

## SQL 작성 규칙 (기존 마이그레이션 기준)

- 정책에서 auth.uid()는 (select auth.uid())로 감싸기 (행마다 다시 계산 안 하게)
- security definer 함수는 set search_path = '' 붙이고 테이블은 public.xxx처럼 스키마까지 쓰기
- 함수는 revoke execute ... from public 하고 필요한 역할에만 grant execute
- 사용자가 조작하면 안 되는 값(시각 등)은 컬럼 update 권한 주지 말고 RPC로만 기록
- 마이그레이션 맨 위에 무엇을 왜 하는지 주석 달기

## 지금 있는 테이블

정확한 스키마는 마이그레이션 파일 보기

keep_alive

- keep-alive cron 전용, id 1개만 있음
- RLS 켜져 있고 정책 없음 -> 조회하면 빈 배열 (DB까지 요청만 가면 되니까 괜찮음)
- anon에 select만 grant

profiles

- auth.users랑 1:1 (on delete cascade)
- 컬럼: id, nickname, created_at, terms_agreed_at, marketing_agreed, marketing_agreed_updated_at, avatar_path
- 가입하면 on_auth_user_created 트리거가 행 만들어줌 (handle_new_user)
- 본인 것만 조회 · 수정 가능, 직접 수정은 nickname · avatar_path 컬럼만
- nickname: null(가입 덜 끝남) 또는 한글 · 영문 · 숫자 2~20자 (profiles_nickname_format, 20261031090000에서 1자 -> 2자)
- avatar_path: avatars 버킷 안 경로(<user id>/<시각>.jpg), null이면 기본 이미지(assets/imgs/profile.png). 본인 id 폴더로 시작해야 함 (profiles_avatar_path_own_folder)
- nickname은 대소문자 무시하고 unique -> 겹치면 23505
- 약관 컬럼은 record_signup_agreements RPC로만 기록 (서비스 알림의 이벤트·혜택 스위치도 이걸로 marketing_agreed를 바꿈)
- 알림 설정 (20261212110000): notify_release · notify_ranking · notify_review_like (기본 true), 본인이 직접 update 가능

tickets (20261122093000)

- 티켓 인증 시도 1건 = 1행, 사용자는 본인 것 select만 · insert/update는 admin-client만
- status: holding(3사 임시 30분) · pending(검수) · verified · rejected · released(임시 해제)
- 지문 unique (holding · pending · verified끼리만): (chain, theater, screened_at, seat), (chain, booking_number, seat + 3사 외는 theater) -> 겹치면 23505
- 한 사람 한 회차 unique (20261224090000): (user_id, chain, theater, screened_at) 2026-12-24부터 만든 것만, (user_id, chain, booking_number + 3사 외는 theater) -> 겹치면 23505
- 값은 서버가 정규화해서 넣음, verified는 기본 지문 값이 다 있어야 함 (check)
- user_id on delete set null (탈퇴해도 지문 유지), 행은 지우지 않음
- movie_id: 인식 때 영화를 찾으면 연결 (20261122110000)

recognize_usage (20261224090000, service_role 조회는 20261226090000)

- 티켓 인식 하루 횟수, 한 사람 1행: used_on(KST 날짜) · used_count. 날이 바뀌면 덮어써서 기록이 안 쌓임, 탈퇴하면 같이 삭제
- 정책 · grant 없음 -> use_recognize_quota로만 읽고 씀

movies (20261122110000)

- 인식 때 찾은 영화, kobis_code unique로 upsert (인식할 때마다 최신 정보로 덮어씀)
- 컬럼: title, original_title, poster_url(TMDB), production_year, runtime, director, cast_members(상위 3명), grade, released_on, country, genres, tmdb_id
- anon · authenticated 조회 가능, 쓰기는 서버만

recognize_failures (20261226090000)

- 티켓이 안 읽힌 이유 · 시각 (admin.md 안 읽힌 기록). service_role만 조회 · 추가, 30일 뒤 삭제, 탈퇴하면 cascade

admins · admin_logs (20261226090000, admin.md)

- admins: 관리자 명단 (user_id, name). service_role은 조회만, 넣고 빼기는 SQL Editor
- admin_logs: 처리 기록. service_role은 조회만, 쓰기는 admin_* 함수 안에서만 (고치거나 지울 수 없음)

reviews (20261122110000)

- 관람 리뷰 = rating(1~5) + body(1~500자) + has_spoiler, 티켓 1장당 1개 (ticket_id unique)
- 카드를 지워도 남음, 탈퇴하면 같이 삭제 (user_id cascade)
- 본인 것만 조회. 사이트 공개는 get_movie_reviews(user_id 숨김), 수정은 update_card_review로만 (컬럼 update 권한 안 줌)
- hidden_at (20261226090000): 관리자가 가린 리뷰. get_movie_reviews · get_movie_rating에서 빠짐, 본인 기록에는 그대로

review_likes (20261212100000)

- 관람 리뷰 공감, (review_id, user_id) 기본키라 한 사람 한 번. 관람 리뷰 · 탈퇴 시 같이 삭제
- 본인 것만 조회 · 추가 · 삭제 (내 관람 리뷰에도 공감 가능), 공감 수는 get_movie_reviews로

inquiries (20261213090000)

- 설정 > 문의하기, 1건 = 1행: category(usage · bug · suggestion · etc) · body(1~500자) · reply_email
- 로그인한 사람이 본인 문의 insert만 (조회 · 수정 없음), 확인은 Supabase 대시보드(최신순) + 디스코드 알림(유형만). 탈퇴하면 같이 삭제
- handled_at (20261226090000): 관리자가 처리한 시각, null이면 답할 문의. 회원은 user_id · category · body · reply_email 칸만 넣을 수 있음
- 1년 지나면 purge_expired_inquiries가 삭제 (아래 보유 기간 파기)

withdrawal_reasons (20261215090000)

- 탈퇴하는 이유, 1건 = 1행: reason(rarely_used · verify_hassle · missing_feature · other_service · etc) · detail('기타'일 때만, 200자, null 가능) · withdrawn_on(KST 날짜)
- 익명: user_id 없음, 시각 대신 날짜만. 이유를 안 고르고 탈퇴하면 행 없음
- 정책 없음 -> 앱 사용자는 조회 · 작성 불가, 탈퇴가 끝난 뒤 admin-client가 insert. 확인은 Supabase 대시보드
- 1년 지나면 purge_expired_withdrawal_reasons가 삭제

cards (20261122110000)

- 티켓 1장당 1장 (ticket_id unique), memo(선택, 500자), serial(card_serial_seq 전체 발급 순번), certificate_id (CHG-관람일YYMMDD-순번 4자리, 넘으면 그대로)
- 본인 것만 조회, 쓰기는 issue_card로만, 메모 수정은 update_card_memo로만
- 휴지통 (20261212120000): deleted_at (null = 컬렉션). 앱 조회는 전부 .is("deleted_at", null) (lib/cards/my-cards.ts · 랭킹 · 카드 이미지), 휴지통은 lib/cards/trash.ts
  - trash_card(p_card_id) · restore_cards(p_card_ids) · purge_cards(p_card_ids): authenticated, 본인 카드만, 시각은 서버가 정함 (deleted_at update 권한 안 줌). 30일 지난 카드는 복구 안 됨
  - purge_expired_cards(): 30일 지난 휴지통 카드 완전 삭제, service_role만 (/api/cron/rankings가 집계 전에 부름)
  - refresh_rankings도 휴지통 카드 빼고 셈
  - 완전 삭제해도 관람 리뷰 · 티켓 지문은 남음 -> 같은 티켓 재발급은 reviews.ticket_id unique에서도 막힘

notifications (20261122120000)

- 앱 안 알림: type ticket_approved · ticket_rejected · ticket_canceled(20261226100000) · notice, body, ticket_id, read_at
- 본인 것만 조회, 직접 수정은 read_at만 (읽음 표시). 만드는 건 approve_ticket · reject_ticket · admin_cancel_ticket (공지는 notices 테이블, type notice는 안 씀). 조회 · 읽음 처리는 lib/notifications.ts · (sub)/notifications/actions.ts

notices (20261221090000 · 20261221100000)

- 공지사항, 1건 = 1행 (사람마다 안 만듦): category(info · promotion) · title(1~100자, 목록에 보이는 글) · body(읽는 화면 본문, 필수, 줄바꿈 그대로 보임)
- 조회: 로그인한 사람, info만 (RLS). 가입한 뒤 것만 보이는 건 알림 화면 · 종에서 거름 (lib/notices.ts beforeSignup). 쓰기는 service_role만
- 읽음: profiles.notices_read_at (어디까지 봤는지 시각 하나), 직접 수정 가능
- 쓰기 · 고치기 · 지우기는 관리자 화면 /admin/notices (admin.md)

rankings · ranking_runs (20261123090000)

- rankings: 마지막 집계 결과 (user_id, rank 공동 순위, card_count, reached_at 지금 장수가 된 시각, nickname · avatar_path 집계 때 복사)
- profiles는 본인 것만 조회라 닉네임 · 사진을 집계 때 같이 저장 -> 닉네임은 바꿔도 다음 집계 전까지 예전 값, 사진은 옛 파일을 바로 지우니까 저장할 때 rankings.avatar_path도 같이 바꿈 (my/edit/actions.ts, admin-client)
- ranking_runs: 1행 (counted_until = 셈한 기준 시각, ranked_count = 순위에 든 사람 수)
- 순위 변화 (20261123100000): rankings.prev_rank (지난 집계 순위, 없으면 null = NEW), ranking_runs.prev_counted_until (null이면 첫 집계 -> 변화 안 보여줌)
- 둘 다 로그인한 사람 누구나 조회, 쓰기는 서버만 (refresh_rankings, 프로필 사진 바꿀 때 avatar_path)

## RPC

- is_email_registered(p_email): 가입 완료된 이메일인지 (닉네임까지 있어야 완료), service_role만 (20261224090000, 앱 서버 액션이 admin-client로 부름. 브라우저 키로 대량 조회하는 걸 막음)
- email_login_method(p_email) (20261215100000): 비밀번호 재설정용 로그인 방법, service_role만 (위와 같음)
  - null = 가입 완료된 계정 없음(is_email_registered와 같은 기준), email = 비밀번호 있음, kakao · google = 비밀번호 없는 소셜 계정
- use_recognize_quota(p_user_id, p_limit) (20261224090000): 오늘 인식 횟수를 하나 쓰고 true, 다 썼으면 false, service_role만
- issue_card(p_ticket_id, p_user_id, p_seat, p_rating, p_review, p_memo): 카드 발급, service_role만 (앱 서버가 세션에서 user id 꺼내 호출)
  - 티켓 verified 확정(좌석 포함) + reviews + cards를 한 트랜잭션으로, 반환 card_id · certificate_id
  - 발급 가능: holding(30분 안 · review_reason 없음) 또는 verified인데 카드 없음(검수 승인)
  - 에러 메시지: ticket_not_found · ticket_expired · needs_review · invalid_seat · already_issued, 좌석 겹침은 23505
- approve_ticket(p_ticket_id, p_movie_id?, p_chain?, p_theater?, p_screened_at?, p_seat?, p_screen?) · reject_ticket(p_ticket_id, p_reason): 검수, service_role만 (관리자 화면은 아래 admin_approve_ticket · admin_reject_ticket으로 부름)
  - pending만 처리, 상태 변경 + notifications 생성을 한 번에. 사용법은 ticket-verify.md "검수 운영"
- admin_approve_ticket · admin_reject_ticket · admin_release_ticket · admin_reset_quota · admin_set_inquiry_handled · admin_save_notice · admin_delete_notice · admin_set_review_hidden (20261226090000): 관리자 화면, service_role만. 첫 인자가 관리자 id, admins에 없으면 not_admin으로 전부 취소. 처리 + admin_logs 기록을 한 트랜잭션으로
- admin_cancel_ticket(p_admin_id, p_ticket_id, p_reason) (20261226100000): 인증 취소. verified만 (아니면 not_verified), 카드 · 관람 리뷰 삭제 + 알림 + 기록. 이유 wrong_info · duplicate · not_owned · forged
- refresh_rankings(): 랭킹 다시 집계, service_role만 (/api/cron/rankings)
  - 오늘 00:00(KST) 전에 받은 카드만 셈 (cron이 늦게 돌아도 기준 같음), 닉네임 없는 사람 빠짐
  - 순위: rank() over (장수 내림차순), 같은 순위 안 순서는 reached_at
  - 새 날이면 지금 순위를 prev_rank로 넘김, 같은 기준으로 다시 돌리면(수동) prev_rank · prev_counted_until 그대로 (변화가 0으로 안 바뀌게)
- get_movie_rating(p_tmdb_id) (20261212090000): 영화 상세 관람객 평점, anon · authenticated 호출 가능
  - reviews를 movies.tmdb_id로 묶어 average(소수 첫째 자리, 없으면 null) · review_count만 반환 (누가 몇 점인지는 안 보임), 닉네임 없는 사람은 뺌 (목록과 개수 맞춤)
- get_movie_reviews(p_tmdb_id, p_sort, p_limit, p_offset) (20261212100000): 실관람 리뷰 목록, anon · authenticated (20261224090000에서 anon을 뺐다가 로그인 없이 둘러보기로 20261224100000에서 다시 넣음)
  - id · nickname · avatar_path · rating · body · created_at · like_count · liked(내가 공감했는지, 비로그인 false), user_id는 안 내보냄
  - p_sort: latest · likes · rating_desc · rating_asc (같으면 최신순), limit 최대 50
- update_card_review(p_card_id, p_rating, p_body) · update_card_memo(p_card_id, p_memo) (20261220090000): 관람 리뷰 · 카드 메모 수정, authenticated만
  - 본인 카드 · 휴지통 아닌 카드만, 고쳤으면 true. 별점 1~5 · 500자는 테이블 check 제약이 막음, 빈 메모는 null
  - 관람 리뷰는 카드의 ticket_id로 찾음 -> 카드를 영구 삭제하면 관람 리뷰는 남지만 앱에서 못 고침
- record_signup_agreements(p_marketing): 약관 동의 기록, authenticated만
  - 필수 약관 시각은 처음 한 번만, 마케팅은 바뀔 때마다 시각 갱신
  - 나중에 마케팅 수신 설정 화면에서도 재사용 가능

보유 기간 파기 (20261213100000, privacy.md)

- purge_expired_tickets(): 카드 · 관람 리뷰 없고 사진도 지워진(image_path null) 티켓을 상영일(없으면 created_at)부터 1년 뒤 삭제, pending · 승인됐는데 카드를 안 받은 티켓 제외 (20261222090000). 가리키는 notifications.ticket_id는 null로
- purge_expired_inquiries(): 1년 지난 문의
- purge_expired_recognize_failures(): 30일 지난 안 읽힌 기록 (20261226090000)
- purge_expired_withdrawal_reasons() (20261215090000): 1년 지난 탈퇴 이유
- purge_auth_audit_logs(): 3개월 지난 auth.audit_log_entries (plpgsql이라 권한이 없으면 만들 때가 아니라 실행 때 실패 -> cron 로그)
- 전부 service_role만, 반환값 = 지운 개수. 부르는 곳은 lib/retention/daily-cleanup.ts (랭킹 cron 집계 전, 티켓 사진 Storage 삭제가 먼저)

## 할 일

- 없음

## Storage

avatars

- 프로필 사진, 공개 버킷 (URL로 바로 보임, next.config images.remotePatterns에 등록)
- 1MB · jpeg/png/webp만, 앱에서 가운데 정사각형 512px jpeg로 줄여서 올림 (my/edit/resize-avatar.ts)
- 경로 <user id>/<시각>.jpg, 정책: 본인 폴더만 조회 · 업로드 · 삭제 (조회 정책은 remove에 필요)
- 새 사진 저장하면 이전 파일 삭제, 프로필 저장 실패하면 방금 올린 파일 삭제 (my/edit/actions.ts)
- URL 만들기는 src/lib/avatar.ts getAvatarUrl

ticket-images (20261122094000)

- 티켓 원본 이미지, private 버킷
- 4MB · jpeg/png/webp만, 앱에서 긴 변 1600px jpeg로 줄여 인식 Route Handler로 보내고 서버가 저장
- storage 정책 없음 -> 사용자는 조회 · 업로드 · 삭제 전부 불가, admin-client만 접근
- 경로 <user id>/<ticket id>.jpg (tickets.image_path)
- 보관: 발급 후 90일, 반려 후 30일, 인증 안 마친 사진(released · holding) 30일, pending은 검수 끝날 때까지 -> 매일 cron이 Storage에서 지우고 image_path null (lib/retention/daily-cleanup.ts). 화면에서 원본을 쓰는 곳은 없음
- 보관: 카드 발급 후 90일, 반려 30일 뒤 삭제 (지문은 유지)
