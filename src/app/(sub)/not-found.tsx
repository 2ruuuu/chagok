import NotFoundView from "@/components/not-found-view/NotFoundView";

/** 없는 영화 · 공지 · 수정할 카드의 404. 폭 · 좌우 여백 · 데스크톱 TopNav는 SubLayout */
const SubNotFound = () => {
  return (
    // 레이아웃 아래 여백 40 + 4 = 시안 44
    <div className="flex flex-1 flex-col pb-1 xl:pt-10 xl:pb-0">
      <NotFoundView />
    </div>
  );
};

export default SubNotFound;
