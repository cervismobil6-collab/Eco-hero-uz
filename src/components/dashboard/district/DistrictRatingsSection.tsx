import React, { useState } from 'react';
import { Trophy, Crown, Lock, School as SchoolIcon, TrendingUp, Award } from 'lucide-react';
import { DistrictLeaderboardDetailsResponse, DistrictUserGrowthResponse } from '../../../types/eco';
import { StudentRatingManagerCard } from '../StudentRatingManagerCard';
import { CoordinatorChampionshipPanel } from '../../championship/CoordinatorChampionshipPanel';
import { AnimatedMetricNumber, Eco3DSurface } from '../../common/Eco3DPrimitives';

interface DistrictRatingsSectionProps {
  region: string;
  district: string;
  districtDetails: DistrictLeaderboardDetailsResponse | null;
  detailsLoading: boolean;
  userGrowth: DistrictUserGrowthResponse | null;
  userGrowthForbidden: boolean;
  leaders: any[];
  lbLoading: boolean;
  lbForbidden: boolean;
}

export const DistrictRatingsSection: React.FC<DistrictRatingsSectionProps> = ({
  region,
  district,
  districtDetails,
  detailsLoading,
  userGrowth,
  userGrowthForbidden,
  leaders,
  lbLoading,
  lbForbidden,
}) => {
  const [subTab, setSubTab] = useState<'championship' | 'schools' | 'growth_race' | 'students' | 'coordinators'>('championship');
  const schoolRatings = districtDetails?.schoolRatings || [];
  const top3Schools = schoolRatings.slice(0, 3);

  return (
    <div className="space-y-4">
      {/* Sub-view switcher inside unified ratings section */}
      <Eco3DSurface tone="panel" className="p-3 flex flex-wrap gap-2">
        {[
          { id: 'championship', label: 'Chempionat & Sardor Taqdirlash', icon: Crown },
          { id: 'schools', label: 'Maktablar TOP-3 & Reyting', icon: SchoolIcon },
          { id: 'growth_race', label: 'Foydalanuvchi Poygasi (TOP-3)', icon: TrendingUp },
          { id: 'students', label: 'O‘quvchilar Oylik Reytingi', icon: Trophy },
          { id: 'coordinators', label: 'Koordinatorlar Reytingi', icon: Award },
        ].map(t => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id as any)}
            className={`px-3.5 py-2 min-h-[44px] rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all ${
              subTab === t.id
                ? 'eco-btn-neon'
                : 'eco-glass-subtle text-[#26352A] hover:bg-[#E8DCC5]'
            }`}
          >
            <t.icon className="w-3.5 h-3.5" />
            <span>{t.label}</span>
          </button>
        ))}
      </Eco3DSurface>

      {/* 0. Anti-Cheat District Championship & School Captain Awards */}
      {subTab === 'championship' && (
        <CoordinatorChampionshipPanel
          roleScope="district_coordinator"
          region={region}
          district={district}
        />
      )}

      {/* 1. District Schools Ranking */}
      {subTab === 'schools' && (
        <div className="space-y-4">
          {top3Schools.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {top3Schools.map((s, idx) => (
                <Eco3DSurface
                  key={s.id}
                  tone={idx === 0 ? 'vivid' : 'card'}
                  interactiveTilt
                  className={`p-4 space-y-2 ${
                    idx === 0
                      ? 'border-[#D6A83E]/55'
                      : idx === 1
                      ? 'border-[#3F7950]/45'
                      : 'border-[#B58A60]/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-lg eco-well font-mono text-xs font-black text-[#26352A] tabular-nums">
                      #{s.rank} O‘RIN
                    </span>
                    <Crown className={`w-4 h-4 ${idx === 0 ? 'text-[#D6A83E]' : idx === 1 ? 'text-[#3F7950]' : 'text-[#8B6545]'}`} />
                  </div>
                  <div className="text-sm font-black text-[#26352A] truncate">{s.name}</div>
                  <div className="text-[11px] text-[#73776C] truncate">
                    Sardor: {s.captainName || s.ambassadorName || '—'}
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[#8B6545]/20 text-xs font-mono tabular-nums text-[#26352A]">
                    <span>{s.registeredStudentsCount} o‘quvchi</span>
                    <span className="font-black text-[#3F7950]">
                      <AnimatedMetricNumber value={s.realScore} /> ball
                    </span>
                  </div>
                </Eco3DSurface>
              ))}
            </div>
          )}

          <Eco3DSurface tone="card" className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-[#26352A]">Tumandagi barcha maktablar reytingi ({schoolRatings.length})</h3>
              <span className="text-xs font-mono text-[#3F7950] font-bold tabular-nums">{districtDetails?.periodLabel || ''}</span>
            </div>

            {detailsLoading && schoolRatings.length === 0 ? (
              <div className="py-8 text-center text-xs text-[#73776C]">Reyting yuklanmoqda...</div>
            ) : schoolRatings.length === 0 ? (
              <div className="py-8 text-center text-xs text-[#73776C]">Maktablar reytingi topilmadi.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-[#26352A]">
                  <thead className="sticky top-0 bg-[#E8DCC5] text-[10px] font-black uppercase text-[#26352A] border-b border-[#8B6545]/20">
                    <tr>
                      <th className="px-3 py-2.5">#</th>
                      <th className="px-3 py-2.5">Maktab</th>
                      <th className="px-3 py-2.5 text-right">O‘quvchi</th>
                      <th className="px-3 py-2.5 text-right">Hal etilgan</th>
                      <th className="px-3 py-2.5 text-right">EcoCoin</th>
                      <th className="px-3 py-2.5 text-right">Ball</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#8B6545]/15">
                    {schoolRatings.map(s => (
                      <tr key={s.id} className={s.isTop3 ? 'bg-[#FAF3E3]' : ''}>
                        <td className="px-3 py-2.5 font-mono font-black tabular-nums text-[#26352A]">#{s.rank}</td>
                        <td className="px-3 py-2.5">
                          <div className="font-bold text-[#26352A]">{s.name}</div>
                          <div className="text-[11px] text-[#73776C]">Sardor: {s.captainName || '—'}</div>
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono tabular-nums">{s.registeredStudentsCount}</td>
                        <td className="px-3 py-2.5 text-right font-mono tabular-nums">{s.resolvedReportsCount}</td>
                        <td className="px-3 py-2.5 text-right font-mono tabular-nums">{s.totalCoins.toLocaleString()}</td>
                        <td className="px-3 py-2.5 text-right font-mono font-black text-[#3F7950] tabular-nums">
                          {s.realScore.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Eco3DSurface>
        </div>
      )}

      {/* 2. Exclusive District Coordinators TOP-3 User-Growth Race */}
      {subTab === 'growth_race' && (
        <Eco3DSurface tone="vivid" className="p-4 border-[#D6A83E]/50 space-y-4 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#8B6545]">
                <Lock className="w-3.5 h-3.5" />
                <span>Tuman Koordinatorlari maxsus musobaqasi</span>
              </div>
              <h3 className="text-base font-black text-[#26352A]">
                Eng ko‘p foydalanuvchi yig‘gan TOP-3 Tuman poygasi
              </h3>
              <p className="text-[#73776C]">
                {userGrowth?.prizeNote || 'Platforma va Telegram botga eng ko‘p foydalanuvchi jalb qilgan TOP-3 tuman taqdirlanadi.'}
              </p>
            </div>
            {userGrowth?.myDistrictRank && (
              <div className="px-4 py-2.5 rounded-xl bg-[#FAF3E3] border border-[#D6A83E]/45 shrink-0">
                <div className="text-[11px] text-[#73776C]">Sizning o‘rningiz</div>
                <div className="font-mono font-black text-lg text-[#8B6545] tabular-nums">
                  #{userGrowth.myDistrictRank.rank} / {userGrowth.totalDistricts} ·{' '}
                  <span className="text-[#3F7950]">{userGrowth.myDistrictRank.totalJoinedUsers.toLocaleString()}</span>
                </div>
              </div>
            )}
          </div>

          {userGrowthForbidden ? (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-300 text-rose-700">
              Ushbu reyting faqat Tuman Koordinatorlari va Super Admin uchun ko‘rinadi.
            </div>
          ) : !userGrowth || userGrowth.items.length === 0 ? (
            <div className="py-8 text-center text-[#73776C]">Ma'lumotlar yuklanmoqda...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[#26352A]">
                <thead className="sticky top-0 bg-[#E8DCC5] text-[10px] font-black uppercase text-[#26352A] border-b border-[#8B6545]/20">
                  <tr>
                    <th className="px-3 py-2.5">O‘rin</th>
                    <th className="px-3 py-2.5">Tuman / Koordinator</th>
                    <th className="px-3 py-2.5 text-right">Maktab</th>
                    <th className="px-3 py-2.5 text-right">O‘quvchi</th>
                    <th className="px-3 py-2.5 text-right">Bot</th>
                    <th className="px-3 py-2.5 text-right">Jami</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#8B6545]/15">
                  {userGrowth.items.map(row => (
                    <tr
                      key={row.id}
                      className={row.isMyDistrict ? 'bg-[#EAF3EC] font-bold' : row.isTop3 ? 'bg-[#FAF3E3]' : ''}
                    >
                      <td className="px-3 py-2.5 font-mono font-black tabular-nums">
                        <span className={row.isTop3 ? 'text-[#8B6545]' : 'text-[#73776C]'}>#{row.rank}</span>
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="font-bold text-[#26352A]">
                          {row.district} {row.isMyDistrict && <span className="text-[#3F7950]">(Sizning tuman)</span>}
                        </div>
                        <div className="text-[11px] text-[#73776C]">{row.region} · {row.coordinatorName}</div>
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono tabular-nums">{row.schoolsCount}</td>
                      <td className="px-3 py-2.5 text-right font-mono tabular-nums">{row.totalSchoolStudents.toLocaleString()}</td>
                      <td className="px-3 py-2.5 text-right font-mono tabular-nums text-[#2C6B60]">{row.botUsersCount.toLocaleString()}</td>
                      <td className="px-3 py-2.5 text-right font-mono font-black text-[#3F7950] tabular-nums">
                        {row.totalJoinedUsers.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Eco3DSurface>
      )}

      {/* 3. District Student Monthly Rating & Config */}
      {subTab === 'students' && (
        <StudentRatingManagerCard mode="district" region={region} district={district} />
      )}

      {/* 4. District Coordinators Leaderboard */}
      {subTab === 'coordinators' && (
        <Eco3DSurface tone="card" className="p-4 space-y-3 text-xs">
          <h3 className="text-sm font-black text-[#26352A]">Tuman Koordinatorlari reytingi</h3>
          {lbLoading && leaders.length === 0 ? (
            <div className="py-8 text-center text-[#73776C]">Yuklanmoqda...</div>
          ) : lbForbidden ? (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-300 text-rose-700">Ruxsat cheklangan.</div>
          ) : leaders.length === 0 ? (
            <div className="py-8 text-center text-[#73776C]">Ma'lumotlar topilmadi.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[#26352A]">
                <thead className="sticky top-0 bg-[#E8DCC5] text-[10px] font-black uppercase text-[#26352A] border-b border-[#8B6545]/20">
                  <tr>
                    <th className="px-3 py-2.5">#</th>
                    <th className="px-3 py-2.5">Koordinator / Tuman</th>
                    <th className="px-3 py-2.5 text-right">Maktablar</th>
                    <th className="px-3 py-2.5 text-right">Ball</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#8B6545]/15">
                  {leaders.map((row: any, i: number) => (
                    <tr key={row.id || i}>
                      <td className="px-3 py-2.5 font-mono font-black tabular-nums text-[#26352A]">#{row.rank || i + 1}</td>
                      <td className="px-3 py-2.5">
                        <div className="font-bold text-[#26352A]">{row.fullName || row.name}</div>
                        <div className="text-[11px] text-[#73776C]">{row.region} · {row.district}</div>
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono tabular-nums">{row.schoolsCount || 0}</td>
                      <td className="px-3 py-2.5 text-right font-mono font-black text-[#3F7950] tabular-nums">
                        {(row.score || row.points || 0).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Eco3DSurface>
      )}
    </div>
  );
};
