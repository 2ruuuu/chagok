import type { UseFormRegisterReturn } from "react-hook-form";
import { TEXT_MAX_LENGTH } from "@/constants/review";
import { useKeyboardInset } from "@/hooks/useKeyboardInset";
import { cn } from "@/lib/cn";

interface EditTextFieldProps {
  /** textarea id (label 연결) */
  id: string;
  label: string;
  /** label 옆 회색 글자: (필수) · (선택) */
  note: string;
  placeholder: string;
  /** 지금 글자 수 */
  length: number;
  error?: string;
  /** 저장하는 중이면 더 못 쓰게 (그때 쓴 글은 저장이 안 됨) */
  readOnly?: boolean;
  /** react-hook-form register 결과 */
  field: UseFormRegisterReturn;
}

/** 관람 리뷰 · 카드 메모 글 상자 (글자 수, 쓰는 중엔 흰 테두리) */
const EditTextField = ({
  id,
  label,
  note,
  placeholder,
  length,
  error,
  readOnly,
  field,
}: EditTextFieldProps) => {
  const errorId = `${id}-error`;
  const isKeyboardOpen = useKeyboardInset() > 0;

  return (
    <div className="mt-10 flex flex-col">
      <label htmlFor={id} className="text-body3 md:text-body1">
        {label} <span className="text-neutral-50">{note}</span>
      </label>
      <div
        className={cn(
          "relative mt-1 h-50 rounded-lg border bg-common-0/10 md:mt-2 md:h-60",
          isKeyboardOpen && "max-md:h-36", // 줄여야 버튼이 키보드 위로 올라올 자리가 생김 (BottomCta)
          error
            ? "border-status-danger"
            : "border-line-normal focus-within:border-label-normal",
        )}
      >
        {/* maxLength: 최대 글자 수를 넘으면 입력이 막힘 */}
        {/* 아래 투명 테두리: 글이 길어져도 글자 수 자리까지 내려오지 않게 (padding은 글과 같이 스크롤됨) */}
        <textarea
          id={id}
          maxLength={TEXT_MAX_LENGTH}
          readOnly={readOnly}
          placeholder={placeholder}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          {...field}
          className="size-full resize-none rounded-lg bg-transparent px-4 border-b-40 border-transparent pt-4 text-body2 font-medium text-label-normal outline-none placeholder:text-label-assistive md:text-body1"
        />
        <p
          aria-hidden
          className="pointer-events-none absolute right-4 bottom-4 text-caption2 text-neutral-20"
        >
          {length}/{TEXT_MAX_LENGTH}
        </p>
      </div>
      {error && (
        <p
          id={errorId}
          role="alert"
          className="mt-1 px-1 text-label3 text-status-danger"
        >
          {error}
        </p>
      )}
    </div>
  );
};

export default EditTextField;
