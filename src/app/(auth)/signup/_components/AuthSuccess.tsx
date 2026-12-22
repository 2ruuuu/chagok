/** 인증 성공 표시: 원 등장 → 체크 그리기 → 텍스트 등장 (globals.css 애니메이션 토큰) */
const AuthSuccess = () => {
  return (
    // pb-6.75: 시안처럼 화면 가운데보다 13.5 위
    <div className="flex flex-col items-center justify-center gap-6.75 pb-6.75">
      <svg
        width="66"
        height="66"
        viewBox="0 0 66 66"
        aria-hidden="true"
        className="motion-safe:animate-pop-in"
      >
        <circle cx="33" cy="33" r="33" className="fill-primary-50" />
        <path
          d="M19.7 32.9 L28.6 42.2 L46.3 23.8"
          pathLength={1}
          strokeDasharray={1}
          fill="none"
          strokeWidth={6}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="stroke-secondary-100 motion-safe:animate-draw-check"
        />
      </svg>
      <h1 className="text-heading2 font-semibold motion-safe:animate-fade-up">
        인증 성공
      </h1>
    </div>
  );
};

export default AuthSuccess;
