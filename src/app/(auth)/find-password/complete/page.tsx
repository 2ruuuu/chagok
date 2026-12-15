import Link from "next/link";
import { buttonVariants } from "@/components/button/Button";

/** 비밀번호 재설정 완료. 모든 기기에서 로그아웃된 상태라 새 비밀번호로 다시 로그인 */
const FindPasswordCompletePage = () => {
  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-1 flex-col items-center justify-center gap-10 text-center">
        {/* TODO: 자물쇠 아이콘 (assets/icons/lock.svg 받으면 가운데에 size-7로) */}
        <div
          aria-hidden
          className="flex size-16 items-center justify-center rounded-full bg-line-alternative"
        />
        <div className="flex flex-col gap-2.5">
          <h1 className="text-heading2 font-semibold">
            비밀번호를 변경했어요.
          </h1>
          <p className="text-body2 text-neutral-30">
            새 비밀번호로 로그인해 주세요.
          </p>
        </div>
      </div>
      <Link href="/login/email" replace className={buttonVariants()}>
        로그인하기
      </Link>
    </div>
  );
};

export default FindPasswordCompletePage;
