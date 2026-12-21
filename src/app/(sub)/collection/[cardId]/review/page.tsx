import ReviewEditForm from "../_components/ReviewEditForm";
import { getEditCard } from "../_data/edit-card";

/** 카드 상세 ⋮ > 관람 리뷰 수정 */
const ReviewEditPage = async ({
  params,
}: PageProps<"/collection/[cardId]/review">) => {
  const { cardId } = await params;
  const card = await getEditCard(cardId);

  return <ReviewEditForm card={card} />;
};

export default ReviewEditPage;
