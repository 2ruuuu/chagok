/** 설정 화면 메뉴. 카드 내보내기는 아직 "준비 중이에요" 빈 화면 */
export const SETTINGS_SECTIONS = [
  {
    title: "계정",
    items: [
      { label: "프로필 편집", href: "/my/edit" },
      { label: "연결된 계정", href: "/settings/connected-accounts" },
    ],
  },
  {
    title: "알림",
    items: [{ label: "서비스 알림", href: "/settings/notifications" }],
  },
  {
    title: "기록 관리",
    items: [
      { label: "휴지통", href: "/settings/trash" },
      { label: "카드 내보내기", href: "/settings/export" },
    ],
  },
  {
    title: "도움말",
    items: [
      { label: "문의하기", href: "/settings/contact" },
      // 공개 페이지 (로그인 전에도 보여야 함). 이름은 법에서 정한 "개인정보 처리방침" 그대로
      { label: "개인정보 처리방침", href: "/privacy" },
    ],
  },
] as const;
