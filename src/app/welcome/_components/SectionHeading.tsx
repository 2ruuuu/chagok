import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface SectionHeadingProps {
  /** h2 id. 섹션의 aria-labelledby와 맞춤 */
  id: string;
  /** 제목 위 작은 글자 (섹션 이름). 제목과 같은 말이면 넣지 않음 */
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  className?: string;
}

/**
 * 랜딩 섹션 제목 묶음: (섹션 이름) + 제목 + 설명. 가운데 정렬 (왼쪽 정렬은 className으로 덮기)
 * 랜딩 제목 3단계 중 "섹션 제목": 모바일 heading1 -> 태블릿 display1 -> 데스크톱 hero2, 설명은 body2 -> body1.
 * (메시지 화면은 display2 -> hero2 -> hero1, 장면 제목은 heading1 -> display2 -> display1)
 */
const SectionHeading = ({
  id,
  eyebrow,
  title,
  description,
  className,
}: SectionHeadingProps) => {
  return (
    <div className={cn("flex flex-col items-center text-center", className)}>
      {eyebrow && (
        <p className="mb-3 text-label2 font-semibold text-label-strong md:text-label1">
          {eyebrow}
        </p>
      )}
      <h2
        id={id}
        className="text-heading1 break-keep text-label-strong md:text-display1 xl:text-hero2"
      >
        {title}
      </h2>
      {description && (
        <p className="mt-3 max-w-120 text-body2 break-keep text-neutral-30 md:mt-4 md:text-body1">
          {description}
        </p>
      )}
    </div>
  );
};

export default SectionHeading;
