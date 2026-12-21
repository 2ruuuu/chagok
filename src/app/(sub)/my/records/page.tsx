import EmptyState from "@/components/empty-state/EmptyState";
import PageHeader from "@/components/page-header/PageHeader";

// TODO: 시안 생기면 채우기 (나의 감상 · 관람 리뷰를 한 화면에)
const MyRecordsPage = () => {
  return (
    <>
      <PageHeader title="나의 기록" back={{ fallback: "/my" }} />
      <EmptyState message="준비 중이에요" />
    </>
  );
};

export default MyRecordsPage;
