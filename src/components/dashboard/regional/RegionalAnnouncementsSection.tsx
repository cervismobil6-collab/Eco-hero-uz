import React, { useMemo, useState } from 'react';
import {
  Megaphone,
  Send,
  Bell,
  Pin,
  CheckCircle2,
  AlertTriangle,
  Users,
  Globe,
  MessageSquare,
} from 'lucide-react';
import {
  Notification,
  RegionalAnnouncementRecord,
  RegionalDistrictSummary,
} from '../../../types/eco';
import { EcoTelegramChatPanel } from '../../chat/EcoTelegramChatPanel';
import { slugifyRegionalKey } from './regionalTypes';

interface RegionalAnnouncementsSectionProps {
  region: string;
  districts: RegionalDistrictSummary[];
  announcements: RegionalAnnouncementRecord[];
  notifications: Notification[];
  onSendAnnouncement: (payload: {
    title: string;
    message: string;
    targetMode: 'all_districts' | 'selected_districts';
    targetDistricts?: string[];
    targetAudience: 'all' | 'district_coordinator' | 'school_admin' | 'ambassador' | 'student';
    priority?: 'normal' | 'urgent';
    pinToHome?: boolean;
    sendTelegram?: boolean;
    region?: string;
  }) => Promise<{ success: boolean; announcement?: RegionalAnnouncementRecord; error?: string }>;
  onMarkNotificationRead: (id: string) => void;
}

export const RegionalAnnouncementsSection: React.FC<RegionalAnnouncementsSectionProps> = ({
  region,
  districts,
  announcements,
  notifications,
  onSendAnnouncement,
  onMarkNotificationRead,
}) => {
  const [subTab, setSubTab] = useState<'compose' | 'inbox' | 'chat'>('compose');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [targetMode, setTargetMode] = useState<'all_districts' | 'selected_districts'>('all_districts');
  const [selectedDistricts, setSelectedDistricts] = useState<string[]>([]);
  const [targetAudience, setTargetAudience] = useState<
    'all' | 'district_coordinator' | 'school_admin' | 'ambassador' | 'student'
  >('all');
  const [priority, setPriority] = useState<'normal' | 'urgent'>('normal');
  const [pinToHome, setPinToHome] = useState(true);
  const [sendTelegram, setSendTelegram] = useState(true);
  const [sending, setSending] = useState(false);

  const districtNames = useMemo(() => districts.map(d => d.district), [districts]);
  const unreadCount = notifications.filter(n => !n.read).length;

  const toggleDistrict = (dist: string) => {
    setSelectedDistricts(prev =>
      prev.includes(dist) ? prev.filter(d => d !== dist) : [...prev, dist]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim() || sending) return;
    if (targetMode === 'selected_districts' && selectedDistricts.length === 0) return;
    setSending(true);
    try {
      const res = await onSendAnnouncement({
        title: title.trim(),
        message: message.trim(),
        targetMode,
        targetDistricts: targetMode === 'selected_districts' ? selectedDistricts : undefined,
        targetAudience,
        priority,
        pinToHome,
        sendTelegram,
        region,
      });
      if (res.success) {
        setTitle('');
        setMessage('');
        setSelectedDistricts([]);
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'compose' as const, label: "E'lon Yuborish & Bosh Sahifa", icon: Megaphone, badge: 0 },
          { id: 'inbox' as const, label: 'Viloyat Bildirishnomalari', icon: Bell, badge: unreadCount },
          { id: 'chat' as const, label: 'Koordinatorlar Guruh Chati', icon: MessageSquare, badge: 0 },
        ].map(t => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id)}
            className={`px-4 py-2.5 min-h-[44px] rounded-xl text-xs font-extrabold inline-flex items-center gap-2 transition-all cursor-pointer ${
              subTab === t.id
                ? 'eco-btn-neon'
                : 'eco-glass-subtle text-emerald-100/75 hover:text-white'
            }`}
          >
            <t.icon className="w-4 h-4 shrink-0" />
            <span>{t.label}</span>
            {t.badge > 0 && (
              <span className="px-1.5 py-0.5 rounded-md bg-rose-500 text-white text-[10px] font-black tabular-nums">
                {t.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {subTab === 'compose' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Compose Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 p-4 sm:p-5 rounded-2xl eco-glass-card space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Megaphone className="w-5 h-5 text-[#00F5A0]" />
                <h3 className="text-base font-black text-white">Viloyat E&apos;lonini Yaratish</h3>
              </div>
              <span className="text-[11px] font-semibold text-emerald-100/70">{region}</span>
            </div>

            {/* Target Mode */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setTargetMode('all_districts')}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer min-h-[54px] ${
                  targetMode === 'all_districts'
                    ? 'bg-emerald-500/20 border-[#00F5A0]/50 text-[#00F5A0]'
                    : 'eco-glass-subtle text-emerald-100/75 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-black">
                  <Globe className="w-4 h-4" />
                  <span>Barcha tumanlarga</span>
                </div>
                <div className="text-[11px] opacity-80">Butun {region} bo‘ylab</div>
              </button>
              <button
                type="button"
                onClick={() => setTargetMode('selected_districts')}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer min-h-[54px] ${
                  targetMode === 'selected_districts'
                    ? 'bg-emerald-500/20 border-[#00F5A0]/50 text-[#00F5A0]'
                    : 'eco-glass-subtle text-emerald-100/75 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-black">
                  <Users className="w-4 h-4" />
                  <span>Alohida tumanlarga</span>
                </div>
                <div className="text-[11px] opacity-80">Tanlangan tumanlar ({selectedDistricts.length})</div>
              </button>
            </div>

            {targetMode === 'selected_districts' && (
              <div className="p-3 rounded-2xl eco-glass-subtle space-y-2">
                <div className="flex items-center justify-between text-[11px] font-bold text-emerald-100/75">
                  <span>Tumanlarni tanlang:</span>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedDistricts(
                        selectedDistricts.length === districtNames.length ? [] : districtNames
                      )
                    }
                    className="min-h-[36px] px-2 text-[#00F5A0] hover:underline cursor-pointer"
                  >
                    {selectedDistricts.length === districtNames.length ? 'Barchasini bekor' : 'Barchasini tanlash'}
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto">
                  {districtNames.map(dist => {
                    const active = selectedDistricts.includes(dist);
                    return (
                      <button
                        key={dist}
                        type="button"
                        onClick={() => toggleDistrict(dist)}
                        className={`px-2.5 py-1.5 min-h-[38px] rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                          active
                            ? 'eco-btn-neon'
                            : 'eco-glass-subtle text-emerald-100/80 hover:text-white'
                        }`}
                      >
                        {dist}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-emerald-100/85">Kimga yuborilsin</label>
                <select
                  value={targetAudience}
                  onChange={e => setTargetAudience(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl eco-glass-input text-xs font-semibold outline-none"
                >
                  <option value="all" className="bg-[#041B12] text-white">Barcha foydalanuvchilarga</option>
                  <option value="district_coordinator" className="bg-[#041B12] text-white">Faqat tuman koordinatorlariga</option>
                  <option value="school_admin" className="bg-[#041B12] text-white">Maktab sardorlariga</option>
                  <option value="ambassador" className="bg-[#041B12] text-white">Eco Elchilarga</option>
                  <option value="student" className="bg-[#041B12] text-white">O‘quvchilarga</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-emerald-100/85">Muhimlik darajasi</label>
                <select
                  value={priority}
                  onChange={e => setPriority(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl eco-glass-input text-xs font-semibold outline-none"
                >
                  <option value="normal" className="bg-[#041B12] text-white">Oddiy xabar</option>
                  <option value="urgent" className="bg-[#041B12] text-white">Shoshilinch / Muhim</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-emerald-100/85">E&apos;lon sarlavhasi</label>
              <input
                type="text"
                required
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Masalan: Shanba kuni umumviloyat ko‘chat ekish aksiyasi"
                className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl eco-glass-input text-xs font-semibold outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-emerald-100/85">Xabar matni</label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={e => setMessage(e.target.value)}
                placeholder="Barcha tafsilotlar, vaqt va topshiriqlarni kiriting..."
                className="w-full px-3.5 py-2.5 rounded-xl eco-glass-input text-xs font-medium outline-none resize-none"
              />
            </div>

            <div className="space-y-2 pt-1">
              <label className="flex items-center gap-2.5 text-xs font-bold text-emerald-100/90 cursor-pointer">
                <input
                  type="checkbox"
                  checked={pinToHome}
                  onChange={e => setPinToHome(e.target.checked)}
                  className="w-4 h-4 accent-[#00F5A0] rounded"
                />
                <span>Bosh sahifada muhim e&apos;lon sifatida chiqarish</span>
              </label>
              <label className="flex items-center gap-2.5 text-xs font-bold text-emerald-100/90 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sendTelegram}
                  onChange={e => setSendTelegram(e.target.checked)}
                  className="w-4 h-4 accent-[#00F5A0] rounded"
                />
                <span>Telegram bot orqali koordinatorlarga tezkor yuborish</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={sending || (targetMode === 'selected_districts' && selectedDistricts.length === 0)}
              className="w-full py-3 min-h-[44px] rounded-xl eco-btn-neon text-xs font-black inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>{sending ? 'Yuborilmoqda...' : "E'lonni Nashr Qilish"}</span>
            </button>
          </form>

          {/* Sent Announcements History */}
          <div className="lg:col-span-5 p-4 sm:p-5 rounded-2xl eco-glass-card space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-white">Yuborilgan Viloyat E&apos;lonlari</h3>
              <span className="text-xs font-mono tabular-nums text-emerald-100/70">{announcements.length} ta</span>
            </div>

            <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
              {announcements.map(ann => (
                <div
                  key={ann.id}
                  className="p-3.5 rounded-xl eco-glass-subtle space-y-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-black text-xs text-white flex items-center gap-1.5">
                      {ann.priority === 'urgent' && <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />}
                      <span>{ann.title}</span>
                    </div>
                    {ann.pinToHome && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#00F5A0] shrink-0">
                        <Pin className="w-3 h-3" /> Bosh sahifa
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-emerald-100/80 line-clamp-3">{ann.message}</p>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-emerald-100/60 pt-1">
                    <span>
                      {ann.targetMode === 'all_districts'
                        ? 'Barcha tumanlar'
                        : `${ann.targetDistricts?.length || 0} ta tuman`}
                    </span>
                    <span className="font-mono tabular-nums">
                      {ann.recipientsCount} qabul qiluvchi · {new Date(ann.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
              {announcements.length === 0 && (
                <div className="py-12 text-center text-xs text-emerald-100/60">
                  Hozircha viloyat e&apos;lonlari yuborilmagan.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {subTab === 'inbox' && (
        <div className="p-4 sm:p-5 rounded-2xl eco-glass-card space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-white">Bildirishnomalar Markazi</h3>
            <span className="text-xs text-emerald-100/70 tabular-nums">O‘qilmagan: {unreadCount}</span>
          </div>
          <div className="space-y-2">
            {notifications.map(n => (
              <div
                key={n.id}
                className={`p-3.5 rounded-xl border flex items-start justify-between gap-3 ${
                  n.read
                    ? 'eco-glass-subtle opacity-75'
                    : 'bg-emerald-500/10 border-[#00F5A0]/35'
                }`}
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="text-xs font-black text-white">{n.title}</div>
                  <div className="text-xs text-emerald-100/80">{n.message}</div>
                  <div className="text-[10px] text-emerald-100/55 font-mono">
                    {new Date(n.createdAt).toLocaleString()}
                  </div>
                </div>
                {!n.read && (
                  <button
                    type="button"
                    onClick={() => onMarkNotificationRead(n.id)}
                    className="px-3 py-2 min-h-[44px] rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-[#00F5A0] text-[11px] font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>O‘qildi</span>
                  </button>
                )}
              </div>
            ))}
            {notifications.length === 0 && (
              <div className="py-10 text-center text-xs text-emerald-100/60">Bildirishnomalar yo‘q</div>
            )}
          </div>
        </div>
      )}

      {subTab === 'chat' && (
        <EcoTelegramChatPanel
          defaultChannelId={`reg_group:${slugifyRegionalKey(region || 'toshkent_shahri')}`}
          title={`${region} — Viloyat va Tuman Koordinatorlari Aloqasi`}
        />
      )}
    </div>
  );
};
