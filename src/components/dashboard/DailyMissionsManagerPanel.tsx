import React, { useState } from 'react';
import { CheckCircle2, Plus, Sparkles, Trash2, XCircle, Camera } from 'lucide-react';
import { useEco } from '../../context/EcoContext';
import { resolveMediaUrl } from '../../utils/api';
import {
  AnimatedMetricNumber,
  Eco3DSurface,
  EcoMetaLine,
  EcoSectionHeader,
} from '../common/Eco3DPrimitives';

export const DailyMissionsManagerPanel: React.FC = () => {
  const {
    dailyMissions,
    dailyMissionSubmissions,
    createDailyMission,
    deleteDailyMission,
    clearDailyMissions,
    reviewDailyMissionSubmission,
    showNotification,
  } = useEco();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [rewardCoins, setRewardCoins] = useState('50');
  const [saving, setSaving] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [reviewingId, setReviewingId] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      showNotification('Kunlik missiya nomini kiriting', 'warning');
      return;
    }
    setSaving(true);
    try {
      const res = await createDailyMission({
        title: title.trim(),
        description:
          description.trim() ||
          "Vazifani bajaring va tasdiqlovchi rasm yuklang. Maktab Sardori tasdiqlagach EcoCoin beriladi.",
        rewardCoins: Math.max(5, Number(rewardCoins) || 50),
      });
      if (res.success) {
        setTitle('');
        setDescription('');
        setRewardCoins('50');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await deleteDailyMission(id);
    } finally {
      setDeletingId(null);
    }
  };

  const handleClearAll = async () => {
    setClearing(true);
    try {
      await clearDailyMissions();
    } finally {
      setClearing(false);
    }
  };

  const pendingSubmissions = dailyMissionSubmissions.filter(s => s.status === 'pending');

  return (
    <div className="space-y-4">
      {/* Header & Create Form */}
      <Eco3DSurface variant="panel" className="p-4 sm:p-5 rounded-3xl space-y-4">
        <EcoSectionHeader
          eyebrow="Kunlik Faollik Tizimi"
          title="Bugungi Missiyalar Boshqaruvi"
          subtitle="Bu yerda qo‘shilgan vazifalar O‘quvchi Kabinetida ko‘rinadi va o‘quvchilarning Telegram chatiga yuboriladi."
          icon={<Sparkles className="w-5 h-5" />}
          action={
            dailyMissions.length > 0 ? (
              <button
                type="button"
                disabled={clearing}
                onClick={handleClearAll}
                className="min-h-[44px] px-4 py-2 rounded-xl eco-pressable bg-[#B84233]/30 hover:bg-[#B84233] hover:text-white border border-[#E06A59]/45 text-[#FCA5A5] text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4" />
                <span>{clearing ? 'Tozalanmoqda...' : 'Hammasini o‘chirish'}</span>
              </button>
            ) : undefined
          }
        />

        <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-12 gap-3 p-4 rounded-2xl eco-well">
          <div className="md:col-span-5 space-y-1">
            <label className="text-[11px] font-bold text-white">Missiya sarlavhasi</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Masalan: Maktab hovlisiga 3 ta gul ekish"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl eco-glass-input text-xs font-semibold outline-none focus:border-[#6EE7B7]"
            />
          </div>

          <div className="md:col-span-5 space-y-1">
            <label className="text-[11px] font-bold text-white">Vazifa tavsifi</label>
            <input
              type="text"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Qisqacha ko'rsatma..."
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl eco-glass-input text-xs font-semibold outline-none focus:border-[#6EE7B7]"
            />
          </div>

          <div className="md:col-span-2 space-y-1">
            <label className="text-[11px] font-bold text-white">Mukofot (EcoCoin)</label>
            <input
              type="number"
              min={5}
              max={5000}
              value={rewardCoins}
              onChange={e => setRewardCoins(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl eco-glass-input text-xs font-mono tabular-nums font-bold outline-none focus:border-[#6EE7B7]"
            />
          </div>

          <div className="md:col-span-12 flex justify-end pt-1">
            <button
              type="submit"
              disabled={saving}
              className="min-h-[44px] px-5 py-2.5 rounded-xl eco-btn-neon eco-pressable text-xs inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              <span>{saving ? 'Qo‘shilmoqda...' : 'Yangi Missiya Qo‘shish & Chatga Yuborish'}</span>
            </button>
          </div>
        </form>
      </Eco3DSurface>

      {/* Active Daily Missions List */}
      <Eco3DSurface variant="panel" className="p-4 sm:p-5 rounded-3xl space-y-3">
        <EcoSectionHeader
          eyebrow="Faol Ro‘yxat"
          title="Joriy Faol Kunlik Missiyalar"
          icon={<CheckCircle2 className="w-4 h-4" />}
          action={
            <span className="text-xs font-black text-[#6EE7B7] px-3 py-1.5 rounded-xl eco-well">
              <AnimatedMetricNumber value={dailyMissions.length} suffix=" ta" />
            </span>
          }
        />

        {dailyMissions.length === 0 ? (
          <div className="py-8 text-center text-xs text-[#CBD5CE] eco-well rounded-2xl border border-dashed border-white/20">
            Hozircha kunlik missiyalar yo‘q. Yuqoridagi forma orqali bugungi 3 ta missiyani qo‘shing.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {dailyMissions.map(m => (
              <div
                key={m.id}
                className="p-3.5 rounded-2xl eco-well flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="text-sm font-extrabold text-white truncate">{m.title}</div>
                  <EcoMetaLine items={[`+${m.rewardCoins} ECO`]} className="text-[#FFD166] font-mono" />
                  <p className="text-xs text-[#CBD5CE] line-clamp-2">{m.description}</p>
                </div>

                <button
                  type="button"
                  disabled={deletingId === m.id}
                  onClick={() => handleDelete(m.id)}
                  className="min-h-[42px] px-3.5 py-2 rounded-xl eco-pressable bg-[#B84233]/30 hover:bg-[#B84233] hover:text-white border border-[#E06A59]/45 text-[#FCA5A5] text-xs font-bold inline-flex items-center gap-1.5 shrink-0 self-start sm:self-center cursor-pointer transition-colors disabled:opacity-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{deletingId === m.id ? 'O‘chirilmoqda...' : 'O‘chirish'}</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </Eco3DSurface>

      {/* Pending Submissions Across All Schools (Super Admin Oversight) */}
      {pendingSubmissions.length > 0 && (
        <Eco3DSurface variant="panel" className="p-4 sm:p-5 rounded-3xl space-y-3.5">
          <EcoSectionHeader
            eyebrow="Moderatsiya Navbati"
            title="Tekshiruv Kutilayotgan O‘quvchi Rasmlari"
            icon={<Camera className="w-4 h-4" />}
            action={
              <span className="text-xs font-black text-[#FFD166] px-3 py-1.5 rounded-xl eco-well">
                <AnimatedMetricNumber value={pendingSubmissions.length} suffix=" ta" />
              </span>
            }
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {pendingSubmissions.map(sub => (
              <Eco3DSurface
                key={sub.id}
                variant="card"
                interactiveTilt
                className="p-3.5 rounded-2xl space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-white truncate">{sub.userName}</div>
                    <EcoMetaLine items={[sub.schoolName, sub.missionTitle]} />
                  </div>
                  <span className="font-mono tabular-nums text-xs font-black text-[#FFD166] shrink-0">
                    +{sub.awardedCoins} ECO
                  </span>
                </div>
                <div className="aspect-video rounded-xl eco-photo-frame overflow-hidden bg-black/40">
                  <img
                    src={resolveMediaUrl(sub.photoUrl)}
                    alt={sub.missionTitle}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={reviewingId === sub.id}
                    onClick={async () => {
                      setReviewingId(sub.id);
                      try {
                        await reviewDailyMissionSubmission(sub.id, 'approve');
                      } finally {
                        setReviewingId(null);
                      }
                    }}
                    className="flex-1 min-h-[44px] py-2 rounded-xl eco-btn-neon eco-pressable text-xs inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Tasdiqlash</span>
                  </button>
                  <button
                    type="button"
                    disabled={reviewingId === sub.id}
                    onClick={async () => {
                      setReviewingId(sub.id);
                      try {
                        await reviewDailyMissionSubmission(sub.id, 'reject');
                      } finally {
                        setReviewingId(null);
                      }
                    }}
                    className="min-h-[44px] px-3.5 py-2 rounded-xl eco-pressable bg-[#B84233]/30 hover:bg-[#B84233] hover:text-white border border-[#E06A59]/45 text-[#FCA5A5] text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Rad etish</span>
                  </button>
                </div>
              </Eco3DSurface>
            ))}
          </div>
        </Eco3DSurface>
      )}
    </div>
  );
};

