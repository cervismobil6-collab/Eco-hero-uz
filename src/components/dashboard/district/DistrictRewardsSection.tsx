import React, { useState } from 'react';
import { Gift, Calendar, Trophy, Copy, Check, QrCode, Sparkles } from 'lucide-react';
import { DistrictLeaderboardDetailsResponse, MonthlyAwardRecord } from '../../../types/eco';
import { useEco } from '../../../context/EcoContext';
import { VoucherVerifierPanel } from '../../shop/VoucherVerifierPanel';
import { StudentRatingManagerCard } from '../StudentRatingManagerCard';
import { Eco3DSurface, EcoSectionHeader } from '../../common/Eco3DPrimitives';

interface DistrictRewardsSectionProps {
  region: string;
  district: string;
  districtDetails: DistrictLeaderboardDetailsResponse | null;
  awardHistory: MonthlyAwardRecord[];
  onRefresh: () => Promise<void>;
}

export const DistrictRewardsSection: React.FC<DistrictRewardsSectionProps> = ({
  region,
  district,
  districtDetails,
  awardHistory,
  onRefresh,
}) => {
  const { awardMonthlyTop3, showNotification } = useEco();
  const [awarding, setAwarding] = useState(false);
  const [confirmEarly, setConfirmEarly] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const handleAwardTop3 = async () => {
    setAwarding(true);
    try {
      const res = await awardMonthlyTop3({ region, district });
      if (res.success) {
        setConfirmEarly(false);
        await onRefresh();
      }
    } finally {
      setAwarding(false);
    }
  };

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code).catch(() => {});
    setCopiedCode(code);
    showNotification(`Promokod nusxalandi: ${code}`, 'success');
    window.setTimeout(() => setCopiedCode(null), 2000);
  };

  const canAwardDirectly = Boolean(districtDetails?.isLastDayOfMonth);
  const alreadyAwarded = Boolean(districtDetails?.alreadyAwardedThisMonth);

  return (
    <div className="space-y-4">
      {/* Month-end School & Ambassador TOP-3 Award Card */}
      <Eco3DSurface tone="vivid" className="p-4 sm:p-5 text-[#26352A] space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-[#8B6545]">
              <Calendar className="w-3.5 h-3.5" />
              <span>Oy yakuni TOP-3 taqdirlash · {districtDetails?.periodLabel || 'Joriy oy'}</span>
            </div>
            <h2 className="text-lg font-black text-[#26352A]">Maktablar va Eco Elchilar oylik mukofotlari</h2>
            <p className="text-xs text-[#73776C]">
              {alreadyAwarded
                ? 'Ushbu oy uchun TOP-3 g‘oliblar allaqachon taqdirlangan va promokodlar tarqatilgan.'
                : `Oy yakunigacha ${districtDetails?.daysRemainingInMonth ?? 0} kun qoldi. G‘oliblarga avtomatik promokod va EcoCoin beriladi.`}
            </p>
          </div>

          {!alreadyAwarded && (
            <div className="shrink-0">
              {canAwardDirectly || confirmEarly ? (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={awarding}
                    onClick={handleAwardTop3}
                    className="px-4 py-2.5 min-h-[44px] eco-btn-neon rounded-xl text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Trophy className="w-4 h-4" />
                    <span>{awarding ? 'Taqdirlanmoqda...' : 'TOP-3 ni tasdiqlash'}</span>
                  </button>
                  {confirmEarly && !canAwardDirectly && (
                    <button
                      type="button"
                      onClick={() => setConfirmEarly(false)}
                      className="px-3 py-2.5 min-h-[44px] rounded-xl eco-glass-subtle text-[#26352A] hover:bg-[#E8DCC5] text-xs font-bold cursor-pointer"
                    >
                      Bekor
                    </button>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmEarly(true)}
                  className="px-4 py-2.5 min-h-[44px] eco-btn-neon eco-pressable rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>TOP-3 mukofotini berish</span>
                </button>
              )}
            </div>
          )}
        </div>
      </Eco3DSurface>

      {/* Voucher / Promo Verifier strictly scoped to District */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#3F7950] px-1">
          <QrCode className="w-3.5 h-3.5" />
          <span>Tuman sovg‘a vaucherlarini tekshirish</span>
        </div>
        <VoucherVerifierPanel />
      </div>

      {/* District Student TOP-3 Awards Manager */}
      <StudentRatingManagerCard mode="district" region={region} district={district} />

      {/* District Monthly Award History */}
      <Eco3DSurface tone="card" className="p-4 space-y-3 text-xs">
        <EcoSectionHeader
          eyebrow="Arxiv"
          title={`Tuman oylik mukofotlar tarixi (${awardHistory.length})`}
          icon={Gift}
        />
        {awardHistory.length === 0 ? (
          <div className="py-6 text-center text-[#73776C]">Hali oylik mukofotlar tarqatilmagan.</div>
        ) : (
          <div className="space-y-3">
            {awardHistory.map(aw => (
              <div
                key={aw.id}
                className="p-3.5 rounded-xl eco-well space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-black text-[#26352A]">{aw.periodLabel || aw.periodKey}</div>
                  <div className="text-[11px] text-[#73776C] tabular-nums">
                    {aw.awardedByName} · {new Date(aw.awardedAt).toLocaleDateString('uz-UZ')}
                  </div>
                </div>

                {aw.topSchools?.length > 0 && (
                  <div className="space-y-1">
                    <div className="text-[10px] font-bold uppercase text-[#3F7950]">TOP-3 Maktablar</div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {aw.topSchools.map(s => (
                        <div
                          key={s.id}
                          className="p-2.5 rounded-lg eco-glass-subtle space-y-1"
                        >
                          <div className="font-bold text-[#26352A] truncate">#{s.rank} · {s.name}</div>
                          <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
                            <span className="text-[#3F7950] font-bold">+{s.bonusCoins} ECO</span>
                            {s.promoCode && (
                              <button
                                type="button"
                                onClick={() => handleCopy(s.promoCode!)}
                                className="inline-flex items-center gap-1 text-[#8B6545] hover:underline cursor-pointer"
                              >
                                <span>{s.promoCode}</span>
                                {copiedCode === s.promoCode ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {aw.topAmbassadors?.length > 0 && (
                  <div className="space-y-1">
                    <div className="text-[10px] font-bold uppercase text-[#2C6B60]">TOP-3 Eco Elchilar</div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {aw.topAmbassadors.map(a => (
                        <div
                          key={a.id}
                          className="p-2.5 rounded-lg eco-glass-subtle space-y-1"
                        >
                          <div className="font-bold text-[#26352A] truncate">#{a.rank} · {a.fullName}</div>
                          <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
                            <span className="text-[#3F7950] font-bold">+{a.bonusCoins} ECO</span>
                            {a.promoCode && (
                              <button
                                type="button"
                                onClick={() => handleCopy(a.promoCode!)}
                                className="inline-flex items-center gap-1 text-[#8B6545] hover:underline cursor-pointer"
                              >
                                <span>{a.promoCode}</span>
                                {copiedCode === a.promoCode ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Eco3DSurface>
    </div>
  );
};
