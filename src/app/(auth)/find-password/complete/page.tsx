import Image from "next/image";
import Link from "next/link";
import LockIcon from "@/assets/icons/lock.svg";
import { buttonVariants } from "@/components/button/Button";

/** 비밀번호 재설정 완료. 모든 기기에서 로그아웃된 상태라 새 비밀번호로 다시 로그인 */
const FindPasswordCompletePage = () => {
  return (
    <div className="flex flex-1 flex-col">
      {/* pb-23.5: 시안처럼 가운데보다 47 위 */}
      <div className="flex flex-1 flex-col items-center justify-center gap-10 pb-23.5 text-center">
        <div className="flex size-16 items-center justify-center rounded-full bg-line-alternative">
          <Image src={LockIcon} alt="" aria-hidden className="size-7" />
        </div>
        <div className="flex flex-col gap-2.5">
          <h1 className="text-heading2 font-semibold">비밀번호를 변경했어요</h1>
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
