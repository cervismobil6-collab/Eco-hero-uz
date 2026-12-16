import React from 'react';
import {
  Globe,
  Building2,
  GraduationCap,
  Users,
  CheckCircle2,
  Inbox,
  AlertTriangle,
  ArrowRight,
  Bell,
  Clock,
  Sparkles,
  Trophy,
  Award,
} from 'lucide-react';
import {
  AuditLog,
  Notification,
  RegionalCommandSummaryResponse,
  RegionalSectionId,
} from '../../../types/eco';
import {
  AnimatedMetricNumber,
  Eco3DSurface,
  EcoMetaLine,
  EcoSectionHeader,
} from '../../common/Eco3DPrimitives';
import { ECO_PHOTOS } from '../../../utils/ecoPhotos';

interface RegionalOverviewSectionProps {
  region: string;
  summary: RegionalCommandSummaryResponse | null;
  notifications: Notification[];
  auditLogs: AuditLog[];
  onNavigate: (section: RegionalSectionId) => void;
  onMarkNotificationRead: (id: string) => void;
}

export const RegionalOverviewSection: React.FC<RegionalOverviewSectionProps> = ({
  region,
  summary,
  notifications,
  auditLogs,
  onNavigate,
  onMarkNotificationRead,
}) => {
  const totals = summary?.totals || {
    districtsTotal: 0,
    districtsWithCoordinator: 0,
    coordinatorsCount: 0,
    schoolsCount: 0,
    studentsCount: 0,
    captainsCount: 0,
    ambassadorsCount: 0,
    totalReports: 0,
    resolvedReports: 0,
    pendingReports: 0,
    escalatedReports: 0,
    pendingApplications: 0,
    totalCoins: 0,
    treesPlanted: 0,
  };

  const districts = summary?.districts || [];
  const topDistricts = [...districts].slice(0, 6);
  const maxDistrictCoins = Math.max(1, ...topDistricts.map(d => d.totalCoins || 0));
  const unreadNotifs = notifications.filter(n => !n.read);

  const urgentItems = [
    totals.pendingApplications > 0 && {
      id: 'apps',
      title: `${totals.pendingApplications} ta yangi ariza kutmoqda`,
      desc: "Tuman koordinatori, maktab sardori va Eco Elchi arizalari ko‘rib chiqilishini kutmoqda",
      section: 'regional_coordinators' as RegionalSectionId,
      tone: 'amber' as const,
    },
    totals.escalatedReports > 0 && {
      id: 'escalated',
      title: `${totals.escalatedReports} ta shoshilinch ekologik holat`,
      desc: "Xavfli yoki viloyat darajasida eskalatsiya qilingan muammolarni zudlik bilan nazorat qiling",
      section: 'regional_eco_control' as RegionalSectionId,
      tone: 'rose' as const,
    },
    totals.pendingReports > 0 && {
      id: 'pending_reports',
      title: `${totals.pendingReports} ta ko‘rib chiqilayotgan muammo`,
      desc: "Oldingi va keyingi natijalarni tekshiring yoki tuman koordinatoriga qayta yo‘naltiring",
      section: 'regional_eco_control' as RegionalSectionId,
      tone: 'sky' as const,
    },
  ].filter(Boolean) as {
    id: string;
    title: string;
    desc: string;
    section: RegionalSectionId;
    tone: 'amber' | 'rose' | 'sky';
  }[];

  const kpiCards = [
    {
      label: 'Tuman va shaharlar',
      value: totals.districtsTotal.toLocaleString(),
      sub: `${totals.districtsWithCoordinator} tasida koordinator bor`,
      icon: Globe,
      color: 'text-[#6EE7B7]',
      target: 'regional_map' as RegionalSectionId,
    },
    {
      label: 'Maktablar',
      value: totals.schoolsCount.toLocaleString(),
      sub: `${totals.captainsCount} ta sardor faol`,
      icon: Building2,
      color: 'text-[#7DD3FC]',
      target: 'regional_schools_students' as RegionalSectionId,
    },
    {
      label: 'O‘quvchilar',
      value: totals.studentsCount.toLocaleString(),
      sub: `${totals.ambassadorsCount} nafar Eco Elchi`,
      icon: GraduationCap,
      color: 'text-[#38BDF8]',
      target: 'regional_schools_students' as RegionalSectionId,
    },
    {
      label: 'Faol koordinatorlar',
      value: totals.coordinatorsCount.toLocaleString(),
      sub: `${totals.pendingApplications} ta ariza navbatda`,
      icon: Users,
      color: 'text-[#6EE7B7]',
      target: 'regional_coordinators' as RegionalSectionId,
    },
    {
      label: 'Hal qilingan muammo',
      value: `${totals.resolvedReports} / ${totals.totalReports}`,
      sub: `${totals.pendingReports} ta jarayonda`,
      icon: CheckCircle2,
      color: 'text-[#6EE7B7]',
      target: 'regional_eco_control' as RegionalSectionId,
    },
    {
      label: 'Viloyat EcoCoin',
      value: totals.totalCoins.toLocaleString(),
      sub: `${totals.treesPlanted.toLocaleString()} ta ko‘chat ekilgan`,
      icon: Award,
      color: 'text-[#FFD166]',
      target: 'regional_championship' as RegionalSectionId,
    },
  ];

  const logsToDisplay = auditLogs.length > 0 ? auditLogs : summary?.recentAuditLogs || [];

  return (
    <div className="space-y-4">
      {/* 3D Regional Command Hero Banner */}
      <Eco3DSurface tone="vivid" className="p-4 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5 max-w-2xl">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl eco-photo-frame shrink-0 overflow-hidden">
              <img
                src={ECO_PHOTOS.regionalCommand}
                alt={region}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="space-y-1 min-w-0">
              <EcoMetaLine
                items={[
                  { label: 'Regional Command Center', accent: true },
                  { label: 'Viloyat Boshqaruvi' },
                ]}
              />
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white truncate">{region}</h2>
              <p className="text-xs sm:text-sm text-[#CBD5CE] leading-relaxed">
                Tuman koordinatorlari, maktablar, ekologik nazorat, viloyat xaritasi va AI strategik tahlil yagona boshqaruv markazida.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('regional_ai_analyst')}
              className="tv-focus min-h-[44px] px-4 py-2.5 rounded-xl eco-well hover:border-[#6EE7B7]/45 text-white text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer transition-colors"
            >
              <Sparkles className="w-4 h-4 text-[#6EE7B7]" />
              <span>AI Tahlilchidan so‘rash</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('regional_announcements')}
              className="tv-focus min-h-[44px] px-4 py-2.5 rounded-xl eco-btn-neon eco-pressable text-xs inline-flex items-center gap-2 cursor-pointer"
            >
              <Inbox className="w-4 h-4" />
              <span>Tumanlarga e&apos;lon yuborish</span>
            </button>
          </div>
        </div>
      </Eco3DSurface>

      {/* Compact 6-Card KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2.5">
        {kpiCards.map(card => (
          <Eco3DSurface
            key={card.label}
            tone="card"
            interactiveTilt
            onClick={() => onNavigate(card.target)}
            className="p-3.5 text-left space-y-1 cursor-pointer min-h-[44px]"
          >
            <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#CBD5CE]">
              <span className="truncate">{card.label}</span>
              <card.icon className={`w-4 h-4 shrink-0 ${card.color}`} />
            </div>
            <div className="text-lg sm:text-xl font-black font-mono tabular-nums text-white">
              {card.value}
            </div>
            <div className="text-[11px] text-[#CBD5CE]/80 truncate tabular-nums">
              {card.sub}
            </div>
          </Eco3DSurface>
        ))}
      </div>

      {/* Urgent Action Strips */}
      {urgentItems.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {urgentItems.map(item => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.section)}
              className={`tv-focus p-3.5 rounded-2xl border backdrop-blur-md text-left transition-all flex items-start justify-between gap-3 cursor-pointer min-h-[44px] ${
                item.tone === 'rose'
                  ? 'bg-[#B84233]/25 border-[#E06A59]/45 hover:bg-[#B84233]/35'
                  : item.tone === 'amber'
                  ? 'bg-[#6D442B]/40 border-[#FFD166]/40 hover:bg-[#6D442B]/55'
                  : 'bg-[#1D6FA5]/30 border-[#38BDF8]/40 hover:bg-[#1D6FA5]/45'
              }`}
            >
              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-black text-white">
                  <AlertTriangle
                    className={`w-3.5 h-3.5 shrink-0 ${
                      item.tone === 'rose'
                        ? 'text-[#FCA5A5]'
                        : item.tone === 'amber'
                        ? 'text-[#FFD166]'
                        : 'text-[#7DD3FC]'
                    }`}
                  />
                  <span className="truncate">{item.title}</span>
                </div>
                <p className="text-[11px] text-[#CBD5CE] line-clamp-2">{item.desc}</p>
              </div>
              <ArrowRight className="w-4 h-4 text-[#CBD5CE] shrink-0 mt-0.5" />
            </button>
          ))}
        </div>
      )}

      {/* Most Active Districts + Unread Notifications & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Eco3DSurface tone="card" className="lg:col-span-7 p-4 sm:p-5 space-y-3.5">
          <EcoSectionHeader
            eyebrow="Hududlar poygasi"
            title="Eng faol tumanlar"
            icon={Trophy}
            action={
              <button
                type="button"
                onClick={() => onNavigate('regional_map')}
                className="tv-focus text-xs font-bold text-[#6EE7B7] hover:underline inline-flex items-center gap-1 cursor-pointer min-h-[36px]"
              >
                <span>Xaritada ko‘rish</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            }
          />

          {topDistricts.length === 0 ? (
            <p className="py-8 text-center text-xs text-[#CBD5CE]">Tumanlar bo‘yicha ma’lumotlar yuklanmoqda...</p>
          ) : (
            <div className="space-y-3">
              {topDistricts.map((d, idx) => {
                const pct = Math.max(8, Math.round(((d.totalCoins || 0) / maxDistrictCoins) * 100));
                return (
                  <div key={d.district} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-mono tabular-nums font-black text-[#F5D08A]">#{idx + 1}</span>
                        <img
                          src={d.coordinator?.avatarUrl || ECO_PHOTOS.defaultAvatar}
                          alt={d.coordinator?.fullName || d.district}
                          referrerPolicy="no-referrer"
                          className="w-6 h-6 rounded-full object-cover border border-[#6EE7B7]/35 shrink-0"
                        />
                        <div className="min-w-0">
                          <span className="font-bold text-white truncate">{d.district}</span>
                          <span className="text-[11px] text-[#CBD5CE] ml-1.5 hidden sm:inline">
                            · {d.coordinator ? d.coordinator.fullName : 'Koordinator tayinlanmagan'}
                          </span>
                        </div>
                      </div>
                      <span className="font-mono tabular-nums text-[11px] text-[#CBD5CE] shrink-0">
                        {d.schoolsCount} maktab · {d.resolvedReports} hal ·{' '}
                        <b className="text-[#FFD166]">
                          <AnimatedMetricNumber value={d.totalCoins} /> ECO
                        </b>
                      </span>
                    </div>
                    <div className="h-2 rounded-full eco-well overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#2D6A42] to-[#6EE7B7]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Eco3DSurface>

        <div className="lg:col-span-5 space-y-4">
          {/* Unread Notifications */}
          <Eco3DSurface tone="card" className="p-4 sm:p-5 space-y-3">
            <EcoSectionHeader
              eyebrow="Xabarlar"
              title={`Muhim bildirishnomalar (${unreadNotifs.length})`}
              icon={Bell}
            />
            {unreadNotifs.length === 0 ? (
              <p className="py-4 text-center text-xs text-[#CBD5CE]">Yangi bildirishnomalar yo‘q.</p>
            ) : (
              <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                {unreadNotifs.slice(0, 5).map(n => (
                  <div
                    key={n.id}
                    className="p-3 rounded-xl eco-well flex items-start justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="font-bold text-white truncate">{n.title}</div>
                      <p className="text-[11px] text-[#CBD5CE] line-clamp-2">{n.message}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onMarkNotificationRead(n.id)}
                      className="text-[11px] font-bold text-[#6EE7B7] hover:underline shrink-0 cursor-pointer"
                    >
                      O‘qildi
                    </button>
                  </div>
                ))}
              </div>
            )}
          </Eco3DSurface>

          {/* Recent Regional Audit / Activity */}
          <Eco3DSurface tone="card" className="p-4 sm:p-5 space-y-3">
            <EcoSectionHeader
              eyebrow="Jurnal"
              title="So‘nggi viloyat faoliyatlari"
              icon={Clock}
            />
            {logsToDisplay.length === 0 ? (
              <p className="py-4 text-center text-xs text-[#CBD5CE]">So‘nggi amallar qayd etilmagan.</p>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {logsToDisplay.slice(0, 8).map(log => (
                  <div
                    key={log.id}
                    className="p-2.5 rounded-xl eco-well text-xs flex items-start justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-white truncate">
                        {log.actorName} · <span className="text-[#6EE7B7]">{log.action}</span>
                      </div>
                      <div className="text-[11px] text-[#CBD5CE] truncate">
                        {log.details?.district || log.details?.region || log.targetCollection}
                        {log.details?.title ? ` · ${log.details.title}` : ''}
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-[#CBD5CE]/80 shrink-0 tabular-nums">
                      {new Date(log.timestamp).toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Eco3DSurface>
        </div>
      </div>
    </div>
  );
};
