/**
 * 개인정보 처리방침 본문 (/privacy, src/app/privacy/page.tsx가 그림).
 *
 * ⚠️ 법률 자문을 받은 문서가 아님 (2026-12 법령 · 개인정보위 작성지침을 보고 작성). 운영 · 수정 규칙은 .claude/docs/privacy.md
 * - 처리하는 정보 · 맡기는 업체 · 보유 기간이 바뀌면 여기와 가입 동의서(constants/terms.ts privacy)를 같이 고치기
 * - 내용을 바꾸면 PRIVACY_POLICY_VERSIONS 맨 앞에 새 버전 추가 (이전 버전도 볼 수 있게 남기기)
 * - 시행일은 출시일로 채우기
 */

/** 링크가 섞인 글. href가 /로 시작하면 앱 안 링크, mailto: · https:// 는 그대로 */
export type PolicyInline = string | { text: string; href: string };
/** 문자열 하나 또는 링크가 섞인 조각들. 문자열 안의 \n은 줄바꿈 */
export type PolicyText = string | PolicyInline[];

export type PolicyField =
  | { label: string; value: PolicyText }
  | { label: string; list: PolicyText[]; ordered?: boolean };

export type PolicyCard = { title: string; fields: PolicyField[] };

export type PolicyBlock =
  | { type: "p"; text: PolicyText }
  | { type: "list"; items: PolicyText[]; ordered?: boolean }
  | { type: "cards"; cards: PolicyCard[] }
  | { type: "table"; caption: string; head: string[]; rows: PolicyText[][] }
  | { type: "note"; text: PolicyText };

export type PolicySection = {
  id: string;
  title: string;
  blocks: PolicyBlock[];
};

export type PolicyVersion = { version: string; effectiveDate: string };

/** 처리방침 버전, 최신이 맨 앞 */
export const PRIVACY_POLICY_VERSIONS: PolicyVersion[] = [
  { version: "1.0", effectiveDate: "[2026년 ○월 ○일]" },
];

export const CURRENT_PRIVACY_POLICY = PRIVACY_POLICY_VERSIONS[0];

/** 개인정보 보호책임자 (열람 등 요구 접수 · 처리도 같이) */
export const PRIVACY_OFFICER = {
  name: "최일우",
  role: "운영자",
  email: "ilwoo.choi.00@gmail.com",
} as const;

const officerEmail: PolicyInline = {
  text: PRIVACY_OFFICER.email,
  href: `mailto:${PRIVACY_OFFICER.email}`,
};

export const PRIVACY_POLICY_INTRO =
  "차곡(운영자 최일우, 이하 '차곡')은 「개인정보 보호법」 제30조에 따라 회원의 개인정보를 어떻게 처리하고 보호하는지 알리고, 개인정보와 관련한 고충을 빠르고 원활하게 처리하기 위해 이 개인정보 처리방침을 정해 공개해요.";

/** 맨 위 '한눈에 보기' */
export const PRIVACY_POLICY_SUMMARY: PolicyText[] = [
  "가입과 관람 인증에 꼭 필요한 정보만 받아요. (이메일·닉네임, 티켓 사진과 티켓 정보 등)",
  "티켓 사진은 카드를 발급하고 90일, 반려되면 30일 뒤 지워요.",
  "개인정보를 다른 회사에 제공하거나 팔지 않아요.",
  "서비스 운영을 위해 해외 업체(Supabase, Vercel, Anthropic, Resend, Google)에 처리를 맡겨요.",
  "광고 추적이나 이용 행태 분석 도구는 쓰지 않아요.",
  ["궁금한 점은 개인정보 보호책임자(", officerEmail, ")에게 물어봐 주세요."],
];

/** 처리를 맡기는 업체. 모두 해외 업체라 국외 이전 내용도 같이 (위탁 표 · 국외 이전 카드가 여기서 만들어짐) */
type Processor = {
  name: string;
  /** 맡기는 업무 */
  task: string;
  contact: PolicyText;
  country: string;
  items: string;
  when: string;
  purposeAndPeriod: string;
  ifRefused: string;
};

const PROCESSORS: Processor[] = [
  {
    name: "Supabase Pte. Ltd.",
    task: "회원 정보·관람 기록 데이터베이스, 로그인(인증), 티켓 사진·프로필 사진 저장",
    contact: [
      { text: "privacy@supabase.io", href: "mailto:privacy@supabase.io" },
    ],
    country:
      "미국 등 Supabase와 그 협력 업체가 시설을 둔 국가 (데이터베이스와 사진 원본·백업은 대한민국 서울에 저장)",
    items:
      "서비스 이용 중 생기는 기록(접속 IP 주소, 요청 일시·경로, 브라우저 정보, 로그인 기록), 장애 대응·기술 지원에 필요한 정보",
    when: "서비스를 이용할 때마다 암호화된 통신으로 전송",
    purposeAndPeriod:
      "데이터베이스·로그인·파일 저장 서비스 운영. 위탁 계약이 끝날 때까지 보관하고, 기록은 Supabase 정책에 따라 삭제",
    ifRefused: "서비스를 이용할 수 없어요.",
  },
  {
    name: "Vercel Inc.",
    task: "웹사이트 호스팅과 서버 실행",
    contact: [
      { text: "privacy@vercel.com", href: "mailto:privacy@vercel.com" },
    ],
    country:
      "미국 등 Vercel이 시설을 둔 국가 (서버 기능은 대한민국 서울에서 실행)",
    items: "서버 실행 기록(접속 IP 주소, 요청 일시·경로, 브라우저 정보)",
    when: "서비스에 접속할 때마다 암호화된 통신으로 전송",
    purposeAndPeriod:
      "웹사이트 운영과 오류 확인. 실행 기록은 1시간 보관 후 삭제 (지금 쓰는 요금제 기준)",
    ifRefused: "서비스를 이용할 수 없어요.",
  },
  {
    name: "Anthropic PBC",
    task: "티켓 사진에서 관람 정보 읽기 (AI 인식)",
    contact: [
      { text: "privacy@anthropic.com", href: "mailto:privacy@anthropic.com" },
    ],
    country: "미국",
    items: "티켓 사진 (사진에 함께 찍힌 정보 포함)",
    when: "관람 인증을 신청할 때 암호화된 통신으로 전송",
    purposeAndPeriod:
      "티켓에 적힌 관람 정보 인식. 받은 날부터 30일 안에 자동 삭제 (이용 정책 위반 여부 확인이 필요한 경우 최대 2년), AI 학습에 쓰지 않음",
    ifRefused: "관람 인증과 카드 발급을 이용할 수 없어요.",
  },
  {
    name: "Plus Five Five, Inc. (Resend)",
    task: "인증 번호 등 이메일 발송",
    contact: [
      { text: "support@resend.com", href: "mailto:support@resend.com" },
    ],
    country: "미국",
    items: "이메일 주소, 메일 내용(인증 번호, 안내 문구)",
    when: "메일을 보낼 때 암호화된 통신으로 전송",
    purposeAndPeriod: "이메일 발송. 발송 기록은 30일 보관 후 삭제",
    ifRefused:
      "이메일로 회원가입하거나 비밀번호를 재설정할 수 없어요. 카카오·구글로는 가입할 수 있어요.",
  },
  {
    name: "Google LLC",
    task: "이메일 문의 접수와 답변 (Gmail)",
    contact: [
      "한국 거주자 개인정보 안내 ",
      {
        text: "policies.google.com/privacy/additional",
        href: "https://policies.google.com/privacy/additional?gl=kr",
      },
    ],
    country: "미국 등 Google이 시설을 둔 국가",
    items: "이메일 주소, 문의 내용과 답변",
    when: "이메일로 문의를 받거나 답변할 때 암호화된 통신으로 전송",
    purposeAndPeriod: "문의 접수와 답변. 문의일로부터 1년 보관 후 삭제",
    ifRefused: "이메일로 문의하거나 답변을 받을 수 없어요.",
  },
];

const versionHistory: PolicyText[] = PRIVACY_POLICY_VERSIONS.map(
  ({ version, effectiveDate }, index) =>
    `버전 ${version}: ${effectiveDate}부터 시행${index === 0 ? " (지금 보고 있는 버전)" : ""}`,
);

export const PRIVACY_POLICY_SECTIONS: PolicySection[] = [
  {
    id: "items",
    title: "처리하는 개인정보와 목적, 보유 기간",
    blocks: [
      {
        type: "p",
        text: "차곡은 아래 목적에 필요한 만큼만 개인정보를 처리해요. 목적이 바뀌면 「개인정보 보호법」 제18조에 따라 따로 동의를 받는 등 필요한 조치를 해요.",
      },
      {
        type: "p",
        text: "처리 근거는 이렇게 적었어요.\n· 계약 이행: 서비스 이용 계약을 이행하거나 회원이 요청한 일을 처리하는 데 필요해요 (「개인정보 보호법」 제15조제1항제4호).\n· 동의: 회원이 선택해서 동의한 경우예요 (같은 항 제1호).\n· 법령: 법률에 따라 보관해야 하는 경우예요 (같은 항 제2호).",
      },
      {
        type: "cards",
        cards: [
          {
            title: "회원가입·로그인",
            fields: [
              {
                label: "처리 목적",
                value:
                  "회원 식별, 가입·로그인, 이메일 인증, 계정 관련 안내, 부정 가입 방지",
              },
              {
                label: "처리 항목",
                value:
                  "이메일, 비밀번호(복원할 수 없게 암호화해서 저장), 닉네임, 약관 동의 일시",
              },
              { label: "보유 기간", value: "회원 탈퇴 시까지" },
              { label: "처리 근거", value: "계약 이행" },
            ],
          },
          {
            title: "소셜 로그인 (카카오·구글을 선택한 경우)",
            fields: [
              { label: "처리 목적", value: "소셜 계정으로 가입·로그인" },
              {
                label: "처리 항목",
                list: [
                  "카카오: 회원번호, 카카오 동의 화면에서 제공에 동의한 닉네임·프로필 사진·이메일",
                  "구글: 계정 식별값, 이름, 이메일, 프로필 사진",
                ],
              },
              {
                label: "참고",
                value:
                  "소셜 계정의 이름·닉네임·프로필 사진은 차곡 화면에 쓰지 않아요. 차곡 닉네임은 가입할 때 따로 정해요.",
              },
              { label: "보유 기간", value: "회원 탈퇴 시까지" },
              { label: "처리 근거", value: "계약 이행" },
            ],
          },
          {
            title: "프로필 사진 (선택)",
            fields: [
              { label: "처리 목적", value: "프로필, 랭킹, 관람 리뷰에 표시" },
              { label: "처리 항목", value: "회원이 올린 프로필 사진" },
              {
                label: "보유 기간",
                value: "회원이 바꾸거나 지울 때, 또는 탈퇴할 때까지",
              },
              { label: "처리 근거", value: "동의 (직접 올린 경우)" },
            ],
          },
          {
            title: "관람 인증: 티켓 사진",
            fields: [
              {
                label: "처리 목적",
                value:
                  "관람 사실 확인, 위조·중복 인증 방지, 인증 결과에 대한 확인 요청·이의 처리",
              },
              {
                label: "처리 항목",
                value: "회원이 올린 티켓 사진 (사진에 함께 찍힌 정보 포함)",
              },
              {
                label: "보유 기간",
                list: [
                  "카드를 발급한 경우: 발급 후 90일",
                  "반려된 경우: 반려 후 30일",
                  "인증을 마치지 않은 경우: 올린 날부터 30일",
                  "운영자 확인을 기다리는 동안은 확인이 끝날 때까지 보관하고, 끝나면 위 기준을 따라요.",
                  "탈퇴하면 위 기간이 남아 있어도 바로 지워요.",
                ],
              },
              { label: "처리 근거", value: "계약 이행" },
            ],
          },
          {
            title: "관람 인증: 티켓 정보",
            fields: [
              {
                label: "처리 목적",
                value:
                  "카드 발급, 같은 티켓이나 같은 회차로 다시 인증하는 것 방지",
              },
              {
                label: "처리 항목",
                value:
                  "영화관 체인, 극장, 상영관, 상영 일시, 좌석, 예매 번호, 영화 제목, AI가 사진에서 읽은 결과, 확인 요청 사유, 처리 결과와 일시",
              },
              {
                label: "보유 기간",
                value:
                  "그 티켓으로 만든 카드나 관람 리뷰가 남아 있는 동안 보관해요. 운영자 확인이 끝나고 아직 카드를 받지 않은 티켓은 카드를 받을 때까지 보관해요. 그 밖에는 상영일(알 수 없으면 인증을 신청한 날)로부터 1년이 지난 뒤 파기해요. 탈퇴한 경우에도 회원과의 연결을 끊은 채 같은 기준으로 파기해요.",
              },
              { label: "처리 근거", value: "계약 이행" },
            ],
          },
          {
            title: "관람 기록",
            fields: [
              {
                label: "처리 목적",
                value: "카드 보관과 표시, 관람 리뷰 공유, 랭킹 집계",
              },
              {
                label: "처리 항목",
                value:
                  "카드(발급 번호·일시), 별점, 관람 리뷰, 스포일러 여부, 카드 메모, 공감한 관람 리뷰",
              },
              {
                label: "보유 기간",
                list: [
                  "회원이 지우거나 탈퇴할 때까지",
                  "카드를 지우면 휴지통에 30일 보관한 뒤 파기해요. 휴지통에서 바로 영구 삭제할 수도 있어요.",
                  "카드를 지워도 그 관람으로 쓴 관람 리뷰는 남아요.",
                ],
              },
              { label: "처리 근거", value: "계약 이행" },
            ],
          },
          {
            title: "서비스 알림",
            fields: [
              { label: "처리 목적", value: "알림 발송과 알림 설정 관리" },
              {
                label: "처리 항목",
                value: "알림 받기 설정(개봉·랭킹·공감), 받은 알림과 읽음 여부",
              },
              { label: "보유 기간", value: "회원 탈퇴 시까지" },
              { label: "처리 근거", value: "계약 이행" },
            ],
          },
          {
            title: "광고성 정보 수신 (선택)",
            fields: [
              {
                label: "처리 목적",
                value:
                  "이벤트, 새 기능, 특별관·재개봉 소식 등 광고성 정보 발송",
              },
              { label: "처리 항목", value: "이메일, 수신 동의 여부와 일시" },
              {
                label: "보유 기간",
                value: "동의를 철회하거나 탈퇴할 때까지",
              },
              {
                label: "처리 근거",
                value: "동의 (「정보통신망법」 제50조)",
              },
            ],
          },
          {
            title: "문의 응대",
            fields: [
              {
                label: "처리 목적",
                value: "문의 확인과 답변, 처리 기록 관리",
              },
              {
                label: "처리 항목",
                list: [
                  "앱 문의하기: 문의 유형, 문의 내용, 답변받을 이메일",
                  "이메일 문의: 보낸 사람 이메일 주소와 이름, 문의 내용",
                ],
              },
              {
                label: "보유 기간",
                value:
                  "문의일로부터 1년 (앱에서 남긴 문의는 탈퇴하면 바로 파기)",
              },
              { label: "처리 근거", value: "계약 이행" },
            ],
          },
          {
            title: "탈퇴하는 이유 (선택)",
            fields: [
              { label: "처리 목적", value: "탈퇴 이유 확인과 서비스 개선" },
              {
                label: "처리 항목",
                value:
                  "탈퇴할 때 고른 이유, '기타'에 직접 적은 내용, 탈퇴한 날짜",
              },
              {
                label: "참고",
                value:
                  "누가 남겼는지 알 수 없게 회원 정보와 연결하지 않고 저장해요. 직접 적는 칸에는 이름이나 연락처를 적지 말아 주세요.",
              },
              { label: "보유 기간", value: "탈퇴한 날부터 1년" },
              { label: "처리 근거", value: "동의 (직접 고르거나 적은 경우)" },
            ],
          },
          {
            title: "서비스 이용 중 자동으로 생기는 정보",
            fields: [
              {
                label: "처리 목적",
                value: "로그인 상태 유지, 보안과 부정 이용 방지, 오류 확인",
              },
              {
                label: "처리 항목",
                value:
                  "접속 IP 주소, 접속 일시, 브라우저·기기 정보, 로그인 기록, 서비스 이용 기록(요청 경로 등), 티켓 사진을 올린 날짜와 그날의 횟수",
              },
              {
                label: "보유 기간",
                list: [
                  "로그인 기록: 3개월",
                  "티켓 사진을 올린 날짜와 횟수: 마지막으로 올린 날 것만, 회원 탈퇴 시까지",
                  "로그인 상태 정보: 로그아웃하거나 만료될 때까지",
                  "서버 실행 기록: 각 업체의 보관 기간 (아래 '개인정보의 국외 이전')",
                ],
              },
              {
                label: "처리 근거",
                value: "계약 이행, 법령 (「통신비밀보호법」)",
              },
            ],
          },
        ],
      },
      {
        type: "note",
        text: "티켓 사진에는 예매자 이름이나 전화번호 일부처럼 인증에 필요 없는 정보가 함께 찍힐 수 있어요. 차곡은 이런 정보를 따로 뽑아 저장하지 않지만 사진 원본은 위 기간 동안 보관하니, 가린 뒤 올려도 괜찮아요. 사진의 촬영 위치 같은 부가 정보(EXIF)는 올리기 전에 기기에서 지워요.",
      },
      {
        type: "p",
        text: "민감정보, 주민등록번호 같은 고유식별정보, 가명정보는 처리하지 않아요.",
      },
    ],
  },
  {
    id: "children",
    title: "만 14세 미만 아동의 개인정보",
    blocks: [
      {
        type: "p",
        text: "차곡은 만 14세 이상만 가입할 수 있어요. 가입할 때 만 14세 이상인지 확인하고, 만 14세 미만 아동이 가입한 사실을 알게 되면 그 계정과 개인정보를 지체 없이 파기해요.",
      },
    ],
  },
  {
    id: "public",
    title: "다른 회원에게 보이는 정보",
    blocks: [
      {
        type: "p",
        text: "아래 정보는 서비스 안에서 로그인한 다른 회원에게 보여요.",
      },
      {
        type: "list",
        items: [
          "랭킹: 닉네임, 프로필 사진, 카드 수와 순위",
          "영화 상세의 실관람 리뷰: 닉네임, 프로필 사진, 별점, 관람 리뷰, 작성일, 공감 수",
        ],
      },
      {
        type: "p",
        text: "프로필 사진은 랭킹과 관람 리뷰에 보여 주기 위해 공개 저장소에 보관해서, 사진 주소를 아는 사람은 볼 수 있어요. 카드를 이미지로 저장하거나 공유하면 이미지에 담긴 영화·극장 정보가 회원이 고른 사람이나 앱에 전달돼요.",
      },
    ],
  },
  {
    id: "provision",
    title: "개인정보의 제3자 제공",
    blocks: [
      {
        type: "p",
        text: "차곡은 회원의 동의나 법률의 특별한 규정 등 「개인정보 보호법」 제17조·제18조에 해당하는 경우에만 개인정보를 제3자에게 제공해요. 지금은 제3자에게 제공하는 개인정보가 없어요.",
      },
    ],
  },
  {
    id: "outsourcing",
    title: "개인정보 처리 위탁",
    blocks: [
      {
        type: "p",
        text: "차곡은 서비스를 운영하기 위해 아래 업체에 개인정보 처리를 맡기고 있어요.",
      },
      {
        type: "table",
        caption: "개인정보 처리를 맡긴 업체와 업무",
        head: ["수탁자", "맡기는 업무"],
        rows: PROCESSORS.map(({ name, task }) => [name, task]),
      },
      {
        type: "p",
        text: "각 업체의 이용약관과 데이터 처리 계약을 확인해, 맡긴 업무 외에는 개인정보를 처리하지 않고 안전하게 관리하도록 하고 있어요. 수탁자나 맡기는 업무가 바뀌면 이 처리방침으로 바로 알려드려요.",
      },
    ],
  },
  {
    id: "transfer",
    title: "개인정보의 국외 이전",
    blocks: [
      {
        type: "p",
        text: "처리를 맡긴 업체가 모두 해외 업체라 서비스에 필요한 개인정보가 국외로 이전돼요. 회원과의 서비스 이용 계약을 이행하기 위해 처리를 맡기거나 보관하는 경우로, 「개인정보 보호법」 제28조의8제1항제3호에 따라 이 처리방침으로 알려드려요.",
      },
      {
        type: "cards",
        cards: PROCESSORS.map((processor) => ({
          title: processor.name,
          fields: [
            { label: "연락처", value: processor.contact },
            { label: "이전 국가", value: processor.country },
            { label: "이전 항목", value: processor.items },
            { label: "시기·방법", value: processor.when },
            { label: "목적·보유 기간", value: processor.purposeAndPeriod },
            { label: "거부하면", value: processor.ifRefused },
          ],
        })),
      },
      {
        type: "p",
        text: [
          "국외 이전을 원하지 않으면 개인정보 보호책임자(",
          officerEmail,
          ")에게 알려 주세요. 해당 업체로의 이전을 멈추고, 위 '거부하면'처럼 일부 기능을 이용할 수 없게 돼요. 서비스 전체를 이용할 수 없는 경우에는 회원 탈퇴로 처리해요.",
        ],
      },
    ],
  },
  {
    id: "ai",
    title: "AI(인공지능) 활용",
    blocks: [
      {
        type: "p",
        text: "차곡은 관람 인증을 빠르게 처리하기 위해 생성형 AI(Anthropic의 Claude)를 써요.",
      },
      {
        type: "list",
        items: [
          "쓰는 곳: 회원이 올린 티켓 사진에서 영화 제목, 극장, 상영 일시, 좌석, 예매 번호를 읽을 때만 써요.",
          "보내는 정보: 티켓 사진만 보내요. 이름, 이메일 같은 회원 정보는 보내지 않아요.",
          "예매자 이름과 전화번호는 읽지 않도록 AI에 지시하고 있어요.",
          "학습: 보낸 사진과 결과는 AI 학습에 쓰이지 않아요 (Anthropic 상업 이용 약관). 차곡도 회원의 개인정보로 AI를 학습시키지 않아요.",
          "보관: Anthropic은 받은 날부터 30일 안에 자동으로 지워요 (이용 정책 위반 여부 확인이 필요한 경우 최대 2년).",
          "AI가 잘못 읽을 수 있어서, 카드를 발급하기 전에 회원이 내용을 직접 확인하고 다르면 운영자 확인을 요청할 수 있어요.",
        ],
      },
    ],
  },
  {
    id: "automated",
    title: "자동화된 결정",
    blocks: [
      {
        type: "p",
        text: "관람 인증은 사람이 보지 않고 자동으로 결과가 정해질 수 있어요. 「개인정보 보호법」 제37조의2에 따라 기준과 절차를 알려드려요.",
      },
      {
        type: "cards",
        cards: [
          {
            title: "관람 인증 자동 확인",
            fields: [
              {
                label: "대상과 목적",
                value:
                  "관람 인증을 신청한 회원. 실제로 관람한 티켓인지, 이미 인증된 티켓은 아닌지 확인해 카드 발급 여부를 정해요.",
              },
              {
                label: "쓰는 정보",
                value:
                  "티켓 사진, 사진에서 읽은 티켓 정보(영화관 체인, 극장, 상영관, 상영 일시, 좌석, 예매 번호, 영화 제목)",
              },
              {
                label: "기준과 절차",
                ordered: true,
                list: [
                  "AI가 티켓 사진에서 정보를 읽어요.",
                  "극장이 실제 지점인지, 그 영화가 그 날짜에 상영됐는지 영화진흥위원회 자료 등과 대조해요.",
                  "같은 예매 번호나 같은 상영의 같은 좌석으로 이미 인증된 티켓인지 확인해요.",
                  "CGV·롯데시네마·메가박스 티켓이고 모든 확인을 통과하면, 회원이 내용을 확인한 뒤 바로 카드가 발급돼요.",
                  "그 밖의 극장 티켓이거나 확인 결과가 애매하면 운영자가 직접 확인해요 (접수 후 24시간 안).",
                  "이미 인증된 티켓이거나 티켓으로 볼 수 없는 사진이면 인증되지 않아요. 같은 회차는 한 사람이 카드 한 장만 받을 수 있어요.",
                  "티켓 사진은 한 사람이 하루에 20번까지 올릴 수 있어요.",
                ],
              },
              {
                label: "민감정보·아동",
                value: "민감정보와 만 14세 미만 아동의 개인정보는 쓰지 않아요.",
              },
              {
                label: "거부·설명 요구",
                value:
                  "자동으로 정해진 결과를 거부하거나 설명을 듣고 싶으면 인증 화면의 확인 요청(운영자가 직접 확인), 설정 > 문의하기, 개인정보 보호책임자 이메일로 요청해 주세요. 요청을 받은 날부터 30일 안에 사람이 다시 확인하거나 설명하고 결과를 알려드려요.",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "destruction",
    title: "개인정보의 파기",
    blocks: [
      {
        type: "list",
        items: [
          "파기 시기: 보유 기간이 끝나거나 처리 목적을 이루면 지체 없이(5일 안에) 파기해요. 티켓 사진·티켓 정보·앱 문의·탈퇴하는 이유·로그인 기록·휴지통 카드는 매일 자동으로 파기해요.",
          "파기 방법: 전자 파일은 복구할 수 없도록 데이터베이스와 저장소에서 지워요. 종이 문서로는 개인정보를 처리하지 않아요.",
          "법령에 따른 보관: 「통신비밀보호법」에 따라 로그인 기록은 다른 정보와 분리해 3개월 보관한 뒤 파기하고, 다른 목적으로 쓰지 않아요.",
          "탈퇴 뒤 보관: 같은 티켓으로 다시 인증하는 것을 막기 위해 티켓 정보는 회원과의 연결을 끊은 채 위 '관람 인증: 티켓 정보'의 기간까지 보관해요.",
        ],
      },
    ],
  },
  {
    id: "rights",
    title: "회원의 권리와 행사 방법",
    blocks: [
      {
        type: "p",
        text: "회원(정보주체)은 언제든지 개인정보 열람, 정정·삭제, 처리정지, 동의 철회를 요구할 수 있고, 자동화된 결정을 거부하거나 설명을 요구할 수 있어요.",
      },
      {
        type: "p",
        text: "서비스 안에서 바로 할 수 있는 것",
      },
      {
        type: "list",
        items: [
          "닉네임·프로필 사진 고치기: 설정 > 프로필 편집",
          "광고성 정보 수신 동의·철회, 알림 설정: 설정 > 서비스 알림",
          "카드 지우기: 카드 상세에서 삭제한 뒤 설정 > 휴지통에서 영구 삭제",
          "로그인 방식 확인: 설정 > 연결된 계정",
          "최근 검색어 지우기: 검색 화면",
          "회원 탈퇴: 설정 > 연결된 계정 > 탈퇴하기",
        ],
      },
      {
        type: "p",
        text: [
          "그 밖의 요구(열람, 관람 리뷰 삭제 등)는 설정 > 문의하기나 개인정보 보호책임자(",
          officerEmail,
          ")에게 보내 주세요.",
        ],
      },
      {
        type: "list",
        items: [
          "요구를 받으면 본인인지 확인한 뒤 10일 안에 처리하고 결과를 알려드려요. 정당한 사유로 늦어지면 그 사유와 처리 예정일을 알려드려요.",
          "법정대리인이나 회원에게 위임받은 사람도 요구할 수 있어요. 이때는 위임장을 함께 보내 주세요.",
          "다른 법령에서 보관하도록 정한 정보는 삭제를 요구할 수 없어요. 법률에 특별한 규정이 있거나, 처리를 멈추면 약속한 서비스를 제공할 수 없는 경우 등 법에서 정한 경우에는 요구를 거절할 수 있고, 이때는 이유를 알려드려요.",
        ],
      },
      {
        type: "p",
        text: "회원은 자신의 개인정보를 정확하게 유지해야 하고, 다른 사람의 개인정보나 계정을 도용해서는 안 돼요.",
      },
    ],
  },
  {
    id: "security",
    title: "개인정보의 안전성 확보 조치",
    blocks: [
      {
        type: "list",
        items: [
          "관리적 조치: 운영자만 관리 화면에 접근하고, 개인정보는 필요한 범위에서만 다뤄요.",
          "접근 통제: 회원은 자기 정보만 조회·수정할 수 있도록 데이터베이스에 행 단위 접근 정책을 적용하고, 관리용 키는 서버에서만 써요.",
          "암호화: 비밀번호는 복원할 수 없는 방식으로 암호화해 저장하고, 모든 통신은 HTTPS로 암호화해요.",
          "저장소 보호: 티켓 사진은 외부에서 열 수 없는 비공개 저장소에 보관해요.",
          "접속 기록: 로그인 기록을 3개월 보관하며 이상한 접근이 없는지 확인하는 데 써요.",
          "물리적 조치: 서버와 저장소는 Supabase·Vercel의 데이터센터에 있고, 각 업체의 물리적 보안 조치를 따라요.",
        ],
      },
    ],
  },
  {
    id: "cookies",
    title: "쿠키 등 자동 수집 장치",
    blocks: [
      {
        type: "p",
        text: "차곡은 로그인 상태를 유지하고 비밀번호를 재설정하는 데 꼭 필요한 쿠키만 써요. 광고나 이용 행태 분석을 위한 쿠키·추적 도구는 쓰지 않고, 맞춤형 광고를 위한 행태정보도 수집하지 않아요.",
      },
      {
        type: "list",
        items: [
          "로그인 쿠키: 로그인 상태를 유지해요. 로그아웃하면 지워져요.",
          "비밀번호 재설정 쿠키: 인증번호를 확인한 뒤 새 비밀번호를 저장할 때까지만 써요. 비밀번호를 바꾸거나 10분이 지나면 지워져요.",
          "기기 저장소: 최근 검색어(최대 10개)는 이 기기의 브라우저에, 관람 인증 진행 상태는 탭을 닫을 때까지만 저장하고 서버로 보내지 않아요. 둘 다 로그아웃하거나 탈퇴하면 지워져요.",
          "인증번호를 보낸 시각: 가입하거나 비밀번호를 재설정할 때 남은 시간을 보여 주려고 이메일 주소와 함께 이 기기의 탭에 저장해요. 인증을 마치거나 탭을 닫으면 지워져요.",
          "거부 방법: 브라우저 설정에서 쿠키를 지우거나 막을 수 있어요. 다만 쿠키를 막으면 로그인할 수 없어요.",
        ],
      },
    ],
  },
  {
    id: "officer",
    title: "개인정보 보호책임자",
    blocks: [
      {
        type: "p",
        text: "개인정보 처리와 관련한 문의, 불만, 피해 구제, 열람 등 요구는 아래 보호책임자에게 연락해 주세요. 지체 없이 답변하고 처리할게요.",
      },
      {
        type: "cards",
        cards: [
          {
            title: "개인정보 보호책임자",
            fields: [
              { label: "성명", value: PRIVACY_OFFICER.name },
              { label: "직책", value: PRIVACY_OFFICER.role },
              { label: "이메일", value: [officerEmail] },
            ],
          },
        ],
      },
      {
        type: "p",
        text: "앱에서는 설정 > 문의하기로도 보낼 수 있어요.",
      },
    ],
  },
  {
    id: "remedy",
    title: "권익침해 구제 방법",
    blocks: [
      {
        type: "p",
        text: "개인정보 침해로 구제를 받고 싶으면 아래 기관에 분쟁 해결이나 상담을 신청할 수 있어요.",
      },
      {
        type: "table",
        caption: "개인정보 침해 상담 · 신고 기관",
        head: ["기관", "연락처"],
        rows: [
          [
            "개인정보 분쟁조정위원회",
            [
              "1833-6972\n",
              { text: "www.kopico.go.kr", href: "https://www.kopico.go.kr" },
            ],
          ],
          [
            "개인정보 침해신고센터",
            [
              "(국번 없이) 118\n",
              {
                text: "privacy.kisa.or.kr",
                href: "https://privacy.kisa.or.kr",
              },
            ],
          ],
          [
            "대검찰청",
            [
              "(국번 없이) 1301\n",
              { text: "www.spo.go.kr", href: "https://www.spo.go.kr" },
            ],
          ],
          [
            "경찰청",
            [
              "(국번 없이) 182\n",
              { text: "ecrm.police.go.kr", href: "https://ecrm.police.go.kr" },
            ],
          ],
        ],
      },
    ],
  },
  {
    id: "changes",
    title: "처리방침의 변경",
    blocks: [
      {
        type: "p",
        text: "이 처리방침을 바꾸면 시행 7일 전부터 서비스 공지로 알려드려요. 처리하는 항목이 늘거나 보유 기간이 길어지는 등 회원에게 중요한 변경은 시행 30일 전부터 알리고, 법에 따라 동의가 필요하면 다시 동의를 받아요. 바뀌기 전 처리방침도 이 페이지에서 볼 수 있게 남겨 둘게요.",
      },
      { type: "list", items: versionHistory },
    ],
  },
];
