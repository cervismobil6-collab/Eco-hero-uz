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
                : 'eco-glass-subtle text-[#CBD5CE] hover:text-white'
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
                      ? 'border-[#FFD166]/55'
                      : idx === 1
                      ? 'border-[#6EE7B7]/45'
                      : 'border-[#FFD166]/35'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-lg eco-well font-mono text-xs font-black text-white tabular-nums">
                      #{s.rank} O‘RIN
                    </span>
                    <Crown className={`w-4 h-4 ${idx === 0 ? 'text-[#FFD166]' : idx === 1 ? 'text-[#6EE7B7]' : 'text-[#FFD166]/70'}`} />
                  </div>
                  <div className="text-sm font-black text-white truncate">{s.name}</div>
                  <div className="text-[11px] text-[#CBD5CE] truncate">
                    Sardor: {s.captainName || s.ambassadorName || '—'}
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs font-mono tabular-nums text-white">
                    <span>{s.registeredStudentsCount} o‘quvchi</span>
                    <span className="font-black text-[#FFD166]">
                      <AnimatedMetricNumber value={s.realScore} /> ball
                    </span>
                  </div>
                </Eco3DSurface>
              ))}
            </div>
          )}

          <Eco3DSurface tone="card" className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-white">Tumandagi barcha maktablar reytingi ({schoolRatings.length})</h3>
              <span className="text-xs font-mono text-[#6EE7B7] font-bold tabular-nums">{districtDetails?.periodLabel || ''}</span>
            </div>

            {detailsLoading && schoolRatings.length === 0 ? (
              <div className="py-8 text-center text-xs text-[#CBD5CE]">Reyting yuklanmoqda...</div>
            ) : schoolRatings.length === 0 ? (
              <div className="py-8 text-center text-xs text-[#CBD5CE]">Maktablar reytingi topilmadi.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-white">
                  <thead className="sticky top-0 bg-black/65 backdrop-blur-md text-[10px] font-black uppercase text-[#CBD5CE] border-b border-white/15">
                    <tr>
                      <th className="px-3 py-2.5">#</th>
                      <th className="px-3 py-2.5">Maktab</th>
                      <th className="px-3 py-2.5 text-right">O‘quvchi</th>
                      <th className="px-3 py-2.5 text-right">Hal etilgan</th>
                      <th className="px-3 py-2.5 text-right">EcoCoin</th>
                      <th className="px-3 py-2.5 text-right">Ball</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {schoolRatings.map(s => (
                      <tr key={s.id} className={s.isTop3 ? 'bg-[#6D442B]/35' : ''}>
                        <td className="px-3 py-2.5 font-mono font-black tabular-nums text-white">#{s.rank}</td>
                        <td className="px-3 py-2.5">
                          <div className="font-bold text-white">{s.name}</div>
                          <div className="text-[11px] text-[#CBD5CE]">Sardor: {s.captainName || '—'}</div>
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono tabular-nums">{s.registeredStudentsCount}</td>
                        <td className="px-3 py-2.5 text-right font-mono tabular-nums">{s.resolvedReportsCount}</td>
                        <td className="px-3 py-2.5 text-right font-mono tabular-nums text-[#FFD166]">{s.totalCoins.toLocaleString()}</td>
                        <td className="px-3 py-2.5 text-right font-mono font-black text-[#6EE7B7] tabular-nums">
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
        <Eco3DSurface tone="vivid" className="p-4 border-[#FFD166]/50 space-y-4 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#FFD166]">
                <Lock className="w-3.5 h-3.5" />
                <span>Tuman Koordinatorlari maxsus musobaqasi</span>
              </div>
              <h3 className="text-base font-black text-white">
                Eng ko‘p foydalanuvchi yig‘gan TOP-3 Tuman poygasi
              </h3>
              <p className="text-[#CBD5CE]">
                {userGrowth?.prizeNote || 'Platforma va Telegram botga eng ko‘p foydalanuvchi jalb qilgan TOP-3 tuman taqdirlanadi.'}
              </p>
            </div>
            {userGrowth?.myDistrictRank && (
              <div className="px-4 py-2.5 rounded-xl bg-[#6D442B]/45 border border-[#FFD166]/45 shrink-0">
                <div className="text-[11px] text-[#CBD5CE]">Sizning o‘rningiz</div>
                <div className="font-mono font-black text-lg text-[#FFD166] tabular-nums">
                  #{userGrowth.myDistrictRank.rank} / {userGrowth.totalDistricts} ·{' '}
                  <span className="text-[#6EE7B7]">{userGrowth.myDistrictRank.totalJoinedUsers.toLocaleString()}</span>
                </div>
              </div>
            )}
          </div>

          {userGrowthForbidden ? (
            <div className="p-4 rounded-xl bg-[#B84233]/35 border border-[#E06A59]/50 text-[#FCA5A5]">
              Ushbu reyting faqat Tuman Koordinatorlari va Super Admin uchun ko‘rinadi.
            </div>
          ) : !userGrowth || userGrowth.items.length === 0 ? (
            <div className="py-8 text-center text-[#CBD5CE]">Ma'lumotlar yuklanmoqda...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-white">
                <thead className="sticky top-0 bg-black/65 backdrop-blur-md text-[10px] font-black uppercase text-[#CBD5CE] border-b border-white/15">
                  <tr>
                    <th className="px-3 py-2.5">O‘rin</th>
                    <th className="px-3 py-2.5">Tuman / Koordinator</th>
                    <th className="px-3 py-2.5 text-right">Maktab</th>
                    <th className="px-3 py-2.5 text-right">O‘quvchi</th>
                    <th className="px-3 py-2.5 text-right">Bot</th>
                    <th className="px-3 py-2.5 text-right">Jami</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {userGrowth.items.map(row => (
                    <tr
                      key={row.id}
                      className={row.isMyDistrict ? 'bg-[#2D6A42]/35 font-bold' : row.isTop3 ? 'bg-[#6D442B]/35' : ''}
                    >
                      <td className="px-3 py-2.5 font-mono font-black tabular-nums">
                        <span className={row.isTop3 ? 'text-[#FFD166]' : 'text-[#CBD5CE]'}>#{row.rank}</span>
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="font-bold text-white">
                          {row.district} {row.isMyDistrict && <span className="text-[#6EE7B7]">(Sizning tuman)</span>}
                        </div>
                        <div className="text-[11px] text-[#CBD5CE]">{row.region} · {row.coordinatorName}</div>
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono tabular-nums">{row.schoolsCount}</td>
                      <td className="px-3 py-2.5 text-right font-mono tabular-nums">{row.totalSchoolStudents.toLocaleString()}</td>
                      <td className="px-3 py-2.5 text-right font-mono tabular-nums text-[#7DD3FC]">{row.botUsersCount.toLocaleString()}</td>
                      <td className="px-3 py-2.5 text-right font-mono font-black text-[#6EE7B7] tabular-nums">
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
          <h3 className="text-sm font-black text-white">Tuman Koordinatorlari reytingi</h3>
          {lbLoading && leaders.length === 0 ? (
            <div className="py-8 text-center text-[#CBD5CE]">Yuklanmoqda...</div>
          ) : lbForbidden ? (
            <div className="p-4 rounded-xl bg-[#B84233]/35 border border-[#E06A59]/50 text-[#FCA5A5]">Ruxsat cheklangan.</div>
          ) : leaders.length === 0 ? (
            <div className="py-8 text-center text-[#CBD5CE]">Ma'lumotlar topilmadi.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-white">
                <thead className="sticky top-0 bg-black/65 backdrop-blur-md text-[10px] font-black uppercase text-[#CBD5CE] border-b border-white/15">
                  <tr>
                    <th className="px-3 py-2.5">#</th>
                    <th className="px-3 py-2.5">Koordinator / Tuman</th>
                    <th className="px-3 py-2.5 text-right">Maktablar</th>
                    <th className="px-3 py-2.5 text-right">Ball</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {leaders.map((row: any, i: number) => (
                    <tr key={row.id || i}>
                      <td className="px-3 py-2.5 font-mono font-black tabular-nums text-white">#{row.rank || i + 1}</td>
                      <td className="px-3 py-2.5">
                        <div className="font-bold text-white">{row.fullName || row.name}</div>
                        <div className="text-[11px] text-[#CBD5CE]">{row.region} · {row.district}</div>
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono tabular-nums">{row.schoolsCount || 0}</td>
                      <td className="px-3 py-2.5 text-right font-mono font-black text-[#6EE7B7] tabular-nums">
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
