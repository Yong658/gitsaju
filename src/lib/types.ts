/** 하루치 기여 기록. date는 YYYY-MM-DD (GitHub 잔디 달력의 날짜 라벨). */
export type DayCount = { date: string; count: number };

export type Trend = "up" | "down" | "flat";

export type Metrics = {
  /** 지표 계산 기준일(KST, YYYY-MM-DD) */
  asOf: string;
  /** 올해 총 기여 수 (커밋이 아니라 contributions) */
  total: number;
  /** 기여가 1건 이상인 날 수 */
  activeDays: number;
  /** 1월 1일부터 기준일까지 일수 */
  daysElapsed: number;
  /** 최장 연속 기여 일수 */
  longestStreak: number;
  /** 주말(토·일) 기여 비율 0~1 */
  weekendRatio: number;
  /** 요일별 기여 합 (0=일 ~ 6=토) */
  weekdayTotals: number[];
  /** 가장 활발한 요일 (0=일 ~ 6=토) */
  topWeekday: number;
  /** 금요일 기여 비율 0~1 */
  fridayRatio: number;
  /** 최근 3개월(91일) 기여 수 */
  recent3: number;
  /** 그 이전 3개월(91일) 기여 수 */
  prev3: number;
  /** (recent3 - prev3) / max(prev3, 1) * 100, 정수 */
  trendPct: number;
  trend: Trend;
  /** 최근 30일 기여가 올해 전체에서 차지하는 비율 0~1 */
  last30Share: number;
  /** 가장 많이 기여한 하루 */
  maxDay: DayCount;
  /** maxDay.count / total */
  maxDayShare: number;
};

export type ErrorCode =
  | "INVALID_USERNAME"
  | "USER_NOT_FOUND"
  | "NO_CONTRIBUTIONS"
  | "GITHUB_RATE_LIMITED"
  | "GITHUB_UNAVAILABLE";

export type FortuneApiSuccess = {
  ok: true;
  username: string;
  source: "graphql" | "html";
  metrics: Metrics;
};

export type FortuneApiError = {
  ok: false;
  code: ErrorCode;
  message: string;
};

export type FortuneApiResponse = FortuneApiSuccess | FortuneApiError;
