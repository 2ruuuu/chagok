import { cva, type VariantProps } from "class-variance-authority";
import { buttonVariants } from "@/components/button/Button";
import { cn } from "@/lib/cn";

/**
 * 랜딩 버튼 크기 2가지 (같은 서비스 버튼 위에 크기만 덮음)
 * - lg: 본문 버튼 (첫 화면 · 마지막 · 모바일 하단 고정). 모바일은 꽉 차게(최대 360), 태블릿부터는 글자 폭 + 좌우 여백 24
 * - sm: 헤더 [시작하기]
 * 색은 서비스 버튼 variant 그대로 (기본 primary, 보조 버튼은 secondary)
 */
const landingButtonSize = cva("", {
  variants: {
    size: {
      lg: "w-full max-w-90 md:w-auto md:px-6",
      sm: "h-10 w-auto px-5 text-body2",
    },
  },
  defaultVariants: { size: "lg" },
});

type LandingButtonOptions = VariantProps<typeof landingButtonSize> & {
  variant?: "primary" | "secondary";
};

export const landingButton = ({ size, variant }: LandingButtonOptions = {}) =>
  cn(buttonVariants({ variant }), landingButtonSize({ size }));
