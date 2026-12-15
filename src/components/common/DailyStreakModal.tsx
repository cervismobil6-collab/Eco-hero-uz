import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Award,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Disc3,
  Flame,
  Gift,
  History,
  Lock,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { useEco } from '../../context/EcoContext';
import {
  computeMonthlyWheelStatus,
  computeUserStreakState,
  formatCountdownHhMmSs,
  getMsUntilUzbekistanMidnight,
  getStreakDisplayWindow,
  getUzbekistanMonthInfo,
} from '../../utils/streak';
import { MonthlyRewardWheel } from './MonthlyRewardWheel';
import dailyQuestChestImg from '../../assets/images/daily_quest_chest_1795179383259.jpg';
import ecoCoinBadgeImg from '../../assets/images/eco_coin_3d_badge_1796305334814.webp';

interface DailyStreakModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DailyStreakModal: React.FC<DailyStreakModalProps> = ({ isOpen, onClose }) => {
  const {
    user,
    serverDateKey,
    monthlyWheelStatus,
    claimDailyStreakReward,
    spinMonthlyWheel,
    syncBootstrap,
    triggerConfetti,
    triggerHaptic,
    showNotification,
  } = useEco();

  const [isClaiming, setIsClaiming] = useState(false);
  const [activeTab, setActiveTab] = useState<'daily' | 'wheel'>('daily');
  const [countdownText, setCountdownText] = useState<string>(() =>
    formatCountdownHhMmSs(getMsUntilUzbekistanMidnight())
  );
  const [justClaimedInfo, setJustClaimedInfo] = useState<{
    rewardCoins: number;
    transactionId?: string;
  } | null>(null);

  const streakState = computeUserStreakState(
    {
      lastStreakClaimDate: user.lastStreakClaimDate,
      storedStreakDays: user.streakDays ?? user.activityStats?.streakDays ?? 0,
      bestStreakDays: user.bestStreakDays ?? 0,
      previousStreakDays: user.previousStreakDays ?? 0,
      totalStreakClaims: user.totalStreakClaims ?? 0,
    },
    serverDateKey
  );

  const wheelStatus =
    monthlyWheelStatus ||
    computeMonthlyWheelStatus(
      {
        monthlyStreakDates: user.monthlyStreakDates,
        monthlyWheelSpins: user.monthlyWheelSpins,
        lastStreakClaimDate: user.lastStreakClaimDate,
        storedStreakDays: user.streakDays ?? user.activityStats?.streakDays ?? 0,
      },
      serverDateKey
    );

  const monthInfo = getUzbekistanMonthInfo(serverDateKey);
  const focusDayNumber = streakState.claimedToday
    ? Math.max(1, streakState.currentStreakDays)
    : streakState.claimDayNumber;
  const displayWindow = getStreakDisplayWindow(focusDayNumber);

  useEffect(() => {
    if (!isOpen) {
      setJustClaimedInfo(null);
      return;
    }
    const updateTick = () => {
      setCountdownText(formatCountdownHhMmSs(getMsUntilUzbekistanMidnight()));
    };
    updateTick();
    const interval = window.setInterval(updateTick, 1000);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const handleClaim = async () => {
    if (streakState.claimedToday || isClaiming) return;
    triggerHaptic('medium');
    setIsClaiming(true);
    try {
      const result = await claimDailyStreakReward();
      if (result.success) {
        setJustClaimedInfo({
          rewardCoins: Number(result.rewardCoins || streakState.todayReward),
          transactionId: result.transactionId,
        });
      }
    } finally {
      setIsClaiming(false);
    }
  };

  const handleWheelSpinComplete = async (rewardCoins: number) => {
    triggerConfetti();
    triggerHaptic('success');
    showNotification(
      `Tabriklaymiz! Oylik mukofot barabanidan +${rewardCoins.toLocaleString()} EcoCoin yutib oldingiz!`,
      'success'
    );
    await syncBootstrap();
  };

  const firstSixCards = displayWindow.days.slice(0, 6);
  const seventhCard = displayWindow.days[6];
  const isSeventhToday = !streakState.claimedToday && seventhCard.dayNumber === streakState.claimDayNumber;
  const isSeventhDone = streakState.claimedToday
    ? seventhCard.dayNumber <= streakState.currentStreakDays
    : seventhCard.dayNumber < streakState.claimDayNumber && streakState.currentStreakDays > 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-[140] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/65 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="daily-streak-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full sm:max-w-lg max-h-[92dvh] overflow-y-auto rounded-t-[28px] sm:rounded-[28px] eco-glass-modal border border-white/18 shadow-[0_24px_64px_rgba(0,0,0,0.55)] text-white p-5 sm:p-6 space-y-4"
          >
            {/* Ambient sunlit glow */}
            <div className="pointer-events-none absolute -top-20 right-0 w-52 h-52 rounded-full bg-[#B84233]/18 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-16 left-0 w-44 h-44 rounded-full bg-[#2D6A42]/20 blur-3xl" />

            {/* Mobile bottom-sheet handle */}
            <div className="sm:hidden w-10 h-1 rounded-full bg-white/30 mx-auto -mt-1 mb-1" />

            {/* Header (Translucent Charcoal & Brown accent) */}
            <div className="relative z-10 flex items-center justify-between gap-3 rounded-2xl bg-black/35 backdrop-blur-md border border-[#F5D08A]/25 p-3.5 text-white shadow-md">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-[#B84233]/85 backdrop-blur-sm border border-[#FCA5A5]/30 flex items-center justify-center shrink-0 shadow-sm">
                  <Flame className="w-6 h-6 text-[#FCD34D] fill-[#FCD34D]" />
                </div>
                <div className="min-w-0">
                  <h2
                    id="daily-streak-modal-title"
                    className="font-display text-base sm:text-lg font-extrabold tracking-tight text-white leading-tight"
                  >
                    EcoCoin Mukofotlar 2.0
                  </h2>
                  <div className="flex items-center gap-2 text-[11px] font-semibold text-[#6EE7B7] mt-0.5 tabular-nums">
                    <span>
                      {streakState.currentStreakDays > 0
                        ? `${streakState.currentStreakDays} kunlik uzluksiz seriya`
                        : '1-kunlik boshlanish'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#CBD5CE]">Toshkent vaqti</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Yopish"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl bg-white/10 text-white hover:bg-[#B84233] transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Section Tabs: Daily Streak vs Monthly Wheel */}
            <div className="relative z-10 grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-black/35 backdrop-blur-md border border-white/15">
              <button
                type="button"
                onClick={() => setActiveTab('daily')}
                className={`min-h-[40px] px-3 py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'daily'
                    ? 'bg-[#2D6A42]/85 border border-[#6EE7B7]/35 text-white shadow-sm'
                    : 'text-[#CBD5CE] hover:text-white hover:bg-white/10'
                }`}
              >
                <CalendarDays className="w-3.5 h-3.5 shrink-0" />
                <span>Kunlik Bonuslar</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('wheel')}
                className={`relative min-h-[40px] px-3 py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'wheel'
                    ? 'bg-[#B84233]/85 border border-[#FCA5A5]/35 text-white shadow-sm'
                    : 'text-[#CBD5CE] hover:text-white hover:bg-white/10'
                }`}
              >
                <Disc3 className={`w-3.5 h-3.5 shrink-0 ${wheelStatus.canSpinNow ? 'animate-spin' : ''}`} />
                <span>Oylik Baraban</span>
                {wheelStatus.canSpinNow && (
                  <span className="w-2 h-2 rounded-full bg-[#FCD34D] shadow-[0_0_8px_#FCD34D]" />
                )}
              </button>
            </div>

            {activeTab === 'daily' ? (
              <div className="relative z-10 space-y-3.5">
                {/* Streak History & Countdown Strip */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-2xl p-2.5 bg-[#2D6A42]/55 backdrop-blur-md border border-[#6EE7B7]/35 text-white text-center shadow-sm">
                    <div className="text-[10px] font-bold text-[#6EE7B7] uppercase">Joriy</div>
                    <div className="font-mono tabular-nums text-sm font-black text-white mt-0.5">
                      {streakState.currentStreakDays} kun
                    </div>
                  </div>
                  <div className="rounded-2xl p-2.5 bg-[#B84233]/55 backdrop-blur-md border border-[#FCA5A5]/35 text-white text-center shadow-sm">
                    <div className="text-[10px] font-bold text-[#FCA5A5] uppercase flex items-center justify-center gap-1">
                      <Award className="w-3 h-3 text-[#FCD34D]" /> Rekord
                    </div>
                    <div className="font-mono tabular-nums text-sm font-black text-white mt-0.5">
                      {streakState.bestStreakDays} kun
                    </div>
                  </div>
                  <div className="rounded-2xl p-2.5 bg-[#6D442B]/55 backdrop-blur-md border border-[#F5D08A]/35 text-white text-center shadow-sm">
                    <div className="text-[10px] font-bold text-[#F5D08A] uppercase flex items-center justify-center gap-1">
                      <History className="w-3 h-3 text-[#FCD34D]" /> Oldingi
                    </div>
                    <div className="font-mono tabular-nums text-sm font-black text-white mt-0.5">
                      {streakState.previousStreakDays} kun
                    </div>
                  </div>
                </div>

                {/* Status + Uzbekistan Midnight Countdown */}
                <div className="rounded-2xl px-3.5 py-2.5 eco-well border border-white/15 text-xs text-white space-y-1.5 shadow-sm">
                  <div className="flex items-center justify-between gap-2">
                    {streakState.claimedToday ? (
                      <span className="text-[#6EE7B7] font-bold flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        Bugungi +{justClaimedInfo?.rewardCoins ?? streakState.todayReward} EcoCoin olindi
                      </span>
                    ) : streakState.wasResetDueToInactivity ? (
                      <span className="text-[#FCA5A5] font-bold">
                        Tanaffus sabab streak 0 ga tushdi · 1-kun (+50 EC)
                      </span>
                    ) : (
                      <span>
                        Bugungi bonus:{' '}
                        <strong className="text-[#6EE7B7] font-mono tabular-nums">
                          +{streakState.todayReward.toLocaleString()} EC
                        </strong>
                      </span>
                    )}
                    <span className="font-mono tabular-nums text-[#F5D08A] font-bold shrink-0 text-[11px]">
                      Ertaga +{streakState.nextTomorrowReward.toLocaleString()}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-white/12 text-[11px]">
                    <span className="text-[#CBD5CE] flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#38BDF8]" />
                      Keyingi bonusgacha (UZT):
                    </span>
                    <span className="font-mono tabular-nums font-black text-[#FFD166] tracking-wider">
                      {countdownText}
                    </span>
                  </div>

                  {justClaimedInfo?.transactionId && (
                    <div className="flex items-center justify-between text-[10px] text-[#6EE7B7] font-mono">
                      <span>Tranzaksiya ID:</span>
                      <span className="truncate max-w-[200px]">{justClaimedInfo.transactionId}</span>
                    </div>
                  )}
                </div>

                {/* Stage Title */}
                <div className="flex items-center justify-between px-0.5 text-[11px] font-bold">
                  <span className="text-[#6EE7B7] uppercase tracking-wider">
                    {displayWindow.stageTitle}
                  </span>
                  <span className="text-[#CBD5CE]">
                    {displayWindow.startDay}–{displayWindow.endDay} kunlar
                  </span>
                </div>

                {/* 7-Day Reward Grid (First 6 + Highlighted 7th) */}
                <div className="space-y-2.5">
                  <div className="grid grid-cols-3 gap-2">
                    {firstSixCards.map((card) => {
                      const isDone = streakState.claimedToday
                        ? card.dayNumber <= streakState.currentStreakDays
                        : card.dayNumber < streakState.claimDayNumber && streakState.currentStreakDays > 0;
                      const isToday = !streakState.claimedToday && card.dayNumber === streakState.claimDayNumber;

                      return (
                        <motion.div
                          key={card.dayNumber}
                          animate={isToday ? { scale: [1, 1.025, 1] } : undefined}
                          transition={isToday ? { duration: 2.1, repeat: Infinity, ease: 'easeInOut' } : undefined}
                          className={`relative rounded-2xl p-2.5 border backdrop-blur-md transition-all text-center flex flex-col items-center justify-between min-h-[84px] ${
                            isToday
                              ? 'bg-[#B84233]/70 border-[#FCA5A5]/50 text-white shadow-[0_8px_20px_rgba(184,66,51,0.38)]'
                              : isDone
                              ? 'bg-[#2D6A42]/65 border-[#6EE7B7]/45 text-white shadow-sm'
                              : 'bg-white/8 border-white/15 text-[#CBD5CE]'
                          }`}
                        >
                          <div className="w-full flex items-center justify-between text-[10px] font-bold">
                            <span className={isToday || isDone ? 'text-white/95' : 'text-[#CBD5CE]'}>
                              {card.dayNumber}-kun
                            </span>
                            {isDone ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#6EE7B7] shrink-0" />
                            ) : isToday ? (
                              <Sparkles className="w-3.5 h-3.5 text-[#FCD34D] shrink-0" />
                            ) : (
                              <Lock className="w-3 h-3 text-[#F5D08A]/70 shrink-0" />
                            )}
                          </div>

                          <div
                            className={`inline-flex items-center gap-1 font-mono tabular-nums text-sm font-black mt-1 ${
                              isToday ? 'text-[#FCD34D]' : isDone ? 'text-white' : 'text-white/90'
                            }`}
                          >
                            <img
                              src={ecoCoinBadgeImg}
                              alt=""
                              aria-hidden="true"
                              className={`w-3.5 h-3.5 rounded-full object-cover shrink-0 ${!isToday && !isDone ? 'opacity-75' : ''}`}
                            />
                            <span>+{card.reward}</span>
                          </div>

                          <div className="text-[10px] font-semibold mt-0.5">
                            {isDone ? (
                              <span className="text-[#6EE7B7]">Olindi</span>
                            ) : isToday ? (
                              <span className="text-white font-bold">Bugun tayyor</span>
                            ) : (
                              <span className="text-[#CBD5CE]/80">Yopiq</span>
                            )}
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>

                  {/* Special 7th Day of Active Stage */}
                  <div
                    className={`relative overflow-hidden rounded-2xl p-3 border backdrop-blur-md flex items-center justify-between gap-3 transition-all ${
                      isSeventhToday
                        ? 'bg-[#B84233]/72 border-[#FCA5A5]/50 text-white shadow-[0_8px_22px_rgba(184,66,51,0.38)]'
                        : isSeventhDone
                        ? 'bg-[#2D6A42]/65 border-[#6EE7B7]/45 text-white'
                        : 'bg-[#6D442B]/60 border-[#F5D08A]/35 text-white'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-xl overflow-hidden border border-white/25 bg-black/40 shrink-0 shadow-sm">
                        <img
                          src={dailyQuestChestImg}
                          alt={`${seventhCard.dayNumber}-kun maxsus sovg'a`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold text-[#FCD34D]">
                          {seventhCard.dayNumber}-kun · Haftalik Super Sovg&apos;a
                        </div>
                        <p className="text-[11px] text-white/85 truncate mt-0.5">
                          {isSeventhDone
                            ? 'Haftalik super mukofot olindi!'
                            : isSeventhToday
                            ? 'Bugun +1 000 EcoCoin olish mumkin!'
                            : `${seventhCard.dayNumber} kun uzluksiz kirish mukofoti`}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0 flex flex-col items-end gap-0.5">
                      <div className="font-mono tabular-nums text-base font-black text-white">
                        +{seventhCard.reward.toLocaleString()} EC
                      </div>
                      <div className="text-[10px] font-bold flex items-center gap-1">
                        {isSeventhDone ? (
                          <>
                            <Check className="w-3 h-3 text-[#6EE7B7]" />
                            <span className="text-[#6EE7B7]">Olindi</span>
                          </>
                        ) : isSeventhToday ? (
                          <>
                            <Gift className="w-3 h-3 text-[#FCD34D]" />
                            <span className="text-[#FCD34D]">Tayyor</span>
                          </>
                        ) : (
                          <>
                            <Lock className="w-3 h-3 text-white/75" />
                            <span className="text-white/75">Qulf</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Days 29 & 30 Super Finale Preview */}
                <div className="grid grid-cols-2 gap-2">
                  {displayWindow.finaleDays.map((fDay) => {
                    const isFClaimed = streakState.claimedToday
                      ? fDay.dayNumber <= streakState.currentStreakDays
                      : fDay.dayNumber < streakState.claimDayNumber && streakState.currentStreakDays > 0;
                    const isFToday = !streakState.claimedToday && fDay.dayNumber === streakState.claimDayNumber;
                    return (
                      <div
                        key={fDay.dayNumber}
                        className={`rounded-2xl px-3 py-2 border backdrop-blur-md flex items-center justify-between gap-2 ${
                          isFToday
                            ? 'bg-[#B84233]/72 border-[#FCA5A5]/50 text-white shadow-sm'
                            : isFClaimed
                            ? 'bg-[#2D6A42]/65 border-[#6EE7B7]/45 text-white'
                            : 'bg-white/10 border-[#F5D08A]/30 text-white'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          <Trophy className="w-3.5 h-3.5 shrink-0 text-[#FCD34D]" />
                          <span className="text-[11px] font-extrabold text-white truncate">
                            {fDay.dayNumber}-kun
                          </span>
                        </div>
                        <span className="font-mono tabular-nums text-xs font-black text-[#FCD34D] shrink-0">
                          +{fDay.reward.toLocaleString()} EC
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Monthly Progress Indicator (Days Checked + Wheel Unlock) */}
                <div className="rounded-2xl p-3 eco-well border border-white/15 space-y-2 shadow-sm">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-white">
                      Oylik faollik ({monthInfo.monthKey})
                    </span>
                    <span className="font-mono tabular-nums font-black text-[#6EE7B7]">
                      {wheelStatus.monthlyActiveDays}/{wheelStatus.requiredDays} kun · Baraban
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-white/15 overflow-hidden">
                    <div
                      style={{ width: `${wheelStatus.progressPercent}%` }}
                      className="h-full rounded-full bg-gradient-to-r from-[#529963] via-[#FFD166] to-[#E06A59] transition-all duration-500"
                    />
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-[#CBD5CE]">
                    <span>
                      Oy kuni: {monthInfo.dayOfMonth}/{monthInfo.daysInMonth}
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveTab('wheel')}
                      className="text-[#FCA5A5] hover:underline font-bold cursor-pointer"
                    >
                      {wheelStatus.canSpinNow ? 'Barabanni aylantirish →' : 'Oylik barabanni ko‘rish →'}
                    </button>
                  </div>
                </div>

                {/* Claim Action CTA */}
                <div className="pt-0.5">
                  {streakState.claimedToday ? (
                    <button
                      type="button"
                      onClick={onClose}
                      className="w-full min-h-[48px] px-5 py-3 rounded-2xl eco-btn-charcoal font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#6EE7B7] shrink-0" />
                      <span>Bugungi bonus olindi · Yopish</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={isClaiming}
                      onClick={handleClaim}
                      className="w-full min-h-[48px] px-5 py-3 rounded-2xl eco-btn-crimson font-black text-sm flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      <Gift className="w-4.5 h-4.5 shrink-0" />
                      <span className="tabular-nums">
                        {isClaiming
                          ? 'Serverda hisoblanmoqda...'
                          : `Mukofotni olish (+${streakState.todayReward.toLocaleString()} EcoCoin)`}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="relative z-10">
                <MonthlyRewardWheel
                  wheelStatus={wheelStatus}
                  onSpin={spinMonthlyWheel}
                  onSpinComplete={handleWheelSpinComplete}
                />
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
