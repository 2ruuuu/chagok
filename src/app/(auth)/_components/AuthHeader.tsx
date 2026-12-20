import BackButton from "@/components/back-button/BackButton";
import { cn } from "@/lib/cn";

interface AuthHeaderProps {
  /** 넘기지 않으면 브라우저 뒤로가기(router.back) */
  onBack?: () => void;
  className?: string;
}

/** 로그인 · 회원가입 · 비밀번호 재설정 공통 상단 뒤로가기 줄 (높이 48) */
const AuthHeader = ({ onBack, className }: AuthHeaderProps) => {
  return (
    <div className={cn("flex w-full justify-start py-3", className)}>
      <BackButton onClick={onBack} />
    </div>
  );
};

export default AuthHeader;
