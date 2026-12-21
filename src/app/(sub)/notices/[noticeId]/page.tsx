import Image from "next/image";
import { notFound } from "next/navigation";
import { z } from "zod";
import MegaphoneIcon from "@/assets/icons/megaphone.svg";
import PageHeader from "@/components/page-header/PageHeader";
import { getNotice } from "@/lib/notices";
import { formatDate } from "@/lib/relative-time";
import { createClient } from "@/lib/supabase/server";

/** 공지사항 하나 (알림 · 공지 목록에서 들어옴) */
const NoticePage = async ({ params }: PageProps<"/notices/[noticeId]">) => {
  const { noticeId } = await params;
  if (!z.guid().safeParse(noticeId).success) notFound();

  const supabase = await createClient();
  const notice = await getNotice(supabase, noticeId);
  if (!notice) notFound();

  return (
    <>
      <PageHeader title="공지사항" back={{ fallback: "/notices" }} />

      <article className="flex flex-col pt-5">
        <div className="flex items-center gap-2">
          <span className="flex size-6 shrink-0 items-center justify-center">
            <Image src={MegaphoneIcon} alt="" aria-hidden className="size-4" />
          </span>
          <p className="text-caption1 text-neutral-15 md:text-label2">
            공지사항
          </p>
        </div>

        <div className="mt-4 flex flex-col gap-1 border-b border-line-normal pb-3.75 pl-2">
          <h2 className="text-label1 font-semibold break-keep wrap-anywhere text-common-0 md:text-heading3">
            {notice.title}
          </h2>
          <time
            dateTime={notice.createdAt}
            className="text-caption1 text-cool-neutral-7 md:text-label2"
          >
            {formatDate(notice.createdAt)}
          </time>
        </div>

        <p className="mt-4 px-2.5 text-body2 break-keep wrap-anywhere whitespace-pre-line text-cool-neutral-8 md:text-body1">
          {notice.body}
        </p>
      </article>
    </>
  );
};

export default NoticePage;
