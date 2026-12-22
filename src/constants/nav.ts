import CertificationIcon from "@/assets/icons/certification.svg";
import CollectionGrayIcon from "@/assets/icons/collection-gray.svg";
import CollectionWhiteIcon from "@/assets/icons/collection-white.svg";
import HomeGrayIcon from "@/assets/icons/home-gray.svg";
import HomeWhiteIcon from "@/assets/icons/home-white.svg";
import MyGrayIcon from "@/assets/icons/my-gray.svg";
import MyWhiteIcon from "@/assets/icons/my-white.svg";
import RankingGrayIcon from "@/assets/icons/ranking-gray.svg";
import RankingWhiteIcon from "@/assets/icons/ranking-white.svg";

/** 티켓 인증 화면 (TODO: 아직 페이지 없음, 생기면 경로 확인) */
export const VERIFY_HREF = "/verify";

/** 홈 "요즘 인기 있는 🔥" 전체 보기 (박스오피스 1~10위) */
export const POPULAR_MOVIES_HREF = "/movies/popular";

/** 홈 "곧 개봉해요 🎬" 전체 보기 (30일 안 개봉작 전부) */
export const UPCOMING_MOVIES_HREF = "/movies/upcoming";

/** 홈에서 들어가는 하위 화면: 하단 바 · 상단 헤더에서 홈을 현재 탭으로 */
const HOME_SUB_PATHS = ["/movies"];

const isUnder = (pathname: string, href: string) =>
  pathname === href || pathname.startsWith(`${href}/`);

/**
 * 주요 메뉴 (모바일 · 태블릿 하단 바 BottomNav, 데스크톱 상단 헤더 TopNav 같이 씀).
 * 인증(/verify) · 랭킹(/ranking) 페이지 있음.
 * icon: 비활성(회색), activeIcon: 현재 탭(흰색). 인증은 빨간 원 안의 흰 아이콘 하나뿐
 */
export const NAV_ITEMS = [
  { href: "/", label: "홈", icon: HomeGrayIcon, activeIcon: HomeWhiteIcon },
  {
    href: "/collection",
    label: "컬렉션",
    icon: CollectionGrayIcon,
    activeIcon: CollectionWhiteIcon,
  },
  {
    href: VERIFY_HREF,
    label: "인증",
    icon: CertificationIcon,
    activeIcon: CertificationIcon,
    primary: true,
  },
  {
    href: "/ranking",
    label: "랭킹",
    icon: RankingGrayIcon,
    activeIcon: RankingWhiteIcon,
  },
  {
    href: "/my",
    label: "마이",
    icon: MyGrayIcon,
    activeIcon: MyWhiteIcon,
  },
] as const;

/** 지금 경로가 이 메뉴 아래인지 (홈은 / 와 홈 하위 화면(HOME_SUB_PATHS)일 때만) */
export const isActivePath = (pathname: string, href: string) =>
  href === "/"
    ? pathname === "/" || HOME_SUB_PATHS.some((path) => isUnder(pathname, path))
    : isUnder(pathname, href);
