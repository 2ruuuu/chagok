import Link from "next/link";
import { cn } from "@/lib/cn";
import { isSiteOpen } from "@/lib/prelaunch";
import { START_HREF } from "../_constants";
import { landingButton } from "./landing-button";

interface StartLinkProps {
  id: string;
  label: string;
  className?: string;
}

/** 본문 시작 버튼 (첫 화면 · 마지막). 출시 전에는 로그인 화면이 막혀 있어서 누를 수 없는 안내로 바뀜 */
const StartLink = ({ id, label, className }: StartLinkProps) =>
  isSiteOpen() ? (
    <Link id={id} href={START_HREF} className={cn(landingButton(), className)}>
      {label}
    </Link>
  ) : (
    <p
      id={id}
      className={cn(
        landingButton({ variant: "secondary" }),
        "pointer-events-none",
        className,
      )}
    >
      출시 준비 중이에요
    </p>
  );

export default StartLink;
