/** 누적 관객 수: 1만 명 이상은 만 단위(200만 명), 그 아래는 그대로(9,876명) */
export const formatAudience = (count: number) =>
  count >= 10_000
    ? `${Math.floor(count / 10_000).toLocaleString("ko-KR")}만 명`
    : `${count.toLocaleString("ko-KR")}명`;
