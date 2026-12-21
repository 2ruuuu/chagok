import Image, { type StaticImageData } from "next/image";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import VerifyHeader from "./VerifyHeader";

interface VerifyNoticeProps {
  /** 원 안에 들어가는 아이콘 (svg) */
  icon: StaticImageData;
  title: string;
  description: ReactNode;
  /** 다시 찍을 때 확인할 것 (티켓을 알아보지 못했을 때) */
  tips?: string[];
  /** 하단 버튼들 */
  actions: ReactNode;
  onBack?: () => void;
}

/**
 * 티켓 인증 안내 화면 공통 틀 (인식 실패 · 이미 인증된 티켓 · 자동 인증이 어려운 티켓 · 연결 오류 · 확인 요청 완료).
 * 가운데 아이콘 + 제목 + 설명, 아래 버튼.
 * 모바일은 팁이 없으면 아이콘을 헤더 아래 180에 고정 (화면마다 위치가 같게), 팁이 있거나 md부터는 세로 가운데.
 */
const VerifyNotice = ({
  icon,
  title,
  description,
  tips,
  actions,
  onBack,
}: VerifyNoticeProps) => {
  return (
    <>
      {onBack ? <VerifyHeader onBack={onBack} /> : <div className="h-12" />}
      <main
        className={cn(
          "flex flex-1 flex-col items-center justify-center text-center md:pb-12",
          !tips && "max-md:justify-start max-md:pt-45",
        )}
      >
        <span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-line-alternative">
          <Image src={icon} alt="" aria-hidden />
        </span>
        <h1 className="mt-10 text-heading2 font-semibold text-static-white md:text-heading1">
          {title}
        </h1>
        <p className="mt-1 text-body2 text-neutral-30">{description}</p>
        {tips && (
          <div className="mt-10 flex w-full max-w-78.25 justify-center rounded-lg bg-common-0/4 p-4 ring-1 ring-line-normal">
            {/* 글 묶음은 상자 가운데, 줄은 왼쪽 맞춤 */}
            <ul className="flex flex-col gap-1 text-left text-body2 text-neutral-10">
              {tips.map((tip) => (
                <li key={tip} className="flex gap-2">
                  <span
                    aria-hidden
                    className="mt-2 size-1 shrink-0 rounded-full bg-neutral-30"
                  />
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        )}
      </main>
      <div className="mt-5 flex flex-col gap-2.5">{actions}</div>
    </>
  );
};

export default VerifyNotice;
