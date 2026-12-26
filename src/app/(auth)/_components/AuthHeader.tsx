import BackButton from "@/components/back-button/BackButton";
import { cn } from "@/lib/cn";

interface AuthHeaderProps {
  /** 넘기지 않으면 브라우저 뒤로가기(router.back) */
  onBack?: () => void;
  /** 브라우저 뒤로가기 대신 이 주소로 바꿔 끼움 (서버 컴포넌트에서 쓸 때) */
  backReplaceTo?: string;
  className?: string;
}

/** 로그인 · 회원가입 · 비밀번호 재설정 공통 상단 뒤로가기 줄 (높이 48) */
const AuthHeader = ({ onBack, backReplaceTo, className }: AuthHeaderProps) => {
  return (
    <div className={cn("flex w-full justify-start py-3", className)}>
      <BackButton onClick={onBack} replaceTo={backReplaceTo} />
    </div>
  );
};

export default AuthHeader;
