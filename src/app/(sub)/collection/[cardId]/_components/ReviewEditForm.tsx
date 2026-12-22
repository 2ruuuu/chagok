"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import StarRating from "@/components/star-rating/StarRating";
import type { CollectionCard } from "@/lib/cards/my-cards";
import { useSaveEdit } from "../_hooks/useSaveEdit";
import { updateReview } from "../actions";
import { type ReviewEditValues, reviewEditSchema } from "../schemas";
import EditScreen from "./EditScreen";
import EditTextField from "./EditTextField";

interface ReviewEditFormProps {
  card: CollectionCard;
}

/** 관람 리뷰 수정: 별점 · 관람 리뷰. 바꾼 게 있고 리뷰가 비어 있지 않을 때만 [저장하기]가 켜짐 */
const ReviewEditForm = ({ card }: ReviewEditFormProps) => {
  const {
    register,
    handleSubmit,
    control,
    setValue,
    clearErrors,
    formState: { errors },
  } = useForm<ReviewEditValues>({
    resolver: zodResolver(reviewEditSchema), // 서버와 같은 스키마로 검증
    mode: "onBlur",
    reValidateMode: "onBlur",
    defaultValues: { rating: card.rating, body: card.review },
  });
  const { toastMessage, leave, save, isSaving } = useSaveEdit(
    card.id,
    "관람 리뷰를 수정했어요.",
  );

  const rating = useWatch({ control, name: "rating" });
  const body = useWatch({ control, name: "body" });
  const changed = rating !== card.rating || body.trim() !== card.review.trim();
  const canSubmit =
    changed &&
    reviewEditSchema.safeParse({ rating, body }).success &&
    !isSaving;

  return (
    <EditScreen
      title="관람 리뷰 수정"
      card={card}
      summary={
        <StarRating
          value={rating}
          onChange={(value) => setValue("rating", value)}
          disabled={isSaving}
          className="mt-auto"
          starClassName="size-8 md:size-10"
        />
      }
      changed={changed}
      canSubmit={canSubmit}
      isSaving={isSaving}
      onSubmit={handleSubmit((values) =>
        save(() => updateReview(card.id, values)),
      )}
      onLeave={leave}
      toastMessage={toastMessage}
    >
      <EditTextField
        id="edit-review"
        label="관람 리뷰"
        note="(필수)"
        placeholder="좋았던 점이나 아쉬웠던 점을 자유롭게 적어주세요."
        length={body.length}
        error={errors.body?.message}
        readOnly={isSaving}
        field={register("body", { onChange: () => clearErrors("body") })}
      />
    </EditScreen>
  );
};

export default ReviewEditForm;
