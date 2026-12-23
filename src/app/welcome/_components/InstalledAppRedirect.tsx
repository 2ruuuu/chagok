"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { isInstalledApp } from "@/lib/installed-app";
import { START_HREF } from "../_constants";

/**
 * 설치한 앱을 로그아웃 상태로 열면 랜딩 대신 로그인 화면으로 (이미 설치한 사람에게 소개는 필요 없음).
 * 앱 시작 주소(/)일 때만: /welcome을 직접 연 경우는 그대로 보여줌
 */
const InstalledAppRedirect = () => {
  const router = useRouter();

  useEffect(() => {
    if (window.location.pathname === "/" && isInstalledApp()) {
      router.replace(START_HREF);
    }
  }, [router]);

  return null;
};

export default InstalledAppRedirect;
