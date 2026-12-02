import React, { useEffect, useState } from 'react';
import { Trophy, School as SchoolIcon, MapPin, Gift, Lock, Crown, Users, ArrowRight } from 'lucide-react';
import { useEco } from '../../context/EcoContext';
import { StudentRatingEntry, StudentRatingScopePayload, StudentRatingsCabinetResponse } from '../../types/eco';

interface StudentCabinetRatingsPanelProps {
  compact?: boolean;
  onOpenFullRatings?: () => void;
}

export const StudentCabinetRatingsPanel: React.FC<StudentCabinetRatingsPanelProps> = ({
  compact = false,
  onOpenFullRatings,
}) => {
  const { user, fetchStudentRatingsCabinet, liveSyncVersion } = useEco();
  const [data, setData] = useState<StudentRatingsCabinetResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeScope, setActiveScope] = useState<'school' | 'district'>('school');

  useEffect(() => {
    let mounted = true;
    setLoading(prev => prev && !data);
    fetchStudentRatingsCabinet().then(res => {
      if (!mounted) return;
      if (res) setData(res);
      setLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, [fetchStudentRatingsCabinet, liveSyncVersion, user.schoolId, user.district, user.ecoCoins]);

  const school = data?.school;
  const district = data?.district;
  const current: StudentRatingScopePayload | undefined = activeScope === 'school' ? school : district;

  const renderProgressText = (scopeData?: StudentRatingScopePayload) => {
    if (!scopeData) return '—';
    if (scopeData.isLiveActive) {
      return scopeData.myRank ? `#${scopeData.myRank} / ${scopeData.totalParticipants}` : `${scopeData.totalParticipants} ishtirokchi`;
    }
    return `${scopeData.currentMembersCount} / ${scopeData.minMembersThreshold}`;
  };

  const renderRow = (entry: StudentRatingEntry, scopeData: StudentRatingScopePayload, highlightSelfRow = false) => {
    const isTopPrizeZone = scopeData.scope === 'school' ? entry.rank === 1 : entry.rank <= 3;
    const isMe = Boolean(entry.isMe || entry.uid === user.uid);

    return (
      <div
        key={`${entry.uid}_${entry.rank}`}
        className={`py-3 px-4 flex items-center justify-between gap-3 text-xs transition-colors ${
          highlightSelfRow || isMe
            ? 'bg-emerald-500/15'
            : isTopPrizeZone
            ? 'bg-amber-500/[0.06]'
            : ''
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <span
            className={`w-8 text-left font-mono tabular-nums font-bold shrink-0 ${
              entry.rank === 1
                ? 'text-amber-400'
                : entry.rank <= 3 && scopeData.scope === 'district'
                ? 'text-amber-400'
                : isMe
                ? 'text-[#00F5A0]'
                : 'text-emerald-100/65'
            }`}
          >
            #{entry.rank}
          </span>
          <div className="min-w-0">
            <div className="font-bold text-white truncate flex items-center gap-2">
              <span className="truncate">{entry.fullName}</span>
              {isMe && (
                <span className="text-[11px] font-bold text-[#00F5A0] shrink-0">
                  (Sizning o‘rningiz)
                </span>
              )}
              {isTopPrizeZone && (
                <span className="text-[11px] font-semibold text-amber-300 shrink-0">
                  · Sovrinli o‘rin
                </span>
              )}
            </div>
            <div className="text-[11px] text-emerald-100/75 truncate">
              {scopeData.scope === 'district'
                ? `${entry.schoolName || 'Maktab'}${entry.grade ? ` · ${entry.grade}` : ''}`
                : `${entry.grade ? `${entry.grade} · ` : ''}${entry.monthlyActivitiesCount} ta faollik`}
              <span aria-hidden="true"> · </span>
              <span className="font-mono tabular-nums">{entry.totalCoins.toLocaleString()} ECO</span>
            </div>
          </div>
        </div>

        <div className="text-right shrink-0">
          <div className="font-mono tabular-nums font-black text-white">
            {entry.monthlyScore.toLocaleString()} ball
          </div>
          {highlightSelfRow && scopeData.pointsToTop10 ? (
            <div className="text-[11px] font-mono tabular-nums text-amber-300">
              Top-10 gacha +{scopeData.pointsToTop10.toLocaleString()} ball
            </div>
          ) : (
            <div className="text-[11px] font-mono tabular-nums text-emerald-100/65">
              +{entry.monthlyEarnedCoins.toLocaleString()} EC/oy
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <section className="eco-glass-card rounded-3xl overflow-hidden text-white">
      {/* Header & Summary Strip */}
      <div className="p-5 sm:p-6 border-b border-emerald-500/20 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-extrabold text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-400 shrink-0" />
              <span>Jonli Oylik Reytinglarim (Maktab & Tuman)</span>
            </h2>
            <p className="text-xs text-emerald-100/75">
              {current?.periodLabel || 'Joriy oy'} · Top-10 yetakchilar va ularning ortidan sizning aniq o‘rningiz
            </p>
          </div>
          {onOpenFullRatings && (
            <button
              type="button"
              onClick={onOpenFullRatings}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl eco-glass-subtle hover:border-[#00F5A0]/50 text-xs font-semibold text-[#00F5A0] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Barcha reytinglar</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Dual Rank Summary Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => setActiveScope('school')}
            className={`text-left p-4 rounded-2xl border transition-colors cursor-pointer min-h-[76px] ${
              activeScope === 'school'
                ? 'border-[#00F5A0]/60 bg-emerald-500/15'
                : 'eco-glass-subtle hover:border-emerald-500/40'
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-xs text-emerald-100/75">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <SchoolIcon className="w-3.5 h-3.5 text-[#00F5A0]" />
                Maktabdagi o‘rningiz
              </span>
              <span className={school?.isLiveActive ? 'text-[#00F5A0] font-semibold' : 'text-amber-300 font-semibold'}>
                {school?.isLiveActive ? 'Jonli faol' : 'Kutilmoqda'}
              </span>
            </div>
            <div className="mt-1.5 flex items-baseline justify-between gap-2">
              <span className="text-2xl font-black font-mono tabular-nums text-white">
                {renderProgressText(school)}
              </span>
              <span className="text-[11px] text-emerald-100/75 truncate">
                {school?.schoolName || user.schoolName || 'Maktab'}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveScope('district')}
            className={`text-left p-4 rounded-2xl border transition-colors cursor-pointer min-h-[76px] ${
              activeScope === 'district'
                ? 'border-amber-400/60 bg-amber-500/10'
                : 'eco-glass-subtle hover:border-emerald-500/40'
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-xs text-emerald-100/75">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <MapPin className="w-3.5 h-3.5 text-amber-400" />
                Tumandagi o‘rningiz (1 oylik)
              </span>
              <span className={district?.isLiveActive ? 'text-[#00F5A0] font-semibold' : 'text-amber-300 font-semibold'}>
                {district?.isLiveActive ? 'Jonli faol' : 'Kutilmoqda'}
              </span>
            </div>
            <div className="mt-1.5 flex items-baseline justify-between gap-2">
              <span className="text-2xl font-black font-mono tabular-nums text-white">
                {renderProgressText(district)}
              </span>
              <span className="text-[11px] text-emerald-100/75 truncate">
                {district?.district || user.district || 'Tuman'}
              </span>
            </div>
          </button>
        </div>

        {/* Segmented Control */}
        <div className="flex items-center gap-1.5 p-1 eco-glass-subtle rounded-xl w-full sm:w-fit">
          <button
            type="button"
            onClick={() => setActiveScope('school')}
            className={`flex-1 sm:flex-initial min-h-[44px] px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeScope === 'school'
                ? 'eco-btn-neon'
                : 'text-emerald-100/75 hover:text-white'
            }`}
          >
            Maktab Reytingi (Top 10 · 1-o‘ringa sovg‘a)
          </button>
          <button
            type="button"
            onClick={() => setActiveScope('district')}
            className={`flex-1 sm:flex-initial min-h-[44px] px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeScope === 'district'
                ? 'bg-amber-400 text-[#03150D] font-black'
                : 'text-emerald-100/75 hover:text-white'
            }`}
          >
            Tuman Reytingi (Top 10 · 3 ta sovg‘a)
          </button>
        </div>
      </div>

      {/* Body */}
      {loading && !data ? (
        <div className="p-8 text-center text-xs text-emerald-100/75">Reyting ma’lumotlari yuklanmoqda...</div>
      ) : !current ? (
        <div className="p-8 text-center text-xs text-emerald-100/75">
          Reyting ma’lumotlarini ko‘rish uchun profilingizda maktab va tumaningizni belgilang.
        </div>
      ) : !current.isLiveActive ? (
        <div className="p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300">
                <Lock className="w-3.5 h-3.5" />
                <span>
                  {current.scope === 'school'
                    ? 'Maktab reytingi hali ishga tushirilmagan'
                    : 'Tuman oylik reytingi hali ishga tushirilmagan'}
                </span>
              </div>
              <p className="text-xs text-emerald-100/80 leading-relaxed max-w-2xl">
                {current.canActivate
                  ? current.scope === 'school'
                    ? `Minimal ${current.minMembersThreshold} nafar o‘quvchi chegarasiga yetildi. Maktab Sardori boshqaruv panelidan reytingni yoqishi bilan jonli jadval ochiladi.`
                    : `Minimal ${current.minMembersThreshold} nafar ishtirokchi chegarasiga yetildi. Tuman Koordinatori reytingni yoqishi bilan jonli jadval ochiladi.`
                  : current.scope === 'school'
                  ? `Reyting o‘z-o‘zidan yoqilmaydi: maktabingizdan kamida ${current.minMembersThreshold} ta o‘quvchi qo‘shilgandan so‘ng Maktab Sardori jonli reytingni ishga tushiradi.`
                  : `Tuman reytingi tumandan kamida ${current.minMembersThreshold} ta ishtirokchi qatnashgandan keyin Tuman Koordinatori tomonidan ishga tushiriladi.`}
              </p>
            </div>
            <div className="text-left sm:text-right shrink-0">
              <div className="text-xs text-emerald-100/75">Joriy qamrov</div>
              <div className="text-xl font-black font-mono tabular-nums text-white">
                {current.currentMembersCount} / {current.minMembersThreshold}
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-1.5">
            <div className="w-full h-2.5 rounded-full eco-glass-subtle overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#00F5A0] to-[#10B981] transition-all duration-300"
                style={{
                  width: `${Math.min(
                    100,
                    Math.round((current.currentMembersCount / Math.max(1, current.minMembersThreshold)) * 100)
                  )}%`,
                }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-emerald-100/75 font-mono tabular-nums">
              <span>
                <Users className="w-3 h-3 inline mr-1" />
                {current.currentMembersCount} ta qo‘shilgan
              </span>
              <span>
                {current.canActivate
                  ? 'Chegara bajarilgan · Admin yoqishi kutilmoqda'
                  : `Yana ${Math.max(0, current.minMembersThreshold - current.currentMembersCount)} ta kerak`}
              </span>
            </div>
          </div>

          {/* Prize Preview */}
          <div className="pt-4 border-t border-emerald-500/15 space-y-2">
            <div className="text-xs font-bold text-emerald-100 flex items-center gap-1.5">
              <Gift className="w-3.5 h-3.5 text-amber-400" />
              <span>
                {current.scope === 'school'
                  ? 'Reyting yoqilgach 1-o‘ringa beriladigan sovg‘a:'
                  : '1 oylik eng faol TOP-3 o‘quvchilar uchun qimmatbaho sovg‘alar:'}
              </span>
            </div>
            <div className="divide-y divide-emerald-500/15 text-xs">
              {current.prizes.map(p => (
                <div key={p.rank} className="py-2 flex items-center justify-between gap-3">
                  <span className="text-emerald-100/85 font-medium">
                    <span className="font-mono tabular-nums font-bold text-amber-400 mr-2">#{p.rank}</span>
                    {p.title}
                  </span>
                  <span className="font-mono tabular-nums font-bold text-[#00F5A0] shrink-0">
                    +{p.bonusCoins.toLocaleString()} ECO
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div>
          {/* Active Prize Banner Strip */}
          <div className="px-5 py-3 eco-glass-subtle border-x-0 border-t-0 flex flex-col lg:flex-row lg:items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="font-bold text-white inline-flex items-center gap-1.5">
                <Crown className="w-3.5 h-3.5 text-amber-400" />
                {current.scope === 'school' ? '1-o‘rin sovg‘asi:' : '1 oylik TOP-3 sovg‘alar:'}
              </span>
              {current.prizes.map((p, idx) => (
                <span key={p.rank} className="text-emerald-100/80">
                  {idx > 0 && <span className="mr-2 text-emerald-100/40">·</span>}
                  <b className="font-mono tabular-nums text-amber-300">#{p.rank}</b> {p.title}{' '}
                  <span className="font-mono tabular-nums text-[#00F5A0]">(+{p.bonusCoins} ECO)</span>
                </span>
              ))}
            </div>
            <div className="text-[11px] font-mono tabular-nums text-emerald-100/75 shrink-0">
              {current.daysRemainingInMonth > 0
                ? `Oy yakunigacha: ${current.daysRemainingInMonth} kun`
                : 'Bugun oy yakuni'}
            </div>
          </div>

          {/* Top 10 List */}
          {current.top10.length === 0 ? (
            <div className="p-8 text-center text-xs text-emerald-100/75">
              Hali reytingga ball to‘plagan o‘quvchilar mavjud emas. Ilk ekologik harakatni bajaring!
            </div>
          ) : (
            <div className="divide-y divide-emerald-500/15">
              {(compact ? current.top10.slice(0, 10) : current.top10).map(entry => renderRow(entry, current))}

              {/* If caller is ranked below #10, show separator and exact position below Top 10 */}
              {current.myEntry && current.myRank && current.myRank > 10 && (
                <>
                  <div className="py-1.5 px-4 text-center text-xs font-mono text-emerald-100/50 tracking-[0.4em] bg-emerald-950/35">
                    ···
                  </div>
                  {renderRow(current.myEntry, current, true)}
                </>
              )}
            </div>
          )}

          {/* Bottom Personal Position Summary */}
          {current.myEntry && (
            <div className="px-5 py-3 border-t border-emerald-500/15 bg-emerald-950/35 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-emerald-100/80">
                Jami ishtirokchilar: <b className="font-mono tabular-nums text-white">{current.totalParticipants}</b> · Sizning o‘rningiz:{' '}
                <b className="font-mono tabular-nums text-[#00F5A0]">#{current.myRank}</b>
              </span>
              <span className="font-mono tabular-nums font-semibold text-amber-300">
                {current.scope === 'school'
                  ? current.myRank === 1
                    ? 'Siz hozir maktabda 1-o‘rindasiz!'
                    : current.pointsToTop1
                    ? `1-o‘ringacha: +${current.pointsToTop1.toLocaleString()} ball`
                    : ''
                  : current.myRank && current.myRank <= 3
                  ? `Siz hozir TOP-3 sovrinli o‘rindasiz (#${current.myRank})!`
                  : current.pointsToTop3
                  ? `TOP-3 sovrinli zonagacha: +${current.pointsToTop3.toLocaleString()} ball`
                  : ''}
              </span>
            </div>
          )}

          {/* Recent Monthly Winners */}
          {current.recentWinners && current.recentWinners.length > 0 && (
            <div className="px-5 py-3.5 border-t border-emerald-500/15 space-y-2 text-xs">
              <div className="font-bold text-white flex items-center gap-1.5">
                <Gift className="w-3.5 h-3.5 text-amber-400" />
                <span>So‘nggi oy g‘oliblari ({current.recentWinners[0].periodLabel})</span>
              </div>
              <div className="divide-y divide-emerald-500/15">
                {current.recentWinners[0].winners.map(w => (
                  <div key={`${w.uid}_${w.rank}`} className="py-1.5 flex items-center justify-between gap-2">
                    <span className="text-emerald-100/85">
                      <b className="font-mono tabular-nums text-amber-400 mr-1.5">#{w.rank}</b>
                      {w.fullName}
                      {w.schoolName && current.scope === 'district' ? ` · ${w.schoolName}` : ''}
                    </span>
                    <span className="font-mono tabular-nums text-[#00F5A0] font-semibold">
                      +{w.bonusCoins} ECO
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
