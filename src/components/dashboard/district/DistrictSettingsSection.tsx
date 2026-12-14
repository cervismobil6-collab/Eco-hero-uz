import React, { useMemo, useState } from 'react';
import { Settings, Lock, History, Search, CheckCircle2, User, Sun, Moon } from 'lucide-react';
import { AuditLog, DistrictSectionId } from '../../../types/eco';
import { useEco } from '../../../context/EcoContext';
import { Eco3DSurface, EcoSectionHeader } from '../../common/Eco3DPrimitives';

interface DistrictSettingsSectionProps {
  auditLogs: AuditLog[];
  onNavigate: (section: DistrictSectionId) => void;
}

export const DistrictSettingsSection: React.FC<DistrictSettingsSectionProps> = ({
  auditLogs,
  onNavigate,
}) => {
  const { user, theme, toggleTheme, updateUserProfile, apiFetch, showNotification } = useEco();

  const [fullName, setFullName] = useState(user.fullName || '');
  const [phoneNumber, setPhoneNumber] = useState(user.phoneNumber || '');
  const [telegramUsername, setTelegramUsername] = useState(user.telegramUsername || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingPass, setSavingPass] = useState(false);

  const [logSearch, setLogSearch] = useState('');
  const [logActionFilter, setLogActionFilter] = useState('all');

  const uniqueActions = useMemo(
    () => Array.from(new Set(auditLogs.map(l => l.action).filter(Boolean))).slice(0, 20),
    [auditLogs]
  );

  const filteredLogs = useMemo(() => {
    const q = logSearch.trim().toLowerCase();
    return auditLogs.filter(l => {
      if (logActionFilter !== 'all' && l.action !== logActionFilter) return false;
      if (!q) return true;
      return `${l.action} ${l.actorName} ${l.targetCollection} ${JSON.stringify(l.details || {})}`
        .toLowerCase()
        .includes(q);
    });
  }, [auditLogs, logSearch, logActionFilter]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return;
    setSavingProfile(true);
    try {
      await updateUserProfile({
        fullName: fullName.trim(),
        phoneNumber: phoneNumber.trim(),
        telegramUsername: telegramUsername.trim(),
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      showNotification("Yangi parol kamida 6 ta belgidan iborat bo'lishi kerak", 'warning');
      return;
    }
    setSavingPass(true);
    try {
      const res = await apiFetch('/api/user/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showNotification(data.error || "Parol o'zgartirilmadi", 'warning');
        return;
      }
      setCurrentPassword('');
      setNewPassword('');
      showNotification('Parolingiz muvaffaqiyatli yangilandi!', 'success');
    } catch {
      showNotification("Server bilan bog'lanishda xatolik", 'warning');
    } finally {
      setSavingPass(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
        {/* Profile Form */}
        <form
          onSubmit={handleSaveProfile}
          className="p-4 rounded-2xl eco-glass-card space-y-3"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-[#3F7950]" />
              <h3 className="text-sm font-black text-[#26352A]">Koordinator profili</h3>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              className="px-3 py-1.5 min-h-[38px] rounded-xl eco-glass-subtle flex items-center gap-1.5 font-bold text-[#26352A] hover:bg-[#E8DCC5] cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5 text-[#D6A83E]" /> : <Moon className="w-3.5 h-3.5 text-[#3F7950]" />}
              <span>{theme === 'dark' ? 'Yorug‘ rejim' : 'Tungi rejim'}</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl eco-well">
            <div>
              <div className="text-[10px] text-[#73776C]">Viloyat</div>
              <div className="font-bold text-[#26352A]">{user.region}</div>
            </div>
            <div>
              <div className="text-[10px] text-[#73776C]">Tuman</div>
              <div className="font-bold text-[#3F7950]">{user.district}</div>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[#73776C] mb-1">To‘liq ism</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={e => setFullName(e.target.value)}
              className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl eco-glass-input outline-none"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-bold text-[#73776C] mb-1">Telefon</label>
              <input
                type="text"
                value={phoneNumber}
                onChange={e => setPhoneNumber(e.target.value)}
                className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl eco-glass-input outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#73776C] mb-1">Telegram @username</label>
              <input
                type="text"
                value={telegramUsername}
                onChange={e => setTelegramUsername(e.target.value)}
                className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl eco-glass-input outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="w-full py-2.5 min-h-[44px] eco-btn-neon rounded-xl flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{savingProfile ? 'Saqlanmoqda...' : 'Profilni saqlash'}</span>
          </button>
        </form>

        {/* Password + Quick Config */}
        <div className="space-y-4">
          <form
            onSubmit={handleChangePassword}
            className="p-4 rounded-2xl eco-glass-card space-y-3"
          >
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#8B6545]" />
              <h3 className="text-sm font-black text-[#26352A]">Xavfsizlik va parol</h3>
            </div>
            <input
              type="password"
              value={currentPassword}
              onChange={e => setCurrentPassword(e.target.value)}
              placeholder="Joriy parol (agar o'rnatilgan bo'lsa)"
              className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl eco-glass-input outline-none"
            />
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              placeholder="Yangi parol (kamida 6 belgi)"
              className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl eco-glass-input outline-none"
            />
            <button
              type="submit"
              disabled={savingPass}
              className="w-full py-2.5 min-h-[44px] rounded-xl eco-glass-subtle text-[#26352A] font-black hover:border-[#3F7950]/50 cursor-pointer disabled:opacity-50"
            >
              {savingPass ? 'Yangilanmoqda...' : 'Parolni yangilash'}
            </button>
          </form>

          <Eco3DSurface tone="card" className="p-4 flex items-center justify-between gap-3">
            <div>
              <div className="font-black text-sm text-[#26352A] flex items-center gap-1.5">
                <Settings className="w-4 h-4 text-[#3F7950]" />
                <span>Oylik reyting chegarasi va sovrinlar</span>
              </div>
              <p className="text-[11px] text-[#73776C] mt-0.5">
                O‘quvchilar reytingi chegarasi va sovg‘a nomlarini sozlash
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('district_ratings')}
              className="px-3.5 py-2 min-h-[44px] rounded-xl bg-[#EAF3EC] text-[#3F7950] border border-[#3F7950]/35 font-black shrink-0 cursor-pointer hover:bg-[#3F7950] hover:text-[#F5F1E7] transition-colors"
            >
              Sozlash →
            </button>
          </Eco3DSurface>
        </div>
      </div>

      {/* District-Scoped Audit Log */}
      <Eco3DSurface tone="card" className="p-4 space-y-3 text-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <EcoSectionHeader
            eyebrow="Xavfsizlik jurnali"
            title={`Tuman boshqaruv audit tarixi (${filteredLogs.length})`}
            icon={History}
          />
          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#73776C] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={logSearch}
                onChange={e => setLogSearch(e.target.value)}
                placeholder="Audit qidiruv..."
                className="pl-8 pr-3 py-1.5 min-h-[44px] rounded-xl eco-glass-input outline-none"
              />
            </div>
            <select
              value={logActionFilter}
              onChange={e => setLogActionFilter(e.target.value)}
              className="px-3 py-1.5 min-h-[44px] rounded-xl eco-glass-input font-bold outline-none"
            >
              <option value="all" className="bg-[#F5F1E7] text-[#26352A]">Harakat: Barchasi</option>
              {uniqueActions.map(act => (
                <option key={act} value={act} className="bg-[#F5F1E7] text-[#26352A]">
                  {act}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredLogs.length === 0 ? (
          <div className="py-6 text-center text-[#73776C]">Audit yozuvlari topilmadi.</div>
        ) : (
          <div className="overflow-x-auto max-h-80 overflow-y-auto">
            <table className="w-full text-left text-[#26352A]">
              <thead className="sticky top-0 bg-[#E8DCC5] text-[10px] font-black uppercase text-[#26352A] border-b border-[#8B6545]/20">
                <tr>
                  <th className="px-3 py-2.5">Vaqt</th>
                  <th className="px-3 py-2.5">Ijrochi</th>
                  <th className="px-3 py-2.5">Harakat</th>
                  <th className="px-3 py-2.5">Tafsilotlar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#8B6545]/15">
                {filteredLogs.slice(0, 60).map((log, i) => (
                  <tr key={log.id || i}>
                    <td className="px-3 py-2.5 font-mono text-[#73776C] whitespace-nowrap tabular-nums">
                      {new Date(log.timestamp).toLocaleString('uz-UZ')}
                    </td>
                    <td className="px-3 py-2.5 font-bold text-[#26352A] whitespace-nowrap">{log.actorName}</td>
                    <td className="px-3 py-2.5">
                      <span className="px-2 py-0.5 rounded-md bg-[#EAF3EC] border border-[#3F7950]/30 text-[#3F7950] text-[10px] font-black">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[11px] text-[#73776C] max-w-sm truncate">
                      {JSON.stringify(log.details || {})}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Eco3DSurface>
    </div>
  );
};
