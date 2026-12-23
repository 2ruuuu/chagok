import type { MetadataRoute } from "next";
import { SITE_URL } from "@/constants/site";

/** 검색 로봇 안내 (/robots.txt). 로그인 화면은 여기서 막지 않고 noindex로 뺌 (막으면 로봇이 noindex를 못 읽음) */
const robots = (): MetadataRoute.Robots => ({
  rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/card-demo"] },
  sitemap: `${SITE_URL}/sitemap.xml`,
});

export default robots;
