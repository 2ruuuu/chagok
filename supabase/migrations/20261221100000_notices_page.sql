-- 공지사항 페이지 (/notices)
-- 1. 목록에는 가입하기 전 공지도 보여줌 -> 가입 시각 조건은 RLS에서 빼고 알림 화면 · 종 빨간 점에서만 거름 (lib/notices.ts)
drop policy "가입 뒤 올라온 공지 조회" on public.notices;
create policy "서비스 안내 공지 조회" on public.notices
  for select to authenticated
  using (category = 'info');

-- 2. 누르면 본문이 열려서 본문 필수 (아직 올린 공지 없음)
alter table public.notices
  alter column body set not null,
  add constraint notices_body_check check (char_length(btrim(body)) > 0);
