import Image from "next/image";
import Link from "next/link";
import ChevronRightIcon from "@/assets/icons/chevron-right-gray.svg";
import TmdbLogo from "@/assets/icons/tmdb.svg";
import PageHeader from "@/components/page-header/PageHeader";
import { APP_VERSION } from "@/constants/app";
import LogoutButton from "./_components/LogoutButton";
import SettingsToast from "./_components/SettingsToast";
import { SETTINGS_SECTIONS } from "./_constants";

/** 하위 화면에서 보내고 돌아올 때 (?sent=) 보여줄 토스트 */
const SENT_MESSAGES: Record<string, string> = {
  contact: "문의를 보냈어요",
};

const SettingsPage = async ({ searchParams }: PageProps<"/settings">) => {
  const { sent } = await searchParams;
  const sentMessage =
    typeof sent === "string" ? (SENT_MESSAGES[sent] ?? null) : null;

  return (
    <>
      <PageHeader title="설정" back={{ fallback: "/my" }} />
      <SettingsToast message={sentMessage} />

      <div className="flex flex-col gap-5 pt-7.5 md:gap-8">
        {SETTINGS_SECTIONS.map((section) => {
          const titleId = `settings-${section.title}`;
          return (
            <section key={section.title} aria-labelledby={titleId}>
              <h2
                id={titleId}
                className="px-2.5 text-body1 font-semibold text-neutral-15 md:text-heading3"
              >
                {section.title}
              </h2>
              <ul className="mt-5">
                {section.items.map((item) => (
                  <li
                    key={item.href}
                    // 테두리를 줄마다 그려서 줄 높이(48)에 포함 (시안)
                    className="h-12 overflow-hidden border-x border-t border-line-normal bg-common-0/10 first:rounded-t-lg last:rounded-b-lg last:border-b md:h-14"
                  >
                    <Link
                      href={item.href}
                      className="flex h-full items-center justify-between px-3.75 text-body2 font-medium outline-none transition-colors hover:bg-fill-alternative focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-40 md:px-5 md:text-body1"
                    >
                      {item.label}
                      <Image
                        src={ChevronRightIcon}
                        alt=""
                        aria-hidden
                        className="size-4"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      <LogoutButton />

      <footer className="mt-6 flex flex-col items-center gap-4 pb-[max(2rem,env(safe-area-inset-bottom))] text-center text-caption1 text-label-alternative">
        <p>차곡 v{APP_VERSION}.</p>

        {/* 영화 데이터 출처 (TMDB 비상업 이용 조건: 공식 로고 그대로 + 문구, 차곡보다 눈에 덜 띄게) */}
        <div className="flex flex-col items-center gap-2">
          <a
            href="https://www.themoviedb.org"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="TMDB 사이트 열기"
            className="rounded-xs outline-none focus-visible:outline-2 focus-visible:outline-primary-40"
          >
            <Image src={TmdbLogo} alt="" aria-hidden className="h-6 w-auto" />
          </a>
          <p>
            This website uses TMDB and the TMDB APIs but is not endorsed,
            certified, or otherwise approved by TMDB.
          </p>
          <p>박스오피스 정보: 영화진흥위원회 영화관입장권통합전산망</p>
        </div>
      </footer>
    </>
  );
};

export default SettingsPage;
