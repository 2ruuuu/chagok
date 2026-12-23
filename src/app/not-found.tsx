import type { Metadata } from "next";
import NotFoundView from "@/components/not-found-view/NotFoundView";
import ThemedScreen from "@/components/themed-screen/ThemedScreen";
import { SITE_NAME } from "@/constants/site";

export const metadata: Metadata = {
  title: { absolute: `이용할 수 없는 페이지 | ${SITE_NAME}` },
};

/**
 * 없는 주소의 404. 데스크톱은 티켓 인증(VerifyLayout)처럼 화면 가운데에 모음
 * 페이지에서 notFound()를 부르면 그 그룹의 레이아웃이 남아서 여백이 겹침
 * -> (sub) · (detail)은 not-found.tsx를 따로 둠. 다른 그룹에서 notFound()를 쓰게 되면 거기도 추가
 */
const NotFound = () => {
  return (
    <ThemedScreen>
      <div className="mx-auto flex w-full max-w-107.5 flex-1 flex-col px-5 pb-[max(2.75rem,env(safe-area-inset-bottom))] md:max-w-120 xl:my-auto xl:min-h-[min(100dvh,48rem)] xl:flex-none">
        <NotFoundView />
      </div>
    </ThemedScreen>
  );
};

export default NotFound;
