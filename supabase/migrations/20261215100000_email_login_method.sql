-- 비밀번호 재설정(/find-password) 첫 단계: 이 이메일이 어떤 방법으로 로그인하는 계정인지.
-- 가입 안 된 이메일 · 카카오 · 구글로만 가입한 이메일에는 인증번호를 보내지 않고 바로 안내하기 위함.
--   null: 가입 완료된 계정 없음 (is_email_registered와 같은 기준, 닉네임까지 있어야 완료)
--   'email': 비밀번호가 있는 계정 (재설정 가능)
--   'kakao' · 'google': 비밀번호 없이 소셜로만 로그인하는 계정
create function public.email_login_method(p_email text)
returns text
language sql
security definer
set search_path = ''
stable
as $$
  select case
    when coalesce(u.encrypted_password, '') <> '' then 'email'
    else coalesce(u.raw_app_meta_data ->> 'provider', 'email')
  end
  from auth.users u
  join public.profiles p on p.id = u.id
  where lower(u.email) = lower(p_email)
    and p.nickname is not null
  limit 1;
$$;

revoke execute on function public.email_login_method(text) from public;
grant execute on function public.email_login_method(text) to anon, authenticated;
