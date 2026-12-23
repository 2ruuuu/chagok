import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/constants/site";

/** 구글 검색 결과의 사이트 이름 (WebSite 구조화 데이터). 도메인 루트(/)에 떠야 읽힘 (seo.md) */
const WEBSITE_JSON_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  alternateName: ["chagok"],
  url: `${SITE_URL}/`,
  description: SITE_DESCRIPTION,
  inLanguage: "ko",
});

const SiteJsonLd = () => (
  <script
    type="application/ld+json"
    // biome-ignore lint/security/noDangerouslySetInnerHtml: 고정 문자열 (사용자 입력 없음)
    dangerouslySetInnerHTML={{ __html: WEBSITE_JSON_LD }}
  />
);

export default SiteJsonLd;
