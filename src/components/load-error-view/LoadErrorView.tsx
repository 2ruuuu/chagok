"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import WifiOffIcon from "@/assets/icons/wifi-off.svg";
import BackHeader from "@/components/back-header/BackHeader";
import Button from "@/components/button/Button";
import StatusNotice from "@/components/status-notice/StatusNotice";

interface LoadErrorViewProps {
  /** error.tsx가 받은 retry (서버에서 다시 불러와 그림) */
  retry: () => void;
  /** 하단 바 · 상단 메뉴가 있는 탭 화면: 뒤로가기 · [홈으로 돌아가기] 없이 [다시 시도]만 */
  isTab?: boolean;
}

/**
 * 불러오기 실패 화면 내용 (error.tsx에서 씀). 모양은 티켓 인증의 "연결이 불안정해요"와 같음
 * 폭 · 여백은 쓰는 쪽의 세로 flex 상자가 정함
 */
const LoadErrorView = ({ retry, isTab = false }: LoadErrorViewProps) => {
  const router = useRouter();
  const [isRetrying, startRetry] = useTransition();

  return (
    <>
      {isTab ? <div className="h-12" /> : <BackHeader />}
      <StatusNotice
        icon={WifiOffIcon}
        title="불러오지 못했어요"
        description="인터넷 연결을 확인한 뒤 다시 시도해 주세요."
        actions={
          <>
            <Button
              type="button"
              variant={isRetrying ? "disable" : "primary"}
              disabled={isRetrying}
              onClick={() => startRetry(() => retry())}
            >
              다시 시도
            </Button>
            {!isTab && (
              <Button
                type="button"
                variant="outline"
                className="border-line-normal bg-common-0/10 font-semibold text-static-white"
                onClick={() => router.replace("/")}
              >
                홈으로 돌아가기
              </Button>
            )}
          </>
        }
      />
    </>
  );
};

export default LoadErrorView;
