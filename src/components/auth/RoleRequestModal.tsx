import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Send,
  X,
  Lock,
  UserCheck,
  Building,
  GraduationCap,
  Sparkles,
  CheckCircle2,
  MapPin,
  Globe,
  Clock,
  AlertCircle,
} from 'lucide-react';
import { useEco } from '../../context/EcoContext';
import { UserRole } from '../../types/eco';
import { UZBEKISTAN_REGIONS, UZBEKISTAN_DISTRICTS } from '../../data/mockData';
import { Eco3DSurface, EcoMetaLine } from '../common/Eco3DPrimitives';

interface RoleRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetRole: UserRole | null;
}

export const RoleRequestModal: React.FC<RoleRequestModalProps> = ({
  isOpen,
  onClose,
  targetRole,
}) => {
  const { user, submitApplication, registrationApplications, triggerHaptic } = useEco();

  const [requestedRole, setRequestedRole] = useState<UserRole>(targetRole || 'school_admin');
  const [fullName, setFullName] = useState(user.fullName || '');
  const [telegramId, setTelegramId] = useState(user.telegramId ? String(user.telegramId) : '');
  const [region, setRegion] = useState(user.region || UZBEKISTAN_REGIONS[0]);
  const [district, setDistrict] = useState(
    user.district || (UZBEKISTAN_DISTRICTS[UZBEKISTAN_REGIONS[0]]?.[0] ?? '')
  );
  const [schoolNumber, setSchoolNumber] = useState(user.schoolNumber || '');
  const [officialSchoolName, setOfficialSchoolName] = useState(
    user.schoolName && user.schoolName !== 'Maktab kiritilmagan' ? user.schoolName : ''
  );
  const [contactInfo, setContactInfo] = useState(user.phoneNumber || user.email || '');
  const [verificationDetails, setVerificationDetails] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setRequestedRole(targetRole || 'school_admin');
    setFullName(user.fullName || '');
    setTelegramId(user.telegramId ? String(user.telegramId) : '');
    const reg = user.region || UZBEKISTAN_REGIONS[0];
    setRegion(reg);
    setDistrict(user.district || (UZBEKISTAN_DISTRICTS[reg]?.[0] ?? ''));
    setSchoolNumber(user.schoolNumber || '');
    setOfficialSchoolName(
      user.schoolName && user.schoolName !== 'Maktab kiritilmagan' ? user.schoolName : ''
    );
    setContactInfo(user.phoneNumber || user.email || '');
    setErrorMsg(null);
    setSubmitted(false);
  }, [isOpen, targetRole, user]);

  if (!isOpen) return null;

  const roleMeta: Record<UserRole, { title: string; desc: string; icon: any; color: string }> = {
    student: {
      title: "Eko-O'quvchi",
      desc: "Oddiy o'quvchi hisobi (avtomatik ruxsat)",
      icon: GraduationCap,
      color: 'text-[#6EE7B7]',
    },
    ambassador: {
      title: 'Maktab Eko-Elchisi',
      desc: 'Maktabda ekologik vazifalarni bajaruvchi va loyihalarni yurituvchi yetakchi',
      icon: Sparkles,
      color: 'text-[#7DD3FC]',
    },
    school_admin: {
      title: 'Maktab Sardori / Admini',
      desc: 'Faqat biriktirilgan maktab o‘quvchilari, elchilari va hisobotlarini boshqaruvchi mas’ul',
      icon: Building,
      color: 'text-[#38BDF8]',
    },
    district_coordinator: {
      title: 'Tuman Eko-Koordinatori',
      desc: 'Tuman miqyosidagi barcha maktablar va tuman koordinatorlari reytingi boshqaruvi',
      icon: MapPin,
      color: 'text-[#FFD166]',
    },
    regional_coordinator: {
      title: 'Viloyat Eko-Koordinatori',
      desc: 'Viloyat tumanlari taqqoslamasi va hududiy koordinatorlar faoliyatini nazorat qilish',
      icon: Globe,
      color: 'text-[#FCA5A5]',
    },
    moderator: {
      title: 'Mintaqaviy Moderator',
      desc: 'Hisobotlar va media faoliyatlarni tekshirish',
      icon: UserCheck,
      color: 'text-[#7DD3FC]',
    },
    super_admin: {
      title: 'Super Admin',
      desc: 'Markaziy platforma boshqaruvi',
      icon: ShieldAlert,
      color: 'text-[#FFD166]',
    },
    sponsor: {
      title: 'Homiy / Hamkor',
      desc: 'Ekologik loyiha va sovg‘alar homiysi',
      icon: Building,
      color: 'text-[#F5D08A]',
    },
  };

  const meta = roleMeta[requestedRole] || roleMeta.school_admin;
  const RoleIcon = meta.icon;

  const myApps = registrationApplications.filter(a => a.userId === user.uid).slice(0, 3);

  const handleRegionChange = (nextReg: string) => {
    setRegion(nextReg);
    setDistrict(UZBEKISTAN_DISTRICTS[nextReg]?.[0] || '');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!fullName.trim() || !region || !district || !schoolNumber.trim() || !officialSchoolName.trim() || !contactInfo.trim() || !verificationDetails.trim()) {
      setErrorMsg("Barcha majburiy ariza maydonlarini to'liq kiriting.");
      return;
    }

    setIsSubmitting(true);
    triggerHaptic('medium');
    const res = await submitApplication({
      fullName: fullName.trim(),
      telegramId: telegramId.trim(),
      telegramUsername: user.telegramUsername,
      region,
      district,
      schoolNumber: schoolNumber.trim(),
      officialSchoolName: officialSchoolName.trim(),
      requestedRole,
      contactInfo: contactInfo.trim(),
      verificationDetails: verificationDetails.trim(),
    });
    setIsSubmitting(false);

    if (res.success) {
      setSubmitted(true);
      triggerHaptic('success');
    } else {
      setErrorMsg(res.message);
    }
  };

  const handleClose = () => {
    setSubmitted(false);
    setVerificationDetails('');
    setErrorMsg(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-md overflow-y-auto">
      <Eco3DSurface
        variant="panel"
        className="w-full max-w-2xl rounded-3xl border-white/18 p-5 sm:p-6 space-y-4 relative my-6 text-white shadow-[0_24px_64px_rgba(0,0,0,0.55)]"
      >
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 min-w-[44px] min-h-[44px] p-2 rounded-xl text-[#CBD5CE] hover:text-white eco-well flex items-center justify-center transition-colors cursor-pointer"
          aria-label="Yopish"
        >
          <X className="w-4 h-4" />
        </button>

        {!submitted ? (
          <>
            <div className="flex items-start gap-3.5 pr-12">
              <div className="w-11 h-11 rounded-2xl eco-well border-[#FFD166]/45 text-[#FFD166] flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5 text-[#FFD166]" />
              </div>
              <div className="space-y-1">
                <EcoMetaLine
                  items={['Rasmiy Lavozim Arizasi', 'Ierarxik Tasdiqlash']}
                  className="text-[10px] font-black uppercase tracking-wider text-[#F5D08A]"
                />
                <h3 className="font-display text-lg font-black text-white leading-tight">
                  {meta.title} Lavozimiga Ariza Topshirish
                </h3>
                <p className="text-xs text-[#CBD5CE]">
                  Eko-Elchi arizasi to‘g‘ridan-to‘g‘ri ko‘rsatilgan maktab sardoriga, Maktab Sardori tuman koordinatoriga, Tuman Koordinatori esa viloyat koordinatoriga (hamda Super Adminga) borib tushadi.
                </p>
              </div>
            </div>

            {myApps.length > 0 && (
              <div className="p-3.5 rounded-2xl eco-well space-y-2">
                <div className="text-[10px] font-black uppercase tracking-wider text-[#CBD5CE] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#6EE7B7]" /> So‘nggi arizalaringiz holati
                </div>
                {myApps.map(app => (
                  <div key={app.id} className="flex items-center justify-between text-xs border-t border-white/12 pt-2">
                    <div>
                      <span className="font-bold text-white">{app.requestedRoleName || app.requestedRole}</span>
                      <span className="text-[#CBD5CE]"> · {app.officialSchoolName}</span>
                      {app.adminNote && (
                        <div className="text-[11px] text-[#F5D08A] mt-0.5">Izoh: {app.adminNote}</div>
                      )}
                    </div>
                    <span
                      className={`text-[11px] font-bold uppercase ${
                        app.status === 'approved'
                          ? 'text-[#6EE7B7]'
                          : app.status === 'rejected'
                          ? 'text-[#FCA5A5]'
                          : 'text-[#FFD166]'
                      }`}
                    >
                      {app.status === 'needs_info' ? "Qo'shimcha ma'lumot" : app.status}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="p-3.5 rounded-2xl eco-well flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className={`p-2.5 rounded-xl eco-glass-card ${meta.color} shrink-0`}>
                  <RoleIcon className="w-5 h-5" />
                </div>
                <div className="text-xs min-w-0">
                  <div className="font-bold text-white">{meta.title}</div>
                  <div className="text-[#CBD5CE] text-[11px] leading-snug">{meta.desc}</div>
                </div>
              </div>
              <select
                value={requestedRole}
                onChange={e => setRequestedRole(e.target.value as UserRole)}
                className="min-h-[44px] px-3 py-2 rounded-xl eco-glass-input text-xs font-bold focus:outline-none focus:border-[#6EE7B7] shrink-0"
              >
                <option value="ambassador" className="bg-[#141B17] text-white">Maktab Eko-Elchisi</option>
                <option value="school_admin" className="bg-[#141B17] text-white">Maktab Sardori</option>
                <option value="district_coordinator" className="bg-[#141B17] text-white">Tuman Koordinatori</option>
                <option value="regional_coordinator" className="bg-[#141B17] text-white">Viloyat Koordinatori</option>
              </select>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-[#B84233]/25 backdrop-blur-md border border-[#E06A59]/45 text-[#FCA5A5] text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-[#FCA5A5]" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-white mb-1">
                    To‘liq ism-familiya <span className="text-[#FCA5A5]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    placeholder="Masalan: Azizbek Karimov"
                    className="w-full min-h-[44px] px-3 py-2.5 rounded-xl eco-glass-input text-xs focus:outline-none focus:border-[#6EE7B7]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-white mb-1">
                    Telegram User ID
                  </label>
                  <input
                    type="text"
                    value={telegramId}
                    onChange={e => setTelegramId(e.target.value)}
                    placeholder="Masalan: 8832599080"
                    className="w-full min-h-[44px] px-3 py-2.5 rounded-xl eco-glass-input text-xs font-mono tabular-nums focus:outline-none focus:border-[#6EE7B7]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-white mb-1">
                    Viloyat <span className="text-[#FCA5A5]">*</span>
                  </label>
                  <select
                    value={region}
                    onChange={e => handleRegionChange(e.target.value)}
                    className="w-full min-h-[44px] px-3 py-2.5 rounded-xl eco-glass-input text-xs focus:outline-none focus:border-[#6EE7B7]"
                  >
                    {UZBEKISTAN_REGIONS.map(r => (
                      <option key={r} value={r} className="bg-[#141B17] text-white">{r}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-white mb-1">
                    Tuman / Shahar <span className="text-[#FCA5A5]">*</span>
                  </label>
                  <select
                    value={district}
                    onChange={e => setDistrict(e.target.value)}
                    className="w-full min-h-[44px] px-3 py-2.5 rounded-xl eco-glass-input text-xs focus:outline-none focus:border-[#6EE7B7]"
                  >
                    {(UZBEKISTAN_DISTRICTS[region] || []).map(d => (
                      <option key={d} value={d} className="bg-[#141B17] text-white">{d}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-white mb-1">
                    Maktab raqami <span className="text-[#FCA5A5]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={schoolNumber}
                    onChange={e => setSchoolNumber(e.target.value)}
                    placeholder="Masalan: 17"
                    className="w-full min-h-[44px] px-3 py-2.5 rounded-xl eco-glass-input text-xs font-mono tabular-nums focus:outline-none focus:border-[#6EE7B7]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-white mb-1">
                    Rasmiy maktab nomi <span className="text-[#FCA5A5]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={officialSchoolName}
                    onChange={e => setOfficialSchoolName(e.target.value)}
                    placeholder="Masalan: Toshkent sh. 17-sonli umumta'lim maktabi"
                    className="w-full min-h-[44px] px-3 py-2.5 rounded-xl eco-glass-input text-xs focus:outline-none focus:border-[#6EE7B7]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-white mb-1">
                  Aloqa ma'lumoti (Telefon / Email) <span className="text-[#FCA5A5]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={contactInfo}
                  onChange={e => setContactInfo(e.target.value)}
                  placeholder="+998 90 123 45 67"
                  className="w-full min-h-[44px] px-3 py-2.5 rounded-xl eco-glass-input text-xs font-mono tabular-nums focus:outline-none focus:border-[#6EE7B7]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-white mb-1">
                  Qo'shimcha tasdiqlovchi ma'lumot (Lavozim asosi, tavsiya, sinf) <span className="text-[#FCA5A5]">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  value={verificationDetails}
                  onChange={e => setVerificationDetails(e.target.value)}
                  placeholder="Masalan: Maktab sardoriman, direktor o'rinbosari tavsiyasi va 10-A sinf eko-guruhi rahbariman..."
                  className="w-full px-3.5 py-2.5 rounded-xl eco-glass-input text-xs resize-none focus:outline-none focus:border-[#6EE7B7]"
                />
              </div>

              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleClose}
                  className="flex-1 py-2.5 rounded-xl eco-glass-subtle text-xs font-bold text-[#CBD5CE] hover:text-white transition-colors cursor-pointer min-h-[44px]"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-2.5 rounded-xl eco-btn-neon disabled:opacity-50 text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer min-h-[44px]"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>
                    {isSubmitting
                      ? 'Yuborilmoqda...'
                      : requestedRole === 'ambassador'
                      ? 'Maktab Sardoriga Yuborish'
                      : requestedRole === 'school_admin'
                      ? 'Tuman Koordinatoriga Yuborish'
                      : requestedRole === 'district_coordinator'
                      ? 'Viloyat Koordinatoriga Yuborish'
                      : 'Arizani Yuborish'}
                  </span>
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="text-center py-6 space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-[#2D6A42]/35 border border-[#6EE7B7]/40 text-[#6EE7B7] mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-black text-white">
                Arizangiz Mas’ul Rahbarga Yuborildi!
              </h3>
              <p className="text-xs text-[#CBD5CE] max-w-sm mx-auto leading-relaxed">
                {requestedRole === 'ambassador'
                  ? 'Ko‘rsatilgan maktab sardori (va Super Admin) arizangizni tekshirib tasdiqlashi bilan kabinetingiz ochiladi.'
                  : requestedRole === 'school_admin'
                  ? 'Tuman koordinatoringiz (va Super Admin) arizangizni ko‘rib chiqqanidan so‘ng maktab sardori kabineti faollashadi.'
                  : 'Mas’ul koordinator va Super Admin tasdig‘idan so‘ng Telegram orqali xabar keladi.'}
              </p>
            </div>
            <button
              onClick={handleClose}
              className="px-6 py-2.5 rounded-xl eco-btn-neon text-xs uppercase tracking-wider min-h-[44px] cursor-pointer"
            >
              Tushundim
            </button>
          </div>
        )}
      </Eco3DSurface>
    </div>
  );
};
