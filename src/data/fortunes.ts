/**
 * 12괘 운세 데이터.
 *
 * 템플릿 변수 (src/lib/render.ts 에서 치환)
 * - 공통: {name}
 * - GitHub 모드 summary 전용: {total} {streak} {weekendRatio} {fridayRatio} {topWeekday}
 *   {activeDays} {trendPct} {maxDayCount} {maxDayDate} {last30Share}
 * - 생년월일 모드 manualSummary 전용: {lang} {tool} {animal}
 *
 * 나머지 섹션(total/deploy/collab/luckyStack/taboo)은 두 모드에서 같이 쓰므로 {name}만 쓴다.
 */

export const FORTUNE_IDS = [
  "hidden-master",
  "grass-monk",
  "night-dragon",
  "year-end-cram",
  "burst-volcano",
  "rising-phoenix",
  "hibernating-bear",
  "friday-storm",
  "weekend-warrior",
  "weekend-submarine",
  "monday-exorcist",
  "steady-turtle",
] as const;

export type FortuneId = (typeof FORTUNE_IDS)[number];

export type Fortune = {
  id: FortuneId;
  /** 괘 이름 */
  name: string;
  /** 4글자 한자풍 부제 (한글) */
  subtitle: string;
  /** 부제의 한자 표기 */
  hanja: string;
  /** 도장에 찍힐 한 글자 */
  seal: string;
  /** 한 줄 요약 (GitHub 모드, 실제 수치 삽입) */
  summary: string;
  /** 한 줄 요약 (생년월일 모드) */
  manualSummary: string;
  /** 2027 총운 */
  total: string;
  /** 배포·PR운 */
  deploy: string;
  /** 협업·이직운 */
  collab: string;
  /** 행운의 기술 스택 */
  luckyStack: string;
  /** 금기 */
  taboo: string;
};

export const FORTUNES: Record<FortuneId, Fortune> = {
  "hidden-master": {
    id: "hidden-master",
    name: "숨은 고수 괘",
    subtitle: "은둔고수",
    hanja: "隱遁高手",
    seal: "隱",
    summary:
      "공개 잔디 {total}칸 — 잔디는 비공개 저장소에 심으셨군요. 진짜 내공은 원래 남에게 안 보이는 법입니다.",
    manualSummary:
      "{animal}띠, 주력 {lang}, AI 동료 {tool}. 조용히 내공을 쌓는 은둔 고수의 기운이 보입니다.",
    total:
      "2027년은 숨겨 둔 실력이 드러나는 해. 사내 위키 한 줄, 코드 리뷰 한 마디가 '저 사람 뭐지?' 소리를 부릅니다. 무대에 서 볼 기회가 오면 사양하지 마세요.",
    deploy:
      "보이지 않는 곳에서 돌아가는 배포가 가장 안정적입니다. 올해 가장 큰 PR은 남이 아니라 미래의 {name}님이 고마워할 리팩터링.",
    collab:
      "조용한 사람을 알아보는 귀인이 나타납니다. 이직운은 '먼저 연락 오는' 형태로 들어오니 링크드인 프로필만 살짝 닦아 두세요.",
    luckyStack: "사이드 프로젝트용 공개 저장소 1개 + README 한 장",
    taboo: "\"저 별거 안 했어요\" 겸손 발언 금지. 한 건 했다고 말하세요.",
  },
  "grass-monk": {
    id: "grass-monk",
    name: "잔디밭의 수도승",
    subtitle: "일일정진",
    hanja: "日日精進",
    seal: "精",
    summary:
      "최장 {streak}일 연속, 올해 {activeDays}일 출석. 잔디밭에서 득도하셨습니다. 하루라도 거르면 손이 떨리는 경지.",
    manualSummary:
      "{animal}띠의 끈기에 주력 언어 {lang}의 규율까지. AI 동료 {tool}이(가) 쉬는 날에도 혼자 정진하는 수도승의 상.",
    total:
      "꾸준함이 복리로 돌아오는 해입니다. 2027년 하반기, 쌓아 둔 커밋 로그가 그대로 포트폴리오가 됩니다. 다만 쉬는 날도 수행의 일부임을 잊지 마세요.",
    deploy:
      "작고 잦은 PR이 큰 장애를 막습니다. 리뷰어들이 {name}님의 PR만 보면 마음이 편해진다고 합니다.",
    collab:
      "후배가 '어떻게 매일 하세요?'라고 묻는 순간이 옵니다. 멘토운이 강하니 노하우를 글로 남기면 귀인이 따라옵니다.",
    luckyStack: "GitHub Actions 크론 + 작은 CLI 도구",
    taboo: "스트릭 유지용 README 오타 수정 커밋 금지. 잔디 신령님은 다 보고 계십니다.",
  },
  "night-dragon": {
    id: "night-dragon",
    name: "불굴의 야근룡",
    subtitle: "불철주야",
    hanja: "不撤晝夜",
    seal: "龍",
    summary:
      "올해 기여 {total}회. 이 정도면 키보드가 아니라 여의주를 두드리신 겁니다. 낮이고 밤이고 승천 중.",
    manualSummary:
      "{animal}띠, 주력 {lang}, 거기에 AI 동료 {tool}까지 — 불을 뿜으며 코드를 찍어내는 야근룡의 기운이 서려 있습니다.",
    total:
      "2027년에도 용의 출력은 여전합니다. 다만 승천하려면 잠도 자야 합니다. 상반기에 자동화 하나만 제대로 해 두면 하반기엔 칼퇴하는 용이 됩니다.",
    deploy:
      "대형 PR이 줄줄이 머지되는 해. 단, 변경 파일 50개 넘는 PR은 리뷰어의 눈물이 됩니다. 쪼개면 복이 옵니다.",
    collab:
      "'그거 {name}님한테 물어봐'가 팀의 공식 문서가 되는 중. 지식을 문서로 넘겨야 이직운이 열립니다. 러브콜은 이미 대기 중.",
    luckyStack: "Rust + 잘 짠 Makefile 한 장",
    taboo: "새벽 3시 `git push --force` 금지. 용도 실수합니다.",
  },
  "year-end-cram": {
    id: "year-end-cram",
    name: "연말 벼락치기",
    subtitle: "유종지미",
    hanja: "有終之美",
    seal: "終",
    summary:
      "최근 30일에 올해 잔디의 {last30Share}%를 몰아 심으셨습니다. 마감이 다가와야 각성하는 타입, 인정합니다.",
    manualSummary:
      "{animal}띠의 막판 집중력에 AI 동료 {tool}의 속도가 붙었습니다. 데드라인 앞에서 가장 빛나는 {lang} 개발자의 상.",
    total:
      "2027년은 '미리 하면 더 잘한다'를 처음 체감하는 해. 1월에 심은 잔디 한 칸이 12월의 야근 한 번을 막아 줍니다.",
    deploy:
      "마감 직전 대규모 머지 운이 강합니다. 릴리스 브랜치는 일주일 일찍 따 두면 액운이 비켜 갑니다.",
    collab:
      "위기 때 불려 가는 해결사 이미지가 생깁니다. 이직 면접에서 '마감 압박 경험'을 물으면 할 말이 너무 많은 것이 장점.",
    luckyStack: "피처 플래그 + 캘린더 알림 3개",
    taboo: "12월 31일 23시 59분 프로덕션 배포 금지.",
  },
  "burst-volcano": {
    id: "burst-volcano",
    name: "하루 폭주 화산",
    subtitle: "일격필살",
    hanja: "一擊必殺",
    seal: "火",
    summary:
      "{maxDayDate} 하루에만 {maxDayCount}회 분출. 평소엔 휴화산, 터지면 활화산인 몰아치기형입니다.",
    manualSummary:
      "{animal}띠의 폭발력에 주력 언어 {lang}의 화력이 더해졌습니다. AI 동료 {tool}을(를) 켜는 순간 마그마가 흐르는 상.",
    total:
      "몰입 한 번이 남의 한 달을 이기는 해. 2027년엔 폭발 직전의 '예열 시간'을 일정에 넣어 두면 분출이 더 커집니다.",
    deploy:
      "한 방에 거대한 PR이 열리는 운. 커밋 메시지가 'wip', 'wip2', 'final'만 아니면 리뷰어도 함께 기뻐합니다.",
    collab:
      "해커톤·쇼케이스에서 귀인을 만납니다. 하룻밤 만든 데모가 이직 포트폴리오의 간판이 될 운.",
    luckyStack: "Next.js + 일단 Vercel에 올리기",
    taboo: "분출 다음 날 아침 9시 회의 잡기 금지.",
  },
  "rising-phoenix": {
    id: "rising-phoenix",
    name: "떡상 불사조",
    subtitle: "기세등등",
    hanja: "氣勢騰騰",
    seal: "昇",
    summary:
      "최근 3개월 기여가 직전 3개월보다 {trendPct}% 늘었습니다. 지금 차트 모양이 딱 상승장입니다.",
    manualSummary:
      "{animal}띠, 주력 {lang}, 날개는 AI 동료 {tool}. 잿더미에서 날아오르는 불사조의 기운입니다.",
    total:
      "2027년은 올해 붙은 가속도가 그대로 이어지는 해. 상반기에 큰 도전(발표, 오픈소스, 사이드 프로젝트)을 하나 걸어 두면 대길.",
    deploy:
      "머지 버튼이 가볍게 눌리는 해입니다. 다만 기세가 좋을 때일수록 롤백 버튼 위치를 확인해 두세요.",
    collab:
      "주변에서 '요즘 {name}님 왜 이렇게 잘해?' 소리가 들립니다. 이직운 상승, 연봉 협상은 기세가 꺾이기 전에.",
    luckyStack: "TypeScript + 새로 배운 그 프레임워크",
    taboo: "상승장에서 테스트 생략 금지. 불사조도 불에 데입니다.",
  },
  "hibernating-bear": {
    id: "hibernating-bear",
    name: "동면하는 곰",
    subtitle: "와신상담",
    hanja: "臥薪嘗膽",
    seal: "眠",
    summary:
      "최근 3개월 잔디가 직전보다 {trendPct}% — 지금은 동면 중입니다. 곰은 겨울에 쉬어야 봄에 강해집니다.",
    manualSummary:
      "{animal}띠의 인내와 주력 언어 {lang}의 깊이가 겹쳤습니다. AI 동료 {tool}과(와) 함께 힘을 비축하는 겨울잠의 상.",
    total:
      "쉬어 간 시간이 헛되지 않았음을 증명하는 해. 2027년 봄, 깨어나는 순간 한 번에 몰아치는 운이 들어옵니다.",
    deploy:
      "오래 묵힌 브랜치가 드디어 빛을 봅니다. 리베이스는 각오하시고, 컨플릭트는 하루에 하나씩.",
    collab:
      "잠든 사이 세상이 바뀌어도 괜찮습니다. 조용히 지켜보던 귀인이 '같이 해 볼래요?'라고 먼저 다가옵니다.",
    luckyStack: "Go + 오래 묵혀 둔 사이드 프로젝트 저장소",
    taboo: "\"다시 시작해야지\" 각오만 하고 브랜치 새로 따기 금지. 있던 거 마저 하세요.",
  },
  "friday-storm": {
    id: "friday-storm",
    name: "금요일 폭풍머지",
    subtitle: "금요광풍",
    hanja: "金曜狂風",
    seal: "金",
    summary:
      "가장 활발한 요일은 {topWeekday}요일, 금요일 기여가 {fridayRatio}%. 주말 직전에 폭풍처럼 머지하는 강심장이시군요.",
    manualSummary:
      "{animal}띠의 대담함, 주력 {lang}, 그리고 AI 동료 {tool}의 추진력. 불금에 머지 버튼을 누르는 강심장의 상.",
    total:
      "2027년은 대담함이 보상받는 해. 다만 그 대담함을 금요일 오후가 아니라 월요일 오전에 쓰면 운이 두 배가 됩니다.",
    deploy:
      "배포 성공률은 높은데 성공 확인을 주말에 하게 되는 운. 모니터링 대시보드를 휴대폰 홈 화면에 두세요.",
    collab:
      "온콜 동료들이 {name}님의 이름을 기억합니다. 좋은 의미든 아니든. 배포 공지를 꼼꼼히 쓰면 귀인운으로 바뀝니다.",
    luckyStack: "카나리 배포 + 원클릭 롤백 스크립트",
    taboo: "금요일 오후 5시 배포 금지. 정말로.",
  },
  "weekend-warrior": {
    id: "weekend-warrior",
    name: "주말 출근 도사",
    subtitle: "휴일불휴",
    hanja: "休日不休",
    seal: "週",
    summary:
      "기여의 {weekendRatio}%가 주말에 심어졌습니다. 평일엔 회사 코드, 주말엔 내 코드. 진정한 덕업일치.",
    manualSummary:
      "{animal}띠의 열정이 주말마다 타오릅니다. 주력 {lang}, AI 동료 {tool} — 쉬는 날에 더 신나는 도사의 상.",
    total:
      "주말에 키운 사이드 프로젝트가 2027년에 이름을 얻습니다. 별(Star) 운이 들어오니 README와 데모 GIF를 준비하세요.",
    deploy:
      "토요일 새벽 배포는 트래픽이 적어 순탄합니다. 다만 월요일 아침 'Merged on Sunday' 알림이 동료를 긴장시킵니다.",
    collab:
      "오픈소스 메인테이너와 인연이 닿는 해. 주말에 만든 것이 평일 커리어를 바꾸는 이직운이 있습니다.",
    luckyStack: "오픈소스 라이선스 고르기 + GitHub Sponsors",
    taboo: "일요일 밤 11시 '이것만 고치고 잔다' 금지. 그건 새벽 3시가 됩니다.",
  },
  "weekend-submarine": {
    id: "weekend-submarine",
    name: "주말 잠수함",
    subtitle: "공사분별",
    hanja: "公私分別",
    seal: "潛",
    summary:
      "주말 기여 비율 단 {weekendRatio}%. 금요일 퇴근과 동시에 잠수, 월요일에 부상하는 워라밸의 정석입니다.",
    manualSummary:
      "{animal}띠의 균형감각에 주력 언어 {lang}의 단정함이 더해졌습니다. AI 동료 {tool}도 주말엔 꺼 두는 잠수함의 상.",
    total:
      "선을 지키는 사람이 오래 갑니다. 2027년엔 평일 집중력이 한 단계 올라, 같은 시간에 더 큰 일을 해냅니다.",
    deploy:
      "평일 오전 배포만 고집하는 덕에 장애운이 비켜 갑니다. 팀 배포 규칙을 {name}님이 만들게 될지도.",
    collab:
      "주말 슬랙 알림을 끄는 용기가 팀 문화를 바꿉니다. 워라밸 좋은 회사에서 먼저 연락이 오는 이직운.",
    luckyStack: "Kotlin + 잘 정리된 캘린더",
    taboo: "주말에 '잠깐 확인만' 노트북 열기 금지. 잠망경만 올려도 들킵니다.",
  },
  "monday-exorcist": {
    id: "monday-exorcist",
    name: "월요병 퇴마사",
    subtitle: "선즉제인",
    hanja: "先則制人",
    seal: "月",
    summary:
      "가장 활발한 요일은 무려 {topWeekday}요일. 남들이 월요병에 시달릴 때 혼자 커밋으로 퇴마하고 계셨습니다.",
    manualSummary:
      "{animal}띠의 기세로 한 주를 먼저 여는 상. 주력 {lang}, AI 동료 {tool}. 월요병을 퇴치하는 퇴마사입니다.",
    total:
      "시작이 빠른 사람이 판을 짭니다. 2027년엔 연초에 세운 계획이 실제로 끝까지 가는 드문 해가 됩니다.",
    deploy:
      "주초에 올린 PR이 주말 전에 머지되는 이상적인 흐름. 스프린트 계획 회의에서 발언권이 세집니다.",
    collab:
      "월요일 아침 스탠드업이 {name}님 덕에 짧아집니다. 리드 역할 제안이 들어오는 이직·승진운.",
    luckyStack: "Python + 월요일 아침 자동 리포트 봇",
    taboo: "월요일 오전 회의를 3개 이상 잡기 금지. 퇴마 기운이 흩어집니다.",
  },
  "steady-turtle": {
    id: "steady-turtle",
    name: "만리 거북이",
    subtitle: "우보천리",
    hanja: "牛步千里",
    seal: "龜",
    summary:
      "올해 {activeDays}일 동안 {total}회. 빠르지도 느리지도 않게, 결국 결승선에 먼저 가 있는 타입입니다.",
    manualSummary:
      "{animal}띠의 꾸준함, 주력 언어 {lang}의 안정감, AI 동료 {tool}의 보조까지. 느린 듯 가장 멀리 가는 거북이의 상.",
    total:
      "큰 굴곡 없이 우상향하는 해. 2027년 말에 돌아보면 '언제 이렇게 늘었지?' 싶은 성장이 기다립니다.",
    deploy:
      "평범한 배포가 가장 위대한 배포입니다. 장애 없는 한 해로 조용히 신뢰를 쌓습니다.",
    collab:
      "누구와도 무난히 맞는 협업 만능형. 이직보다는 지금 자리에서 영향력을 넓히는 운이 더 큽니다. 물론 좋은 제안은 들어 보세요.",
    luckyStack: "Java/Spring + 테스트 커버리지 80%",
    taboo: "\"남들은 다 빠른데\" 비교 금지. 토끼는 중간에 잡니다.",
  },
};

export function getFortune(id: FortuneId): Fortune {
  return FORTUNES[id];
}
