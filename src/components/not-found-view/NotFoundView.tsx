import Image from "next/image";
import Link from "next/link";
import ErrorImage from "@/assets/imgs/error.png";
import BackHeader from "@/components/back-header/BackHeader";
import { buttonVariants } from "@/components/button/Button";

/**
 * 404 화면 내용 (뒤로가기 · 안내 · 홈으로 돌아가기)
 * 폭 · 좌우 여백 · 아래 여백은 쓰는 쪽(not-found.tsx)의 세로 flex 상자가 정함
 */
const NotFoundView = () => {
  return (
    <>
      <BackHeader />

      {/* pb-9.5: 시안처럼 가운데보다 조금 위 (위 180 · 아래 218) */}
      <main className="flex flex-1 flex-col items-center justify-center pb-9.5 text-center">
        <Image
          src={ErrorImage}
          alt=""
          aria-hidden
          preload
          className="size-25"
        />
        <h1 className="mt-10 text-heading2 font-semibold text-static-white md:text-heading1">
          오류가 발생했어요.
        </h1>
        <p className="mt-2.5 text-body2 text-neutral-30 md:text-body1">
          이용할 수 없는 페이지예요.
          <br />
          홈으로 돌아가 주세요.
        </p>
      </main>

      <Link href="/" replace className={buttonVariants()}>
        홈으로 돌아가기
      </Link>
    </>
  );
};

export default NotFoundView;
