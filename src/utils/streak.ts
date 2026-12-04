export const DAILY_FIRST_WEEK_REWARDS = [50, 100, 300, 450, 600, 800, 1000] as const;
export const DAILY_STREAK_REWARDS = DAILY_FIRST_WEEK_REWARDS;
export const DAILY_REPEAT_WEEK_REWARDS = [250, 300, 400, 500, 600, 800, 1000] as const;
export const DAILY_FINALE_REWARD = 1000;

export const MONTHLY_WHEEL_REQUIRED_DAYS = 15;
export const MONTHLY_WHEEL_LOCKED_JACKPOT = 10000;

export interface MonthlyWheelSegment {
  id: string;
  index: number;
  amount: number;
  weight: number;
  probabilityPercent: number;
  label: string;
  bgHex: string;
  accentHex: string;
  textHex: string;
}

export const MONTHLY_WHEEL_SEGMENTS: readonly MonthlyWheelSegment[] = [
  {
    id: 'seg_1000',
    index: 0,
    amount: 1000,
    weight: 32,
    probabilityPercent: 32,
    label: '1 000',
    bgHex: '#064E3B',
    accentHex: '#34D399',
    textHex: '#ECFDF5',
  },
  {
    id: 'seg_2000',
    index: 1,
    amount: 2000,
    weight: 25,
    probabilityPercent: 25,
    label: '2 000',
    bgHex: '#047857',
    accentHex: '#10B981',
    textHex: '#FFFFFF',
  },
  {
    id: 'seg_2500',
    index: 2,
    amount: 2500,
    weight: 18,
    probabilityPercent: 18,
    label: '2 500',
    bgHex: '#0F766E',
    accentHex: '#2DD4BF',
    textHex: '#F0FDFA',
  },
  {
    id: 'seg_3000',
    index: 3,
    amount: 3000,
    weight: 12,
    probabilityPercent: 12,
    label: '3 000',
    bgHex: '#065F46',
    accentHex: '#00F5A0',
    textHex: '#FFFFFF',
  },
  {
    id: 'seg_3500',
    index: 4,
    amount: 3500,
    weight: 8,
    probabilityPercent: 8,
    label: '3 500',
    bgHex: '#15803D',
    accentHex: '#A3E635',
    textHex: '#F7FEE7',
  },
  {
    id: 'seg_4500',
    index: 5,
    amount: 4500,
    weight: 5,
    probabilityPercent: 5,
    label: '4 500',
    bgHex: '#92400E',
    accentHex: '#FBBF24',
    textHex: '#FEF3C7',
  },
] as const;

export interface StreakHistoryEntry {
  endedAt: string;
  streakDays: number;
  lastClaimDate: string;
}

export interface MonthlyWheelSpinRecord {
  monthKey: string;
  rewardCoins: number;
  segmentIndex: number;
  segmentId: string;
  spunAt: string;
  transactionId: string;
}

export interface UserStreakState {
  claimedToday: boolean;
  currentStreakDays: number;
  claimDayNumber: number;
  todayReward: number;
  nextTomorrowReward: number;
  wasResetDueToInactivity: boolean;
  todayKey: string;
  monthKey: string;
  bestStreakDays: number;
  previousStreakDays: number;
  totalStreakClaims: number;
}

export interface StreakDayCardItem {
  dayNumber: number;
  cycleDayIndex: number;
  reward: number;
  isFinale?: boolean;
}

export interface StreakDisplayWindow {
  stageNumber: number;
  stageTitle: string;
  startDay: number;
  endDay: number;
  days: StreakDayCardItem[];
  finaleDays: StreakDayCardItem[];
}

export interface UzbekistanDateParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  dateKey: string;
  monthKey: string;
}

export interface UzbekistanMonthInfo {
  todayKey: string;
  monthKey: string;
  year: number;
  month: number;
  dayOfMonth: number;
  daysInMonth: number;
  isLastDayOfMonth: boolean;
  daysRemainingInMonth: number;
}

export interface MonthlyWheelStatus {
  monthKey: string;
  todayKey: string;
  dayOfMonth: number;
  daysInMonth: number;
  isLastDayOfMonth: boolean;
  daysUntilMonthEnd: number;
  monthlyActiveDays: number;
  requiredDays: number;
  progressPercent: number;
  meetsActivityRequirement: boolean;
  alreadySpunThisMonth: boolean;
  canSpinNow: boolean;
  lockReason: string | null;
  spinRecord: MonthlyWheelSpinRecord | null;
}

const UZ_UTC_OFFSET_MS = 5 * 60 * 60 * 1000;

export function getUzbekistanDateParts(now: Date = new Date()): UzbekistanDateParts {
  const uzTime = new Date(now.getTime() + UZ_UTC_OFFSET_MS);
  const year = uzTime.getUTCFullYear();
  const month = uzTime.getUTCMonth() + 1;
  const day = uzTime.getUTCDate();
  const hour = uzTime.getUTCHours();
  const minute = uzTime.getUTCMinutes();
  const second = uzTime.getUTCSeconds();
  const pad = (n: number) => String(n).padStart(2, '0');
  const monthKey = `${year}-${pad(month)}`;
  const dateKey = `${monthKey}-${pad(day)}`;
  return { year, month, day, hour, minute, second, dateKey, monthKey };
}

/**
 * Uzbekistan calendar date key (Asia/Tashkent, UTC+5 permanently) in YYYY-MM-DD format.
 */
export function getUzbekistanDateKey(now: Date = new Date()): string {
  try {
    const formatted = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Tashkent',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(now);
    if (/^\d{4}-\d{2}-\d{2}$/.test(formatted)) {
      return formatted;
    }
  } catch {
    // Fallback to fixed UTC+5 offset
  }
  return getUzbekistanDateParts(now).dateKey;
}

export function getUzbekistanMonthKey(nowOrDateKey: Date | string = new Date()): string {
  if (typeof nowOrDateKey === 'string') {
    const match = /^(\d{4}-\d{2})-\d{2}$/.exec(nowOrDateKey.trim());
    if (match) return match[1];
    const m2 = /^(\d{4}-\d{2})$/.exec(nowOrDateKey.trim());
    if (m2) return m2[1];
  }
  const dt = nowOrDateKey instanceof Date ? nowOrDateKey : new Date();
  return getUzbekistanDateKey(dt).slice(0, 7);
}

export function getUzbekistanDaysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function getUzbekistanMonthInfo(nowOrDateKey: Date | string = new Date()): UzbekistanMonthInfo {
  const todayKey =
    typeof nowOrDateKey === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(nowOrDateKey.trim())
      ? nowOrDateKey.trim()
      : getUzbekistanDateKey(nowOrDateKey instanceof Date ? nowOrDateKey : new Date());
  const [yStr, mStr, dStr] = todayKey.split('-');
  const year = Number(yStr);
  const month = Number(mStr);
  const dayOfMonth = Number(dStr);
  const daysInMonth = getUzbekistanDaysInMonth(year, month);
  const monthKey = `${yStr}-${mStr}`;
  return {
    todayKey,
    monthKey,
    year,
    month,
    dayOfMonth,
    daysInMonth,
    isLastDayOfMonth: dayOfMonth >= daysInMonth,
    daysRemainingInMonth: Math.max(0, daysInMonth - dayOfMonth),
  };
}

export function getMsUntilUzbekistanMidnight(now: Date = new Date()): number {
  const parts = getUzbekistanDateParts(now);
  const nextMidnightUtcMs = Date.UTC(parts.year, parts.month - 1, parts.day + 1, 0, 0, 0) - UZ_UTC_OFFSET_MS;
  return Math.max(0, nextMidnightUtcMs - now.getTime());
}

export function formatCountdownHhMmSs(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

/**
 * Exact integer calendar day difference between two YYYY-MM-DD keys.
 */
export function getDaysDiffBetweenDateKeys(prevKey?: string | null, nextKey?: string | null): number {
  if (!prevKey || !nextKey) return -1;
  const p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(prevKey).trim());
  const n = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(nextKey).trim());
  if (!p || !n) return -1;
  const t1 = Date.UTC(Number(p[1]), Number(p[2]) - 1, Number(p[3]));
  const t2 = Date.UTC(Number(n[1]), Number(n[2]) - 1, Number(n[3]));
  return Math.round((t2 - t1) / 86400000);
}

/**
 * EcoCoin Rewards System 2.0 schedule:
 * - Days 1–7:   50, 100, 300, 450, 600, 800, 1000
 * - Days 8–14:  250, 300, 400, 500, 600, 800, 1000
 * - Days 15–21: 250, 300, 400, 500, 600, 800, 1000
 * - Days 22–28: 250, 300, 400, 500, 600, 800, 1000
 * - Days 29–30: 1000, 1000
 * - Days > 30:  Continues repeating the 23-day cycle (Days 8–28 repeat + 29–30 finale)
 */
export function getStreakRewardForDay(dayNumber: number): number {
  const safeDay = Math.max(1, Math.floor(dayNumber || 1));
  if (safeDay <= 7) {
    return DAILY_FIRST_WEEK_REWARDS[safeDay - 1];
  }
  const normalizedRepeatDay = safeDay <= 30 ? safeDay : ((safeDay - 8) % 23) + 8;
  if (normalizedRepeatDay >= 29) {
    return DAILY_FINALE_REWARD;
  }
  return DAILY_REPEAT_WEEK_REWARDS[(normalizedRepeatDay - 8) % 7];
}

export function getStreakDisplayWindow(
  activeDayNumber: number
): StreakDisplayWindow {
  const safeDay = Math.max(1, Math.floor(activeDayNumber || 1));

  if (safeDay <= 7) {
    return {
      stageNumber: 1,
      stageTitle: '1-bosqich · Boshlang‘ich 7 kun',
      startDay: 1,
      endDay: 7,
      days: DAILY_FIRST_WEEK_REWARDS.map((reward, idx) => ({
        dayNumber: idx + 1,
        cycleDayIndex: idx + 1,
        reward,
      })),
      finaleDays: [
        { dayNumber: 29, cycleDayIndex: 29, reward: DAILY_FINALE_REWARD, isFinale: true },
        { dayNumber: 30, cycleDayIndex: 30, reward: DAILY_FINALE_REWARD, isFinale: true },
      ],
    };
  }

  // Normalize beyond Day 30 cleanly into the repeating 23-day post-week-1 loop
  const cycleBlockOffset = safeDay > 30 ? Math.floor((safeDay - 8) / 23) * 23 : 0;
  const localDay = safeDay - cycleBlockOffset; // 8..30

  if (localDay <= 14) {
    const start = 8 + cycleBlockOffset;
    return {
      stageNumber: 2,
      stageTitle: `2-bosqich · ${start}–${start + 6} kunlar`,
      startDay: start,
      endDay: start + 6,
      days: DAILY_REPEAT_WEEK_REWARDS.map((reward, idx) => ({
        dayNumber: start + idx,
        cycleDayIndex: idx + 1,
        reward,
      })),
      finaleDays: [
        { dayNumber: 29 + cycleBlockOffset, cycleDayIndex: 29, reward: DAILY_FINALE_REWARD, isFinale: true },
        { dayNumber: 30 + cycleBlockOffset, cycleDayIndex: 30, reward: DAILY_FINALE_REWARD, isFinale: true },
      ],
    };
  }

  if (localDay <= 21) {
    const start = 15 + cycleBlockOffset;
    return {
      stageNumber: 3,
      stageTitle: `3-bosqich · ${start}–${start + 6} kunlar`,
      startDay: start,
      endDay: start + 6,
      days: DAILY_REPEAT_WEEK_REWARDS.map((reward, idx) => ({
        dayNumber: start + idx,
        cycleDayIndex: idx + 1,
        reward,
      })),
      finaleDays: [
        { dayNumber: 29 + cycleBlockOffset, cycleDayIndex: 29, reward: DAILY_FINALE_REWARD, isFinale: true },
        { dayNumber: 30 + cycleBlockOffset, cycleDayIndex: 30, reward: DAILY_FINALE_REWARD, isFinale: true },
      ],
    };
  }

  const start = 22 + cycleBlockOffset;
  return {
    stageNumber: localDay >= 29 ? 5 : 4,
    stageTitle:
      localDay >= 29
        ? `Super Final · ${29 + cycleBlockOffset}–${30 + cycleBlockOffset} kunlar`
        : `4-bosqich · ${start}–${start + 6} kunlar`,
    startDay: start,
    endDay: start + 6,
    days: DAILY_REPEAT_WEEK_REWARDS.map((reward, idx) => ({
      dayNumber: start + idx,
      cycleDayIndex: idx + 1,
      reward,
    })),
    finaleDays: [
      { dayNumber: 29 + cycleBlockOffset, cycleDayIndex: 29, reward: DAILY_FINALE_REWARD, isFinale: true },
      { dayNumber: 30 + cycleBlockOffset, cycleDayIndex: 30, reward: DAILY_FINALE_REWARD, isFinale: true },
    ],
  };
}

export function computeUserStreakState(
  input: {
    lastStreakClaimDate?: string | null;
    storedStreakDays?: number | null;
    bestStreakDays?: number | null;
    previousStreakDays?: number | null;
    totalStreakClaims?: number | null;
  },
  todayKey: string = getUzbekistanDateKey()
): UserStreakState {
  const prevDate = input.lastStreakClaimDate ? String(input.lastStreakClaimDate).trim() : '';
  const storedStreak = Math.max(0, Number(input.storedStreakDays || 0));
  const bestStreak = Math.max(storedStreak, Number(input.bestStreakDays || 0));
  const previousStreak = Math.max(0, Number(input.previousStreakDays || 0));
  const totalClaims = Math.max(0, Number(input.totalStreakClaims || 0));
  const monthKey = getUzbekistanMonthKey(todayKey);

  if (prevDate && prevDate === todayKey) {
    const activeDay = Math.max(1, storedStreak || 1);
    return {
      claimedToday: true,
      currentStreakDays: activeDay,
      claimDayNumber: activeDay,
      todayReward: getStreakRewardForDay(activeDay),
      nextTomorrowReward: getStreakRewardForDay(activeDay + 1),
      wasResetDueToInactivity: false,
      todayKey,
      monthKey,
      bestStreakDays: Math.max(bestStreak, activeDay),
      previousStreakDays: previousStreak,
      totalStreakClaims: totalClaims,
    };
  }

  const diff = prevDate ? getDaysDiffBetweenDateKeys(prevDate, todayKey) : -1;
  if (diff === 1 && storedStreak >= 1) {
    const nextDay = storedStreak + 1;
    return {
      claimedToday: false,
      currentStreakDays: storedStreak,
      claimDayNumber: nextDay,
      todayReward: getStreakRewardForDay(nextDay),
      nextTomorrowReward: getStreakRewardForDay(nextDay + 1),
      wasResetDueToInactivity: false,
      todayKey,
      monthKey,
      bestStreakDays: bestStreak,
      previousStreakDays: previousStreak,
      totalStreakClaims: totalClaims,
    };
  }

  const missedDaysReset = Boolean(prevDate && diff > 1);
  const preservedPrev = missedDaysReset && storedStreak > 0 ? storedStreak : previousStreak;

  // First-time claim OR user skipped 1+ full calendar day -> streak = 0, next claim = Day 1 (50 EcoCoin)
  return {
    claimedToday: false,
    currentStreakDays: 0,
    claimDayNumber: 1,
    todayReward: getStreakRewardForDay(1),
    nextTomorrowReward: getStreakRewardForDay(2),
    wasResetDueToInactivity: missedDaysReset,
    todayKey,
    monthKey,
    bestStreakDays: Math.max(bestStreak, preservedPrev),
    previousStreakDays: preservedPrev,
    totalStreakClaims: totalClaims,
  };
}

export function computeMonthlyWheelStatus(
  input: {
    monthlyStreakDates?: Record<string, string[]> | null;
    monthlyWheelSpins?: Record<string, MonthlyWheelSpinRecord> | null;
    lastStreakClaimDate?: string | null;
    storedStreakDays?: number | null;
  },
  todayKey: string = getUzbekistanDateKey()
): MonthlyWheelStatus {
  const monthInfo = getUzbekistanMonthInfo(todayKey);
  const { monthKey, dayOfMonth, daysInMonth, isLastDayOfMonth, daysRemainingInMonth } = monthInfo;

  const rawDates = Array.isArray(input.monthlyStreakDates?.[monthKey])
    ? Array.from(new Set(input.monthlyStreakDates![monthKey].filter((d) => typeof d === 'string' && d.startsWith(`${monthKey}-`))))
    : [];

  let monthlyActiveDays = rawDates.length;

  // Backward compatibility: if user already had an active streak this month before 2.0 rollout, preserve progress
  const lastClaim = input.lastStreakClaimDate ? String(input.lastStreakClaimDate).trim() : '';
  const storedStreak = Math.max(0, Number(input.storedStreakDays || 0));
  if (lastClaim && lastClaim.startsWith(`${monthKey}-`) && storedStreak > 0) {
    const diff = getDaysDiffBetweenDateKeys(lastClaim, todayKey);
    if (diff === 0 || diff === 1) {
      const lastClaimDayNum = Number(lastClaim.slice(8, 10)) || dayOfMonth;
      const estimatedMonthStreak = Math.min(lastClaimDayNum, storedStreak);
      monthlyActiveDays = Math.max(monthlyActiveDays, estimatedMonthStreak);
    }
  }

  monthlyActiveDays = Math.min(daysInMonth, Math.max(0, monthlyActiveDays));
  const spinRecord = input.monthlyWheelSpins?.[monthKey] || null;
  const alreadySpunThisMonth = Boolean(spinRecord && spinRecord.transactionId);
  const meetsActivityRequirement = monthlyActiveDays >= MONTHLY_WHEEL_REQUIRED_DAYS;
  const progressPercent = Math.min(100, Math.round((monthlyActiveDays / MONTHLY_WHEEL_REQUIRED_DAYS) * 100));
  const canSpinNow = isLastDayOfMonth && meetsActivityRequirement && !alreadySpunThisMonth;

  let lockReason: string | null = null;
  if (alreadySpunThisMonth) {
    lockReason = `Ushbu oy barabani allaqachon aylantirilgan (+${Number(spinRecord?.rewardCoins || 0).toLocaleString()} EcoCoin).`;
  } else if (!meetsActivityRequirement) {
    const needMore = Math.max(1, MONTHLY_WHEEL_REQUIRED_DAYS - monthlyActiveDays);
    lockReason = `Barabanni ochish uchun joriy oyda yana ${needMore} kunlik kirish talab etiladi (${monthlyActiveDays}/${MONTHLY_WHEEL_REQUIRED_DAYS} kun).`;
  } else if (!isLastDayOfMonth) {
    lockReason = `Oylik shart bajarildi! Baraban oyning oxirgi kuni (${daysRemainingInMonth} kundan keyin) ochiladi.`;
  }

  return {
    monthKey,
    todayKey,
    dayOfMonth,
    daysInMonth,
    isLastDayOfMonth,
    daysUntilMonthEnd: daysRemainingInMonth,
    monthlyActiveDays,
    requiredDays: MONTHLY_WHEEL_REQUIRED_DAYS,
    progressPercent,
    meetsActivityRequirement,
    alreadySpunThisMonth,
    canSpinNow,
    lockReason,
    spinRecord,
  };
}
