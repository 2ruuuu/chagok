"use client";

import type { FormEvent } from "react";
import BottomCta from "@/components/bottom-cta/BottomCta";
import Button from "@/components/button/Button";
import { TEXT_MAX_LENGTH } from "@/constants/review";
import { useKeyboardInset } from "@/hooks/useKeyboardInset";
import { cn } from "@/lib/cn";
import { VERIFY_BOTTOM_SPACE } from "../_constants";
import VerifyHeader from "./VerifyHeader";

interface TextStepProps {
  /** textarea id (label 연결) */
  id: string;
  title: string;
  label: string;
  /** label 옆 회색 글자: (필수) · (선택) */
  note: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  buttonLabel: string;
  /** false면 버튼이 꺼짐 */
  canSubmit: boolean;
  onSubmit: () => void;
}

/** 관람 리뷰 · 카드 메모 공통 입력 화면 (제목 + 글 상자 + 글자 수 + 하단 버튼) */
const TextStep = ({
  id,
  title,
  label,
  note,
  placeholder,
  value,
  onChange,
  buttonLabel,
  canSubmit,
  onSubmit,
}: TextStepProps) => {
  const isKeyboardOpen = useKeyboardInset() > 0;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (canSubmit) onSubmit();
  };

  return (
    <>
      <VerifyHeader />
      <form className="flex flex-1 flex-col" onSubmit={handleSubmit}>
        <h1 className="mt-5 text-center text-heading2 font-semibold break-keep text-static-white md:text-heading1">
          {title}
        </h1>
        <label
          htmlFor={id}
          className="mt-5 text-center text-body3 text-neutral-5"
        >
          {label} <span className="text-neutral-50">{note}</span>
        </label>
        <div
          className={cn(
            "relative mt-1 h-50 rounded-lg border border-line-normal bg-common-0/10 focus-within:border-neutral-30 md:h-60",
            isKeyboardOpen && "max-md:h-36", // 줄여야 버튼이 키보드 위로 올라올 자리가 생김 (BottomCta)
          )}
        >
          {/* maxLength: 최대 글자 수를 넘으면 입력이 막힘 */}
          {/* 아래 투명 테두리: 글이 길어져도 글자 수 자리까지 내려오지 않게 (padding은 글과 같이 스크롤됨) */}
          <textarea
            id={id}
            value={value}
            maxLength={TEXT_MAX_LENGTH}
            placeholder={placeholder}
            onChange={(event) => onChange(event.target.value)}
            className="size-full resize-none rounded-lg bg-transparent px-3.75 border-b-40 border-transparent pt-3.75 text-body2 font-medium text-static-white outline-none placeholder:text-neutral-50"
          />
          <p
            aria-hidden
            className="pointer-events-none absolute right-3.75 bottom-3.75 text-caption2 text-neutral-20"
          >
            {value.length}/{TEXT_MAX_LENGTH}
          </p>
        </div>

        <BottomCta bottomSpace={VERIFY_BOTTOM_SPACE} className="mt-auto pt-5">
          <Button
            variant={canSubmit ? "primary" : "disable"}
            disabled={!canSubmit}
          >
            {buttonLabel}
          </Button>
        </BottomCta>
      </form>
    </>
  );
};

export default TextStep;
