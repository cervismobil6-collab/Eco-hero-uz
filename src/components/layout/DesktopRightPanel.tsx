import React from 'react';
import { Activity, ArrowRight, Flame, ShieldAlert, Sparkles, Target, Trophy } from 'lucide-react';
import { useEco } from '../../context/EcoContext';
import { computeUserStreakState } from '../../utils/streak';
import ecoCoinBadgeImg from '../../assets/images/eco_coin_3d_badge_1796305334814.webp';

export const DesktopRightPanel: React.FC = () => {
  const {
    user,
    setActiveTab,
    ecoMissions,
    schools,
    serverDateKey,
    openDailyStreakModal,
    triggerHaptic,
  } = useEco();

  const streakState = computeUserStreakState(
    {
      lastStreakClaimDate: user.lastStreakClaimDate,
      storedStreakDays: user.streakDays ?? user.activityStats?.streakDays ?? 0,
    },
    serverDateKey
  );

  const topMissions = ecoMissions
    .filter(m => m.status === 'active' && m.type !== 'quiz')
    .slice(0, 3);
  const topSchools = [...schools]
    .sort((a, b) => Number(b.totalCoins || 0) - Number(a.totalCoins || 0))
    .slice(0, 3);

  const go = (tab: string) => {
    triggerHaptic('light');
    setActiveTab(tab);
  };

  return (
    <aside
      aria-label="Tezkor ma'lumot paneli"
      className="hidden 2xl:flex min-[1920px]:hidden flex-col gap-3 w-[276px] shrink-0 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto scrollbar-hide py-3 pr-4"
    >
      {/* Streak & Wallet Summary Card */}
      <div className="eco-glass-panel rounded-2xl p-3.5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <img
              src={ecoCoinBadgeImg}
              alt="EcoCoin"
              className="w-7 h-7 rounded-full object-cover border border-[#FFD166]/70 shrink-0"
            />
            <div className="min-w-0">
              <div className="text-[10.5px] font-semibold text-[#D5C9BC]">Balans</div>
              <div className="font-mono text-sm font-black text-[#FFD166] tabular-nums truncate">
                {Number(user.ecoCoins || 0).toLocaleString()} EC
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={openDailyStreakModal}
            className="tv-focus px-2.5 py-1.5 rounded-xl bg-[#B84233]/85 hover:bg-[#B84233] border border-[#E06A59]/55 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
          >
            <Flame className="w-3.5 h-3.5 text-[#FFD166] fill-[#FFD166]" />
            <span className="tabular-nums">{streakState.currentStreakDays} kun</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => go('report')}
            className="tv-focus px-2.5 py-2 rounded-xl eco-btn-crimson text-[11px] inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Xabar berish</span>
          </button>
          <button
            type="button"
            onClick={() => go('monitoring')}
            className="tv-focus px-2.5 py-2 rounded-xl eco-btn-blue text-[11px] inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            <Activity className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Monitoring</span>
          </button>
        </div>
      </div>

      {/* Quick Missions */}
      {topMissions.length > 0 && (
        <div className="eco-glass-card rounded-2xl p-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-white">
              <Target className="w-3.5 h-3.5 text-[#6EE7B7]" />
              <span>Faol missiyalar</span>
            </span>
            <button
              type="button"
              onClick={() => go('missions')}
              className="tv-focus text-[11px] font-bold text-[#6EE7B7] hover:underline cursor-pointer inline-flex items-center gap-0.5"
            >
              <span>Barchasi</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="space-y-1.5">
            {topMissions.map(m => (
              <button
                key={m.id}
                type="button"
                onClick={() => go('missions')}
                className="tv-focus w-full text-left eco-well rounded-xl px-2.5 py-2 hover:border-[#6EE7B7]/45 transition-colors cursor-pointer"
              >
                <div className="text-[11.5px] font-bold text-white line-clamp-1">{m.title}</div>
                <div className="text-[10px] font-mono font-bold text-[#FFD166] mt-0.5 tabular-nums">
                  +{m.rewardCoins} EC
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Top Schools Mini List */}
      {topSchools.length > 0 && (
        <div className="eco-surface-charcoal rounded-2xl p-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-white">
              <Trophy className="w-3.5 h-3.5 text-[#FFD166]" />
              <span>Top maktablar</span>
            </span>
            <button
              type="button"
              onClick={() => go('rating')}
              className="tv-focus text-[11px] font-bold text-[#FFD166] hover:underline cursor-pointer"
            >
              Reyting
            </button>
          </div>
          <div className="space-y-1.5">
            {topSchools.map((sc, i) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => go('rating')}
                className="tv-focus w-full flex items-center justify-between gap-2 rounded-xl bg-white/5 hover:bg-white/10 px-2.5 py-1.5 text-left cursor-pointer transition-colors"
              >
                <span className="text-[11px] font-semibold text-white truncate">
                  {i + 1}. {sc.name}
                </span>
                <span className="text-[10.5px] font-mono font-bold text-[#6EE7B7] tabular-nums shrink-0">
                  {Number(sc.totalCoins || 0).toLocaleString()}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Quick Eco AI Jump */}
      <button
        type="button"
        onClick={() => go('ai')}
        className="tv-focus w-full eco-surface-green rounded-2xl p-3 text-left flex items-center justify-between gap-2 cursor-pointer hover:brightness-105 transition-all"
      >
        <div className="min-w-0">
          <div className="text-xs font-extrabold text-white flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#FFD166]" />
            <span>Eco AI Yordamchi</span>
          </div>
          <div className="text-[10.5px] text-white/80 truncate mt-0.5">
            Savol bering yoki tahlil qiling
          </div>
        </div>
        <ArrowRight className="w-4 h-4 text-white shrink-0" />
      </button>
    </aside>
  );
};
