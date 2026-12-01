import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  AtSign,
  Bell,
  Bot,
  Camera,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Globe,
  KeyRound,
  Laptop,
  Link2,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MessageSquare,
  MonitorSmartphone,
  Moon,
  Palette,
  Phone,
  School as SchoolIcon,
  Settings,
  ShieldCheck,
  Smartphone,
  Sun,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useEco } from '../../context/EcoContext';
import { NATIONAL_THEME_PRESETS } from '../../config/themes';
import { SiteThemeId } from '../../types/eco';
import { UZBEKISTAN_DISTRICTS, UZBEKISTAN_REGIONS } from '../../data/mockData';
import { openAdTargetUrl, parseApiJson, resolveMediaUrl } from '../../utils/api';
import realisticAvatarImg from '../../assets/images/profile_avatar_realistic_1795605008121.jpg';

type PanelTab = 'personal' | 'security' | 'preferences';

const LANGUAGE_OPTIONS: { code: 'uz' | 'ru' | 'en'; label: string }[] = [
  { code: 'uz', label: 'O‘zbek tili (Lotin)' },
  { code: 'ru', label: 'Русский язык' },
  { code: 'en', label: 'English' },
];

export const CabinetProfileSettingsPanel: React.FC = () => {
  const {
    user,
    schools,
    theme,
    toggleTheme,
    profileSettingsOpen,
    profileSettingsInitialSection,
    closeProfileSettings,
    updateUserProfile,
    uploadMediaFile,
    createTelegramLinkToken,
    linkGoogleAccount,
    linkTelegramMiniApp,
    requestPhoneOtp,
    verifyPhoneOtp,
    activeSessions,
    linkedAccounts,
    fetchActiveSessions,
    revokeSession,
    logoutUser,
    apiFetch,
    showNotification,
    setActiveTab: setGlobalTab,
    siteSettings,
    language,
    setLanguage,
    t,
    userThemePresetId,
    setUserThemePresetId,
    resolvedThemeId,
    resolveSiteImage,
  } = useEco();

  const [activeTab, setActiveTab] = useState<PanelTab>(profileSettingsInitialSection || 'personal');
  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  // Personal + school form
  const [fullName, setFullName] = useState(user.fullName || '');
  const [username, setUsername] = useState(user.username ? `@${user.username.replace(/^@/, '')}` : '');
  const [phoneNumber, setPhoneNumber] = useState(user.phoneNumber || '');
  const [email, setEmail] = useState(
    user.email && !user.email.endsWith('@telegram.ecohero.uz') && !user.email.endsWith('@ecohero.uz')
      ? user.email
      : ''
  );
  const [region, setRegion] = useState(user.region || UZBEKISTAN_REGIONS[0]);
  const [district, setDistrict] = useState(
    user.district || (UZBEKISTAN_DISTRICTS[user.region || UZBEKISTAN_REGIONS[0]] || [])[0] || ''
  );
  const [schoolName, setSchoolName] = useState(
    user.schoolName && user.schoolName !== 'Maktab kiritilmagan' ? user.schoolName : ''
  );
  const [grade, setGrade] = useState(user.grade || '9-sinf');
  const [savingPersonal, setSavingPersonal] = useState(false);
  const [personalError, setPersonalError] = useState<string | null>(null);

  // Password form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Provider linking states
  const [linkingGoogle, setLinkingGoogle] = useState(false);
  const [linkingTgMiniApp, setLinkingTgMiniApp] = useState(false);
  const [tgLinkLoading, setTgLinkLoading] = useState(false);
  const [tgLinkCode, setTgLinkCode] = useState<string | null>(null);
  const [tgLinkUrl, setTgLinkUrl] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Phone verification / linking OTP
  const [phoneToLink, setPhoneToLink] = useState(user.phoneNumber || '+998 ');
  const [otpRequested, setOtpRequested] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpDeliveryNote, setOtpDeliveryNote] = useState<string | null>(null);
  const [phoneBusy, setPhoneBusy] = useState(false);

  // Sessions
  const [loadingSessions, setLoadingSessions] = useState(false);
  const [revokingId, setRevokingId] = useState<string | null>(null);

  // Preferences
  const [allowMessages, setAllowMessages] = useState<boolean>(user.allowStudentMessages ?? true);
  const [notifsEnabled, setNotifsEnabled] = useState<boolean>(user.notificationsEnabled ?? true);
  const [preferredLang, setPreferredLang] = useState<'uz' | 'ru' | 'en'>(user.preferredLanguage || 'uz');

  useEffect(() => {
    if (profileSettingsOpen) {
      setActiveTab(profileSettingsInitialSection || 'personal');
      setFullName(user.fullName || '');
      setUsername(user.username ? `@${user.username.replace(/^@/, '')}` : '');
      setPhoneNumber(user.phoneNumber || '');
      setEmail(
        user.email && !user.email.endsWith('@telegram.ecohero.uz') && !user.email.endsWith('@ecohero.uz')
          ? user.email
          : ''
      );
      setRegion(user.region || UZBEKISTAN_REGIONS[0]);
      setDistrict(
        user.district || (UZBEKISTAN_DISTRICTS[user.region || UZBEKISTAN_REGIONS[0]] || [])[0] || ''
      );
      setSchoolName(user.schoolName && user.schoolName !== 'Maktab kiritilmagan' ? user.schoolName : '');
      setGrade(user.grade || '9-sinf');
      setPhoneToLink(user.phoneNumber || '+998 ');
      setAllowMessages(user.allowStudentMessages ?? true);
      setNotifsEnabled(user.notificationsEnabled ?? true);
      setPreferredLang(user.preferredLanguage || language || 'uz');
      setPersonalError(null);
      setPasswordFeedback(null);
      setLoadingSessions(true);
      fetchActiveSessions().finally(() => setLoadingSessions(false));
    }
  }, [profileSettingsOpen, profileSettingsInitialSection, language]);

  if (!profileSettingsOpen) return null;

  const avatarCandidate = resolveMediaUrl(user.profileImage || user.avatarUrl || '');
  const defaultAvatarFallback =
    resolveMediaUrl(resolveSiteImage('defaultAvatarUrl', realisticAvatarImg)) || realisticAvatarImg;
  const isGoogleLinked =
    Boolean(user.linkedProviders?.includes('google')) ||
    linkedAccounts.some((a) => a.provider === 'google') ||
    Boolean(
      user.email &&
        !user.email.endsWith('@telegram.ecohero.uz') &&
        !user.email.endsWith('@ecohero.uz')
    );
  const isTelegramLinked =
    Boolean(user.telegramId || user.telegramChatId) ||
    Boolean(user.linkedProviders?.includes('telegram')) ||
    linkedAccounts.some((a) => a.provider === 'telegram');

  const tgWebAppInitData =
    typeof window !== 'undefined' ? (window as any).Telegram?.WebApp?.initData : '';

  const districtOptions = UZBEKISTAN_DISTRICTS[region] || [];
  const schoolSuggestions = schools.filter(
    (s) =>
      (!region || s.region.toLowerCase() === region.toLowerCase()) &&
      (!district || s.district.toLowerCase() === district.toLowerCase())
  );

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const up = await uploadMediaFile(file, file.name);
      if (up.success && up.url) {
        await updateUserProfile({ profileImage: up.url, avatarUrl: up.url });
        setAvatarFailed(false);
      } else {
        showNotification(up.error || 'Rasm yuklanmadi', 'warning');
      }
    } finally {
      setUploadingAvatar(false);
      e.target.value = '';
    }
  };

  const handleSavePersonal = async (e: React.FormEvent) => {
    e.preventDefault();
    setPersonalError(null);
    if (fullName.trim().length < 2) {
      setPersonalError("Ism va familiya kamida 2 ta belgidan iborat bo'lishi kerak.");
      return;
    }
    setSavingPersonal(true);
    try {
      const cleanUname = username.trim().replace(/^@+/, '').toLowerCase();
      await updateUserProfile({
        fullName: fullName.trim(),
        username: cleanUname,
        phoneNumber: phoneNumber.trim(),
        ...(email.trim() ? { email: email.trim().toLowerCase() } : {}),
        region,
        district,
        schoolName: schoolName.trim() || user.schoolName,
        grade: grade.trim(),
      });
    } catch (err: any) {
      setPersonalError(err?.message || 'Ma’lumotlarni saqlashda xatolik yuz berdi.');
    } finally {
      setSavingPersonal(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordFeedback(null);
    if (newPassword.length < 6) {
      setPasswordFeedback({ ok: false, text: "Yangi parol kamida 6 ta belgidan iborat bo'lishi kerak." });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordFeedback({ ok: false, text: 'Yangi parol va tasdiqlash mos kelmadi.' });
      return;
    }

    setSavingPassword(true);
    try {
      const hasPasswordAlready =
        Boolean(user.linkedProviders?.includes('password')) ||
        linkedAccounts.some((a) => a.provider === 'password');

      if (!currentPassword.trim() && !hasPasswordAlready) {
        const res = await apiFetch('/api/auth/link-provider', {
          method: 'POST',
          body: JSON.stringify({
            provider: 'password',
            email: email.trim() || user.email,
            password: newPassword,
          }),
        });
        const data = await parseApiJson<any>(res);
        if (!res.ok || !data?.success) {
          setPasswordFeedback({ ok: false, text: data?.error || 'Parol o‘rnatib bo‘lmadi.' });
          return;
        }
        setPasswordFeedback({ ok: true, text: 'Parol muvaffaqiyatli o‘rnatildi!' });
        setNewPassword('');
        setConfirmPassword('');
        return;
      }

      const res = await apiFetch('/api/user/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await parseApiJson<any>(res);
      if (!res.ok || !data?.success) {
        setPasswordFeedback({ ok: false, text: data?.error || 'Parolni yangilab bo‘lmadi.' });
        return;
      }
      setPasswordFeedback({ ok: true, text: data?.message || 'Parol muvaffaqiyatli yangilandi!' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLinkGoogle = async () => {
    setLinkingGoogle(true);
    try {
      await linkGoogleAccount();
    } catch (err: any) {
      showNotification(err?.message || 'Google hisobini ulab bo‘lmadi', 'warning');
    } finally {
      setLinkingGoogle(false);
    }
  };

  const handleGenerateTelegramCode = async () => {
    setTgLinkLoading(true);
    try {
      const res = await createTelegramLinkToken();
      if (res.success && res.code) {
        setTgLinkCode(res.code);
        setTgLinkUrl(res.deepLink || null);
      } else {
        showNotification(res.error || 'Telegram kodi yaratilmadi', 'warning');
      }
    } finally {
      setTgLinkLoading(false);
    }
  };

  const handleLinkMiniApp = async () => {
    setLinkingTgMiniApp(true);
    try {
      await linkTelegramMiniApp();
    } catch (err: any) {
      showNotification(err?.message || 'Telegram Mini App ulanmadi', 'warning');
    } finally {
      setLinkingTgMiniApp(false);
    }
  };

  const handleRequestPhoneOtp = async () => {
    setPhoneBusy(true);
    setOtpDeliveryNote(null);
    try {
      const res = await requestPhoneOtp(phoneToLink);
      setOtpDeliveryNote(res.message || 'Tasdiqlash so‘rovi yuborildi.');
      if (res.success && res.deliveryChannel === 'telegram') {
        setOtpRequested(true);
      }
    } catch (err: any) {
      setOtpDeliveryNote(err?.message || 'Kod yuborishda xatolik');
    } finally {
      setPhoneBusy(false);
    }
  };

  const handleVerifyPhoneOtp = async () => {
    setPhoneBusy(true);
    try {
      await verifyPhoneOtp(phoneToLink, otpCode);
      setOtpRequested(false);
      setOtpCode('');
      setOtpDeliveryNote('Telefon raqami yagona hisobingizga muvaffaqiyatli tasdiqlandi!');
    } catch (err: any) {
      setOtpDeliveryNote(err?.message || "Kod noto'g'ri yoki muddati tugagan");
    } finally {
      setPhoneBusy(false);
    }
  };

  const handleRevokeSession = async (sessionId: string) => {
    setRevokingId(sessionId);
    try {
      await revokeSession(sessionId);
    } finally {
      setRevokingId(null);
    }
  };

  const handleSavePreferences = async () => {
    setLanguage(preferredLang);
    await updateUserProfile({
      allowStudentMessages: allowMessages,
      notificationsEnabled: notifsEnabled,
      preferredLanguage: preferredLang,
    });
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[130] flex items-end sm:items-center justify-center sm:p-4 bg-black/75 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.98 }}
          className="w-full max-w-2xl max-h-[92vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#061812] border border-slate-200 dark:border-emerald-500/25 shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-emerald-500/15 flex items-center justify-between gap-3 shrink-0">
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-[#00F5A0]">
                Yagona Profil va Xavfsizlik
              </span>
              <h2 className="text-lg font-black text-slate-900 dark:text-white leading-tight">
                Profilni tahrirlash va Akkaunt
              </h2>
            </div>
            <button
              type="button"
              onClick={closeProfileSettings}
              aria-label="Yopish"
              className="p-2 rounded-xl bg-slate-100 dark:bg-[#040D0A] text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Section Switcher */}
          <div className="px-4 sm:px-5 pt-3 pb-2 border-b border-slate-100 dark:border-emerald-500/10 flex gap-1.5 overflow-x-auto shrink-0">
            {[
              { id: 'personal' as const, label: 'Shaxsiy ma’lumotlar', icon: User },
              { id: 'security' as const, label: 'Xavfsizlik va akkaunt', icon: ShieldCheck },
              { id: 'preferences' as const, label: 'Sozlamalar', icon: Settings },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap cursor-pointer min-h-[40px] transition-all ${
                    active
                      ? 'bg-gradient-to-r from-[#00F5A0] to-[#10B981] text-[#04110B] shadow-sm'
                      : 'bg-slate-100 dark:bg-[#040D0A] text-slate-600 dark:text-slate-300 hover:text-emerald-400'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
            {activeTab === 'personal' && (
              <form onSubmit={handleSavePersonal} className="space-y-4">
                {/* Avatar Upload */}
                <div className="flex items-center gap-4 p-3.5 rounded-2xl bg-slate-50 dark:bg-[#040D0A] border border-slate-200 dark:border-emerald-500/15">
                  <div className="relative shrink-0">
                    <img
                      src={!avatarFailed && avatarCandidate ? avatarCandidate : defaultAvatarFallback}
                      alt={user.fullName}
                      onError={() => setAvatarFailed(true)}
                      className="w-16 h-16 rounded-2xl object-cover border-2 border-emerald-400/50"
                    />
                    <button
                      type="button"
                      disabled={uploadingAvatar}
                      onClick={() => avatarInputRef.current?.click()}
                      className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-emerald-500 text-[#04110B] flex items-center justify-center shadow-md cursor-pointer"
                      aria-label="Profil rasmini yuklash"
                    >
                      {uploadingAvatar ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Camera className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <input
                      ref={avatarInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      className="hidden"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-black text-slate-900 dark:text-white truncate">
                      {user.fullName}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-emerald-300/70">
                      Profil rasmini galereyadan yuklang (JPG/PNG)
                    </div>
                  </div>
                </div>

                {personalError && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 dark:text-rose-300 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{personalError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                      Ism va familiya
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 min-h-[44px] rounded-xl bg-slate-50 dark:bg-[#040D0A] border border-slate-200 dark:border-emerald-500/20 text-xs text-slate-900 dark:text-white outline-none focus:border-emerald-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                      Username
                    </label>
                    <div className="relative">
                      <AtSign className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="@eco_hero"
                        className="w-full pl-9 pr-3 py-2.5 min-h-[44px] rounded-xl bg-slate-50 dark:bg-[#040D0A] border border-slate-200 dark:border-emerald-500/20 text-xs text-slate-900 dark:text-white font-mono outline-none focus:border-emerald-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                      Telefon raqami
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="tel"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        placeholder="+998 90 123 45 67"
                        className="w-full pl-9 pr-3 py-2.5 min-h-[44px] rounded-xl bg-slate-50 dark:bg-[#040D0A] border border-slate-200 dark:border-emerald-500/20 text-xs text-slate-900 dark:text-white font-mono outline-none focus:border-emerald-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                      Email manzili
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="misol@gmail.com"
                        className="w-full pl-9 pr-3 py-2.5 min-h-[44px] rounded-xl bg-slate-50 dark:bg-[#040D0A] border border-slate-200 dark:border-emerald-500/20 text-xs text-slate-900 dark:text-white outline-none focus:border-emerald-400"
                      />
                    </div>
                  </div>
                </div>

                {/* School Info */}
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#040D0A] border border-slate-200 dark:border-emerald-500/15 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-black text-emerald-600 dark:text-[#00F5A0]">
                    <SchoolIcon className="w-4 h-4" />
                    <span>Maktab ma’lumotlari</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                        Viloyat
                      </label>
                      <select
                        value={region}
                        onChange={(e) => {
                          const next = e.target.value;
                          setRegion(next);
                          const list = UZBEKISTAN_DISTRICTS[next] || [];
                          setDistrict(list[0] || '');
                        }}
                        className="w-full px-3 py-2.5 min-h-[44px] rounded-xl bg-white dark:bg-[#061812] border border-slate-200 dark:border-emerald-500/20 text-xs text-slate-900 dark:text-white outline-none focus:border-emerald-400"
                      >
                        {UZBEKISTAN_REGIONS.map((reg) => (
                          <option key={reg} value={reg}>
                            {reg}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                        Tuman / Shahar
                      </label>
                      <select
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        className="w-full px-3 py-2.5 min-h-[44px] rounded-xl bg-white dark:bg-[#061812] border border-slate-200 dark:border-emerald-500/20 text-xs text-slate-900 dark:text-white outline-none focus:border-emerald-400"
                      >
                        {districtOptions.map((dist) => (
                          <option key={dist} value={dist}>
                            {dist}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                        Maktab nomi / raqami
                      </label>
                      <input
                        type="text"
                        list="cabinet-school-suggestions"
                        value={schoolName}
                        onChange={(e) => setSchoolName(e.target.value)}
                        placeholder="Masalan: 17-maktab"
                        className="w-full px-3 py-2.5 min-h-[44px] rounded-xl bg-white dark:bg-[#061812] border border-slate-200 dark:border-emerald-500/20 text-xs text-slate-900 dark:text-white outline-none focus:border-emerald-400"
                      />
                      <datalist id="cabinet-school-suggestions">
                        {schoolSuggestions.map((s) => (
                          <option key={s.id} value={s.name} />
                        ))}
                      </datalist>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                        Sinf / Guruh
                      </label>
                      <input
                        type="text"
                        value={grade}
                        onChange={(e) => setGrade(e.target.value)}
                        placeholder="9-'A'"
                        className="w-full px-3 py-2.5 min-h-[44px] rounded-xl bg-white dark:bg-[#061812] border border-slate-200 dark:border-emerald-500/20 text-xs text-slate-900 dark:text-white outline-none focus:border-emerald-400"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingPersonal}
                  className="w-full py-3 min-h-[46px] rounded-2xl bg-gradient-to-r from-[#00F5A0] to-[#10B981] text-[#04110B] font-black text-xs uppercase tracking-wider border-b-[3px] border-emerald-700 cursor-pointer disabled:opacity-50"
                >
                  {savingPersonal ? 'Saqlanmoqda...' : 'Shaxsiy ma’lumotlarni saqlash'}
                </button>
              </form>
            )}

            {activeTab === 'security' && (
              <div className="space-y-4">
                {/* Connected Login Methods (Google + Telegram + Phone) */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#040D0A] border border-slate-200 dark:border-emerald-500/15 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-black text-slate-900 dark:text-white">
                    <Link2 className="w-4 h-4 text-emerald-500" />
                    <span>Yagona Akkauntga Ulangan Usullar</span>
                  </div>

                  {/* Google Link Card */}
                  <div className="p-3 rounded-xl bg-white dark:bg-[#061812] border border-slate-200 dark:border-emerald-500/15 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <span>Google hisobi</span>
                        {isGoogleLinked && (
                          <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-500 text-[9px] font-black">
                            ULANGAN
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {isGoogleLinked
                          ? user.email
                          : 'Google akkauntingizni shu profilga biriktiring'}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={linkingGoogle}
                      onClick={handleLinkGoogle}
                      className="px-3 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-600 dark:text-[#00F5A0] text-[11px] font-extrabold whitespace-nowrap cursor-pointer min-h-[40px]"
                    >
                      {linkingGoogle
                        ? 'Ulanmoqda...'
                        : isGoogleLinked
                        ? 'Qayta ulash'
                        : 'Google hisobini ulash'}
                    </button>
                  </div>

                  {/* Telegram Link Card */}
                  <div className="p-3 rounded-xl bg-white dark:bg-[#061812] border border-slate-200 dark:border-emerald-500/15 space-y-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                          <Bot className="w-3.5 h-3.5 text-sky-400" />
                          <span>Telegram hisobi</span>
                          {isTelegramLinked && (
                            <span className="px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-400 text-[9px] font-black">
                              ULANGAN
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {isTelegramLinked
                            ? `${user.telegramUsername || ''} (ID: ${user.telegramId || user.telegramChatId})`
                            : 'Telegram bot va Mini App orqali bitta balansga ulaning'}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {tgWebAppInitData && (
                          <button
                            type="button"
                            disabled={linkingTgMiniApp}
                            onClick={handleLinkMiniApp}
                            className="px-2.5 py-2 rounded-xl bg-sky-500/15 border border-sky-500/30 text-sky-400 text-[11px] font-extrabold cursor-pointer min-h-[40px]"
                          >
                            {linkingTgMiniApp ? '...' : 'Mini App ulash'}
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={tgLinkLoading}
                          onClick={handleGenerateTelegramCode}
                          className="px-3 py-2 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-sky-500 dark:text-sky-300 text-[11px] font-extrabold whitespace-nowrap cursor-pointer min-h-[40px]"
                        >
                          {tgLinkLoading
                            ? 'Yaratilmoqda...'
                            : isTelegramLinked
                            ? 'Yangi kod'
                            : 'Telegram hisobini ulash'}
                        </button>
                      </div>
                    </div>

                    {tgLinkCode && (
                      <div className="p-2.5 rounded-xl bg-sky-500/10 border border-sky-500/25 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div>
                          <span className="text-slate-500 dark:text-slate-300">Botga yuborish kodi: </span>
                          <code className="font-mono font-black text-sky-400">{tgLinkCode}</code>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(tgLinkCode);
                              setCopiedCode(true);
                              setTimeout(() => setCopiedCode(false), 2000);
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#040D0A] border border-sky-500/30 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            {copiedCode ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                            Nusxa
                          </button>
                          {tgLinkUrl && (
                            <button
                              type="button"
                              onClick={() => openAdTargetUrl(tgLinkUrl)}
                              className="px-2.5 py-1.5 rounded-lg bg-sky-500 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                            >
                              Botni ochish
                              <ExternalLink className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Phone Link / OTP */}
                  <div className="p-3 rounded-xl bg-white dark:bg-[#061812] border border-slate-200 dark:border-emerald-500/15 space-y-2">
                    <div className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Telefon raqamini biriktirish / tasdiqlash</span>
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="tel"
                        value={phoneToLink}
                        onChange={(e) => setPhoneToLink(e.target.value)}
                        placeholder="+998 90 123 45 67"
                        className="flex-1 px-3 py-2 min-h-[40px] rounded-xl bg-slate-50 dark:bg-[#040D0A] border border-slate-200 dark:border-emerald-500/20 text-xs font-mono text-slate-900 dark:text-white outline-none"
                      />
                      <button
                        type="button"
                        disabled={phoneBusy}
                        onClick={handleRequestPhoneOtp}
                        className="px-3 py-2 min-h-[40px] rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-500 text-[11px] font-extrabold whitespace-nowrap cursor-pointer"
                      >
                        {phoneBusy ? '...' : 'Kod olish'}
                      </button>
                    </div>
                    {otpRequested && (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={otpCode}
                          onChange={(e) => setOtpCode(e.target.value)}
                          placeholder="6 xonali kod"
                          maxLength={6}
                          className="flex-1 px-3 py-2 min-h-[40px] rounded-xl bg-slate-50 dark:bg-[#040D0A] border border-emerald-500/30 text-xs font-mono tracking-widest text-slate-900 dark:text-white outline-none"
                        />
                        <button
                          type="button"
                          disabled={phoneBusy}
                          onClick={handleVerifyPhoneOtp}
                          className="px-3 py-2 min-h-[40px] rounded-xl bg-emerald-500 text-[#04110B] text-[11px] font-black cursor-pointer"
                        >
                          Tasdiqlash
                        </button>
                      </div>
                    )}
                    {otpDeliveryNote && (
                      <p className="text-[11px] text-emerald-600 dark:text-emerald-300">{otpDeliveryNote}</p>
                    )}
                  </div>
                </div>

                {/* Change Password */}
                <form
                  onSubmit={handlePasswordChange}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-[#040D0A] border border-slate-200 dark:border-emerald-500/15 space-y-3"
                >
                  <div className="flex items-center gap-2 text-xs font-black text-slate-900 dark:text-white">
                    <KeyRound className="w-4 h-4 text-amber-400" />
                    <span>Parolni o‘zgartirish</span>
                  </div>

                  {passwordFeedback && (
                    <div
                      className={`p-2.5 rounded-xl text-xs flex items-center gap-2 border ${
                        passwordFeedback.ok
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                          : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                      }`}
                    >
                      {passwordFeedback.ok ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                      ) : (
                        <AlertCircle className="w-4 h-4 shrink-0" />
                      )}
                      <span>{passwordFeedback.text}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Joriy parol (bo'lsa)"
                      className="px-3 py-2.5 min-h-[42px] rounded-xl bg-white dark:bg-[#061812] border border-slate-200 dark:border-emerald-500/20 text-xs text-slate-900 dark:text-white outline-none"
                    />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Yangi parol (6+ belgi)"
                      className="px-3 py-2.5 min-h-[42px] rounded-xl bg-white dark:bg-[#061812] border border-slate-200 dark:border-emerald-500/20 text-xs text-slate-900 dark:text-white outline-none"
                    />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Yangi parolni tasdiqlang"
                      className="px-3 py-2.5 min-h-[42px] rounded-xl bg-white dark:bg-[#061812] border border-slate-200 dark:border-emerald-500/20 text-xs text-slate-900 dark:text-white outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={savingPassword}
                    className="px-4 py-2.5 min-h-[42px] rounded-xl bg-amber-400 text-[#04110B] text-xs font-black uppercase tracking-wider cursor-pointer disabled:opacity-50"
                  >
                    {savingPassword ? 'Yangilanmoqda...' : 'Parolni saqlash'}
                  </button>
                </form>

                {/* Active Device Sessions */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#040D0A] border border-slate-200 dark:border-emerald-500/15 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-black text-slate-900 dark:text-white">
                      <MonitorSmartphone className="w-4 h-4 text-emerald-400" />
                      <span>Boshqa qurilmalardagi faol seanslar ({activeSessions.length})</span>
                    </div>
                    {activeSessions.length > 1 && (
                      <button
                        type="button"
                        disabled={revokingId === 'others'}
                        onClick={() => handleRevokeSession('others')}
                        className="px-2.5 py-1.5 rounded-lg bg-rose-500/15 text-rose-400 text-[10px] font-black uppercase tracking-wider hover:bg-rose-500 hover:text-white transition-colors cursor-pointer"
                      >
                        Barchasini yopish
                      </button>
                    )}
                  </div>

                  {loadingSessions ? (
                    <div className="py-4 flex items-center justify-center text-xs text-slate-400 gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                      <span>Seanslar yuklanmoqda...</span>
                    </div>
                  ) : activeSessions.length === 0 ? (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Faqat joriy qurilmangizda seans mavjud.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {activeSessions.map((sess) => {
                        const isMobile = sess.platform === 'android' || sess.platform === 'telegram';
                        return (
                          <div
                            key={sess.id}
                            className="p-3 rounded-xl bg-white dark:bg-[#061812] border border-slate-200 dark:border-emerald-500/15 flex items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
                                {isMobile ? <Smartphone className="w-4 h-4" /> : <Laptop className="w-4 h-4" />}
                              </div>
                              <div className="min-w-0">
                                <div className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5 truncate">
                                  <span className="truncate">{sess.deviceName}</span>
                                  {sess.isCurrent && (
                                    <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 text-[9px] font-black">
                                      JORIY
                                    </span>
                                  )}
                                </div>
                                <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                                  {sess.platform.toUpperCase()} · {sess.loginMethod}
                                  {sess.ipMasked ? ` · ${sess.ipMasked}` : ''}
                                </div>
                              </div>
                            </div>
                            {!sess.isCurrent && (
                              <button
                                type="button"
                                disabled={revokingId === sess.id}
                                onClick={() => handleRevokeSession(sess.id)}
                                className="p-2 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white transition-colors cursor-pointer shrink-0"
                                title="Seansni yopish"
                              >
                                {revokingId === sess.id ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <Trash2 className="w-3.5 h-3.5" />
                                )}
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Logout */}
                <button
                  type="button"
                  onClick={async () => {
                    closeProfileSettings();
                    await logoutUser();
                    setGlobalTab('home');
                  }}
                  className="w-full py-3 min-h-[44px] rounded-2xl bg-rose-500/15 hover:bg-rose-500 text-rose-500 hover:text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Hisobdan chiqish
                </button>
              </div>
            )}

            {activeTab === 'preferences' && (
              <div className="space-y-3.5">
                {/* Light / Dark Mode */}
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#040D0A] border border-slate-200 dark:border-emerald-500/15 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {theme === 'dark' ? (
                      <Moon className="w-5 h-5 text-emerald-400" />
                    ) : (
                      <Sun className="w-5 h-5 text-amber-500" />
                    )}
                    <div>
                      <div className="text-xs font-black text-slate-900 dark:text-white">
                        {t('profile.appearanceTitle')}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {theme === 'dark' ? t('profile.darkMode') : t('profile.lightMode')}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={toggleTheme}
                    style={{
                      backgroundColor: 'var(--eco-accent-soft)',
                      borderColor: 'var(--eco-border)',
                      color: 'var(--eco-primary)',
                    }}
                    className="px-3.5 py-2 rounded-xl border text-xs font-extrabold cursor-pointer min-h-[40px]"
                  >
                    Almashtirish
                  </button>
                </div>

                {/* 7 National Color Themes */}
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#040D0A] border border-slate-200 dark:border-emerald-500/15 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-black text-slate-900 dark:text-white">
                      <Palette className="w-4 h-4" style={{ color: 'var(--eco-primary)' }} />
                      <span>{t('profile.themeSelectTitle')}</span>
                    </div>
                    {userThemePresetId && siteSettings.theme?.allowUserThemeOverride !== false && (
                      <button
                        type="button"
                        onClick={() => {
                          setUserThemePresetId(null);
                          showNotification('Umumiy sayt mavzusi tiklandi', 'info');
                        }}
                        className="text-[10px] font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white underline cursor-pointer"
                      >
                        Sayt mavzusiga qaytish
                      </button>
                    )}
                  </div>

                  {siteSettings.theme?.allowUserThemeOverride === false ? (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Hozirda administrator tomonidan barcha uchun yagona rang mavzusi belgilangan.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(Object.keys(NATIONAL_THEME_PRESETS) as SiteThemeId[]).map((presetKey) => {
                        const preset = NATIONAL_THEME_PRESETS[presetKey];
                        const isSelected = resolvedThemeId === presetKey;
                        return (
                          <button
                            key={presetKey}
                            type="button"
                            onClick={() => {
                              setUserThemePresetId(presetKey);
                              showNotification(
                                `${preset.name[language] || preset.name.uz} mavzusi tanlandi`,
                                'success'
                              );
                            }}
                            style={
                              isSelected
                                ? {
                                    borderColor: 'var(--eco-primary)',
                                    backgroundColor: 'var(--eco-accent-soft)',
                                  }
                                : undefined
                            }
                            className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2.5 ${
                              isSelected
                                ? 'shadow-xs'
                                : 'bg-white dark:bg-[#061812] border-slate-200 dark:border-emerald-500/15 hover:border-slate-300'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                                {preset.name[language] || preset.name.uz}
                              </div>
                              <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                                {preset.description[language] || preset.description.uz}
                              </div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              {preset.swatches.map((hex, sIdx) => (
                                <span
                                  key={sIdx}
                                  style={{ backgroundColor: hex }}
                                  className="w-3.5 h-3.5 rounded-full border border-black/15 dark:border-white/20"
                                />
                              ))}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <label className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#040D0A] border border-slate-200 dark:border-emerald-500/15 flex items-center justify-between gap-3 cursor-pointer">
                  <div className="flex items-center gap-3">
                    <Bell className="w-5 h-5 text-emerald-500" />
                    <div>
                      <div className="text-xs font-black text-slate-900 dark:text-white">
                        Bildirishnomalar
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Missiyalar, mukofotlar va e’lonlar xabarlari
                      </div>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifsEnabled}
                    onChange={(e) => setNotifsEnabled(e.target.checked)}
                    className="w-5 h-5 accent-emerald-500 cursor-pointer"
                  />
                </label>

                <label className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#040D0A] border border-slate-200 dark:border-emerald-500/15 flex items-center justify-between gap-3 cursor-pointer">
                  <div className="flex items-center gap-3">
                    <MessageSquare className="w-5 h-5 text-emerald-500" />
                    <div>
                      <div className="text-xs font-black text-slate-900 dark:text-white">
                        O‘quvchilararo chat ruxsati
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Boshqa o‘quvchilardan shaxsiy chat so‘rovlarini qabul qilish
                      </div>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={allowMessages}
                    onChange={(e) => setAllowMessages(e.target.checked)}
                    className="w-5 h-5 accent-emerald-500 cursor-pointer"
                  />
                </label>

                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#040D0A] border border-slate-200 dark:border-emerald-500/15 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-black text-slate-900 dark:text-white">
                    <Globe className="w-4 h-4 text-emerald-500" />
                    <span>{t('profile.languageTitle')}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {LANGUAGE_OPTIONS.map((opt) => (
                      <button
                        key={opt.code}
                        type="button"
                        onClick={() => {
                          setPreferredLang(opt.code);
                          setLanguage(opt.code);
                        }}
                        style={
                          preferredLang === opt.code
                            ? {
                                backgroundColor: 'var(--eco-accent-soft)',
                                borderColor: 'var(--eco-primary)',
                                color: 'var(--eco-primary)',
                              }
                            : undefined
                        }
                        className={`py-2 px-2 rounded-xl text-[11px] font-bold border cursor-pointer min-h-[40px] ${
                          preferredLang === opt.code
                            ? ''
                            : 'bg-white dark:bg-[#061812] border-slate-200 dark:border-emerald-500/15 text-slate-500'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSavePreferences}
                  style={{ backgroundColor: 'var(--eco-button)', color: 'var(--eco-button-text)' }}
                  className="w-full py-3 min-h-[44px] rounded-2xl font-black text-xs uppercase tracking-wider cursor-pointer"
                >
                  {t('profile.saveBtn')}
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
