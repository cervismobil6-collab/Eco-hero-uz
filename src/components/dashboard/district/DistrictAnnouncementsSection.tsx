import React, { useState } from 'react';
import { Megaphone, Send, Bell, MessageSquare, CheckCheck, AlertTriangle } from 'lucide-react';
import { DistrictAnnouncementRecord, Notification, School } from '../../../types/eco';
import { useEco } from '../../../context/EcoContext';
import { EcoTelegramChatPanel } from '../../chat/EcoTelegramChatPanel';
import { Eco3DSurface, EcoSectionHeader } from '../../common/Eco3DPrimitives';

interface DistrictAnnouncementsSectionProps {
  district: string;
  schools: School[];
  announcements: DistrictAnnouncementRecord[];
  notifications: Notification[];
  initialChatChannelId?: string;
  onRefresh: () => Promise<void>;
}

export const DistrictAnnouncementsSection: React.FC<DistrictAnnouncementsSectionProps> = ({
  district,
  schools,
  announcements,
  notifications,
  initialChatChannelId,
  onRefresh,
}) => {
  const { sendDistrictAnnouncement, markNotificationRead } = useEco();

  const [view, setView] = useState<'announcements' | 'chat'>(initialChatChannelId ? 'chat' : 'announcements');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [targetAudience, setTargetAudience] = useState<'all' | 'school_admin' | 'ambassador' | 'student'>('all');
  const [schoolId, setSchoolId] = useState('all');
  const [priority, setPriority] = useState<'normal' | 'urgent'>('normal');
  const [sendTelegram, setSendTelegram] = useState(true);
  const [sending, setSending] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;
    setSending(true);
    try {
      const res = await sendDistrictAnnouncement({
        title: title.trim(),
        message: message.trim(),
        targetAudience,
        priority,
        schoolId: schoolId !== 'all' ? schoolId : undefined,
        sendTelegram,
      });
      if (res.success) {
        setTitle('');
        setMessage('');
        await onRefresh();
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-4">
      <Eco3DSurface tone="panel" className="p-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setView('announcements')}
            className={`px-3.5 py-2 min-h-[44px] rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer ${
              view === 'announcements'
                ? 'eco-btn-neon'
                : 'eco-glass-subtle text-emerald-100/80 hover:text-white'
            }`}
          >
            <Megaphone className="w-3.5 h-3.5" />
            <span>Tuman E'lonlari & Bildirishnomalar</span>
          </button>
          <button
            type="button"
            onClick={() => setView('chat')}
            className={`px-3.5 py-2 min-h-[44px] rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer ${
              view === 'chat'
                ? 'eco-btn-neon'
                : 'eco-glass-subtle text-emerald-100/80 hover:text-white'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Sardorlar & Viloyat bilan Chat</span>
          </button>
        </div>
      </Eco3DSurface>

      {view === 'chat' ? (
        <EcoTelegramChatPanel
          defaultChannelId={initialChatChannelId || undefined}
          title={`${district} · Sardorlar & Koordinatorlar Chati`}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Announcement Composer */}
          <form
            onSubmit={handleSend}
            className="p-4 rounded-2xl eco-glass-card space-y-3 text-xs"
          >
            <div className="flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-[#00F5A0]" />
              <h3 className="text-sm font-black text-white">Tuman bo‘ylab rasmiy e'lon yuborish</h3>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-emerald-100/70 mb-1">Sarlavha *</label>
              <input
                type="text"
                required
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Masalan: Shanba kuni umumtuman hashar!"
                className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl eco-glass-input outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-emerald-100/70 mb-1">Auditoriya</label>
                <select
                  value={targetAudience}
                  onChange={e => setTargetAudience(e.target.value as any)}
                  className="w-full px-3 py-2 min-h-[44px] rounded-xl eco-glass-input font-bold outline-none"
                >
                  <option value="all" className="bg-[#041B12] text-white">Barcha a'zolar</option>
                  <option value="school_admin" className="bg-[#041B12] text-white">Maktab sardorlari</option>
                  <option value="ambassador" className="bg-[#041B12] text-white">Eco Elchilar</option>
                  <option value="student" className="bg-[#041B12] text-white">O‘quvchilar</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-emerald-100/70 mb-1">Maktab</label>
                <select
                  value={schoolId}
                  onChange={e => setSchoolId(e.target.value)}
                  className="w-full px-3 py-2 min-h-[44px] rounded-xl eco-glass-input font-bold outline-none"
                >
                  <option value="all" className="bg-[#041B12] text-white">Barcha maktablar</option>
                  {schools.map(s => (
                    <option key={s.id} value={s.id} className="bg-[#041B12] text-white">
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-emerald-100/70 mb-1">Muhimlik</label>
                <select
                  value={priority}
                  onChange={e => setPriority(e.target.value as any)}
                  className="w-full px-3 py-2 min-h-[44px] rounded-xl eco-glass-input font-bold outline-none"
                >
                  <option value="normal" className="bg-[#041B12] text-white">Oddiy e'lon</option>
                  <option value="urgent" className="bg-[#041B12] text-white">Shoshilinch (Muhim)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-emerald-100/70 mb-1">Xabar matni *</label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={e => setMessage(e.target.value)}
                placeholder="Batafsil topshiriq, vaqt va manzilni kiriting..."
                className="w-full px-3.5 py-2.5 rounded-xl eco-glass-input outline-none"
              />
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-emerald-100/85 cursor-pointer min-h-[44px]">
              <input
                type="checkbox"
                checked={sendTelegram}
                onChange={e => setSendTelegram(e.target.checked)}
                className="w-4 h-4 accent-[#00F5A0] rounded"
              />
              <span>Telegram bot ulangan foydalanuvchilarga ham yuborish</span>
            </label>

            <button
              type="submit"
              disabled={sending}
              className="w-full py-3 min-h-[44px] eco-btn-neon rounded-xl flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>{sending ? 'Yuborilmoqda...' : "E'lonni yuborish"}</span>
            </button>
          </form>

          {/* Right Column: Sent Announcements + Inbox Notifications */}
          <div className="space-y-4">
            <Eco3DSurface tone="card" className="p-4 space-y-3 text-xs">
              <EcoSectionHeader
                eyebrow="Kiruvchi oqim"
                title={`Sizning bildirishnomalaringiz${unreadCount > 0 ? ` (${unreadCount})` : ''}`}
                icon={Bell}
                action={
                  unreadCount > 0 ? (
                    <button
                      type="button"
                      onClick={() => markNotificationRead('__all__')}
                      className="text-[11px] font-bold text-[#00F5A0] inline-flex items-center gap-1 cursor-pointer min-h-[36px]"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      <span>Barchasini o‘qish</span>
                    </button>
                  ) : undefined
                }
              />
              {notifications.length === 0 ? (
                <div className="py-5 text-center text-emerald-100/60">Bildirishnomalar yo‘q.</div>
              ) : (
                <div className="space-y-2 max-h-52 overflow-y-auto">
                  {notifications.slice(0, 12).map(n => (
                    <div
                      key={n.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => !n.read && markNotificationRead(n.id)}
                      onKeyDown={e => {
                        if ((e.key === 'Enter' || e.key === ' ') && !n.read) {
                          e.preventDefault();
                          markNotificationRead(n.id);
                        }
                      }}
                      className={`p-3 rounded-xl border cursor-pointer ${
                        n.read
                          ? 'eco-well opacity-75'
                          : 'bg-emerald-500/15 border-emerald-500/35'
                      }`}
                    >
                      <div className="flex justify-between gap-2 font-bold text-white">
                        <span className="truncate">{n.title}</span>
                        <span className="text-[10px] text-emerald-100/60 shrink-0 tabular-nums">
                          {new Date(n.createdAt).toLocaleDateString('uz-UZ')}
                        </span>
                      </div>
                      <p className="text-[11px] text-emerald-100/75 mt-0.5">{n.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </Eco3DSurface>

            <Eco3DSurface tone="card" className="p-4 space-y-3 text-xs">
              <EcoSectionHeader
                eyebrow="Tuman arxivi"
                title={`Yuborilgan tuman e'lonlari (${announcements.length})`}
                icon={Megaphone}
              />
              {announcements.length === 0 ? (
                <div className="py-5 text-center text-emerald-100/60">Hali tuman e'lonlari yuborilmagan.</div>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {announcements.map(ann => (
                    <div
                      key={ann.id}
                      className="p-3 rounded-xl eco-well space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="font-black text-white flex items-center gap-1.5">
                          {ann.priority === 'urgent' && <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />}
                          <span>{ann.title}</span>
                        </div>
                        <span className="text-[10px] text-emerald-100/55 tabular-nums">
                          {new Date(ann.createdAt).toLocaleDateString('uz-UZ')}
                        </span>
                      </div>
                      <p className="text-[11px] text-emerald-100/75">{ann.message}</p>
                      <div className="text-[10px] text-[#00F5A0] font-bold tabular-nums">
                        {ann.schoolName || 'Barcha maktablar'} · {ann.recipientsCount} ta qabul qiluvchi
                        {ann.telegramDeliveredCount ? ` · Telegram: ${ann.telegramDeliveredCount}` : ''}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Eco3DSurface>
          </div>
        </div>
      )}
    </div>
  );
};
