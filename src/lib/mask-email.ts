/**
 * 이메일 앞부분 가리기 (연결된 계정 화면): 앞 3글자 + *** , 앞부분이 3글자 이하면 첫 글자만 (ab@x.com -> a***@x.com).
 * 도메인은 그대로. @가 없으면 받은 값 그대로
 */
export const maskEmail = (email: string) => {
  const at = email.lastIndexOf("@");
  if (at <= 0) return email;
  const local = email.slice(0, at);
  const visible = local.length > 3 ? local.slice(0, 3) : local.slice(0, 1);
  return `${visible}***${email.slice(at)}`;
};
