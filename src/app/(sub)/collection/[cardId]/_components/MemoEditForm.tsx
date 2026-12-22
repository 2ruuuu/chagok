"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import type { CollectionCard } from "@/lib/cards/my-cards";
import { useSaveEdit } from "../_hooks/useSaveEdit";
import { updateMemo } from "../actions";
import { type MemoEditValues, memoEditSchema } from "../schemas";
import EditScreen from "./EditScreen";
import EditTextField from "./EditTextField";

interface MemoEditFormProps {
  card: CollectionCard;
}

/** 나의 감상(카드 메모) 수정: 선택이라 비우고 저장하면 메모가 지워짐. 처음 쓰는 카드면 제목 · 안내만 "남기기"로 */
const MemoEditForm = ({ card }: MemoEditFormProps) => {
  const savedMemo = card.comment ?? "";
  const isFirst = !savedMemo;
  const {
    register,
    handleSubmit,
    control,
    clearErrors,
    formState: { errors },
  } = useForm<MemoEditValues>({
    resolver: zodResolver(memoEditSchema), // 서버와 같은 스키마로 검증
    mode: "onBlur",
    reValidateMode: "onBlur",
    defaultValues: { memo: savedMemo },
  });
  const { toastMessage, leave, save, isSaving } = useSaveEdit(
    card.id,
    isFirst ? "감상을 남겼어요." : "메모를 수정했어요.",
  );

  const memo = useWatch({ control, name: "memo" });
  const changed = memo.trim() !== savedMemo.trim();
  const canSubmit =
    changed && memoEditSchema.safeParse({ memo }).success && !isSaving;

  return (
    <EditScreen
      title={isFirst ? "나의 감상 남기기" : "나의 감상 수정"}
      card={card}
      changed={changed}
      canSubmit={canSubmit}
      isSaving={isSaving}
      onSubmit={handleSubmit((values) =>
        save(() => updateMemo(card.id, values)),
      )}
      onLeave={leave}
      toastMessage={toastMessage}
    >
      <EditTextField
        id="edit-memo"
        label="카드 메모"
        note="(선택)"
        placeholder="나만 볼 수 있어요."
        length={memo.length}
        error={errors.memo?.message}
        readOnly={isSaving}
        field={register("memo", { onChange: () => clearErrors("memo") })}
      />
    </EditScreen>
  );
};

export default MemoEditForm;
