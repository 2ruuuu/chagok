import Image from "next/image";
import Link from "next/link";
import chagokLogo from "@/assets/imgs/chagok-logo.png";
import { buttonVariants } from "@/components/button/Button";
import { safeNextPath } from "@/lib/login-next";

/** [시작하기]: 가입하기 전에 가려던 화면(?next=, 닉네임 저장이 signup-next.ts에서 꺼내 붙임, 없으면 홈) */
const CompletePage = async ({
  searchParams,
}: PageProps<"/signup/complete">) => {
  const next = safeNextPath((await searchParams).next);

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-1 flex-col items-center justify-center gap-5 text-center">
        <Image
          src={chagokLogo}
          alt="차곡"
          loading="eager"
          // 스플래시 로고와 같은 폭 (130)
          className="h-auto w-32.5"
        />
        <div className="flex flex-col gap-2.5">
          <h1 className="text-heading2 font-semibold">
            차곡에 오신 걸 환영해요
          </h1>
        </div>
      </div>
      <Link href={next} replace className={buttonVariants()}>
        시작하기
      </Link>
    </div>
  );
};

export default CompletePage;
