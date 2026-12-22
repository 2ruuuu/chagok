"use client";

import LoadErrorView from "@/components/load-error-view/LoadErrorView";

interface SubErrorProps {
  retry: () => void;
}

/** 알림 · 공지 · 나의 기록 · 휴지통 등 불러오기 실패. 상자는 (sub)/not-found.tsx와 같음 */
const SubError = ({ retry }: SubErrorProps) => {
  return (
    // 레이아웃 아래 여백 40 + 4 = 시안 44
    <div className="flex flex-1 flex-col pb-1 xl:pt-10 xl:pb-0">
      <LoadErrorView retry={retry} />
    </div>
  );
};

export default SubError;
