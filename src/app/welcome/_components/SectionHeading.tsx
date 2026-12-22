import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface SectionHeadingProps {
  /** h2 id. 섹션의 aria-labelledby와 맞춤 */
  id: string;
  /** 제목 위 작은 글자 (섹션 이름) */
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  className?: string;
}

/**
 * 랜딩 섹션 제목 묶음: 섹션 이름(primary 계열) + 제목 + 설명. 가운데 정렬 (왼쪽 정렬은 className으로 덮기)
 * 제목은 모바일 heading1 -> 태블릿 display2 -> 데스크톱 display1, 설명은 body2 -> body1
 */
const SectionHeading = ({
  id,
  eyebrow,
  title,
  description,
  className,
}: SectionHeadingProps) => {
  return (
    <div
      className={cn(
        "landing-reveal flex flex-col items-center text-center",
        className,
      )}
    >
      <p className="text-label2 font-semibold text-primary-30 md:text-label1">
        {eyebrow}
      </p>
      <h2
        id={id}
        className="mt-3 text-heading1 break-keep md:text-display2 xl:text-display1"
      >
        {title}
      </h2>
      {description && (
        <p className="mt-3 max-w-120 text-body2 break-keep text-label-alternative md:mt-4 md:text-body1">
          {description}
        </p>
      )}
    </div>
  );
};

export default SectionHeading;
