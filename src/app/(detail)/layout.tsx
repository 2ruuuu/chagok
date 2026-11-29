/**
 * 하단 바 없이 화면 전체를 쓰는 페이지 (카드 상세)
 * 반응형 (시안 없이 만든 것, 카드 한 장에 집중하는 화면이라 티켓 인증처럼 가운데 한 열)
 * - 모바일(~767): 최대 430
 * - 태블릿(md): 최대 480 (카드는 TicketCard가 md부터 360으로 커짐)
 * - 데스크톱(xl): 높이 최대 768 상자를 화면 세로 가운데 (버튼이 화면 맨 아래로 멀어지지 않게), 상단 헤더(TopNav) 없이 X로 닫기
 */
const DetailLayout = ({ children }: LayoutProps<"/">) => {
  return (
    <div className="mx-auto flex w-full max-w-107.5 flex-1 flex-col px-5 md:max-w-120 xl:my-auto xl:min-h-[min(100dvh,48rem)] xl:flex-none">
      {children}
    </div>
  );
};

export default DetailLayout;
