-- 설정 > 문의하기 (design-system.md 문의하기)
-- 문의 1건 = 1행. 로그인한 사람이 본인 문의만 넣음 (조회 · 수정은 안 줌, 확인은 Supabase 대시보드 + 디스코드 알림)
-- 답변은 reply_email로 직접 보냄. 탈퇴하면 같이 삭제

create table public.inquiries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  category text not null check (category in ('usage', 'bug', 'suggestion', 'etc')),
  body text not null check (char_length(body) <= 500 and btrim(body) <> ''),
  reply_email text not null check (char_length(reply_email) <= 254),
  created_at timestamptz not null default now()
);

create index inquiries_created_at_idx on public.inquiries (created_at desc);

alter table public.inquiries enable row level security;
grant insert on public.inquiries to authenticated;
grant select, insert, update, delete on public.inquiries to service_role;

create policy "본인 문의 작성" on public.inquiries
  for insert to authenticated
  with check ((select auth.uid()) = user_id);
