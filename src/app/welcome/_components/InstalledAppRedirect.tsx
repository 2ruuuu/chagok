"use client";

import { useEffect } from "react";
import { BROWSE_HREF } from "@/constants/browse";
import { isInstalledApp } from "@/lib/installed-app";

/**
 * 설치한 앱을 로그아웃 상태로 열면 랜딩 대신 홈으로 (이미 설치한 사람에게 소개는 필요 없음).
 * 앱 시작 주소(/)일 때만: /welcome을 직접 연 경우는 그대로 보여줌
 */
const InstalledAppRedirect = () => {
  useEffect(() => {
    if (window.location.pathname === "/" && isInstalledApp()) {
      // 둘러보기 쿠키를 남기고 /로 돌아옴 -> 다음부터는 랜딩을 거치지 않음
      window.location.replace(BROWSE_HREF);
    }
  }, []);

  return null;
};

export default InstalledAppRedirect;
