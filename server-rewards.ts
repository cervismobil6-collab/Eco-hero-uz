import crypto from 'crypto';
import {
  computeMonthlyWheelStatus,
  computeUserStreakState,
  getUzbekistanDateKey,
  getUzbekistanMonthKey,
  getDaysDiffBetweenDateKeys,
  MONTHLY_WHEEL_LOCKED_JACKPOT,
  MONTHLY_WHEEL_SEGMENTS,
  MonthlyWheelSegment,
  MonthlyWheelSpinRecord,
  MonthlyWheelStatus,
  UserStreakState,
} from './src/utils/streak.ts';
import {
  addAuditLog,
  centralDb,
  recordTransaction,
  saveCentralDb,
  syncUserStatsConsistency,
} from './server-db.ts';

// Per-user async mutex to serialize concurrent reward requests (double-clicks / flaky reconnects)
const userRewardLocks = new Map<string, Promise<unknown>>();

export async function withUserRewardLock<T>(uid: string, task: () => Promise<T> | T): Promise<T> {
  const key = String(uid || '').trim() || '__anon__';
  const prev = userRewardLocks.get(key) || Promise.resolve();
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  const chained = prev.then(() => gate, () => gate);
  userRewardLocks.set(key, chained);

  await prev.catch(() => {});
  try {
    return await task();
  } finally {
    release();
    if (userRewardLocks.get(key) === chained) {
      userRewardLocks.delete(key);
    }
  }
}

export function sanitizeTxIdSegment(val: string): string {
  return String(val || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 64);
}

/**
 * Reconciles user's streak when 1+ calendar day(s) in Asia/Tashkent were skipped.
 * Sets consecutive streak = 0 and preserves previous/best streak statistics.
 */
export function reconcileUserStreakIfMissed(
  user: any,
  todayKey: string = getUzbekistanDateKey()
): boolean {
  if (!user || typeof user !== 'object') return false;
  const lastDate = user.lastStreakClaimDate ? String(user.lastStreakClaimDate).trim() : '';
  const storedStreak = Math.max(0, Number(user.streakDays ?? user.activityStats?.streakDays ?? 0));

  if (!lastDate) {
    // User has never claimed a streak reward yet: consecutive streak must be 0 until Day 1 claim
    if (storedStreak !== 0) {
      user.streakDays = 0;
      user.activityStats = { ...(user.activityStats || {}), streakDays: 0 };
      return true;
    }
    return false;
  }

  const diff = getDaysDiffBetweenDateKeys(lastDate, todayKey);
  if (diff > 1 && storedStreak > 0) {
    const prevBest = Math.max(Number(user.bestStreakDays || 0), storedStreak);
    user.bestStreakDays = prevBest;
    user.previousStreakDays = storedStreak;
    if (!Array.isArray(user.streakHistory)) user.streakHistory = [];
    const alreadyRecorded = user.streakHistory.some(
      (entry: any) => entry?.endedAt === todayKey && entry?.lastClaimDate === lastDate
    );
    if (!alreadyRecorded) {
      user.streakHistory.unshift({
        endedAt: todayKey,
        streakDays: storedStreak,
        lastClaimDate: lastDate,
      });
      if (user.streakHistory.length > 25) {
        user.streakHistory = user.streakHistory.slice(0, 25);
      }
    }
    user.streakDays = 0;
    user.activityStats = {
      ...(user.activityStats || {}),
      streakDays: 0,
    };
    return true;
  }

  return false;
}

export function buildUserStreakAndWheelSummary(
  user: any,
  todayKey: string = getUzbekistanDateKey()
): {
  streakState: UserStreakState;
  monthlyWheel: MonthlyWheelStatus;
  wheelConfig: {
    segments: readonly MonthlyWheelSegment[];
    lockedJackpotAmount: number;
  };
} {
  const reconciled = user ? reconcileUserStreakIfMissed(user, todayKey) : false;
  if (reconciled && user) {
    syncUserStatsConsistency(user);
    saveCentralDb();
  }

  const streakState = computeUserStreakState(
    {
      lastStreakClaimDate: user?.lastStreakClaimDate || null,
      storedStreakDays: user?.streakDays ?? user?.activityStats?.streakDays ?? 0,
      bestStreakDays: user?.bestStreakDays ?? 0,
      previousStreakDays: user?.previousStreakDays ?? 0,
      totalStreakClaims: user?.totalStreakClaims ?? 0,
    },
    todayKey
  );

  const monthlyWheel = computeMonthlyWheelStatus(
    {
      monthlyStreakDates: user?.monthlyStreakDates || null,
      monthlyWheelSpins:
        user?.monthlyWheelSpins ||
        (user?.uid ? centralDb.monthlyWheelSpins?.[user.uid] : null) ||
        null,
      lastStreakClaimDate: user?.lastStreakClaimDate || null,
      storedStreakDays: user?.streakDays ?? user?.activityStats?.streakDays ?? 0,
    },
    todayKey
  );

  return {
    streakState,
    monthlyWheel,
    wheelConfig: {
      segments: MONTHLY_WHEEL_SEGMENTS,
      lockedJackpotAmount: MONTHLY_WHEEL_LOCKED_JACKPOT,
    },
  };
}

export function pickMonthlyWheelSegmentServerSide(
  randomIntFn: (maxExclusive: number) => number = (max) => crypto.randomInt(0, max)
): MonthlyWheelSegment {
  const totalWeight = MONTHLY_WHEEL_SEGMENTS.reduce((sum, seg) => sum + seg.weight, 0);
  const roll = randomIntFn(totalWeight);
  const safeRoll = Math.max(0, Math.min(totalWeight - 1, Math.floor(roll)));

  let cumulative = 0;
  for (const segment of MONTHLY_WHEEL_SEGMENTS) {
    cumulative += segment.weight;
    if (safeRoll < cumulative) {
      return segment;
    }
  }
  return MONTHLY_WHEEL_SEGMENTS[0];
}

export async function processServerDailyStreakClaim(params: {
  user: any;
  todayKey?: string;
  idempotencyKey?: string | null;
}): Promise<{
  statusCode: number;
  success: boolean;
  alreadyClaimed?: boolean;
  idempotentReplay?: boolean;
  message?: string;
  error?: string;
  transactionId?: string;
  rewardCoins?: number;
  streakDays?: number;
  lastStreakClaimDate?: string;
  wasResetDueToInactivity?: boolean;
  nextTomorrowReward?: number;
  ecoCoins?: number;
  streakState: UserStreakState;
  monthlyWheel: MonthlyWheelStatus;
}> {
  const { user } = params;
  const todayKey = params.todayKey || getUzbekistanDateKey();

  return withUserRewardLock(user.uid, async () => {
    const cleanIdem = params.idempotencyKey
      ? `streak:${user.uid}:${todayKey}:${String(params.idempotencyKey).trim().slice(0, 80)}`
      : '';

    if (cleanIdem && centralDb.rewardIdempotency?.[cleanIdem]) {
      const cached = centralDb.rewardIdempotency[cleanIdem].response;
      const summary = buildUserStreakAndWheelSummary(user, todayKey);
      return {
        ...cached,
        idempotentReplay: true,
        ecoCoins: user.ecoCoins,
        streakState: summary.streakState,
        monthlyWheel: summary.monthlyWheel,
      };
    }

    reconcileUserStreakIfMissed(user, todayKey);

    const txId = `tx_streak_${sanitizeTxIdSegment(user.uid)}_${todayKey}`;
    const existingTx = (centralDb.transactions || []).find((t: any) => t?.id === txId);
    const dbClaimDate = centralDb.dailyStreakClaims?.[user.uid];
    const summaryBefore = buildUserStreakAndWheelSummary(user, todayKey);

    if (summaryBefore.streakState.claimedToday || dbClaimDate === todayKey || existingTx) {
      return {
        statusCode: 200,
        success: false,
        alreadyClaimed: true,
        message: 'Bugungi kunlik Eko-Streak mukofoti allaqachon olingan',
        transactionId: existingTx?.id || txId,
        streakDays: summaryBefore.streakState.currentStreakDays,
        lastStreakClaimDate: user.lastStreakClaimDate || todayKey,
        nextTomorrowReward: summaryBefore.streakState.nextTomorrowReward,
        ecoCoins: user.ecoCoins,
        streakState: summaryBefore.streakState,
        monthlyWheel: summaryBefore.monthlyWheel,
      };
    }

    const state = summaryBefore.streakState;
    const newStreakDays = state.claimDayNumber;
    const rewardCoins = state.todayReward;
    const monthKey = getUzbekistanMonthKey(todayKey);

    user.ecoCoins = Math.max(0, Number(user.ecoCoins || 0)) + rewardCoins;
    user.totalCoinsEarned = Math.max(0, Number(user.totalCoinsEarned || 0)) + rewardCoins;
    user.streakDays = newStreakDays;
    user.lastStreakClaimDate = todayKey;
    user.bestStreakDays = Math.max(Number(user.bestStreakDays || 0), newStreakDays);
    user.totalStreakClaims = Math.max(0, Number(user.totalStreakClaims || 0)) + 1;

    if (!user.monthlyStreakDates || typeof user.monthlyStreakDates !== 'object') {
      user.monthlyStreakDates = {};
    }
    const prevMonthDates = Array.isArray(user.monthlyStreakDates[monthKey])
      ? user.monthlyStreakDates[monthKey]
      : [];
    if (!prevMonthDates.includes(todayKey)) {
      user.monthlyStreakDates[monthKey] = [...prevMonthDates, todayKey].sort();
    }

    user.activityStats = {
      ...(user.activityStats || {
        reportsCount: user.reportsCount || 0,
        cleanupsCount: user.cleanupsCount || 0,
        treesPlanted: user.treesPlanted || 0,
        streakDays: newStreakDays,
        totalCoinsEarned: 0,
      }),
      streakDays: newStreakDays,
      totalCoinsEarned: Math.max(0, Number(user.activityStats?.totalCoinsEarned || 0)) + rewardCoins,
    };

    if (!centralDb.dailyStreakClaims) centralDb.dailyStreakClaims = {};
    centralDb.dailyStreakClaims[user.uid] = todayKey;

    const txRecord = recordTransaction({
      id: txId,
      userId: user.uid,
      amount: rewardCoins,
      type: 'bonus',
      status: 'approved',
      rewardStage: `daily_streak_day_${newStreakDays}`,
      reason: state.wasResetDueToInactivity
        ? `1-kunlik Eko-Streak (tanaffusdan keyin qayta boshlandi, +${rewardCoins} EcoCoin)`
        : `${newStreakDays}-kunlik uzluksiz Eko-Streak mukofoti (+${rewardCoins} EcoCoin)`,
    });

    addAuditLog({
      actorUid: user.uid,
      actorName: user.fullName || 'Foydalanuvchi',
      actorRole: user.role || 'student',
      action: 'daily_streak_claimed',
      targetCollection: 'users',
      targetId: user.uid,
      details: {
        transactionId: txRecord.id,
        streakDays: newStreakDays,
        rewardCoins,
        dateKey: todayKey,
        monthKey,
        wasResetDueToInactivity: state.wasResetDueToInactivity,
      },
    });

    syncUserStatsConsistency(user);

    const summaryAfter = buildUserStreakAndWheelSummary(user, todayKey);
    const payload = {
      statusCode: 200,
      success: true,
      transactionId: txRecord.id,
      rewardCoins,
      streakDays: newStreakDays,
      lastStreakClaimDate: todayKey,
      wasResetDueToInactivity: state.wasResetDueToInactivity,
      nextTomorrowReward: state.nextTomorrowReward,
      ecoCoins: user.ecoCoins,
      streakState: summaryAfter.streakState,
      monthlyWheel: summaryAfter.monthlyWheel,
    };

    if (cleanIdem) {
      if (!centralDb.rewardIdempotency) centralDb.rewardIdempotency = {};
      centralDb.rewardIdempotency[cleanIdem] = {
        type: 'streak',
        uid: user.uid,
        dateOrMonthKey: todayKey,
        response: payload,
        createdAt: new Date().toISOString(),
      };
    }

    saveCentralDb();
    return payload;
  });
}

export async function processServerMonthlyWheelSpin(params: {
  user: any;
  todayKey?: string;
  idempotencyKey?: string | null;
  randomIntFn?: (maxExclusive: number) => number;
}): Promise<{
  statusCode: number;
  success: boolean;
  alreadySpun?: boolean;
  idempotentReplay?: boolean;
  error?: string;
  code?: string;
  transactionId?: string;
  rewardCoins?: number;
  segmentIndex?: number;
  segmentId?: string;
  spinRecord?: MonthlyWheelSpinRecord;
  ecoCoins?: number;
  monthlyWheel: MonthlyWheelStatus;
}> {
  const { user } = params;
  const todayKey = params.todayKey || getUzbekistanDateKey();

  return withUserRewardLock(user.uid, async () => {
    const initialSummary = buildUserStreakAndWheelSummary(user, todayKey);
    const wheelStatus = initialSummary.monthlyWheel;
    const monthKey = wheelStatus.monthKey;

    const cleanIdem = params.idempotencyKey
      ? `wheel:${user.uid}:${monthKey}:${String(params.idempotencyKey).trim().slice(0, 80)}`
      : '';

    if (cleanIdem && centralDb.rewardIdempotency?.[cleanIdem]) {
      const cached = centralDb.rewardIdempotency[cleanIdem].response;
      const latest = buildUserStreakAndWheelSummary(user, todayKey).monthlyWheel;
      return {
        ...cached,
        idempotentReplay: true,
        ecoCoins: user.ecoCoins,
        monthlyWheel: latest,
      };
    }

    const txId = `tx_wheel_${sanitizeTxIdSegment(user.uid)}_${monthKey}`;
    const existingTx = (centralDb.transactions || []).find((t: any) => t?.id === txId);
    const existingRecord: MonthlyWheelSpinRecord | null =
      user.monthlyWheelSpins?.[monthKey] ||
      centralDb.monthlyWheelSpins?.[user.uid]?.[monthKey] ||
      null;

    if (wheelStatus.alreadySpunThisMonth || existingRecord || existingTx) {
      return {
        statusCode: 200,
        success: false,
        alreadySpun: true,
        code: 'ALREADY_SPUN',
        error: 'Siz ushbu oy uchun mukofot barabanini allaqachon aylantirgansiz.',
        transactionId: existingRecord?.transactionId || existingTx?.id || txId,
        rewardCoins: existingRecord?.rewardCoins ?? existingTx?.amount,
        segmentIndex: existingRecord?.segmentIndex,
        segmentId: existingRecord?.segmentId,
        spinRecord: existingRecord || undefined,
        ecoCoins: user.ecoCoins,
        monthlyWheel: wheelStatus,
      };
    }

    if (!wheelStatus.meetsActivityRequirement) {
      return {
        statusCode: 403,
        success: false,
        code: 'ELIGIBILITY_NOT_MET',
        error:
          wheelStatus.lockReason ||
          `Barabanni ochish uchun joriy oyda kamida ${wheelStatus.requiredDays} kunlik kirish talab etiladi.`,
        monthlyWheel: wheelStatus,
      };
    }

    if (!wheelStatus.isLastDayOfMonth) {
      return {
        statusCode: 403,
        success: false,
        code: 'NOT_LAST_DAY_OF_MONTH',
        error:
          wheelStatus.lockReason ||
          'Oylik mukofot barabani faqat oyning oxirgi kunida (Asia/Tashkent vaqti bilan) ochiladi.',
        monthlyWheel: wheelStatus,
      };
    }

    // Server-side cryptographic weighted selection (10,000 Super Jackpot is strictly locked / excluded)
    const selectedSegment = pickMonthlyWheelSegmentServerSide(params.randomIntFn);
    if (selectedSegment.amount === MONTHLY_WHEEL_LOCKED_JACKPOT) {
      throw new Error('Invalid locked jackpot selection');
    }

    const spunAt = new Date().toISOString();
    const spinRecord: MonthlyWheelSpinRecord = {
      monthKey,
      rewardCoins: selectedSegment.amount,
      segmentIndex: selectedSegment.index,
      segmentId: selectedSegment.id,
      spunAt,
      transactionId: txId,
    };

    user.ecoCoins = Math.max(0, Number(user.ecoCoins || 0)) + selectedSegment.amount;
    user.totalCoinsEarned = Math.max(0, Number(user.totalCoinsEarned || 0)) + selectedSegment.amount;
    user.activityStats = {
      ...(user.activityStats || {
        reportsCount: user.reportsCount || 0,
        cleanupsCount: user.cleanupsCount || 0,
        treesPlanted: user.treesPlanted || 0,
        streakDays: user.streakDays || 0,
        totalCoinsEarned: 0,
      }),
      totalCoinsEarned:
        Math.max(0, Number(user.activityStats?.totalCoinsEarned || 0)) + selectedSegment.amount,
    };

    if (!user.monthlyWheelSpins || typeof user.monthlyWheelSpins !== 'object') {
      user.monthlyWheelSpins = {};
    }
    user.monthlyWheelSpins[monthKey] = spinRecord;

    if (!centralDb.monthlyWheelSpins) centralDb.monthlyWheelSpins = {};
    if (!centralDb.monthlyWheelSpins[user.uid]) centralDb.monthlyWheelSpins[user.uid] = {};
    centralDb.monthlyWheelSpins[user.uid][monthKey] = spinRecord;

    const txRecord = recordTransaction({
      id: txId,
      userId: user.uid,
      amount: selectedSegment.amount,
      type: 'bonus',
      status: 'approved',
      rewardStage: `monthly_wheel_${monthKey}`,
      reason: `${monthKey} Oylik Mukofot Barabani yutug'i (+${selectedSegment.amount.toLocaleString()} EcoCoin)`,
    });

    addAuditLog({
      actorUid: user.uid,
      actorName: user.fullName || 'Foydalanuvchi',
      actorRole: user.role || 'student',
      action: 'monthly_wheel_spun',
      targetCollection: 'monthly_wheel_spins',
      targetId: txRecord.id,
      details: {
        monthKey,
        rewardCoins: selectedSegment.amount,
        segmentIndex: selectedSegment.index,
        segmentId: selectedSegment.id,
        transactionId: txRecord.id,
        monthlyActiveDays: wheelStatus.monthlyActiveDays,
      },
    });

    syncUserStatsConsistency(user);

    const updatedSummary = buildUserStreakAndWheelSummary(user, todayKey);
    const payload = {
      statusCode: 200,
      success: true,
      transactionId: txRecord.id,
      rewardCoins: selectedSegment.amount,
      segmentIndex: selectedSegment.index,
      segmentId: selectedSegment.id,
      spinRecord,
      ecoCoins: user.ecoCoins,
      monthlyWheel: updatedSummary.monthlyWheel,
    };

    if (cleanIdem) {
      if (!centralDb.rewardIdempotency) centralDb.rewardIdempotency = {};
      centralDb.rewardIdempotency[cleanIdem] = {
        type: 'wheel',
        uid: user.uid,
        dateOrMonthKey: monthKey,
        response: payload,
        createdAt: spunAt,
      };
    }

    saveCentralDb();
    return payload;
  });
}
