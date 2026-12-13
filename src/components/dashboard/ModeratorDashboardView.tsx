import React, { useMemo } from 'react';
import {
  Camera,
  AlertTriangle,
  ShieldAlert,
  CheckCircle2,
  QrCode,
  MessageSquare,
  ArrowRight,
  Clock,
  Shield,
} from 'lucide-react';
import { useEco } from '../../context/EcoContext';
import { ECO_PHOTOS } from '../../utils/ecoPhotos';
import {
  AnimatedMetricNumber,
  Eco3DSurface,
  EcoMetaLine,
  EcoSectionHeader,
} from '../common/Eco3DPrimitives';

interface ModeratorDashboardViewProps {
  onNavigateTab: (tab: string) => void;
}

export const ModeratorDashboardView: React.FC<ModeratorDashboardViewProps> = ({ onNavigateTab }) => {
  const { user, mediaSubmissions, reports, shopOrders } = useEco();

  const stats = useMemo(() => {
    const pendingMedia = mediaSubmissions.filter(m => m.status === 'PENDING' || m.status === 'NEEDS_REVISION').length;
    const approvedMedia = mediaSubmissions.filter(m => m.status === 'APPROVED').length;
    const pendingReports = reports.filter(r =>
      ['pending', 'PENDING_REVIEW', 'NEEDS_INFO'].includes(r.status)
    ).length;
    const hazardousReports = reports.filter(
      r => r.isHazardous && !['resolved', 'RESOLVED', 'rejected', 'REJECTED'].includes(r.status)
    ).length;
    const resolvedReports = reports.filter(r => ['resolved', 'RESOLVED'].includes(r.status)).length;
    const pendingVouchers = shopOrders.filter(o => o.status === 'pending' || o.status === 'approved').length;

    return {
      pendingMedia,
      approvedMedia,
      pendingReports,
      hazardousReports,
      resolvedReports,
      pendingVouchers,
    };
  }, [mediaSubmissions, reports, shopOrders]);

  const handleCardKeyDown = (e: React.KeyboardEvent, tab: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onNavigateTab(tab);
    }
  };

  return (
    <div className="space-y-4">
      {/* Moderator Command Header */}
      <Eco3DSurface variant="vivid" className="p-4 sm:p-6 rounded-3xl text-white">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl eco-photo-frame shrink-0">
              <img
                src={ECO_PHOTOS.moderatorShield}
                alt="Moderator Markazi"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0 space-y-1">
              <EcoMetaLine
                items={[
                  'Moderator Kabineti',
                  'Respublika Nazorat Markazi',
                  `${stats.pendingMedia + stats.pendingReports} ta navbat`,
                ]}
              />
              <h2 className="font-display text-lg sm:text-2xl font-extrabold tracking-tight text-white truncate">
                {user.fullName} — Media va Muammo Nazorati
              </h2>
              <p className="text-xs text-emerald-100/75 line-clamp-2">
                Foto/video hisobotlarni tekshirish, muammo jarayonini boshqarish va xavfli holatlarni eskalatsiya qilish.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateTab('media_moderation')}
              className="px-4 py-2.5 min-h-[44px] rounded-xl eco-btn-neon eco-pressable text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Camera className="w-4 h-4" />
              <span className="tabular-nums">Media Navbati ({stats.pendingMedia})</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('problem_workflow')}
              className="px-4 py-2.5 min-h-[44px] rounded-xl eco-pressable bg-amber-400 hover:bg-amber-300 text-[#03150D] text-xs font-black inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <AlertTriangle className="w-4 h-4" />
              <span className="tabular-nums">Muammolar ({stats.pendingReports})</span>
            </button>
          </div>
        </div>
      </Eco3DSurface>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl eco-well space-y-1.5">
          <div className="text-xs text-emerald-100/75 flex items-center justify-between">
            <span>Kutilayotgan medialar</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-400">
            <AnimatedMetricNumber value={stats.pendingMedia} />
          </div>
          <div className="text-[11px] text-emerald-100/60 tabular-nums">
            Tasdiqlangan: {stats.approvedMedia}
          </div>
        </div>

        <div className="p-4 rounded-2xl eco-well space-y-1.5">
          <div className="text-xs text-emerald-100/75 flex items-center justify-between">
            <span>Yangi muammolar</span>
            <AlertTriangle className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-2xl font-black text-sky-400">
            <AnimatedMetricNumber value={stats.pendingReports} />
          </div>
          <div className="text-[11px] text-emerald-100/60 tabular-nums">
            Hal etilgan: {stats.resolvedReports}
          </div>
        </div>

        <div className="p-4 rounded-2xl eco-well space-y-1.5">
          <div className="text-xs text-emerald-100/75 flex items-center justify-between">
            <span>Xavfli holatlar</span>
            <ShieldAlert className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-black text-rose-400">
            <AnimatedMetricNumber value={stats.hazardousReports} />
          </div>
          <div className="text-[11px] text-emerald-100/60">Mutaxassislarga yo‘naltiriladi</div>
        </div>

        <div className="p-4 rounded-2xl eco-well space-y-1.5">
          <div className="text-xs text-emerald-100/75 flex items-center justify-between">
            <span>Faol vaucherlar</span>
            <QrCode className="w-4 h-4 text-[#00F5A0]" />
          </div>
          <div className="text-2xl font-black text-[#00F5A0]">
            <AnimatedMetricNumber value={stats.pendingVouchers} />
          </div>
          <div className="text-[11px] text-emerald-100/60">Tekshiruv uchun ochiq</div>
        </div>
      </div>

      {/* Quick Workspaces */}
      <Eco3DSurface variant="panel" className="p-4 sm:p-5 rounded-3xl space-y-3.5">
        <EcoSectionHeader
          eyebrow="Tezkor Ish Joylari"
          title="Moderator Boshqaruv Bo‘limlari"
          icon={<Shield className="w-4 h-4" />}
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <Eco3DSurface
            variant="card"
            interactiveTilt
            role="button"
            tabIndex={0}
            onClick={() => onNavigateTab('media_moderation')}
            onKeyDown={(e) => handleCardKeyDown(e, 'media_moderation')}
            className="p-4 rounded-2xl hover:border-emerald-400/50 text-left space-y-2 cursor-pointer eco-pressable"
          >
            <div className="flex items-center justify-between text-sky-400">
              <div className="w-9 h-9 rounded-xl eco-well flex items-center justify-center">
                <Camera className="w-4 h-4" />
              </div>
              <ArrowRight className="w-4 h-4" />
            </div>
            <div className="text-sm font-black text-white">Eko-Media Tekshiruvi</div>
            <p className="text-xs text-emerald-100/75">
              O‘quvchilar va Eko-Elchilar yuborgan foto/videolarni ko‘rib EcoCoin bering.
            </p>
          </Eco3DSurface>

          <Eco3DSurface
            variant="card"
            interactiveTilt
            role="button"
            tabIndex={0}
            onClick={() => onNavigateTab('problem_workflow')}
            onKeyDown={(e) => handleCardKeyDown(e, 'problem_workflow')}
            className="p-4 rounded-2xl hover:border-emerald-400/50 text-left space-y-2 cursor-pointer eco-pressable"
          >
            <div className="flex items-center justify-between text-amber-400">
              <div className="w-9 h-9 rounded-xl eco-well flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <ArrowRight className="w-4 h-4" />
            </div>
            <div className="text-sm font-black text-white">6-Bosqich Muammo Nazorati</div>
            <p className="text-xs text-emerald-100/75">
              Muammolarni tasdiqlang, maktab sardorlariga yuboring yoki xavfli holatlarni ajrating.
            </p>
          </Eco3DSurface>

          <Eco3DSurface
            variant="card"
            interactiveTilt
            role="button"
            tabIndex={0}
            onClick={() => onNavigateTab('team_chat')}
            onKeyDown={(e) => handleCardKeyDown(e, 'team_chat')}
            className="p-4 rounded-2xl hover:border-emerald-400/50 text-left space-y-2 cursor-pointer eco-pressable"
          >
            <div className="flex items-center justify-between text-[#00F5A0]">
              <div className="w-9 h-9 rounded-xl eco-well flex items-center justify-center">
                <MessageSquare className="w-4 h-4" />
              </div>
              <ArrowRight className="w-4 h-4" />
            </div>
            <div className="text-sm font-black text-white">Suhbat &amp; Topshiriqlar</div>
            <p className="text-xs text-emerald-100/75">
              Jamoa va foydalanuvchilar bilan real vaqtda muloqot qiling.
            </p>
          </Eco3DSurface>
        </div>
      </Eco3DSurface>
    </div>
  );
};

