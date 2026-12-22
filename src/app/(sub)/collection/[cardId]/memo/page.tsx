import MemoEditForm from "../_components/MemoEditForm";
import { getEditCard } from "../_data/edit-card";

/** 카드 상세 ⋮ > 메모 수정 */
const MemoEditPage = async ({
  params,
}: PageProps<"/collection/[cardId]/memo">) => {
  const { cardId } = await params;
  const card = await getEditCard(cardId);

  return <MemoEditForm card={card} />;
};

export default MemoEditPage;
