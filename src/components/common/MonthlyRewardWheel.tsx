import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CalendarClock,
  CheckCircle2,
  Crown,
  Lock,
  ShieldCheck,
  Sparkles,
  Trophy,
} from 'lucide-react';
import {
  MONTHLY_WHEEL_LOCKED_JACKPOT,
  MONTHLY_WHEEL_SEGMENTS,
  MonthlyWheelStatus,
} from '../../utils/streak';
import ecoCoinBadgeImg from '../../assets/images/eco_coin_3d_badge_1796305334814.webp';

interface MonthlyRewardWheelProps {
  wheelStatus: MonthlyWheelStatus;
  onSpin: () => Promise<{
    success: boolean;
    alreadySpun?: boolean;
    rewardCoins?: number;
    segmentIndex?: number;
    segmentId?: string;
    transactionId?: string;
    error?: string;
    monthlyWheel?: MonthlyWheelStatus;
  }>;
  onSpinComplete?: (rewardCoins: number, transactionId?: string) => void;
}

const SEGMENT_ANGLE = 360 / MONTHLY_WHEEL_SEGMENTS.length; // 60deg each

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeSectorPath(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y} Z`;
}

export const MonthlyRewardWheel: React.FC<MonthlyRewardWheelProps> = ({
  wheelStatus,
  onSpin,
  onSpinComplete,
}) => {
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotationDeg, setRotationDeg] = useState(() => {
    if (wheelStatus.alreadySpunThisMonth && typeof wheelStatus.spinRecord?.segmentIndex === 'number') {
      const centerAngle = wheelStatus.spinRecord.segmentIndex * SEGMENT_ANGLE + SEGMENT_ANGLE / 2;
      return 360 - centerAngle;
    }
    return 0;
  });
  const [spinError, setSpinError] = useState<string | null>(null);
  const [wonResult, setWonResult] = useState<{ rewardCoins: number; transactionId?: string } | null>(
    wheelStatus.alreadySpunThisMonth && wheelStatus.spinRecord
      ? {
          rewardCoins: wheelStatus.spinRecord.rewardCoins,
          transactionId: wheelStatus.spinRecord.transactionId,
        }
      : null
  );
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (wheelStatus.alreadySpunThisMonth && wheelStatus.spinRecord && !isSpinning) {
      setWonResult({
        rewardCoins: wheelStatus.spinRecord.rewardCoins,
        transactionId: wheelStatus.spinRecord.transactionId,
      });
    }
  }, [wheelStatus.alreadySpunThisMonth, wheelStatus.spinRecord, isSpinning]);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleSpinClick = async () => {
    if (isSpinning || !wheelStatus.canSpinNow) return;
    setSpinError(null);
    setIsSpinning(true);

    try {
      const result = await onSpin();
      if (!result.success) {
        setIsSpinning(false);
        setSpinError(result.error || 'Barabanni aylantirish imkoni bo‘lmadi');
        if (result.alreadySpun && result.rewardCoins) {
          setWonResult({ rewardCoins: result.rewardCoins, transactionId: result.transactionId });
        }
        return;
      }

      const targetIdx = Math.max(
        0,
        Math.min(MONTHLY_WHEEL_SEGMENTS.length - 1, Number(result.segmentIndex ?? 0))
      );
      const segmentCenter = targetIdx * SEGMENT_ANGLE + SEGMENT_ANGLE / 2;
      const desiredMod = (360 - (segmentCenter % 360) + 360) % 360;
      const currentMod = ((rotationDeg % 360) + 360) % 360;
      const deltaMod = (desiredMod - currentMod + 360) % 360;
      const nextRotation = rotationDeg + 6 * 360 + deltaMod;

      setRotationDeg(nextRotation);

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const spinDurationMs = prefersReducedMotion ? 450 : 4400;

      timerRef.current = window.setTimeout(() => {
        setIsSpinning(false);
        const coins = Number(result.rewardCoins || MONTHLY_WHEEL_SEGMENTS[targetIdx].amount);
        setWonResult({ rewardCoins: coins, transactionId: result.transactionId });
        onSpinComplete?.(coins, result.transactionId);
      }, spinDurationMs);
    } catch {
      setIsSpinning(false);
      setSpinError("Server bilan bog'lanishda xatolik yuz berdi");
    }
  };

  const progressRatio = Math.min(100, wheelStatus.progressPercent);

  return (
    <div className="space-y-4">
      {/* Locked 10,000 Super Jackpot Showcase Banner */}
      <div className="relative overflow-hidden rounded-2xl p-3.5 border border-amber-400/35 bg-gradient-to-r from-[#1A1305]/90 via-[#0E1810]/90 to-[#061A12]/90 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/45 flex items-center justify-center shrink-0 relative">
            <Crown className="w-5 h-5 text-amber-300" />
            <span className="absolute -bottom-1 -right-1 w-4.5 h-4.5 rounded-full bg-[#07150F] border border-amber-400/60 flex items-center justify-center">
              <Lock className="w-2.5 h-2.5 text-amber-300" />
            </span>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs font-black text-amber-300 uppercase tracking-wide">
                Super Jackpot
              </span>
              <span className="px-1.5 py-0.5 rounded-md bg-amber-400/15 border border-amber-400/30 text-[10px] font-bold text-amber-200">
                Qulflangan
              </span>
            </div>
            <p className="text-[11px] text-slate-300/85 truncate mt-0.5">
              Faol sektor emas · Maxsus mavsumiy hodisa uchun ajratilgan
            </p>
          </div>
        </div>
        <div className="text-right shrink-0">
          <div className="font-mono tabular-nums text-base sm:text-lg font-black text-amber-300/90">
            {MONTHLY_WHEEL_LOCKED_JACKPOT.toLocaleString()} EC
          </div>
          <div className="text-[10px] font-semibold text-slate-400">0% faol sektor</div>
        </div>
      </div>

      {/* 3D Segmented Reward Wheel Container */}
      <div className="relative flex flex-col items-center justify-center py-2">
        {/* Top Pointer */}
        <div className="relative z-20 -mb-3 flex flex-col items-center">
          <div className="w-0 h-0 border-l-[12px] border-r-[12px] border-t-[20px] border-l-transparent border-r-transparent border-t-[#00F5A0] drop-shadow-[0_4px_12px_rgba(0,245,160,0.85)]" />
        </div>

        {/* Outer 3D Bezel */}
        <div className="relative w-[248px] h-[248px] sm:w-[272px] sm:h-[272px] rounded-full p-2.5 bg-gradient-to-b from-emerald-400/35 via-[#072B1D] to-[#02110B] border-2 border-[#00F5A0]/55 shadow-[0_0_40px_rgba(0,245,160,0.22),inset_0_2px_12px_rgba(255,255,255,0.16)]">
          {/* Outer Rim LED Dots */}
          {Array.from({ length: 12 }).map((_, dotIdx) => {
            const angle = dotIdx * 30;
            const pos = polarToCartesian(50, 50, 48.2, angle);
            return (
              <span
                key={dotIdx}
                style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full ${
                  dotIdx % 2 === 0 ? 'bg-[#00F5A0] shadow-[0_0_6px_#00F5A0]' : 'bg-amber-300'
                } ${isSpinning ? 'animate-pulse' : 'opacity-80'}`}
              />
            );
          })}

          {/* Rotating SVG Wheel */}
          <div
            style={{
              transform: `rotate(${rotationDeg}deg)`,
              transition: isSpinning
                ? 'transform 4.35s cubic-bezier(0.14, 0.85, 0.22, 1)'
                : 'transform 0.5s ease-out',
            }}
            className="w-full h-full rounded-full overflow-hidden shadow-[inset_0_0_24px_rgba(0,0,0,0.65)] will-change-transform"
          >
            <svg viewBox="0 0 240 240" className="w-full h-full">
              <defs>
                <radialGradient id="wheelSheen" cx="50%" cy="35%" r="65%">
                  <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
                  <stop offset="60%" stopColor="rgba(255,255,255,0.03)" />
                  <stop offset="100%" stopColor="rgba(0,0,0,0.28)" />
                </radialGradient>
              </defs>
              {MONTHLY_WHEEL_SEGMENTS.map((seg, i) => {
                const startAngle = i * SEGMENT_ANGLE;
                const endAngle = startAngle + SEGMENT_ANGLE;
                const midAngle = startAngle + SEGMENT_ANGLE / 2;
                const textPos = polarToCartesian(120, 120, 74, midAngle);
                const isWinner =
                  !isSpinning &&
                  wheelStatus.alreadySpunThisMonth &&
                  wheelStatus.spinRecord?.segmentIndex === seg.index;

                return (
                  <g key={seg.id}>
                    <path
                      d={describeSectorPath(120, 120, 118, startAngle, endAngle)}
                      fill={seg.bgHex}
                      stroke={isWinner ? '#FBBF24' : 'rgba(0,245,160,0.45)'}
                      strokeWidth={isWinner ? '2.5' : '1.4'}
                    />
                    <g transform={`translate(${textPos.x}, ${textPos.y}) rotate(${midAngle})`}>
                      <text
                        x="0"
                        y="-3"
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill={seg.textHex}
                        fontSize="13.5"
                        fontWeight="900"
                        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                      >
                        {seg.label}
                      </text>
                      <text
                        x="0"
                        y="11"
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill={seg.accentHex}
                        fontSize="8.5"
                        fontWeight="800"
                        letterSpacing="0.8"
                      >
                        ECOCOIN
                      </text>
                    </g>
                  </g>
                );
              })}
              <circle cx="120" cy="120" r="118" fill="url(#wheelSheen)" pointerEvents="none" />
            </svg>
          </div>

          {/* Center 3D Hub */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="w-14 h-14 rounded-full bg-gradient-to-b from-[#0C3B28] to-[#03140D] border-2 border-[#00F5A0]/80 shadow-[0_0_20px_rgba(0,245,160,0.45)] flex flex-col items-center justify-center">
              <img
                src={ecoCoinBadgeImg}
                alt=""
                aria-hidden="true"
                className="w-7 h-7 rounded-full object-cover border border-amber-300/70"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Win Result Celebration or Lock Status */}
      {wonResult ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-2xl p-3.5 bg-gradient-to-r from-emerald-500/20 via-teal-500/15 to-amber-500/15 border border-[#00F5A0]/50 space-y-1.5"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-extrabold text-[#00F5A0]">
              <Trophy className="w-4 h-4 text-amber-300 shrink-0" />
              <span>{wheelStatus.monthKey} Oylik Baraban Yutug&apos;i</span>
            </div>
            <span className="font-mono tabular-nums text-base font-black text-amber-300">
              +{wonResult.rewardCoins.toLocaleString()} EC
            </span>
          </div>
          {wonResult.transactionId && (
            <div className="flex items-center justify-between text-[10px] text-emerald-100/75 font-mono">
              <span>Tranzaksiya ID:</span>
              <span className="truncate max-w-[200px] text-emerald-300">{wonResult.transactionId}</span>
            </div>
          )}
        </motion.div>
      ) : (
        <div className="rounded-2xl p-3.5 bg-[#04120C]/85 border border-emerald-500/25 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-200 flex items-center gap-1.5">
              <CalendarClock className="w-4 h-4 text-[#00F5A0]" />
              Oylik baraban shartlari
            </span>
            <span className="font-mono tabular-nums text-[11px] font-bold text-emerald-300">
              {wheelStatus.monthlyActiveDays}/{wheelStatus.requiredDays} kun
            </span>
          </div>

          <div className="w-full h-2 rounded-full bg-[#020A07] overflow-hidden border border-emerald-500/20">
            <div
              style={{ width: `${progressRatio}%` }}
              className="h-full rounded-full bg-gradient-to-r from-[#00F5A0] to-emerald-400 transition-all duration-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div
              className={`rounded-xl px-2.5 py-2 border flex items-center gap-1.5 ${
                wheelStatus.meetsActivityRequirement
                  ? 'bg-emerald-500/12 border-emerald-400/40 text-emerald-200'
                  : 'bg-[#020B07]/70 border-emerald-500/15 text-slate-300'
              }`}
            >
              {wheelStatus.meetsActivityRequirement ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-[#00F5A0] shrink-0" />
              ) : (
                <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              )}
              <span className="truncate">{wheelStatus.requiredDays}+ kun kirish</span>
            </div>

            <div
              className={`rounded-xl px-2.5 py-2 border flex items-center gap-1.5 ${
                wheelStatus.isLastDayOfMonth
                  ? 'bg-emerald-500/12 border-emerald-400/40 text-emerald-200'
                  : 'bg-[#020B07]/70 border-emerald-500/15 text-slate-300'
              }`}
            >
              {wheelStatus.isLastDayOfMonth ? (
                <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              ) : (
                <CalendarClock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              )}
              <span className="truncate">
                {wheelStatus.isLastDayOfMonth
                  ? 'Bugun oy oxiri!'
                  : `Oy oxiriga ${wheelStatus.daysUntilMonthEnd} kun`}
              </span>
            </div>
          </div>

          {wheelStatus.lockReason && (
            <p className="text-[11px] text-emerald-100/80 leading-relaxed">
              {wheelStatus.lockReason}
            </p>
          )}
        </div>
      )}

      {spinError && (
        <div className="rounded-xl px-3 py-2 bg-rose-500/15 border border-rose-400/40 text-xs text-rose-200 font-semibold">
          {spinError}
        </div>
      )}

      {/* Spin Action Button */}
      <button
        type="button"
        disabled={isSpinning || !wheelStatus.canSpinNow}
        onClick={handleSpinClick}
        className={`w-full min-h-[48px] px-5 py-3 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition-all ${
          wheelStatus.canSpinNow && !isSpinning
            ? 'bg-gradient-to-r from-[#00F5A0] via-emerald-400 to-teal-300 text-[#03120C] shadow-lg shadow-emerald-500/30 hover:brightness-105 active:scale-[0.99] cursor-pointer'
            : 'bg-[#071D15] border border-emerald-500/25 text-slate-400 cursor-not-allowed'
        }`}
      >
        {isSpinning ? (
          <>
            <Sparkles className="w-4 h-4 animate-spin" />
            <span>Baraban aylanmoqda...</span>
          </>
        ) : wheelStatus.alreadySpunThisMonth ? (
          <>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Ushbu oyda aylantirildi</span>
          </>
        ) : wheelStatus.canSpinNow ? (
          <>
            <Sparkles className="w-4 h-4" />
            <span>Barabanni aylantirish (1 marta)</span>
          </>
        ) : (
          <>
            <Lock className="w-4 h-4" />
            <span>
              {!wheelStatus.meetsActivityRequirement
                ? `${wheelStatus.requiredDays} kunlik shart bajarilmagan`
                : `Oyning oxirgi kunida ochiladi (${wheelStatus.daysUntilMonthEnd} kun qoldi)`}
            </span>
          </>
        )}
      </button>

      {/* Transparent Server Odds Breakdown */}
      <div className="rounded-xl px-3 py-2.5 bg-[#030F0A]/80 border border-emerald-500/15 space-y-1.5">
        <div className="flex items-center justify-between text-[10px] font-bold text-emerald-200/80 uppercase tracking-wider">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-[#00F5A0]" />
            Server ehtimollik jadvali
          </span>
          <span>1 oy / 1 imkoniyat</span>
        </div>
        <div className="grid grid-cols-3 gap-1.5 text-[10px] font-mono tabular-nums">
          {MONTHLY_WHEEL_SEGMENTS.map((seg) => (
            <div
              key={seg.id}
              className="flex items-center justify-between px-2 py-1 rounded-lg bg-[#061A12] border border-emerald-500/15 text-slate-200"
            >
              <span className="font-bold text-emerald-300">{seg.label}</span>
              <span className="text-slate-400">{seg.probabilityPercent}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
