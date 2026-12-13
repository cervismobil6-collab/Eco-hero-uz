import React, { useCallback, useEffect, useState } from 'react';
import {
  Trophy,
  Power,
  Gift,
  Users,
  Save,
  Crown,
  CheckCircle2,
  Lock,
  Copy,
} from 'lucide-react';
import { useEco } from '../../context/EcoContext';
import { StudentRatingScopePayload } from '../../types/eco';
import {
  AnimatedMetricNumber,
  Eco3DSurface,
  EcoMetaLine,
  EcoSectionHeader,
} from '../common/Eco3DPrimitives';

interface StudentRatingManagerCardProps {
  mode: 'school' | 'district';
  schoolId?: string;
  schoolName?: string;
  region?: string;
  district?: string;
}

export const StudentRatingManagerCard: React.FC<StudentRatingManagerCardProps> = ({
  mode,
  schoolId,
  schoolName,
  region,
  district,
}) => {
  const {
    user,
    liveSyncVersion,
    fetchStudentRatingsManage,
    updateSchoolStudentRatingConfig,
    updateDistrictStudentRatingConfig,
    awardSchoolTop1Student,
    awardDistrictTop3Students,
    showNotification,
  } = useEco();

  const [payload, setPayload] = useState<StudentRatingScopePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [awarding, setAwarding] = useState(false);
  const [confirmEarlyAward, setConfirmEarlyAward] = useState(false);

  // School editable fields
  const [schoolThreshold, setSchoolThreshold] = useState('50');
  const [schoolPrizeTitle, setSchoolPrizeTitle] = useState("Maktabning Eng Faol O'quvchisi — Qimmatbaho Sovg'a");
  const [schoolBonusCoins, setSchoolBonusCoins] = useState('500');

  // District editable fields
  const [distThreshold, setDistThreshold] = useState('500');
  const [top1Prize, setTop1Prize] = useState("1-o'rin: Smart-soat / Planshet + Oltin Diplom");
  const [top2Prize, setTop2Prize] = useState("2-o'rin: Simsiz Quloqchin + Kumush Diplom");
  const [top3Prize, setTop3Prize] = useState("3-o'rin: Eko-Ryukzak va Kitoblar To'plami");
  const [bonus1, setBonus1] = useState('1500');
  const [bonus2, setBonus2] = useState('1000');
  const [bonus3, setBonus3] = useState('700');

  const syncFormFromPayload = (p: StudentRatingScopePayload) => {
    if (mode === 'school') {
      setSchoolThreshold(String(p.minMembersThreshold || 50));
      setSchoolPrizeTitle(p.prizes[0]?.title || "Maktabning Eng Faol O'quvchisi — Qimmatbaho Sovg'a");
      setSchoolBonusCoins(String(p.prizes[0]?.bonusCoins ?? 500));
    } else {
      setDistThreshold(String(p.minMembersThreshold || 500));
      setTop1Prize(p.prizes[0]?.title || "1-o'rin: Smart-soat / Planshet + Oltin Diplom");
      setTop2Prize(p.prizes[1]?.title || "2-o'rin: Simsiz Quloqchin + Kumush Diplom");
      setTop3Prize(p.prizes[2]?.title || "3-o'rin: Eko-Ryukzak va Kitoblar To'plami");
      setBonus1(String(p.prizes[0]?.bonusCoins ?? 1500));
      setBonus2(String(p.prizes[1]?.bonusCoins ?? 1000));
      setBonus3(String(p.prizes[2]?.bonusCoins ?? 700));
    }
  };

  const loadData = useCallback(async () => {
    setLoading(prev => prev && !payload);
    const res = await fetchStudentRatingsManage({
      schoolId: schoolId || user.schoolId,
      region: region || user.region,
      district: district || user.district,
    });
    const next = mode === 'school' ? res?.school : res?.district;
    if (next) {
      setPayload(next);
      syncFormFromPayload(next);
    }
    setLoading(false);
  }, [fetchStudentRatingsManage, mode, schoolId, region, district, user.schoolId, user.region, user.district]);

  useEffect(() => {
    loadData();
  }, [loadData, liveSyncVersion]);

  const handleToggle = async () => {
    if (!payload) return;
    const targetEnabled = !payload.enabled;
    setToggling(true);
    try {
      if (mode === 'school') {
        const res = await updateSchoolStudentRatingConfig({
          schoolId: payload.schoolId,
          schoolName: payload.schoolName || schoolName,
          enabled: targetEnabled,
        });
        if (res.school) {
          setPayload(res.school);
          syncFormFromPayload(res.school);
        }
      } else {
        const res = await updateDistrictStudentRatingConfig({
          region: payload.region,
          district: payload.district,
          enabled: targetEnabled,
        });
        if (res.district) {
          setPayload(res.district);
          syncFormFromPayload(res.district);
        }
      }
    } finally {
      setToggling(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payload) return;
    setSaving(true);
    try {
      if (mode === 'school') {
        const res = await updateSchoolStudentRatingConfig({
          schoolId: payload.schoolId,
          schoolName: payload.schoolName || schoolName,
          minMembersThreshold: Number(schoolThreshold) || 50,
          monthlyPrizeTitle: schoolPrizeTitle.trim(),
          bonusCoins: Number(schoolBonusCoins) || 0,
        });
        if (res.school) {
          setPayload(res.school);
          syncFormFromPayload(res.school);
        }
      } else {
        const res = await updateDistrictStudentRatingConfig({
          region: payload.region,
          district: payload.district,
          minMembersThreshold: Number(distThreshold) || 500,
          top1Prize: top1Prize.trim(),
          top2Prize: top2Prize.trim(),
          top3Prize: top3Prize.trim(),
          bonuses: [Number(bonus1) || 0, Number(bonus2) || 0, Number(bonus3) || 0],
        });
        if (res.district) {
          setPayload(res.district);
          syncFormFromPayload(res.district);
        }
      }
    } finally {
      setSaving(false);
    }
  };

  const executeAward = async () => {
    if (!payload) return;
    setAwarding(true);
    setConfirmEarlyAward(false);
    try {
      if (mode === 'school') {
        const res = await awardSchoolTop1Student({
          schoolId: payload.schoolId,
          schoolName: payload.schoolName,
        });
        if (res.school) setPayload(res.school);
      } else {
        const res = await awardDistrictTop3Students({
          region: payload.region,
          district: payload.district,
        });
        if (res.district) setPayload(res.district);
      }
    } finally {
      setAwarding(false);
    }
  };

  const handleAwardClick = () => {
    if (!payload) return;
    if (!payload.isLastDayOfMonth && !confirmEarlyAward) {
      setConfirmEarlyAward(true);
      return;
    }
    executeAward();
  };

  const previewRows = payload?.previewTop10 || payload?.top10 || [];
  const pct = payload
    ? Math.min(100, Math.round((payload.currentMembersCount / Math.max(1, payload.minMembersThreshold)) * 100))
    : 0;

  return (
    <Eco3DSurface variant="panel" className="p-4 sm:p-5 rounded-3xl space-y-4">
      {/* Header + Activation Toggle */}
      <EcoSectionHeader
        eyebrow={mode === 'school' ? 'Maktab Ichki Musobaqasi' : 'Tuman Oylik Chempionati'}
        title={
          mode === 'school'
            ? "Maktab O'quvchilari Reytingini Boshqarish (1-O'ringa Sovg'a)"
            : "Tuman O'quvchilari Oylik Reytingi (TOP-3 Qimmatbaho Sovg'alar)"
        }
        subtitle={
          mode === 'school'
            ? "Kamida 50 ta o'quvchi qo'shilgach Maktab Sardori yoqadi va eng faol 1-o'quvchi taqdirlanadi."
            : "1 oy davomida tumandagi eng faol 3 ta o'quvchiga qimmatbaho sovg'alar beriladi (500+ a'zo)."
        }
        icon={<Trophy className="w-5 h-5" />}
        action={
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={toggling || !payload || (!payload.enabled && !payload.canActivate)}
              onClick={handleToggle}
              className={`min-h-[44px] px-4 py-2 rounded-xl eco-pressable text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                payload?.isLiveActive
                  ? 'bg-emerald-500/25 hover:bg-emerald-500/35 text-[#00F5A0] border border-[#00F5A0]/40'
                  : payload?.canActivate
                  ? 'eco-btn-neon'
                  : 'eco-well text-emerald-100/60'
              }`}
            >
              {payload?.isLiveActive || payload?.canActivate ? (
                <Power className="w-4 h-4" />
              ) : (
                <Lock className="w-4 h-4" />
              )}
              <span className="tabular-nums">
                {toggling
                  ? 'Saqlanmoqda...'
                  : payload?.enabled
                  ? 'Reyting Yoqilgan (O‘chirish)'
                  : payload?.canActivate
                  ? 'Reytingni Jonli Yoqish'
                  : `Yoqish (${payload?.currentMembersCount ?? 0} / ${payload?.minMembersThreshold ?? (mode === 'school' ? 50 : 500)})`}
              </span>
            </button>

            <button
              type="button"
              disabled={
                awarding ||
                !payload?.isLiveActive ||
                Boolean(payload?.alreadyAwardedThisMonth) ||
                previewRows.length === 0
              }
              onClick={handleAwardClick}
              className="min-h-[44px] px-4 py-2 rounded-xl eco-pressable bg-amber-400 hover:bg-amber-300 disabled:opacity-50 disabled:cursor-not-allowed text-[#03150D] text-xs font-black border-b-2 border-amber-600 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Gift className="w-4 h-4" />
              <span>
                {awarding
                  ? 'Yuborilmoqda...'
                  : payload?.alreadyAwardedThisMonth
                  ? 'Bu oy taqdirlangan'
                  : mode === 'school'
                  ? "1-O'rinni Taqdirlash"
                  : 'TOP-3 O‘quvchini Taqdirlash'}
              </span>
            </button>
          </div>
        }
      />

      {/* Early Award Inline Confirmation (No window.confirm) */}
      {confirmEarlyAward && payload && (
        <div className="p-3.5 rounded-2xl bg-amber-500/15 border border-amber-400/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="text-emerald-50">
            Oy yakuniga hali <b className="font-mono tabular-nums text-amber-300">{payload.daysRemainingInMonth}</b> kun qoldi ({payload.lastDayDateLabel}).{' '}
            Hozirgi yetakchilarni <b className="text-white">{payload.periodLabel}</b> oyi g‘oliblari sifatida tasdiqlaysizmi?
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setConfirmEarlyAward(false)}
              className="min-h-[44px] px-3 py-1.5 rounded-xl eco-well eco-pressable text-emerald-100 font-semibold cursor-pointer"
            >
              Bekor qilish
            </button>
            <button
              type="button"
              onClick={executeAward}
              className="min-h-[44px] px-3.5 py-1.5 rounded-xl eco-pressable bg-amber-400 hover:bg-amber-300 text-[#03150D] font-black cursor-pointer"
            >
              Ha, Taqdirlash
            </button>
          </div>
        </div>
      )}

      {loading && !payload ? (
        <div className="py-8 text-center text-xs text-emerald-100/70">Ma’lumotlar yuklanmoqda...</div>
      ) : payload ? (
        <>
          {/* Threshold Progress Strip */}
          <div className="p-4 rounded-2xl eco-well space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-emerald-100 inline-flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#00F5A0]" />
                {mode === 'school'
                  ? `Maktab o‘quvchilari qamrovi (${payload.schoolName})`
                  : `${payload.district} ishtirokchilari qamrovi`}
              </span>
              <span className="font-mono tabular-nums font-black text-white">
                <AnimatedMetricNumber value={payload.currentMembersCount} /> / {payload.minMembersThreshold.toLocaleString()} ({pct}%)
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-[#03150D] border border-emerald-500/20 overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  payload.isLiveActive
                    ? 'bg-[#00F5A0]'
                    : payload.canActivate
                    ? 'bg-sky-400'
                    : 'bg-amber-400'
                }`}
                style={{ width: `${pct}%` }}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-emerald-100/70">
              <span>
                Holat:{' '}
                <b className={payload.isLiveActive ? 'text-[#00F5A0]' : 'text-amber-300'}>
                  {payload.isLiveActive
                    ? "Jonli ishlamoqda (o'quvchilar kabinetida ko'rinadi)"
                    : payload.canActivate
                    ? "Chegara bajarildi · Yuqoridagi tugma bilan yoqing"
                    : `Hali faol emas · Yana ${Math.max(0, payload.minMembersThreshold - payload.currentMembersCount)} ta a'zo kerak`}
                </b>
              </span>
              <EcoMetaLine items={[payload.periodLabel, `Oy oxirigacha ${payload.daysRemainingInMonth} kun`]} />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Prize & Threshold Configuration Form */}
            <form onSubmit={handleSaveSettings} className="lg:col-span-5 p-4 rounded-2xl eco-well space-y-3 text-xs">
              <div className="font-bold text-white">
                {mode === 'school' ? "Maktab sovg'asi va chegara sozlamalari" : "Tuman TOP-3 sovg'alari va chegara"}
              </div>

              {mode === 'school' ? (
                <>
                  <div>
                    <label className="block text-[11px] font-semibold text-emerald-100/80 mb-1">
                      1-o‘ringa beriladigan sovg‘a nomi
                    </label>
                    <input
                      type="text"
                      value={schoolPrizeTitle}
                      onChange={e => setSchoolPrizeTitle(e.target.value)}
                      className="w-full min-h-[42px] px-3 py-2 rounded-xl eco-glass-input outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold text-emerald-100/80 mb-1">
                        Bonus EcoCoin
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={schoolBonusCoins}
                        onChange={e => setSchoolBonusCoins(e.target.value)}
                        className="w-full min-h-[42px] px-3 py-2 rounded-xl eco-glass-input font-mono tabular-nums outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-emerald-100/80 mb-1">
                        Ishga tushish chegarasi
                      </label>
                      <input
                        type="number"
                        min={user.role === 'super_admin' ? 1 : 10}
                        value={schoolThreshold}
                        onChange={e => setSchoolThreshold(e.target.value)}
                        className="w-full min-h-[42px] px-3 py-2 rounded-xl eco-glass-input font-mono tabular-nums outline-none"
                      />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-2">
                    <div className="grid grid-cols-3 gap-2">
                      <div className="col-span-2">
                        <label className="block text-[11px] font-semibold text-emerald-100/80 mb-1">1-o‘rin sovg‘asi</label>
                        <input
                          type="text"
                          value={top1Prize}
                          onChange={e => setTop1Prize(e.target.value)}
                          className="w-full min-h-[42px] px-3 py-2 rounded-xl eco-glass-input outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-emerald-100/80 mb-1">Bonus ECO</label>
                        <input
                          type="number"
                          min={0}
                          value={bonus1}
                          onChange={e => setBonus1(e.target.value)}
                          className="w-full min-h-[42px] px-3 py-2 rounded-xl eco-glass-input font-mono tabular-nums outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div className="col-span-2">
                        <label className="block text-[11px] font-semibold text-emerald-100/80 mb-1">2-o‘rin sovg‘asi</label>
                        <input
                          type="text"
                          value={top2Prize}
                          onChange={e => setTop2Prize(e.target.value)}
                          className="w-full min-h-[42px] px-3 py-2 rounded-xl eco-glass-input outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-emerald-100/80 mb-1">Bonus ECO</label>
                        <input
                          type="number"
                          min={0}
                          value={bonus2}
                          onChange={e => setBonus2(e.target.value)}
                          className="w-full min-h-[42px] px-3 py-2 rounded-xl eco-glass-input font-mono tabular-nums outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div className="col-span-2">
                        <label className="block text-[11px] font-semibold text-emerald-100/80 mb-1">3-o‘rin sovg‘asi</label>
                        <input
                          type="text"
                          value={top3Prize}
                          onChange={e => setTop3Prize(e.target.value)}
                          className="w-full min-h-[42px] px-3 py-2 rounded-xl eco-glass-input outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-emerald-100/80 mb-1">Bonus ECO</label>
                        <input
                          type="number"
                          min={0}
                          value={bonus3}
                          onChange={e => setBonus3(e.target.value)}
                          className="w-full min-h-[42px] px-3 py-2 rounded-xl eco-glass-input font-mono tabular-nums outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-emerald-100/80 mb-1">
                        Ishga tushish chegarasi (default 500)
                      </label>
                      <input
                        type="number"
                        min={user.role === 'super_admin' ? 1 : 100}
                        value={distThreshold}
                        onChange={e => setDistThreshold(e.target.value)}
                        className="w-full min-h-[42px] px-3 py-2 rounded-xl eco-glass-input font-mono tabular-nums outline-none"
                      />
                    </div>
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={saving}
                className="w-full min-h-[44px] py-2.5 rounded-xl eco-btn-neon eco-pressable text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? 'Saqlanmoqda...' : 'Sozlamalarni Saqlash'}</span>
              </button>
            </form>

            {/* Live Top 10 Preview */}
            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <Crown className="w-3.5 h-3.5 text-amber-400" />
                  <span>
                    {payload.isLiveActive ? 'Jonli TOP-10 O‘quvchilar' : 'Nomzod TOP-10 O‘quvchilar (Oldindan ko‘rish)'}
                  </span>
                </span>
                <span className="font-mono tabular-nums text-[11px] text-emerald-100/70">
                  Jami: <AnimatedMetricNumber value={payload.totalParticipants} suffix=" o‘quvchi" />
                </span>
              </div>

              {previewRows.length === 0 ? (
                <div className="py-10 text-center text-xs text-emerald-100/65 eco-well border border-dashed border-emerald-500/25 rounded-2xl">
                  Hozircha bu hududda ro‘yxatdan o‘tgan o‘quvchilar yo‘q.
                </div>
              ) : (
                <div className="eco-well rounded-2xl divide-y divide-emerald-500/15 max-h-[340px] overflow-y-auto">
                  {previewRows.map(st => {
                    const isWinnerZone = mode === 'school' ? st.rank === 1 : st.rank <= 3;
                    return (
                      <div
                        key={st.uid}
                        className={`py-2.5 px-3.5 flex items-center justify-between gap-3 text-xs ${
                          isWinnerZone ? 'bg-amber-400/[0.08]' : ''
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`w-7 font-mono tabular-nums font-black shrink-0 ${
                              isWinnerZone ? 'text-amber-300' : 'text-emerald-100/55'
                            }`}
                          >
                            #{st.rank}
                          </span>
                          <div className="min-w-0">
                            <div className="font-bold text-white truncate">{st.fullName}</div>
                            <EcoMetaLine
                              items={[
                                mode === 'district' ? st.schoolName || 'Maktab' : null,
                                st.grade || "O'quvchi",
                                `${st.monthlyActivitiesCount} faollik`,
                              ]}
                            />
                          </div>
                        </div>
                        <div className="text-right font-mono tabular-nums shrink-0">
                          <div className="font-black text-[#00F5A0]">{st.monthlyScore.toLocaleString()} ball</div>
                          <div className="text-[10px] text-emerald-100/60">{st.totalCoins.toLocaleString()} ECO</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Recent Winners History */}
              {payload.recentWinners && payload.recentWinners.length > 0 && (
                <div className="p-3.5 rounded-2xl eco-well border border-emerald-500/25 space-y-2 text-xs">
                  <div className="font-bold text-[#00F5A0] flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Taqdirlangan g‘oliblar ({payload.recentWinners[0].periodLabel})</span>
                  </div>
                  <div className="space-y-1.5">
                    {payload.recentWinners[0].winners.map(w => (
                      <div key={`${w.uid}_${w.rank}`} className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-medium text-emerald-50">
                          <b className="font-mono tabular-nums text-amber-300 mr-1.5">#{w.rank}</b>
                          {w.fullName}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(w.promoCode).catch(() => {});
                              showNotification(`Promokod nusxalandi: ${w.promoCode}`, 'success');
                            }}
                            className="px-2 py-0.5 rounded bg-amber-400/15 border border-amber-400/30 text-amber-300 font-mono text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <span>{w.promoCode}</span>
                            <Copy className="w-2.5 h-2.5" />
                          </button>
                          <span className="font-mono tabular-nums text-[#00F5A0] font-bold">+{w.bonusCoins} ECO</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      ) : null}
    </Eco3DSurface>
  );
};

