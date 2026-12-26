"use server";

import type { AuthError } from "@supabase/supabase-js";
import { RedirectType, redirect } from "next/navigation";
import type { z } from "zod";
import { loginHref, safeNextPath } from "@/lib/login-next";
import { createAdminClient } from "@/lib/supabase/admin-client";
import { createClient } from "@/lib/supabase/server";
import { createStatelessClient } from "@/lib/supabase/stateless-client";
import {
  clearResetSession,
  readResetSession,
  saveResetSession,
} from "./find-password/reset-session";
import {
  type AgreeToTermsInput,
  agreeToTermsSchema,
  type CheckSignupEmailInput,
  checkSignupEmailSchema,
  type SendPasswordResetCodeInput,
  type SendSignupCodeInput,
  type SetPasswordInput,
  type SignInInput,
  sendPasswordResetCodeSchema,
  sendSignupCodeSchema,
  setPasswordSchema,
  signInSchema,
  type UpdateNicknameInput,
  updateNicknameSchema,
  type VerifyPasswordResetCodeInput,
  type VerifySignupCodeInput,
  verifyPasswordResetCodeSchema,
  verifySignupCodeSchema,
} from "./schemas";
import { saveSignupNext, takeSignupNext } from "./signup-next";

/**
 * 액션 결과. 실패하면 error에 화면에 보여줄 메시지, 성공하면 null.
 * redirect 하는 액션은 성공 시 값을 돌려받지 못할 수 있으므로
 * 화면에서는 `const result = await action(...); if (result?.error)` 처럼 사용.
 */
export type AuthActionResult = { error: string | null };

/** 클라이언트 검증을 거쳤더라도 서버에서 다시 검증 (요청은 조작될 수 있음) */
const parse = <T extends z.ZodType>(schema: T, input: unknown) => {
  const result = schema.safeParse(input);
  if (!result.success) {
    return {
      data: null,
      error: result.error.issues[0]?.message ?? "입력값을 확인해 주세요.",
    } as const;
  }
  return { data: result.data as z.output<T>, error: null } as const;
};

const TOO_MANY_REQUESTS = "시도가 너무 많아요. 잠시 후 다시 시도해 주세요.";

/**
 * 인증번호 확인 실패 → 안내 문구. 번호 문제(4xx)와 요청이 너무 많음 · 서버 오류를 나눔
 * (번호는 맞는데 서버가 잠깐 안 되는 걸 "올바르지 않아요"라고 하면 계속 다시 입력하게 됨)
 */
const codeErrorMessage = (action: string, error: AuthError | null) => {
  if (error?.status === 429) {
    return TOO_MANY_REQUESTS;
  }
  if (error?.status && error.status >= 400 && error.status < 500) {
    return "인증번호가 올바르지 않거나 만료됐어요.";
  }
  console.error(`[${action}] 인증번호 확인 실패:`, error?.code, error);
  return "인증번호를 확인하지 못했어요. 잠시 후 다시 시도해 주세요.";
};

/**
 * 가입 가능한 이메일인지 확인. 가능하면 null, 아니면 에러 메시지.
 * 가입 여부 함수는 서버만 부를 수 있음 (publishable key로 직접 불러 대량 조회하는 걸 막음) -> admin-client
 */
const checkEmailAvailable = async (email: string) => {
  const { data: registered, error } = await createAdminClient().rpc(
    "is_email_registered",
    { p_email: email },
  );
  if (error) {
    console.error("[checkEmailAvailable] 가입 여부 조회 실패:", error);
    return "잠시 후 다시 시도해 주세요.";
  }
  if (registered) {
    return "이미 가입된 이메일이에요.";
  }
  return null;
};

/**
 * 회원가입 1단계 /signup [다음]: 이메일 형식·중복만 확인 (메일은 보내지 않음).
 * 성공 시 { error: null } → 약관 동의 바텀시트 표시
 */
export async function checkSignupEmail(
  input: CheckSignupEmailInput,
): Promise<AuthActionResult> {
  const { data, error: parseError } = parse(checkSignupEmailSchema, input);
  if (!data) {
    return { error: parseError };
  }

  return { error: await checkEmailAvailable(data.email) };
}

/**
 * 회원가입 2단계 약관 시트 [동의하고 인증번호 받기] / 인증 화면의 재전송:
 * 필수 약관 동의를 확인한 뒤 인증번호 메일 발송.
 * 성공 시 { error: null } → 토스트 + /signup/verify 로 이동
 */
export async function sendSignupCode(
  input: SendSignupCodeInput,
  /** 가입을 마친 뒤 돌아갈 화면 (/signup?next=). 인증 화면의 재전송은 안 넘김 -> 처음 적은 값 그대로 */
  next?: string,
): Promise<AuthActionResult> {
  // 필수 항목(만 14세 이상 · 필수 약관)이 true가 아니면 여기서 거부 → 동의 없이 메일이 나가지 않음
  const { data, error: parseError } = parse(sendSignupCodeSchema, input);
  if (!data) {
    return { error: parseError };
  }

  // [다음]과 발송 사이에 다른 곳에서 가입이 끝났을 수 있으므로 한 번 더 확인
  const unavailable = await checkEmailAvailable(data.email);
  if (unavailable) {
    return { error: unavailable };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithOtp({
    email: data.email,
    options: { shouldCreateUser: true },
  });
  if (error) {
    if (error.status === 429) {
      return { error: "잠시 후 다시 요청해 주세요." };
    }
    console.error("[sendSignupCode] 인증번호 발송 실패:", error.code, error);
    return { error: "인증번호를 보내지 못했어요." };
  }

  if (next !== undefined) await saveSignupNext(next);
  return { error: null };
}

/**
 * 회원가입 3단계 /signup/verify: 인증번호 확인 → 로그인 → 약관 동의 내역 저장.
 * redirect 하지 않고 { error: null }을 돌려줌 → 화면에서 인증 성공 표시 후
 * /signup/password 로 이동
 */
export async function verifySignupCode(
  input: VerifySignupCodeInput,
): Promise<AuthActionResult> {
  const { data, error: parseError } = parse(verifySignupCodeSchema, input);
  if (!data) {
    return { error: parseError };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({
    email: data.email,
    token: data.code,
    type: "email",
  });
  if (error) {
    return { error: codeErrorMessage("verifySignupCode", error) };
  }

  // 로그인 세션이 생긴 지금 동의 내역 저장. 인증번호는 이미 사용됐으므로
  // 실패해도 가입 진행은 막지 않고 기록만 남김 (재시도하면 인증번호가 만료 상태)
  const { error: agreementError } = await supabase.rpc(
    "record_signup_agreements",
    { p_marketing: data.marketing },
  );
  if (agreementError) {
    console.error("[verifySignupCode] 약관 동의 저장 실패:", agreementError);
  }

  return { error: null };
}

/** 회원가입 4단계: 비밀번호 설정 → /signup/nickname */
export async function setPassword(
  input: SetPasswordInput,
): Promise<AuthActionResult> {
  const { data, error: parseError } = parse(setPasswordSchema, input);
  if (!data) {
    return { error: parseError };
  }

  const supabase = await createClient();

  // 서버 액션은 어느 경로에서든 호출할 수 있으므로 proxy와 별개로 직접 확인:
  // 가입을 마친 사용자가 현재 비밀번호 확인 없이 비밀번호를 바꾸는 것을 막음
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims.sub;
  if (!userId) {
    redirect("/login");
  }
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("nickname")
    .eq("id", userId)
    .maybeSingle();
  // 가입을 마쳤는지 모르는 채로 비밀번호를 바꾸지 않음
  if (profileError) {
    console.error("[setPassword] 프로필 조회 실패:", profileError);
    return { error: "잠시 후 다시 시도해 주세요." };
  }
  if (profile?.nickname) {
    return { error: "이미 가입을 마친 계정이에요." };
  }

  const { error } = await supabase.auth.updateUser({
    password: data.password,
  });
  // same_password: 닉네임 화면에서 뒤로 와서 이미 저장한 비밀번호를 다시 입력한 경우.
  // 원하는 비밀번호가 이미 저장된 상태이므로 성공으로 보고 다음 단계로 진행
  if (error && error.code !== "same_password") {
    if (error.code === "weak_password") {
      return { error: "더 안전한 비밀번호를 사용해 주세요." };
    }
    console.error("[setPassword] 비밀번호 저장 실패:", error.code, error);
    return { error: "비밀번호를 저장하지 못했어요." };
  }

  redirect("/signup/nickname");
}

/**
 * 닉네임 화면의 약관 시트 [동의하고 계속하기]: 약관 동의 내역 저장.
 * 소셜 가입자는 이메일 가입의 약관 시트를 거치지 않으므로 여기서 받음.
 * redirect 하지 않고 { error: null }을 돌려줌 → 화면에서 시트를 닫고 닉네임 입력 계속
 */
export async function agreeToTerms(
  input: AgreeToTermsInput,
): Promise<AuthActionResult> {
  const { data, error: parseError } = parse(agreeToTermsSchema, input);
  if (!data) {
    return { error: parseError };
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  if (!claimsData?.claims.sub) {
    redirect("/login");
  }

  const { error } = await supabase.rpc("record_signup_agreements", {
    p_marketing: data.agreements.marketing,
  });
  if (error) {
    console.error("[agreeToTerms] 약관 동의 저장 실패:", error);
    return { error: "약관 동의를 저장하지 못했어요." };
  }

  return { error: null };
}

/** 회원가입 5단계(또는 닉네임 변경): 닉네임 저장 → /signup/complete (?next=가입하기 전에 가려던 화면) */
export async function updateNickname(
  input: UpdateNicknameInput,
): Promise<AuthActionResult> {
  const { data, error: parseError } = parse(updateNicknameSchema, input);
  if (!data) {
    return { error: parseError };
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims.sub;
  if (!userId) {
    redirect("/login");
  }

  // proxy와 별개로 직접 확인: 약관 동의 기록 없이 가입이 끝나지 않게 함
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("terms_agreed_at")
    .eq("id", userId)
    .maybeSingle();
  // 잠깐 실패한 걸 "동의 안 함"으로 안내하지 않게
  if (profileError) {
    console.error("[updateNickname] 프로필 조회 실패:", profileError);
    return { error: "잠시 후 다시 시도해 주세요." };
  }
  if (!profile?.terms_agreed_at) {
    return { error: "약관에 먼저 동의해 주세요." };
  }

  const { data: updated, error } = await supabase
    .from("profiles")
    .update({ nickname: data.nickname })
    .eq("id", userId)
    .select("id")
    .maybeSingle();
  if (error) {
    // unique_violation (profiles_nickname_unique_idx)
    if (error.code === "23505") {
      return { error: "이미 사용 중인 닉네임이에요." };
    }
    console.error("[updateNickname] 닉네임 저장 실패:", error.code, error);
    return { error: "닉네임을 저장하지 못했어요." };
  }
  // 수정된 행이 없으면 에러 없이 끝나므로 직접 확인 (profiles 행이 없는 경우 등)
  if (!updated) {
    console.error("[updateNickname] profiles 행 없음:", userId);
    return { error: "닉네임을 저장하지 못했어요." };
  }

  // 가입하기 전에 가려던 화면은 완료 화면의 [시작하기]로 넘김
  redirect(loginHref(await takeSignupNext(), "/signup/complete"));
}

/** 이메일 로그인 → next (로그인하기 전에 가려던 화면, 없으면 /) */
export async function signIn(
  input: SignInInput,
  next?: string,
): Promise<AuthActionResult> {
  const { data, error: parseError } = parse(signInSchema, input);
  if (!data) {
    return { error: parseError };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(data);
  if (error) {
    if (error.code === "invalid_credentials") {
      return { error: "이메일 또는 비밀번호가 올바르지 않아요." };
    }
    if (error.status === 429) {
      return { error: TOO_MANY_REQUESTS };
    }
    console.error("[signIn] 로그인 실패:", error.code, error);
    return { error: "로그인하지 못했어요. 잠시 후 다시 시도해 주세요." };
  }

  // replace: 뒤로가기로 로그인 화면에 돌아오지 않게 (이미 로그인돼서 홈으로 튕김)
  redirect(safeNextPath(next), RedirectType.replace);
}

/**
 * 로그아웃 → /login (replace: 뒤로가기로 로그인 화면 이전에 돌아오지 않게). 설정의 로그아웃 · 가입 중단 시트에서 씀
 * scope local: 이 기기만 로그아웃 (기본값 global은 같은 계정으로 로그인한 다른 기기까지 전부 로그아웃됨)
 */
export async function signOut() {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut({ scope: "local" });
  // 서버 세션 정리에 실패해도 이 기기의 세션 쿠키는 지워지므로 그대로 로그인 화면으로
  if (error) {
    console.error("[signOut] 세션 정리 실패:", error);
  }
  redirect("/login", RedirectType.replace);
}

/** 소셜 로그인 이름 (email_login_method가 돌려주는 값 -> 안내 문구) */
const SOCIAL_PROVIDER_NAMES: Record<string, string> = {
  kakao: "카카오",
  google: "구글",
};

/**
 * 비밀번호 재설정 1단계 /find-password [인증번호 전송] / 인증 화면의 재전송:
 * 비밀번호로 로그인하는 계정이면 인증번호 메일 발송.
 * 성공 시 { error: null } → 토스트 + /find-password/verify 로 이동
 */
export async function sendPasswordResetCode(
  input: SendPasswordResetCodeInput,
): Promise<AuthActionResult> {
  const { data, error: parseError } = parse(sendPasswordResetCodeSchema, input);
  if (!data) {
    return { error: parseError };
  }

  // 가입 방법 함수도 서버만 부를 수 있음 (checkEmailAvailable과 같은 이유)
  const { data: loginMethod, error: methodError } =
    await createAdminClient().rpc("email_login_method", {
      p_email: data.email,
    });
  if (methodError) {
    console.error("[sendPasswordResetCode] 가입 방법 조회 실패:", methodError);
    return { error: "잠시 후 다시 시도해 주세요." };
  }
  if (!loginMethod) {
    return { error: "가입되지 않은 이메일이에요." };
  }
  const socialName = SOCIAL_PROVIDER_NAMES[loginMethod];
  if (socialName) {
    return {
      error: `${socialName}로 가입한 계정이에요. ${socialName}로 로그인해 주세요.`,
    };
  }

  const supabase = createStatelessClient();
  const { error } = await supabase.auth.resetPasswordForEmail(data.email);
  if (error) {
    if (error.status === 429) {
      return { error: "잠시 후 다시 요청해 주세요." };
    }
    console.error("[sendPasswordResetCode] 발송 실패:", error.code, error);
    return { error: "인증번호를 보내지 못했어요." };
  }

  return { error: null };
}

/**
 * 비밀번호 재설정 2단계 /find-password/verify [확인]: 인증번호 확인.
 * 로그인시키지 않고, 새 비밀번호를 저장할 때까지만 쓰는 재설정 세션(임시 쿠키)을 남김.
 * 성공 시 { error: null } → /find-password/password 로 이동
 */
export async function verifyPasswordResetCode(
  input: VerifyPasswordResetCodeInput,
): Promise<AuthActionResult> {
  const { data, error: parseError } = parse(
    verifyPasswordResetCodeSchema,
    input,
  );
  if (!data) {
    return { error: parseError };
  }

  const supabase = createStatelessClient();
  const { data: verified, error } = await supabase.auth.verifyOtp({
    email: data.email,
    token: data.code,
    type: "recovery",
  });
  if (error || !verified.session) {
    return { error: codeErrorMessage("verifyPasswordResetCode", error) };
  }

  await saveResetSession(verified.session);
  return { error: null };
}

/**
 * 비밀번호 재설정 3단계 /find-password/password [비밀번호 바꾸기] → /find-password/complete.
 * 재설정 세션이 있어야만 바꿀 수 있음 (로그인만 된 상태로는 현재 비밀번호 확인 없이 못 바꿈).
 * 바꾸고 나면 모든 기기에서 로그아웃 (비밀번호가 새어 나가서 바꾸는 경우를 위해)
 */
export async function resetPassword(
  input: SetPasswordInput,
): Promise<AuthActionResult> {
  const { data, error: parseError } = parse(setPasswordSchema, input);
  if (!data) {
    return { error: parseError };
  }

  const expired = {
    error: "인증한 지 오래됐어요. 뒤로 가서 인증번호를 다시 받아 주세요.",
  };
  const resetSession = await readResetSession();
  if (!resetSession) {
    return expired;
  }

  const supabase = createStatelessClient();
  const { error: sessionError } = await supabase.auth.setSession(resetSession);
  if (sessionError) {
    return expired;
  }

  const { error } = await supabase.auth.updateUser({ password: data.password });
  if (error) {
    if (error.code === "same_password") {
      return { error: "지금 비밀번호와 다른 비밀번호를 입력해 주세요." };
    }
    if (error.code === "weak_password") {
      return { error: "더 안전한 비밀번호를 사용해 주세요." };
    }
    console.error("[resetPassword] 비밀번호 저장 실패:", error.code, error);
    return { error: "비밀번호를 저장하지 못했어요." };
  }

  // 비밀번호는 이미 바뀌었으므로 아래 정리가 실패해도 완료 화면으로
  const { error: signOutError } = await supabase.auth.signOut({
    scope: "global",
  });
  if (signOutError) {
    console.error("[resetPassword] 전체 로그아웃 실패:", signOutError);
  }
  // 이 기기가 로그인된 채였다면 쿠키도 지움 (남아 있으면 proxy가 로그인 화면 대신 홈으로 보냄)
  const cookieClient = await createClient();
  await cookieClient.auth.signOut({ scope: "local" });
  await clearResetSession();

  redirect("/find-password/complete", RedirectType.replace);
}
