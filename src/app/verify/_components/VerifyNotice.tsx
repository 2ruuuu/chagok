import StatusNotice, {
  type StatusNoticeProps,
} from "@/components/status-notice/StatusNotice";
import VerifyHeader from "./VerifyHeader";

interface VerifyNoticeProps extends StatusNoticeProps {
  onBack?: () => void;
}

/** 티켓 인증 안내 화면 (인식 실패 · 이미 인증된 티켓 · 자동 인증이 어려운 티켓 · 연결 오류 · 확인 요청 완료) */
const VerifyNotice = ({ onBack, ...notice }: VerifyNoticeProps) => {
  return (
    <>
      {onBack ? <VerifyHeader onBack={onBack} /> : <div className="h-12" />}
      <StatusNotice {...notice} />
    </>
  );
};

export default VerifyNotice;
