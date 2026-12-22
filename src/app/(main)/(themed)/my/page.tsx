import Image from "next/image";
import Link from "next/link";
import ChevronRightIcon from "@/assets/icons/chevron-right-white.svg";
import PencilFilledIcon from "@/assets/icons/pencil-filled.svg";
import SettingIcon from "@/assets/icons/setting-white.svg";
import Avatar from "@/components/avatar/Avatar";
import NotificationBell from "@/components/notification-bell/NotificationBell";
import PageHeader from "@/components/page-header/PageHeader";
import { APP_VERSION } from "@/constants/app";
import { getAvatarUrl } from "@/lib/avatar";
import { getMyCardCounts } from "@/lib/cards/my-cards";
import { cn } from "@/lib/cn";
import { getHasUnreadNotifications } from "@/lib/notifications";
import { createClient } from "@/lib/supabase/server";
import { mockProfile } from "@/mocks/profile";

const ICON_LINK_CLASS =
  "flex size-6 items-center justify-center rounded-xs outline-none focus-visible:outline-2 focus-visible:outline-primary-40";

interface MenuLinkProps {
  href: string;
  label: string;
  /** 오른쪽 회색 설명 */
  description?: string;
}

/** 메뉴 한 줄 상자 (테두리 포함 48) */
const MenuLink = ({ href, label, description }: MenuLinkProps) => (
  <Link
    href={href}
    className="flex h-12 items-center gap-1 rounded-lg border border-line-normal bg-common-0/10 px-3.75 outline-none transition-colors hover:bg-common-0/15 focus-visible:outline-2 focus-visible:outline-primary-40 md:h-14 md:px-5"
  >
    <span className="flex-1 text-label2 font-medium text-label-normal md:text-body1">
      {label}
    </span>
    {description && (
      <span className="text-label3 font-medium text-neutral-30 md:text-body2">
        {description}
      </span>
    )}
    <Image src={ChevronRightIcon} alt="" aria-hidden className="size-4" />
  </Link>
);

const MyPage = async () => {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims.sub;

  // /my는 proxy가 로그인한 사람만 들여보냄 (비로그인이면 여기까지 안 옴)
  // 비로그인(임시 공개 중)이면 목데이터 프로필
  const { data: profile, error: profileError } = userId
    ? await supabase
        .from("profiles")
        .select("nickname, avatar_path")
        .eq("id", userId)
        .maybeSingle()
    : { data: mockProfile, error: null };
  // 잠깐 실패한 걸 닉네임 · 사진이 없는 것처럼 보이지 않게 에러 화면으로
  if (profileError) {
    throw new Error(`프로필 조회 실패: ${profileError.message}`);
  }

  const { cardCount, memoCount: commentCount } = userId
    ? await getMyCardCounts(supabase, userId)
    : { cardCount: 0, memoCount: 0 };

  const hasUnreadNotifications = await getHasUnreadNotifications();

  const stats = [
    { label: "보유 카드", value: cardCount },
    { label: "나의 감상", value: commentCount },
  ];

  return (
    <>
      <PageHeader
        title="마이"
        back={{ href: "/" }}
        hideBackOnDesktop
        right={
          <>
            {/* 데스크톱은 상단 헤더(TopNav)에 종이 있어서 숨김 */}
            <NotificationBell
              hasUnread={hasUnreadNotifications}
              className={cn(ICON_LINK_CLASS, "xl:hidden")}
            />
            <Link
              href="/settings"
              aria-label="설정"
              className={ICON_LINK_CLASS}
            >
              <Image src={SettingIcon} alt="" aria-hidden />
            </Link>
          </>
        }
      />

      <section
        aria-label="프로필"
        className="mt-7.5 flex items-center gap-5 pl-0.5"
      >
        <Avatar
          src={getAvatarUrl(profile?.avatar_path)}
          size={72}
          className="size-15 md:size-18"
        />
        <p className="min-w-0 flex-1 truncate text-heading3 font-semibold md:text-heading2">
          {profile?.nickname}
        </p>
        <Link
          href="/my/edit"
          aria-label="프로필 편집"
          // 아이콘(16)의 오른쪽 끝을 아래 상자와 맞춤
          className={cn(ICON_LINK_CLASS, "-mr-1")}
        >
          <Image src={PencilFilledIcon} alt="" aria-hidden className="size-4" />
        </Link>
      </section>

      <dl className="mt-6 flex rounded-lg border border-line-normal bg-common-0/10 py-3.75 md:py-6">
        {stats.map((stat, index) => (
          <div
            key={stat.label}
            className={cn(
              "relative flex flex-1 flex-col-reverse items-center gap-1",
              // 가운데 선은 위아래 4씩 짧게 (시안 40)
              index > 0 &&
                "before:absolute before:inset-y-1 before:left-0 before:border-l before:border-line-normal",
            )}
          >
            <dt className="text-label2 font-medium text-label-normal md:text-body1">
              {stat.label}
            </dt>
            <dd className="text-label1 text-label-normal md:text-heading2">
              {stat.value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-6">
        <MenuLink
          href="/my/records"
          label="나의 기록"
          description="감상과 관람 리뷰"
        />
      </div>

      <section aria-labelledby="my-etc" className="mt-5 md:mt-8">
        <h2
          id="my-etc"
          className="mb-5 px-2.5 text-body1 font-semibold text-neutral-15 md:text-heading3"
        >
          기타
        </h2>
        <MenuLink href="/notices" label="공지사항" />
      </section>

      <p className="mt-5 text-center text-caption1 text-neutral-40 md:mt-8">
        차곡 v{APP_VERSION}.
      </p>
    </>
  );
};

export default MyPage;
