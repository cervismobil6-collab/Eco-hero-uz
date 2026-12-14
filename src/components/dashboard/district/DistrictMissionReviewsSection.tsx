import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Coins,
  Image as ImageIcon,
  Loader2,
  Search,
  Target,
  Video,
  XCircle,
} from 'lucide-react';
import { EcoMission, MissionSubmission } from '../../../types/eco';
import { resolveMediaUrl } from '../../../utils/api';
import { resolveEcoSubcategoryLabel } from '../../../utils/missionMedia';
import { useEco } from '../../../context/EcoContext';
import { AnimatedMetricNumber, Eco3DSurface } from '../../common/Eco3DPrimitives';

interface DistrictMissionReviewsSectionProps {
  district: string;
  submissions: MissionSubmission[];
  missions: EcoMission[];
  globalSearchQuery: string;
  onRefresh: () => Promise<void> | void;
}

export const DistrictMissionReviewsSection: React.FC<DistrictMissionReviewsSectionProps> = ({
  district,
  submissions,
  missions,
  globalSearchQuery,
  onRefresh,
}) => {
  const { reviewMissionSubmission, showNotification, triggerHaptic, triggerConfetti } = useEco();

  const [statusFilter, setStatusFilter] = useState<'pending' | 'approved' | 'rejected' | 'all'>('pending');
  const [search, setSearch] = useState('');
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<{ url: string; isVideo: boolean; title: string } | null>(null);

  const missionMap = useMemo(() => new Map(missions.map(m => [m.id, m])), [missions]);

  const counts = useMemo(() => {
    let pending = 0;
    let approved = 0;
    let rejected = 0;
    for (const s of submissions) {
      if (s.status === 'pending') pending += 1;
      else if (s.status === 'approved') approved += 1;
      else if (s.status === 'rejected') rejected += 1;
    }
    return { pending, approved, rejected, total: submissions.length };
  }, [submissions]);

  const filtered = useMemo(() => {
    const q = (search || globalSearchQuery).trim().toLowerCase();
    return [...submissions]
      .filter(s => (statusFilter === 'all' ? true : s.status === statusFilter))
      .filter(s => {
        if (!q) return true;
        return (
          s.missionTitle.toLowerCase().includes(q) ||
          s.userName.toLowerCase().includes(q) ||
          (s.schoolName || '').toLowerCase().includes(q) ||
          (s.proofText || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [submissions, statusFilter, search, globalSearchQuery]);

  const handleAction = async (sub: MissionSubmission, action: 'approve' | 'reject') => {
    const note = (notes[sub.id] || '').trim();
    if (action === 'reject' && !note) {
      showNotification('Rad etish uchun sabab yozish majburiy!', 'warning');
      return;
    }
    setBusyId(sub.id);
    try {
      const res = await reviewMissionSubmission(sub.id, action, note || undefined);
      if (res.success) {
        triggerHaptic(action === 'approve' ? 'heavy' : 'light');
        if (action === 'approve') triggerConfetti();
        setNotes(prev => ({ ...prev, [sub.id]: '' }));
        await onRefresh();
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Compact Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="p-3.5 rounded-2xl eco-well border border-[#D6A83E]/45 space-y-1">
          <div className="text-[11px] font-bold text-[#8B6545]">Tekshiruvda</div>
          <div className="text-xl font-black font-mono tabular-nums text-[#26352A]">
            <AnimatedMetricNumber value={counts.pending} />
          </div>
        </div>
        <div className="p-3.5 rounded-2xl eco-well border border-[#3F7950]/35 space-y-1">
          <div className="text-[11px] font-bold text-[#3F7950]">Tasdiqlangan</div>
          <div className="text-xl font-black font-mono tabular-nums text-[#26352A]">
            <AnimatedMetricNumber value={counts.approved} />
          </div>
        </div>
        <div className="p-3.5 rounded-2xl eco-well border border-rose-300 space-y-1">
          <div className="text-[11px] font-bold text-rose-700">Rad etilgan</div>
          <div className="text-xl font-black font-mono tabular-nums text-[#26352A]">
            <AnimatedMetricNumber value={counts.rejected} />
          </div>
        </div>
        <div className="p-3.5 rounded-2xl eco-well space-y-1">
          <div className="text-[11px] font-bold text-[#73776C]">Jami dalillar</div>
          <div className="text-xl font-black font-mono tabular-nums text-[#26352A]">
            <AnimatedMetricNumber value={counts.total} />
          </div>
        </div>
      </div>

      {/* Filters + Search */}
      <Eco3DSurface tone="panel" className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'pending', label: `Kutilmoqda (${counts.pending})` },
              { id: 'approved', label: `Tasdiqlangan (${counts.approved})` },
              { id: 'rejected', label: `Rad etilgan (${counts.rejected})` },
              { id: 'all', label: 'Barchasi' },
            ] as const
          ).map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`min-h-[44px] px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer tabular-nums ${
                statusFilter === tab.id
                  ? 'eco-btn-neon'
                  : 'eco-glass-subtle text-[#73776C] hover:text-[#26352A]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative sm:w-64">
          <Search className="w-4 h-4 text-[#73776C] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="O‘quvchi, maktab yoki missiya..."
            className="w-full min-h-[44px] pl-9 pr-3 py-1.5 rounded-xl eco-glass-input text-xs outline-none"
          />
        </div>
      </Eco3DSurface>

      {/* Submissions List */}
      {filtered.length === 0 ? (
        <Eco3DSurface tone="card" className="p-10 text-center space-y-2">
          <Target className="w-10 h-10 text-[#3F7950] mx-auto" />
          <div className="text-sm font-black text-[#26352A]">
            {district} tumani bo‘yicha missiya dalillari topilmadi
          </div>
          <p className="text-xs text-[#73776C]">
            O‘quvchilar ekologik missiyalarga rasm yoki video yuborganda bu yerda ko‘rinadi.
          </p>
        </Eco3DSurface>
      ) : (
        <div className="space-y-3">
          {filtered.map(sub => {
            const mission = missionMap.get(sub.missionId);
            const isVideo =
              sub.mediaType === 'video' ||
              (sub.mediaUrl ? /\.(mp4|mov|webm|m4v|3gp|mkv)(\?|$)/i.test(sub.mediaUrl) : false);
            const isBusy = busyId === sub.id;

            return (
              <Eco3DSurface
                key={sub.id}
                tone="card"
                className="p-4 sm:p-5 flex flex-col lg:flex-row gap-4 justify-between"
              >
                <div className="flex flex-col sm:flex-row gap-4 flex-1 min-w-0">
                  {sub.mediaUrl ? (
                    isVideo ? (
                      <div className="relative w-full sm:w-44 h-36 rounded-2xl overflow-hidden border border-[#8B6545]/25 bg-[#26352A] shrink-0">
                        <video
                          src={resolveMediaUrl(sub.mediaUrl)}
                          controls
                          playsInline
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/75 text-white text-[10px] font-bold inline-flex items-center gap-1 pointer-events-none">
                          <Video className="w-3 h-3" />
                          Video
                        </span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewUrl({
                            url: resolveMediaUrl(sub.mediaUrl!),
                            isVideo: false,
                            title: sub.missionTitle,
                          })
                        }
                        className="relative w-full sm:w-40 h-36 rounded-2xl overflow-hidden border border-[#8B6545]/25 bg-[#E8DCC5] shrink-0 cursor-pointer group"
                      >
                        <img
                          src={resolveMediaUrl(sub.mediaUrl)}
                          alt={sub.missionTitle}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                      </button>
                    )
                  ) : (
                    <div className="w-full sm:w-36 h-32 rounded-2xl eco-glass-subtle flex items-center justify-center text-[#73776C] shrink-0">
                      <ImageIcon className="w-7 h-7" />
                    </div>
                  )}

                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm sm:text-base font-black text-[#26352A]">
                        {sub.missionTitle}
                      </h3>
                      {mission?.ecoSubcategory && (
                        <span className="px-2 py-0.5 rounded-full bg-[#EAF3EC] border border-[#3F7950]/35 text-[#3F7950] text-[10px] font-bold">
                          {resolveEcoSubcategoryLabel(mission.ecoSubcategory)}
                        </span>
                      )}
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                          sub.status === 'pending'
                            ? 'bg-[#FAF3E3] border-[#D6A83E]/45 text-[#8B6545]'
                            : sub.status === 'approved'
                            ? 'bg-[#EAF3EC] border-[#3F7950]/35 text-[#3F7950]'
                            : 'bg-rose-50 border-rose-300 text-rose-700'
                        }`}
                      >
                        {sub.status === 'pending'
                          ? 'Tekshiruvda'
                          : sub.status === 'approved'
                          ? 'Tasdiqlangan'
                          : 'Rad etilgan'}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-mono font-black text-[#8B6545] tabular-nums">
                        <Coins className="w-3.5 h-3.5 text-[#D6A83E]" />+{sub.awardedCoins} EC
                      </span>
                    </div>

                    <div className="text-xs text-[#73776C] font-semibold flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span>
                        O‘quvchi: <b className="text-[#26352A]">{sub.userName}</b>
                        {sub.userGrade ? ` · ${sub.userGrade}` : ''}
                      </span>
                      <span>· {sub.schoolName || 'Maktab ko‘rsatilmagan'}</span>
                      <span className="inline-flex items-center gap-1 text-[#73776C]">
                        <Clock className="w-3 h-3" />
                        {new Date(sub.createdAt).toLocaleDateString('uz-UZ')}
                      </span>
                    </div>

                    {sub.proofText && (
                      <p className="text-xs text-[#26352A] eco-well p-3 rounded-xl leading-relaxed">
                        {sub.proofText}
                      </p>
                    )}

                    {sub.aiCheck && (
                      <div
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-[11px] font-bold border ${
                          sub.aiCheck.isValidEco && !sub.aiCheck.isAiGenerated
                            ? 'bg-[#EAF3EC] border-[#3F7950]/35 text-[#3F7950]'
                            : 'bg-rose-50 border-rose-300 text-rose-700'
                        }`}
                      >
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span>AI tahlil: {sub.aiCheck.verdictUz}</span>
                      </div>
                    )}

                    {sub.adminNote && sub.status !== 'pending' && (
                      <div className="text-xs font-semibold text-rose-700">
                        Koordinator izohi: {sub.adminNote}
                      </div>
                    )}
                  </div>
                </div>

                {sub.status === 'pending' && (
                  <div className="flex flex-col justify-between gap-2 w-full lg:w-72 shrink-0">
                    <textarea
                      rows={2}
                      value={notes[sub.id] || ''}
                      onChange={e => setNotes(prev => ({ ...prev, [sub.id]: e.target.value }))}
                      placeholder="Izoh yozing (rad etishda sabab yozish majburiy)..."
                      className="w-full px-3 py-2 rounded-xl eco-glass-input text-xs outline-none"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleAction(sub, 'approve')}
                        className="flex-1 min-h-[44px] px-3 py-2 rounded-xl eco-btn-neon disabled:opacity-50 text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        {isBusy ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4" />
                        )}
                        <span>Tasdiqlash</span>
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleAction(sub, 'reject')}
                        className="flex-1 min-h-[44px] px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 disabled:opacity-50 text-rose-700 border border-rose-300 font-black text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <XCircle className="w-4 h-4" />
                        <span>Rad etish</span>
                      </button>
                    </div>
                  </div>
                )}
              </Eco3DSurface>
            );
          })}
        </div>
      )}

      {/* Fullscreen Image Lightbox */}
      {previewUrl && (
        <div
          onClick={() => setPreviewUrl(null)}
          className="fixed inset-0 z-50 bg-[#26352A]/75 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="max-w-3xl w-full rounded-3xl overflow-hidden eco-glass-modal shadow-2xl"
          >
            <div className="p-3.5 flex items-center justify-between border-b border-[#8B6545]/20 text-[#26352A] text-sm font-bold">
              <span className="truncate">{previewUrl.title}</span>
              <button
                type="button"
                onClick={() => setPreviewUrl(null)}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl eco-glass-subtle text-[#73776C] hover:text-[#26352A] cursor-pointer"
              >
                <XCircle className="w-4 h-4" />
              </button>
            </div>
            <img
              src={previewUrl.url}
              alt={previewUrl.title}
              referrerPolicy="no-referrer"
              className="w-full max-h-[75vh] object-contain bg-[#26352A]"
            />
          </div>
        </div>
      )}
    </div>
  );
};
