import NotFoundView from "@/components/not-found-view/NotFoundView";
import ThemedScreen from "@/components/themed-screen/ThemedScreen";

/** 없는 카드의 404. 폭 · 좌우 여백은 DetailLayout */
const DetailNotFound = () => {
  return (
    <ThemedScreen>
      <div className="flex flex-1 flex-col pb-[max(2.75rem,env(safe-area-inset-bottom))]">
        <NotFoundView />
      </div>
    </ThemedScreen>
  );
};

export default DetailNotFound;
