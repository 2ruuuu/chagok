import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-3 whitespace-nowrap border border-transparent transition-colors outline-none select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-40 disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-primary-50 text-common-0 hover:bg-primary-60 active:bg-primary-70 cursor-pointer",
        disable: "bg-neutral-20 text-common-0",
        // 어두운 배경 위 보조 버튼 (카드 상세의 이미지로 저장)
        secondary:
          "bg-neutral-75 text-neutral-30 hover:bg-neutral-70 cursor-pointer",
        // 확인 창의 취소
        neutral:
          "bg-neutral-70 text-static-white hover:bg-neutral-60 cursor-pointer",
        // 어두운 배경 위 밝은 버튼 (비밀번호 재설정의 인증번호 재전송)
        light:
          "bg-neutral-5 text-neutral-90 hover:bg-neutral-10 cursor-pointer",
        outline:
          "bg-none text-common-0 cursor-pointer rounded-lg border border-neutral-50 text-label1",
        google:
          "border-line-normal bg-common-0 text-common-100 hover:bg-neutral-5",
        kakao: "bg-kakao text-common-100 hover:bg-kakao/90",
      },
      size: {
        xl: "h-12 w-full rounded-lg px-3.75 text-body1 font-semibold [&_svg:not([class*='size-'])]:size-6",
        // 목록 한 줄에 여러 개 놓는 버튼 (관리자 화면)
        sm: "h-10 rounded-lg px-4 text-label2",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "xl",
    },
  },
);

interface ButtonProps
  extends ComponentProps<"button">,
    VariantProps<typeof buttonVariants> {}

const Button = ({
  className,
  variant,
  size,
  type = "submit",
  ...props
}: ButtonProps) => {
  return (
    <button
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
};

export default Button;
