import { INQUIRY_CATEGORIES } from "@/app/(sub)/settings/contact/schemas";
import { buttonVariants } from "@/components/button/Button";
import { requireAdmin } from "@/lib/admin";
import { cn } from "@/lib/cn";
import ActionButton from "../_components/ActionButton";
import FilterLinks from "../_components/FilterLinks";
import MemberLink from "../_components/MemberLink";
import { PANEL_CLASS } from "../_constants";
import { formatDateTime } from "../_data/format";
import { getInquiries } from "../_data/inquiries";
import { setInquiryHandled } from "./actions";

/** 메일 앱에 미리 채울 문의 글자 수. 주소가 너무 길면 윈도우 메일 앱이 안 열림 */
const QUOTE_LENGTH = 100;

const replyHref = (email: string, body: string) => {
  const quote =
    body.length > QUOTE_LENGTH ? `${body.slice(0, QUOTE_LENGTH)}…` : body;
  const params = [
    `subject=${encodeURIComponent("[차곡] 문의하신 내용에 답변드려요")}`,
    `body=${encodeURIComponent(`안녕하세요, 차곡이에요.\n\n\n\n— 보내 주신 문의 —\n${quote}`)}`,
  ];
  return `mailto:${encodeURIComponent(email)}?${params.join("&")}`;
};

/** 문의: 답할 것(오래된 것부터) · 처리한 것(최근 것부터) */
const AdminInquiriesPage = async ({
  searchParams,
}: PageProps<"/admin/inquiries">) => {
  await requireAdmin();
  const handled = (await searchParams).status === "handled";
  const inquiries = await getInquiries(handled);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-heading1">문의</h1>
        <p className="mt-1 text-body2 break-keep text-label-alternative">
          회원에게는 영업일 2~3일 안에 메일로 답한다고 안내하고 있어요. 문의는
          1년 뒤 자동으로 지워져요.
        </p>
      </div>
      <FilterLinks
        label="문의 고르기"
        items={[
          { href: "/admin/inquiries", label: "답할 문의", selected: !handled },
          {
            href: "/admin/inquiries?status=handled",
            label: "처리한 문의",
            selected: handled,
          },
        ]}
      />
      {inquiries.length === 0 ? (
        <p className="py-10 text-center text-body1 text-label-alternative">
          {handled ? "처리한 문의가 없어요." : "답할 문의가 없어요."}
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {inquiries.map((inquiry) => (
            <li
              key={inquiry.id}
              className={cn(PANEL_CLASS, "flex flex-col gap-3")}
            >
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-body2 text-label-alternative">
                <span className="rounded-sm bg-fill-strong px-2 py-1 text-label3 text-label-normal">
                  {
                    INQUIRY_CATEGORIES.find(
                      ({ value }) => value === inquiry.category,
                    )?.label
                  }
                </span>
                <MemberLink
                  userId={inquiry.userId}
                  nickname={inquiry.nickname}
                />
                <span>{formatDateTime(inquiry.createdAt)}</span>
                {inquiry.handledAt && (
                  <span>· {formatDateTime(inquiry.handledAt)} 처리</span>
                )}
              </div>
              <p className="text-body1 break-keep wrap-anywhere whitespace-pre-line">
                {inquiry.body}
              </p>
              <p className="text-body2 wrap-anywhere text-label-alternative">
                답변 받을 메일:{" "}
                <span className="text-label-normal select-all">
                  {inquiry.replyEmail}
                </span>
              </p>
              <div className="flex flex-wrap gap-2">
                <a
                  href={replyHref(inquiry.replyEmail, inquiry.body)}
                  className={buttonVariants({
                    size: "sm",
                    variant: handled ? "neutral" : "primary",
                  })}
                >
                  메일로 답장
                </a>
                <ActionButton
                  action={setInquiryHandled.bind(null, inquiry.id, !handled)}
                  label={handled ? "다시 열기" : "처리했어요"}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default AdminInquiriesPage;
