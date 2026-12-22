/** 누적 관객 수: 1만 명 이상은 만 단위(200만 명), 그 아래는 그대로(9,876명) */
export const formatAudience = (count: number) =>
  count >= 10_000
    ? `${Math.floor(count / 10_000).toLocaleString("ko-KR")}만 명`
    : `${count.toLocaleString("ko-KR")}명`;

/** 영화 상세 통계 상자: 1만 명 이상은 만 단위(310만), 그 아래는 그대로(9,876) */
export const formatAudienceShort = (count: number) =>
  count >= 10_000
    ? `${Math.floor(count / 10_000).toLocaleString("ko-KR")}만`
    : count.toLocaleString("ko-KR");
