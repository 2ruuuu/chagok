"use client";

import Button from "@/components/button/Button";

interface AdminErrorProps {
  retry: () => void;
}

/** 관리자 화면 불러오기 실패 (메뉴는 그대로 남음) */
const AdminError = ({ retry }: AdminErrorProps) => {
  return (
    <div className="flex flex-col items-start gap-4 py-10">
      <h1 className="text-heading2">불러오지 못했어요</h1>
      <p className="text-body1 text-label-alternative">
        잠시 후 다시 시도해 주세요. 계속 안 되면 Vercel 로그에서 이유를 볼 수
        있어요.
      </p>
      <Button type="button" size="sm" onClick={retry}>
        다시 시도
      </Button>
    </div>
  );
};

export default AdminError;
