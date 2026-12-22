"use client";

import LoadErrorView from "@/components/load-error-view/LoadErrorView";
import ThemedScreen from "@/components/themed-screen/ThemedScreen";

interface RootErrorProps {
  retry: () => void;
}

/** 불러오기 실패 (라우트 그룹 밖 화면 · 그룹 레이아웃에서 난 에러). 상자는 app/not-found.tsx와 같음 */
const RootError = ({ retry }: RootErrorProps) => {
  return (
    <ThemedScreen>
      <div className="mx-auto flex w-full max-w-107.5 flex-1 flex-col px-5 pb-[max(2.75rem,env(safe-area-inset-bottom))] md:max-w-120 xl:my-auto xl:min-h-[min(100dvh,48rem)] xl:flex-none">
        <LoadErrorView retry={retry} />
      </div>
    </ThemedScreen>
  );
};

export default RootError;
