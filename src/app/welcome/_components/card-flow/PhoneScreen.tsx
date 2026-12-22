import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface PhoneScreenProps {
  children: ReactNode;
  className?: string;
}

/**
 * 폰 목업 속 한 화면 (실제 모바일 크기 375 × 815로 그림, PhoneMockup이 줄여서 넣음).
 * 위는 상태 표시줄 자리 (시간은 프레임 그림의 Dynamic Island 줄), 아래는 홈 인디케이터.
 * 안에서는 반응형 클래스(md: · xl:)를 쓰지 않기: 브라우저 폭을 따라가서 폰 속 화면이 모바일과 달라짐
 */
const PhoneScreen = ({ children, className }: PhoneScreenProps) => {
  return (
    <div
      className={cn(
        "relative flex h-203.75 w-93.75 flex-col overflow-hidden bg-background-alternative",
        className,
      )}
    >
      <div className="relative flex h-14.5 shrink-0 items-end px-10.5 pb-1.5">
        <span className="text-body1 font-semibold text-static-white">9:41</span>
      </div>
      {children}
      <span className="absolute bottom-2 left-1/2 h-1.25 w-34 -translate-x-1/2 rounded-full bg-static-white/85" />
    </div>
  );
};

export default PhoneScreen;
