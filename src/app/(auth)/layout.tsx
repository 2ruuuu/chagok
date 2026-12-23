import type { Metadata } from "next";

/** 로그인 · 가입 화면은 검색 결과에 안 나오게 (검색에는 랜딩만) */
export const metadata: Metadata = {
  robots: { index: false },
};

/**
 * 로그인 · 회원가입 · 비밀번호 재설정 (하단 바 · 상단 헤더 없음). 하단 여백 44(시안: 10 + 홈 바 34)는 BottomCta의 AUTH_LAYOUT_BOTTOM_SPACE와 맞춤
 * 반응형 (시안 없이 만든 것, 티켓 인증과 같은 규칙: 입력에 집중하는 흐름이라 가운데 한 열)
 * - 모바일(~767): 최대 430
 * - 태블릿(md): 최대 480, 높이는 화면 그대로 (BottomCta 키보드 계산이 화면 아래 기준이라)
 * - 데스크톱(xl): 높이 최대 768 상자를 화면 세로 가운데 (버튼이 화면 맨 아래로 멀어지지 않게)
 */
const AuthLayout = ({ children }: LayoutProps<"/">) => {
  return (
    <div className="mx-auto flex w-full max-w-107.5 flex-1 flex-col px-5 pb-11 md:max-w-120 xl:my-auto xl:min-h-[min(100dvh,48rem)] xl:flex-none">
      {children}
    </div>
  );
};

export default AuthLayout;
