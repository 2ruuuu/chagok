import Button from "@/components/button/Button";
import Dialog from "@/components/dialog/Dialog";

const TITLE_ID = "leave-edit-title";
const DESC_ID = "leave-edit-desc";

interface LeaveEditDialogProps {
  open: boolean;
  /** 계속 수정 (ESC도 같음) */
  onStay: () => void;
  onLeave: () => void;
}

/** 저장하지 않고 뒤로 갈 때 묻는 창 (시안 없음, 카드 삭제 확인 창과 같은 모양) */
const LeaveEditDialog = ({ open, onStay, onLeave }: LeaveEditDialogProps) => {
  return (
    <Dialog
      open={open}
      onClose={onStay}
      labelledBy={TITLE_ID}
      describedBy={DESC_ID}
    >
      <div className="pt-3 text-center text-body1 font-medium">
        <h2 id={TITLE_ID}>수정을 그만할까요?</h2>
        <p id={DESC_ID}>바꾼 내용은 저장되지 않아요.</p>
      </div>
      <div className="mt-6 flex gap-2.5">
        <Button
          type="button"
          variant="neutral"
          className="flex-1"
          onClick={onLeave}
        >
          나가기
        </Button>
        <Button type="button" className="flex-1" onClick={onStay}>
          계속 수정
        </Button>
      </div>
    </Dialog>
  );
};

export default LeaveEditDialog;
