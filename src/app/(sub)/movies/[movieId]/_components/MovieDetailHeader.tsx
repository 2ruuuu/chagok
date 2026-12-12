"use client";

import { useRouter } from "next/navigation";
import BackButton from "@/components/back-button/BackButton";

/** 영화 상세 상단: 뒤로가기만 (제목은 바로 아래 포스터 밑에 있어서 헤더엔 안 씀, 시안) */
const MovieDetailHeader = () => {
  const router = useRouter();

  const goBack = () => {
    // 링크로 바로 들어와 이전 화면이 없으면 홈으로
    if (window.history.length > 1) {
      router.back();
    } else {
      router.replace("/");
    }
  };

  return (
    // 레이아웃 px-5를 상쇄해서 배경이 화면 끝까지 (스크롤할 때 아래 내용을 가림)
    // 데스크톱(xl)은 상단 헤더(TopNav)가 고정이라 이 헤더는 고정 안 함 (PageHeader와 같은 규칙)
    <header className="sticky top-0 z-30 -mx-5 flex h-14 items-center bg-background-alternative px-5 xl:static xl:h-auto xl:pt-10 xl:pb-2">
      <BackButton onClick={goBack} className="size-6 rounded-xs" />
    </header>
  );
};

export default MovieDetailHeader;
