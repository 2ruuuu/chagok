import { cva } from "class-variance-authority";

/** 하나를 고르는 칩 모양 (문의 유형 · 탈퇴 이유). 라디오 라벨과 버튼에 같이 써서 클래스만 공유 */
export const chipVariants = cva(
  "flex h-9 cursor-pointer items-center rounded-full border px-2.5 text-label2 transition-colors md:h-10 md:px-5 md:text-label1",
  {
    variants: {
      selected: {
        true: "border-transparent bg-common-0 text-cool-neutral-90",
        false:
          "border-line-normal bg-common-0/4 text-neutral-30 hover:bg-common-0/10",
      },
    },
  },
);
