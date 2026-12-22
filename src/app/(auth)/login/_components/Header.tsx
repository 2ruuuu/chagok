/** 위 여백 48은 다른 로그인 화면의 뒤로가기 줄(AuthHeader) 높이만큼 (시안) */
const Header = () => {
  return (
    <div className="flex flex-1 flex-col items-center justify-center pt-12 text-center">
      <div className="flex flex-col gap-2.5">
        <h1 className="text-heading1">차곡에 오신 것을 환영해요</h1>
        <p className="text-body2 text-neutral-5">
          나만의 영화 컬렉션을 시작해 보세요!
        </p>
      </div>
    </div>
  );
};

export default Header;
