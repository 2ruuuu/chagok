import type { MetadataRoute } from "next";
import { SITE_URL } from "@/constants/site";

/** 검색에 올릴 주소 (/sitemap.xml). 나머지는 로그인해야 보여서 랜딩 하나 */
const sitemap = (): MetadataRoute.Sitemap => [{ url: `${SITE_URL}/` }];

export default sitemap;
