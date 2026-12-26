"use client";

import { useRouter } from "next/navigation";
import {
  type ReactNode,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  type RecognizedTicket,
  useVerifyStore,
} from "../_stores/useVerifyStore";

const subscribeNothing = () => () => {};

interface VerifyStepGuardProps {
  /**
   * draft: 인식한 티켓이 있고 아직 발급 전이어야 함 (확인 · 별점 · 리뷰 · 메모)
   * issued: 발급이 끝난 상태여야 함 (발급 완료)
   */
  require: "draft" | "issued";
  children: (ticket: RecognizedTicket) => ReactNode;
}

/**
 * 인증 단계 화면 진입 조건 확인.
 * 진행 중인 인증이 없거나(중간 단계 URL로 바로 들어옴) 30분이 지났으면 시작 화면으로 보냄.
 * 발급을 마친 뒤 뒤로가기로 작성 단계에 오면 남은 단계를 이어서 지나 인증 전 화면까지 감 (단계마다 발급 완료로 되돌리면 뒤로가기가 안 먹는 것처럼 보임).
 * 진행 상태는 sessionStorage에 있어서 서버 렌더에는 없음 -> 브라우저에서 준비된 뒤에만 그림.
 */
const VerifyStepGuard = ({ require, children }: VerifyStepGuardProps) => {
  const router = useRouter();
  const ticket = useVerifyStore((state) => state.ticket);
  const expiresAt = useVerifyStore((state) => state.expiresAt);
  const issued = useVerifyStore((state) => state.issued);
  const expire = useVerifyStore((state) => state.expire);

  // 들어왔을 때 이미 발급이 끝나 있었는지 (이 화면에서 막 발급해서 issued가 바뀐 것과 구분)
  const [arrivedIssued] = useState(
    () => require === "draft" && useVerifyStore.getState().issued,
  );
  const leavingRef = useRef(false);

  // 서버 렌더 · 첫 렌더에서는 false, 브라우저에 붙은 뒤 true
  const mounted = useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false,
  );

  const allowed = ticket !== null && (require === "issued" ? issued : !issued);

  useEffect(() => {
    if (!mounted) return;
    if (arrivedIssued) {
      // 개발 모드는 effect가 두 번 돌아서 한 번만 뒤로 가게 막음
      if (leavingRef.current) return;
      leavingRef.current = true;
      if (window.history.length > 1) router.back();
      else router.replace("/verify/complete");
      return;
    }
    const expired =
      require === "draft" && expiresAt !== null && expiresAt < Date.now();
    // 쓰던 글은 남겨 두고 시작 화면에서 알려 줌
    if (expired) expire();
    if (allowed && !expired) return;
    // 이 화면에서 막 발급했으면 발급 완료 화면으로, 그 외에는 시작 화면으로
    const done = require === "draft" && ticket !== null && issued;
    router.replace(done && !expired ? "/verify/complete" : "/verify");
  }, [
    mounted,
    allowed,
    arrivedIssued,
    expiresAt,
    issued,
    require,
    expire,
    router,
    ticket,
  ]);

  if (!mounted || !allowed) return null;

  return children(ticket);
};

export default VerifyStepGuard;
