-- 공지사항: 알림 화면(/notifications)에 티켓 확인 알림과 한 목록으로 보임
-- 관리자 페이지가 생기기 전까지는 Supabase SQL Editor에서 한 줄 넣어서 올림 (supabase.md notices)

-- 1. notices: 모두에게 보내는 안내. 사람마다 행을 만들지 않고 1건 = 1행
create table public.notices (
  id uuid primary key default gen_random_uuid(),
  -- info: 점검 · 업데이트 · 장애 / promotion: 이벤트 · 혜택 (광고성, 아직 앱에 안 보임)
  category text not null default 'info' check (category in ('info', 'promotion')),
  title text not null check (char_length(btrim(title)) between 1 and 100), -- 목록 한 줄에 보이는 글
  body text, -- 공지사항 페이지용 (페이지는 시안 나오면)
  created_at timestamptz not null default now()
);

create index notices_created_at_idx on public.notices (created_at desc);

alter table public.notices enable row level security;
grant select on public.notices to authenticated;
grant select, insert, update, delete on public.notices to service_role;

-- 가입한 뒤에 올라온 공지만. promotion은 마케팅 동의 · 광고 표시 규칙을 정한 뒤에 열기
create policy "가입 뒤 올라온 공지 조회" on public.notices
  for select to authenticated
  using (
    category = 'info'
    and created_at >= (
      select p.created_at from public.profiles p where p.id = (select auth.uid())
    )
  );

-- 2. 읽음: 공지마다 쌓지 않고 어디까지 봤는지 시각 하나만. 기존 "본인 프로필 수정" 정책 안에서 이 칸만 직접 수정
alter table public.profiles
  add column notices_read_at timestamptz not null default now();
grant update (notices_read_at) on public.profiles to authenticated;
