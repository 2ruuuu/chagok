"use client";

import LoadErrorView from "@/components/load-error-view/LoadErrorView";
import ThemedScreen from "@/components/themed-screen/ThemedScreen";

interface DetailErrorProps {
  retry: () => void;
}

/** 카드 상세 불러오기 실패. 상자는 (detail)/not-found.tsx와 같음 */
const DetailError = ({ retry }: DetailErrorProps) => {
  return (
    <ThemedScreen>
      <div className="flex flex-1 flex-col pb-[max(2.75rem,env(safe-area-inset-bottom))]">
        <LoadErrorView retry={retry} />
      </div>
    </ThemedScreen>
  );
};

export default DetailError;
