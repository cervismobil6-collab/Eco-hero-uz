import React, { useEffect, useState } from 'react';
import { Trophy, School as SchoolIcon, MapPin, Gift, Lock, Crown, Users, ArrowRight } from 'lucide-react';
import { useEco } from '../../context/EcoContext';
import { StudentRatingEntry, StudentRatingScopePayload, StudentRatingsCabinetResponse } from '../../types/eco';
import { Eco3DSurface, EcoMetaLine, EcoSectionHeader } from '../common/Eco3DPrimitives';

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
            ? 'bg-[#EAF3EC]'
            : isTopPrizeZone
            ? 'bg-[#FAF3E3]'
            : ''
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <span
            className={`w-8 text-left font-mono tabular-nums font-bold shrink-0 ${
              entry.rank === 1
                ? 'text-[#D6A83E]'
                : entry.rank <= 3 && scopeData.scope === 'district'
                ? 'text-[#8B6545]'
                : isMe
                ? 'text-[#3F7950]'
                : 'text-[#73776C]'
            }`}
          >
            #{entry.rank}
          </span>
          <div className="min-w-0">
            <div className="font-bold text-[#26352A] truncate flex items-center gap-2">
              <span className="truncate">{entry.fullName}</span>
              {isMe && (
                <span className="text-[11px] font-bold text-[#3F7950] shrink-0">
                  (Sizning o‘rningiz)
                </span>
              )}
              {isTopPrizeZone && (
                <span className="text-[11px] font-semibold text-[#8B6545] shrink-0">
                  · Sovrinli o‘rin
                </span>
              )}
            </div>
            <div className="text-[11px] text-[#73776C] truncate">
              {scopeData.scope === 'district'
                ? `${entry.schoolName || 'Maktab'}${entry.grade ? ` · ${entry.grade}` : ''}`
                : `${entry.grade ? `${entry.grade} · ` : ''}${entry.monthlyActivitiesCount} ta faollik`}
              <span aria-hidden="true"> · </span>
              <span className="font-mono tabular-nums">{entry.totalCoins.toLocaleString()} ECO</span>
            </div>
          </div>
        </div>

        <div className="text-right shrink-0">
          <div className="font-mono tabular-nums font-black text-[#26352A]">
            {entry.monthlyScore.toLocaleString()} ball
          </div>
          {highlightSelfRow && scopeData.pointsToTop10 ? (
            <div className="text-[11px] font-mono tabular-nums text-[#8B6545]">
              Top-10 gacha +{scopeData.pointsToTop10.toLocaleString()} ball
            </div>
          ) : (
            <div className="text-[11px] font-mono tabular-nums text-[#3F7950]">
              +{entry.monthlyEarnedCoins.toLocaleString()} EC/oy
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <Eco3DSurface variant="card" className="rounded-3xl overflow-hidden text-[#1C1917]">
      {/* Header & Summary Strip — Charcoal Header */}
      <div className="p-5 sm:p-6 bg-[#1E1916] text-white border-b border-[#8B5A3C]/35 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#B84233] text-[#FFD166] flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] font-black uppercase tracking-wider text-[#6EE7B7]">
                {current?.periodLabel || 'Joriy oy'}
              </div>
              <h3 className="font-display text-base sm:text-lg font-black text-white">
                Jonli Oylik Reytinglarim (Maktab & Tuman)
              </h3>
              <p className="text-xs text-[#D5C8BA]">
                Top-10 yetakchilar va ularning ortidan sizning aniq o'rningiz
              </p>
            </div>
          </div>
          {onOpenFullRatings && (
            <button
              type="button"
              onClick={onOpenFullRatings}
              className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl eco-btn-brown text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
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
            className={`text-left p-4 rounded-2xl border transition-all cursor-pointer min-h-[76px] eco-pressable ${
              activeScope === 'school'
                ? 'bg-[#2D6A42] border-[#6EE7B7]/45 text-white shadow-lg'
                : 'bg-white/8 border-white/15 text-white hover:bg-white/12'
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-xs text-[#D8F3E1]">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <SchoolIcon className="w-3.5 h-3.5 text-[#6EE7B7]" />
                Maktabdagi o‘rningiz
              </span>
              <span className={school?.isLiveActive ? 'text-[#6EE7B7] font-semibold' : 'text-[#FFD166] font-semibold'}>
                {school?.isLiveActive ? 'Jonli faol' : 'Kutilmoqda'}
              </span>
            </div>
            <div className="mt-1.5 flex items-baseline justify-between gap-2">
              <span className="text-2xl font-black font-mono tabular-nums text-white">
                {renderProgressText(school)}
              </span>
              <span className="text-[11px] text-[#D8F3E1] truncate">
                {school?.schoolName || user.schoolName || 'Maktab'}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveScope('district')}
            className={`text-left p-4 rounded-2xl border transition-all cursor-pointer min-h-[76px] eco-pressable ${
              activeScope === 'district'
                ? 'bg-[#6D442B] border-[#FFD166]/45 text-white shadow-lg'
                : 'bg-white/8 border-white/15 text-white hover:bg-white/12'
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-xs text-[#EFE5DA]">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <MapPin className="w-3.5 h-3.5 text-[#FFD166]" />
                Tumandagi o‘rningiz (1 oylik)
              </span>
              <span className={district?.isLiveActive ? 'text-[#6EE7B7] font-semibold' : 'text-[#FFD166] font-semibold'}>
                {district?.isLiveActive ? 'Jonli faol' : 'Kutilmoqda'}
              </span>
            </div>
            <div className="mt-1.5 flex items-baseline justify-between gap-2">
              <span className="text-2xl font-black font-mono tabular-nums text-white">
                {renderProgressText(district)}
              </span>
              <span className="text-[11px] text-[#EFE5DA] truncate">
                {district?.district || user.district || 'Tuman'}
              </span>
            </div>
          </button>
        </div>

        {/* Segmented Control */}
        <div className="flex items-center gap-1.5 p-1 bg-[#14110F]/75 border border-[#8B5A3C]/35 rounded-xl w-full sm:w-fit">
          <button
            type="button"
            onClick={() => setActiveScope('school')}
            className={`flex-1 sm:flex-initial min-h-[42px] px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeScope === 'school'
                ? 'eco-btn-neon'
                : 'text-[#D5C8BA] hover:text-white'
            }`}
          >
            Maktab Reytingi (Top 10 · 1-o‘ringa sovg‘a)
          </button>
          <button
            type="button"
            onClick={() => setActiveScope('district')}
            className={`flex-1 sm:flex-initial min-h-[44px] px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeScope === 'district'
                ? 'eco-btn-crimson'
                : 'text-[#D5C8BA] hover:text-white'
            }`}
          >
            Tuman Reytingi (Top 10 · 3 ta sovg‘a)
          </button>
        </div>
      </div>

      {/* Body */}
      {loading && !data ? (
        <div className="p-8 text-center text-xs text-[#73776C]">Reyting ma’lumotlari yuklanmoqda...</div>
      ) : !current ? (
        <div className="p-8 text-center text-xs text-[#73776C]">
          Reyting ma’lumotlarini ko‘rish uchun profilingizda maktab va tumaningizni belgilang.
        </div>
      ) : !current.isLiveActive ? (
        <div className="p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8B6545]">
                <Lock className="w-3.5 h-3.5 text-[#D6A83E]" />
                <span>
                  {current.scope === 'school'
                    ? 'Maktab reytingi hali ishga tushirilmagan'
                    : 'Tuman oylik reytingi hali ishga tushirilmagan'}
                </span>
              </div>
              <p className="text-xs text-[#73776C] leading-relaxed max-w-2xl">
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
              <div className="text-xs text-[#73776C]">Joriy qamrov</div>
              <div className="text-xl font-black font-mono tabular-nums text-[#26352A]">
                {current.currentMembersCount} / {current.minMembersThreshold}
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-1.5">
            <div className="w-full h-2.5 rounded-full bg-[#E8DCC5] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#3F7950] to-[#69A96B] transition-all duration-300"
                style={{
                  width: `${Math.min(
                    100,
                    Math.round((current.currentMembersCount / Math.max(1, current.minMembersThreshold)) * 100)
                  )}%`,
                }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#73776C] font-mono tabular-nums">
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
          <div className="pt-4 border-t border-[#8B6545]/15 space-y-2">
            <div className="text-xs font-bold text-[#26352A] flex items-center gap-1.5">
              <Gift className="w-3.5 h-3.5 text-[#D6A83E]" />
              <span>
                {current.scope === 'school'
                  ? 'Reyting yoqilgach 1-o‘ringa beriladigan sovg‘a:'
                  : '1 oylik eng faol TOP-3 o‘quvchilar uchun qimmatbaho sovg‘alar:'}
              </span>
            </div>
            <div className="divide-y divide-[#8B6545]/15 text-xs">
              {current.prizes.map(p => (
                <div key={p.rank} className="py-2 flex items-center justify-between gap-3">
                  <span className="text-[#26352A] font-medium">
                    <span className="font-mono tabular-nums font-bold text-[#D6A83E] mr-2">#{p.rank}</span>
                    {p.title}
                  </span>
                  <span className="font-mono tabular-nums font-bold text-[#3F7950] shrink-0">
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
          <div className="px-5 py-3 eco-well rounded-none border-x-0 border-t-0 flex flex-col lg:flex-row lg:items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="font-bold text-[#26352A] inline-flex items-center gap-1.5">
                <Crown className="w-3.5 h-3.5 text-[#D6A83E]" />
                {current.scope === 'school' ? '1-o‘rin sovg‘asi:' : '1 oylik TOP-3 sovg‘alar:'}
              </span>
              {current.prizes.map((p, idx) => (
                <span key={p.rank} className="text-[#73776C]">
                  {idx > 0 && <span className="mr-2 text-[#8B6545]/40">·</span>}
                  <b className="font-mono tabular-nums text-[#8B6545]">#{p.rank}</b> {p.title}{' '}
                  <span className="font-mono tabular-nums text-[#3F7950] font-semibold">(+{p.bonusCoins} ECO)</span>
                </span>
              ))}
            </div>
            <div className="text-[11px] font-mono tabular-nums text-[#73776C] shrink-0">
              {current.daysRemainingInMonth > 0
                ? `Oy yakunigacha: ${current.daysRemainingInMonth} kun`
                : 'Bugun oy yakuni'}
            </div>
          </div>

          {/* Top 10 List */}
          {current.top10.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#73776C]">
              Hali reytingga ball to‘plagan o‘quvchilar mavjud emas. Ilk ekologik harakatni bajaring!
            </div>
          ) : (
            <div className="divide-y divide-[#8B6545]/15">
              {(compact ? current.top10.slice(0, 10) : current.top10).map(entry => renderRow(entry, current))}

              {/* If caller is ranked below #10, show separator and exact position below Top 10 */}
              {current.myEntry && current.myRank && current.myRank > 10 && (
                <>
                  <div className="py-1.5 px-4 text-center text-xs font-mono text-[#73776C] tracking-[0.4em] bg-[#E8DCC5]/55">
                    ···
                  </div>
                  {renderRow(current.myEntry, current, true)}
                </>
              )}
            </div>
          )}

          {/* Bottom Personal Position Summary */}
          {current.myEntry && (
            <div className="px-5 py-3 border-t border-[#8B6545]/15 eco-well rounded-none flex flex-wrap items-center justify-between gap-2 text-xs">
              <EcoMetaLine
                items={[
                  `Jami ishtirokchilar: ${current.totalParticipants}`,
                  `Sizning o'rningiz: #${current.myRank}`,
                ]}
                className="text-[#26352A] font-semibold"
              />
              <span className="font-mono tabular-nums font-semibold text-[#8B6545]">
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
            <div className="px-5 py-3.5 border-t border-[#8B6545]/15 space-y-2 text-xs">
              <div className="font-bold text-[#26352A] flex items-center gap-1.5">
                <Gift className="w-3.5 h-3.5 text-[#D6A83E]" />
                <span>So‘nggi oy g‘oliblari ({current.recentWinners[0].periodLabel})</span>
              </div>
              <div className="divide-y divide-[#8B6545]/15">
                {current.recentWinners[0].winners.map(w => (
                  <div key={`${w.uid}_${w.rank}`} className="py-1.5 flex items-center justify-between gap-2">
                    <span className="text-[#26352A]">
                      <b className="font-mono tabular-nums text-[#8B6545] mr-1.5">#{w.rank}</b>
                      {w.fullName}
                      {w.schoolName && current.scope === 'district' ? ` · ${w.schoolName}` : ''}
                    </span>
                    <span className="font-mono tabular-nums text-[#3F7950] font-semibold">
                      +{w.bonusCoins} ECO
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </Eco3DSurface>
  );
};
