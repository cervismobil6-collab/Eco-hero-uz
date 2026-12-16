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
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full sm:max-w-[460px] max-h-[88dvh] overflow-y-auto rounded-t-[24px] sm:rounded-[24px] eco-glass-modal border border-white/18 shadow-[0_24px_64px_rgba(0,0,0,0.55)] text-white p-3.5 sm:p-4 space-y-2.5"
          >
            {/* Ambient sunlit glow */}
            <div className="pointer-events-none absolute -top-20 right-0 w-44 h-44 rounded-full bg-[#B84233]/18 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-16 left-0 w-40 h-40 rounded-full bg-[#2D6A42]/20 blur-3xl" />

            {/* Mobile bottom-sheet handle */}
            <div className="sm:hidden w-9 h-1 rounded-full bg-white/30 mx-auto -mt-0.5" />

            {/* Compact Top Streak Header */}
            <div className="relative z-10 flex items-center justify-between gap-2.5 rounded-xl bg-black/35 backdrop-blur-md border border-[#F5D08A]/25 px-2.5 py-2 text-white shadow-sm">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[#B84233]/85 backdrop-blur-sm border border-[#FCA5A5]/30 flex items-center justify-center shrink-0 shadow-xs">
                  <Flame className="w-4.5 h-4.5 text-[#FCD34D] fill-[#FCD34D]" />
                </div>
                <div className="min-w-0">
                  <h2
                    id="daily-streak-modal-title"
                    className="font-display text-sm sm:text-base font-extrabold tracking-tight text-white leading-tight truncate"
                  >
                    EcoCoin Mukofotlar 2.0
                  </h2>
                  <div className="flex items-center gap-1.5 text-[10.5px] font-semibold text-[#6EE7B7] tabular-nums truncate">
                    <span>
                      {streakState.currentStreakDays > 0
                        ? `${streakState.currentStreakDays} kunlik seriya`
                        : '1-kunlik boshlanish'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#CBD5CE]">UZT</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Yopish"
                className="min-w-[34px] min-h-[34px] flex items-center justify-center rounded-lg bg-white/10 text-white hover:bg-[#B84233] transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Smaller Section Tabs: Kunlik Bonuslar vs Oylik Baraban */}
            <div className="relative z-10 grid grid-cols-2 gap-1 p-0.5 rounded-xl bg-black/35 backdrop-blur-md border border-white/15">
              <button
                type="button"
                onClick={() => setActiveTab('daily')}
                className={`min-h-[32px] px-2.5 py-1 rounded-lg text-[11px] font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'daily'
                    ? 'bg-[#2D6A42]/85 border border-[#6EE7B7]/35 text-white shadow-xs'
                    : 'text-[#CBD5CE] hover:text-white hover:bg-white/10'
                }`}
              >
                <CalendarDays className="w-3 h-3 shrink-0" />
                <span>Kunlik Bonuslar</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('wheel')}
                className={`relative min-h-[32px] px-2.5 py-1 rounded-lg text-[11px] font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'wheel'
                    ? 'bg-[#B84233]/85 border border-[#FCA5A5]/35 text-white shadow-xs'
                    : 'text-[#CBD5CE] hover:text-white hover:bg-white/10'
                }`}
              >
                <Disc3 className={`w-3 h-3 shrink-0 ${wheelStatus.canSpinNow ? 'animate-spin' : ''}`} />
                <span>Oylik Baraban</span>
                {wheelStatus.canSpinNow && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FCD34D] shadow-[0_0_6px_#FCD34D]" />
                )}
              </button>
            </div>

            {activeTab === 'daily' ? (
              <div className="relative z-10 space-y-2">
                {/* Compact Joriy / Rekord / O'tgan Stat Cards */}
                <div className="grid grid-cols-3 gap-1.5">
                  <div className="rounded-xl px-2 py-1.5 bg-[#2D6A42]/55 backdrop-blur-md border border-[#6EE7B7]/35 text-white text-center shadow-xs">
                    <div className="text-[9.5px] font-bold text-[#6EE7B7] uppercase leading-none">Joriy</div>
                    <div className="font-mono tabular-nums text-xs sm:text-sm font-black text-white mt-0.5 leading-tight">
                      {streakState.currentStreakDays} kun
                    </div>
                  </div>
                  <div className="rounded-xl px-2 py-1.5 bg-[#B84233]/55 backdrop-blur-md border border-[#FCA5A5]/35 text-white text-center shadow-xs">
                    <div className="text-[9.5px] font-bold text-[#FCA5A5] uppercase leading-none flex items-center justify-center gap-1">
                      <Award className="w-2.5 h-2.5 text-[#FCD34D]" /> Rekord
                    </div>
                    <div className="font-mono tabular-nums text-xs sm:text-sm font-black text-white mt-0.5 leading-tight">
                      {streakState.bestStreakDays} kun
                    </div>
                  </div>
                  <div className="rounded-xl px-2 py-1.5 bg-[#6D442B]/55 backdrop-blur-md border border-[#F5D08A]/35 text-white text-center shadow-xs">
                    <div className="text-[9.5px] font-bold text-[#F5D08A] uppercase leading-none flex items-center justify-center gap-1">
                      <History className="w-2.5 h-2.5 text-[#FCD34D]" /> O&apos;tgan
                    </div>
                    <div className="font-mono tabular-nums text-xs sm:text-sm font-black text-white mt-0.5 leading-tight">
                      {streakState.previousStreakDays} kun
                    </div>
                  </div>
                </div>

                {/* Compact Status + Uzbekistan Midnight Countdown */}
                <div className="rounded-xl px-2.5 py-1.5 eco-well border border-white/15 text-[11px] text-white space-y-1 shadow-xs">
                  <div className="flex items-center justify-between gap-2">
                    {streakState.claimedToday ? (
                      <span className="text-[#6EE7B7] font-bold flex items-center gap-1 truncate">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        Bugun +{justClaimedInfo?.rewardCoins ?? streakState.todayReward} EC olindi
                      </span>
                    ) : streakState.wasResetDueToInactivity ? (
                      <span className="text-[#FCA5A5] font-bold truncate">
                        Streak 0 ga tushdi · 1-kun (+50 EC)
                      </span>
                    ) : (
                      <span className="truncate">
                        Bugungi bonus:{' '}
                        <strong className="text-[#6EE7B7] font-mono tabular-nums">
                          +{streakState.todayReward.toLocaleString()} EC
                        </strong>
                      </span>
                    )}
                    <span className="font-mono tabular-nums text-[#F5D08A] font-bold shrink-0 text-[10.5px]">
                      Ertaga +{streakState.nextTomorrowReward.toLocaleString()}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-white/12 text-[10.5px]">
                    <span className="text-[#CBD5CE] flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#38BDF8]" />
                      Keyingi bonus (UZT):
                    </span>
                    <span className="font-mono tabular-nums font-black text-[#FFD166] tracking-wider">
                      {countdownText}
                    </span>
                  </div>

                  {justClaimedInfo?.transactionId && (
                    <div className="flex items-center justify-between text-[9.5px] text-[#6EE7B7] font-mono">
                      <span>Tranzaksiya:</span>
                      <span className="truncate max-w-[190px]">{justClaimedInfo.transactionId}</span>
                    </div>
                  )}
                </div>

                {/* Compact Stage Header */}
                <div className="flex items-center justify-between px-0.5 text-[10.5px] font-bold leading-none pt-0.5">
                  <span className="text-[#6EE7B7] uppercase tracking-wider">
                    {displayWindow.stageTitle}
                  </span>
                  <span className="text-[#CBD5CE]">
                    {displayWindow.startDay}–{displayWindow.endDay} kunlar
                  </span>
                </div>

                {/* Compact 7-Day Reward Grid (25-30% Shorter Daily Cards + Compact Day-7 Banner) */}
                <div className="space-y-1.5">
                  <div className="grid grid-cols-3 gap-1.5">
                    {firstSixCards.map((card) => {
                      const isDone = streakState.claimedToday
                        ? card.dayNumber <= streakState.currentStreakDays
                        : card.dayNumber < streakState.claimDayNumber && streakState.currentStreakDays > 0;
                      const isToday = !streakState.claimedToday && card.dayNumber === streakState.claimDayNumber;

                      return (
                        <motion.div
                          key={card.dayNumber}
                          animate={isToday ? { scale: [1, 1.02, 1] } : undefined}
                          transition={isToday ? { duration: 2.1, repeat: Infinity, ease: 'easeInOut' } : undefined}
                          className={`relative rounded-xl px-2 py-1.5 border backdrop-blur-md transition-all text-center flex flex-col items-center justify-between min-h-[58px] ${
                            isToday
                              ? 'bg-[#B84233]/72 border-[#FCA5A5]/55 text-white shadow-[0_6px_16px_rgba(184,66,51,0.35)]'
                              : isDone
                              ? 'bg-[#2D6A42]/65 border-[#6EE7B7]/45 text-white shadow-xs'
                              : 'bg-white/8 border-white/15 text-[#CBD5CE]'
                          }`}
                        >
                          <div className="w-full flex items-center justify-between text-[10px] font-extrabold leading-none">
                            <span className={isToday || isDone ? 'text-white' : 'text-[#CBD5CE]'}>
                              {card.dayNumber}-kun
                            </span>
                            {isDone ? (
                              <CheckCircle2 className="w-3 h-3 text-[#6EE7B7] shrink-0" />
                            ) : isToday ? (
                              <Sparkles className="w-3 h-3 text-[#FCD34D] shrink-0" />
                            ) : (
                              <Lock className="w-2.5 h-2.5 text-[#F5D08A]/70 shrink-0" />
                            )}
                          </div>

                          <div
                            className={`inline-flex items-center gap-1 font-mono tabular-nums text-xs sm:text-[13px] font-black leading-none my-0.5 ${
                              isToday ? 'text-[#FCD34D]' : isDone ? 'text-white' : 'text-white/95'
                            }`}
                          >
                            <img
                              src={ecoCoinBadgeImg}
                              alt=""
                              aria-hidden="true"
                              className={`w-3 h-3 rounded-full object-cover shrink-0 ${!isToday && !isDone ? 'opacity-75' : ''}`}
                            />
                            <span>+{card.reward}</span>
                          </div>

                          <div className="text-[9.5px] font-bold leading-none">
                            {isDone ? (
                              <span className="text-[#6EE7B7]">Olindi</span>
                            ) : isToday ? (
                              <span className="text-white">Tayyor</span>
                            ) : (
                              <span className="text-[#CBD5CE]/75">Yopiq</span>
                            )}
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>

                  {/* Compact Premium Banner for 7th Day Super Reward */}
                  <div
                    className={`relative overflow-hidden rounded-xl px-2.5 py-2 border backdrop-blur-md flex items-center justify-between gap-2.5 transition-all ${
                      isSeventhToday
                        ? 'bg-gradient-to-r from-[#B84233]/80 via-[#8B5A3C]/70 to-[#D6A83E]/40 border-[#FCD34D]/60 text-white shadow-[0_6px_18px_rgba(184,66,51,0.35)]'
                        : isSeventhDone
                        ? 'bg-gradient-to-r from-[#2D6A42]/75 to-[#1D4E31]/70 border-[#6EE7B7]/45 text-white'
                        : 'bg-gradient-to-r from-[#6D442B]/65 to-[#3D2719]/65 border-[#F5D08A]/35 text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-lg overflow-hidden border border-[#FCD34D]/45 bg-black/40 shrink-0 shadow-xs">
                        <img
                          src={dailyQuestChestImg}
                          alt={`${seventhCard.dayNumber}-kun maxsus sovg'a`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[11px] font-extrabold text-[#FCD34D] leading-tight truncate">
                          {seventhCard.dayNumber}-kun · Haftalik Super Sovg&apos;a
                        </div>
                        <p className="text-[10px] text-white/85 truncate leading-tight mt-0.5">
                          {isSeventhDone
                            ? 'Super mukofot olindi!'
                            : isSeventhToday
                            ? 'Bugun +1 000 EcoCoin olish mumkin!'
                            : `${seventhCard.dayNumber} kun uzluksiz kirish sovrini`}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0 flex items-center gap-2">
                      <div>
                        <div className="font-mono tabular-nums text-sm font-black text-white leading-none">
                          +{seventhCard.reward.toLocaleString()} EC
                        </div>
                        <div className="text-[9.5px] font-bold flex items-center justify-end gap-1 mt-0.5">
                          {isSeventhDone ? (
                            <>
                              <Check className="w-2.5 h-2.5 text-[#6EE7B7]" />
                              <span className="text-[#6EE7B7]">Olindi</span>
                            </>
                          ) : isSeventhToday ? (
                            <>
                              <Gift className="w-2.5 h-2.5 text-[#FCD34D]" />
                              <span className="text-[#FCD34D]">Tayyor</span>
                            </>
                          ) : (
                            <>
                              <Lock className="w-2.5 h-2.5 text-white/75" />
                              <span className="text-white/75">Qulf</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Compact Days 29 & 30 Super Finale Strip */}
                <div className="grid grid-cols-2 gap-1.5">
                  {displayWindow.finaleDays.map((fDay) => {
                    const isFClaimed = streakState.claimedToday
                      ? fDay.dayNumber <= streakState.currentStreakDays
                      : fDay.dayNumber < streakState.claimDayNumber && streakState.currentStreakDays > 0;
                    const isFToday = !streakState.claimedToday && fDay.dayNumber === streakState.claimDayNumber;
                    return (
                      <div
                        key={fDay.dayNumber}
                        className={`rounded-xl px-2.5 py-1.5 border backdrop-blur-md flex items-center justify-between gap-1.5 ${
                          isFToday
                            ? 'bg-[#B84233]/72 border-[#FCA5A5]/50 text-white shadow-xs'
                            : isFClaimed
                            ? 'bg-[#2D6A42]/65 border-[#6EE7B7]/45 text-white'
                            : 'bg-white/10 border-[#F5D08A]/30 text-white'
                        }`}
                      >
                        <div className="flex items-center gap-1 min-w-0">
                          <Trophy className="w-3 h-3 shrink-0 text-[#FCD34D]" />
                          <span className="text-[10.5px] font-extrabold text-white truncate">
                            {fDay.dayNumber}-kun
                          </span>
                        </div>
                        <span className="font-mono tabular-nums text-[11px] font-black text-[#FCD34D] shrink-0">
                          +{fDay.reward.toLocaleString()} EC
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Compact Monthly Progress Indicator */}
                <div className="rounded-xl px-2.5 py-2 eco-well border border-white/15 space-y-1.5 shadow-xs">
                  <div className="flex items-center justify-between text-[10.5px]">
                    <span className="font-bold text-white">
                      Oylik faollik ({monthInfo.monthKey})
                    </span>
                    <span className="font-mono tabular-nums font-black text-[#6EE7B7]">
                      {wheelStatus.monthlyActiveDays}/{wheelStatus.requiredDays} kun · Baraban
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-white/15 overflow-hidden">
                    <div
                      style={{ width: `${wheelStatus.progressPercent}%` }}
                      className="h-full rounded-full bg-gradient-to-r from-[#529963] via-[#FFD166] to-[#E06A59] transition-all duration-500"
                    />
                  </div>
                  <div className="flex items-center justify-between text-[9.5px] text-[#CBD5CE]">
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

                {/* Compact Claim Action CTA */}
                <div className="pt-0.5">
                  {streakState.claimedToday ? (
                    <button
                      type="button"
                      onClick={onClose}
                      className="w-full min-h-[42px] px-4 py-2 rounded-xl eco-btn-charcoal font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#6EE7B7] shrink-0" />
                      <span>Bugungi bonus olindi · Yopish</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={isClaiming}
                      onClick={handleClaim}
                      className="w-full min-h-[42px] px-4 py-2 rounded-xl eco-btn-crimson font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      <Gift className="w-4 h-4 shrink-0" />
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
