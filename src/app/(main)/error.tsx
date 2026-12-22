"use client";

import LoadErrorView from "@/components/load-error-view/LoadErrorView";
import ThemedScreen from "@/components/themed-screen/ThemedScreen";

interface MainErrorProps {
  retry: () => void;
}

/** 홈 · 컬렉션 · 랭킹 · 마이 불러오기 실패. 하단 바 · TopNav는 그대로 남음 */
const MainError = ({ retry }: MainErrorProps) => {
  return (
    <ThemedScreen>
      {/* 아래 여백: 떠 있는 하단 바(아래 34 + 높이 64)에 버튼이 안 가리게 (레이아웃 40 + 72) */}
      <div className="mx-auto flex w-full max-w-107.5 flex-1 flex-col pb-18 md:max-w-120 xl:pb-0">
        <LoadErrorView retry={retry} isTab />
      </div>
    </ThemedScreen>
  );
};

export default MainError;
