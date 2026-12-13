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
      color: 'text-emerald-500',
      target: 'regional_map' as RegionalSectionId,
    },
    {
      label: 'Maktablar',
      value: totals.schoolsCount.toLocaleString(),
      sub: `${totals.captainsCount} ta sardor faol`,
      icon: Building2,
      color: 'text-sky-500',
      target: 'regional_schools_students' as RegionalSectionId,
    },
    {
      label: 'O‘quvchilar',
      value: totals.studentsCount.toLocaleString(),
      sub: `${totals.ambassadorsCount} nafar Eco Elchi`,
      icon: GraduationCap,
      color: 'text-indigo-400',
      target: 'regional_schools_students' as RegionalSectionId,
    },
    {
      label: 'Faol koordinatorlar',
      value: totals.coordinatorsCount.toLocaleString(),
      sub: `${totals.pendingApplications} ta ariza navbatda`,
      icon: Users,
      color: 'text-teal-400',
      target: 'regional_coordinators' as RegionalSectionId,
    },
    {
      label: 'Hal qilingan muammo',
      value: `${totals.resolvedReports} / ${totals.totalReports}`,
      sub: `${totals.pendingReports} ta jarayonda`,
      icon: CheckCircle2,
      color: 'text-emerald-400',
      target: 'regional_eco_control' as RegionalSectionId,
    },
    {
      label: 'Viloyat EcoCoin',
      value: totals.totalCoins.toLocaleString(),
      sub: `${totals.treesPlanted.toLocaleString()} ta ko‘chat ekilgan`,
      icon: Award,
      color: 'text-amber-500',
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
              <p className="text-xs sm:text-sm text-emerald-100/80 leading-relaxed">
                Tuman koordinatorlari, maktablar, ekologik nazorat, viloyat xaritasi va AI strategik tahlil yagona boshqaruv markazida.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('regional_ai_analyst')}
              className="min-h-[44px] px-4 py-2.5 rounded-xl eco-well hover:border-[#00F5A0]/50 text-emerald-100 text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer transition-colors"
            >
              <Sparkles className="w-4 h-4 text-[#00F5A0]" />
              <span>AI Tahlilchidan so‘rash</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('regional_announcements')}
              className="min-h-[44px] px-4 py-2.5 rounded-xl eco-btn-neon eco-pressable text-xs inline-flex items-center gap-2 cursor-pointer"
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
            <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-emerald-100/70">
              <span className="truncate">{card.label}</span>
              <card.icon className={`w-4 h-4 shrink-0 ${card.color}`} />
            </div>
            <div className="text-lg sm:text-xl font-black font-mono tabular-nums text-white">
              {card.value}
            </div>
            <div className="text-[11px] text-emerald-100/60 truncate tabular-nums">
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
              className={`p-3.5 rounded-2xl border text-left transition-all flex items-start justify-between gap-3 cursor-pointer min-h-[44px] ${
                item.tone === 'rose'
                  ? 'bg-rose-500/15 border-rose-500/35 hover:bg-rose-500/20'
                  : item.tone === 'amber'
                  ? 'bg-amber-500/15 border-amber-500/35 hover:bg-amber-500/20'
                  : 'bg-sky-500/15 border-sky-500/35 hover:bg-sky-500/20'
              }`}
            >
              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-black text-white">
                  <AlertTriangle
                    className={`w-3.5 h-3.5 shrink-0 ${
                      item.tone === 'rose'
                        ? 'text-rose-400'
                        : item.tone === 'amber'
                        ? 'text-amber-400'
                        : 'text-sky-400'
                    }`}
                  />
                  <span className="truncate">{item.title}</span>
                </div>
                <p className="text-[11px] text-emerald-100/80 line-clamp-2">{item.desc}</p>
              </div>
              <ArrowRight className="w-4 h-4 text-emerald-100/60 shrink-0 mt-0.5" />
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
                className="text-xs font-bold text-[#00F5A0] hover:underline inline-flex items-center gap-1 cursor-pointer min-h-[36px]"
              >
                <span>Xaritada ko‘rish</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            }
          />

          {topDistricts.length === 0 ? (
            <p className="py-8 text-center text-xs text-emerald-100/60">Tumanlar bo‘yicha ma’lumotlar yuklanmoqda...</p>
          ) : (
            <div className="space-y-3">
              {topDistricts.map((d, idx) => {
                const pct = Math.max(8, Math.round(((d.totalCoins || 0) / maxDistrictCoins) * 100));
                return (
                  <div key={d.district} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-mono tabular-nums font-black text-emerald-100/60">#{idx + 1}</span>
                        <img
                          src={d.coordinator?.avatarUrl || ECO_PHOTOS.defaultAvatar}
                          alt={d.coordinator?.fullName || d.district}
                          referrerPolicy="no-referrer"
                          className="w-6 h-6 rounded-full object-cover border border-emerald-500/30 shrink-0"
                        />
                        <div className="min-w-0">
                          <span className="font-bold text-white truncate">{d.district}</span>
                          <span className="text-[11px] text-emerald-100/65 ml-1.5 hidden sm:inline">
                            · {d.coordinator ? d.coordinator.fullName : 'Koordinator tayinlanmagan'}
                          </span>
                        </div>
                      </div>
                      <span className="font-mono tabular-nums text-[11px] text-emerald-100/65 shrink-0">
                        {d.schoolsCount} maktab · {d.resolvedReports} hal ·{' '}
                        <b className="text-[#00F5A0]">
                          <AnimatedMetricNumber value={d.totalCoins} /> ECO
                        </b>
                      </span>
                    </div>
                    <div className="h-2 rounded-full eco-well overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#00F5A0] to-[#10B981]"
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
              <p className="py-4 text-center text-xs text-emerald-100/60">Yangi bildirishnomalar yo‘q.</p>
            ) : (
              <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                {unreadNotifs.slice(0, 5).map(n => (
                  <div
                    key={n.id}
                    className="p-3 rounded-xl eco-well flex items-start justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="font-bold text-white truncate">{n.title}</div>
                      <p className="text-[11px] text-emerald-100/70 line-clamp-2">{n.message}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onMarkNotificationRead(n.id)}
                      className="text-[11px] font-bold text-[#00F5A0] hover:underline shrink-0 cursor-pointer"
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
              <p className="py-4 text-center text-xs text-emerald-100/60">So‘nggi amallar qayd etilmagan.</p>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {logsToDisplay.slice(0, 8).map(log => (
                  <div
                    key={log.id}
                    className="p-2.5 rounded-xl eco-well text-xs flex items-start justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-white truncate">
                        {log.actorName} · <span className="text-[#00F5A0]">{log.action}</span>
                      </div>
                      <div className="text-[11px] text-emerald-100/65 truncate">
                        {log.details?.district || log.details?.region || log.targetCollection}
                        {log.details?.title ? ` · ${log.details.title}` : ''}
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-emerald-100/55 shrink-0 tabular-nums">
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
