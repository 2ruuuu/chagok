"use client";

import { createContext, Fragment, type ReactNode, use } from "react";

/** 영화 관람 기록 섹션에서 지금 보이는 폰 화면 번호 (CardFlowSteps screen) */
export const ActiveStepContext = createContext(0);

interface ReplayOnSelectProps {
  /** 이 내용이 들어 있는 단계 번호 */
  stepIndex: number;
  children: ReactNode;
}

/**
 * 단계를 고를 때마다 안의 내용을 새로 그려서 처음 등장 연출(TicketCard intro)을 다시 보여줌.
 * 고른 단계가 바뀌면 key가 바뀌어 다시 마운트됨
 */
const ReplayOnSelect = ({ stepIndex, children }: ReplayOnSelectProps) => {
  const active = use(ActiveStepContext) === stepIndex;
  return <Fragment key={active ? "active" : "idle"}>{children}</Fragment>;
};

export default ReplayOnSelect;
