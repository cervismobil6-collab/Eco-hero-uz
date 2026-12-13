import React, { useState, useEffect, useRef } from 'react';
import {
  ShieldCheck,
  User,
  Phone,
  MapPin,
  School as SchoolIcon,
  GraduationCap,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  X,
  Share2,
  Mail,
  Lock,
} from 'lucide-react';
import { useEco } from '../../context/EcoContext';
import { UZBEKISTAN_REGIONS, UZBEKISTAN_DISTRICTS } from '../../data/mockData';
import { Eco3DSurface, EcoMetaLine } from '../common/Eco3DPrimitives';
import { ECO_PHOTOS } from '../../utils/ecoPhotos';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  isEditMode?: boolean;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  onClose,
  isEditMode = false,
}) => {
  const { user, rewardSettings, completeOnboarding, updateUserProfile, registerUser, openAuthModal, sessionToken, isTelegramMiniApp } = useEco();

  const [email, setEmail] = useState(
    user.email && !user.email.endsWith('@ecohero.uz') && !user.email.endsWith('@telegram.ecohero.uz') ? user.email : ''
  );
  const [password, setPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState(user.phoneNumber || '+998 ');
  const [fullName, setFullName] = useState(user.fullName && user.fullName !== 'Eko-Qahramon' ? user.fullName : '');
  const [region, setRegion] = useState(user.region || UZBEKISTAN_REGIONS[0]);
  const [district, setDistrict] = useState(
    user.district || (UZBEKISTAN_DISTRICTS[UZBEKISTAN_REGIONS[0]] ? UZBEKISTAN_DISTRICTS[UZBEKISTAN_REGIONS[0]][0] : 'Chilonzor tumani')
  );
  const [schoolName, setSchoolName] = useState(user.schoolName && user.schoolName !== 'Maktab kiritilmagan' ? user.schoolName : '');
  const [grade, setGrade] = useState(user.grade || '9-sinf');

  const needsWebCredentials = !isEditMode && !sessionToken && !isTelegramMiniApp;

  const handleRegionChange = (newRegion: string) => {
    setRegion(newRegion);
    const districts = UZBEKISTAN_DISTRICTS[newRegion] || [];
    setDistrict(districts[0] || '');
  };
  const [privacyAccepted, setPrivacyAccepted] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [accountExistsError, setAccountExistsError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [telegramDetectedId, setTelegramDetectedId] = useState<string | number | null>(null);
  const [telegramDetectedUsername, setTelegramDetectedUsername] = useState<string | null>(null);
  const wasOpenRef = useRef(false);

  // Initialize form state strictly when modal transitions from closed -> open (prevents background syncBootstrap from wiping user edits)
  useEffect(() => {
    const justOpened = isOpen && !wasOpenRef.current;
    wasOpenRef.current = isOpen;
    if (!justOpened) return;

    setError(null);
    setAccountExistsError(false);
    if (user.email && !user.email.endsWith('@ecohero.uz') && !user.email.endsWith('@telegram.ecohero.uz')) {
      setEmail(user.email);
    }
    if (user.phoneNumber) setPhoneNumber(user.phoneNumber);
    if (user.fullName && user.fullName !== 'Eko-Qahramon' && user.fullName !== 'Jasurbek Aliyev' && user.fullName !== "O'quvchi") {
      setFullName(user.fullName);
    }
    const initRegion = user.region && UZBEKISTAN_REGIONS.includes(user.region) ? user.region : UZBEKISTAN_REGIONS[0];
    setRegion(initRegion);
    const regDistricts = UZBEKISTAN_DISTRICTS[initRegion] || [];
    const initDistrict =
      user.district && regDistricts.includes(user.district) ? user.district : regDistricts[0] || user.district || '';
    setDistrict(initDistrict);

    if (
      user.schoolName &&
      user.schoolName !== 'Maktab kiritilmagan' &&
      (isEditMode || user.isOnboarded || user.schoolName !== 'Toshkent sh. 17-sonli ixtisoslashtirilgan maktab')
    ) {
      setSchoolName(user.schoolName);
    }
    if (user.grade) setGrade(user.grade);
  }, [isOpen, user, isEditMode]);

  // Auto-detect Telegram WebApp user and contact events
  useEffect(() => {
    const tg = (window as any).Telegram?.WebApp;
    if (tg?.initDataUnsafe?.user) {
      const u = tg.initDataUnsafe.user;
      setTelegramDetectedId(u.id);
      if (u.username) {
        setTelegramDetectedUsername(`@${u.username}`);
      }
      if (!isEditMode && (!fullName || fullName === 'Jasurbek Aliyev' || fullName === 'Eko-Qahramon' || fullName === 'Eko Qahramon')) {
        const full = `${u.first_name || ''} ${u.last_name || ''}`.trim();
        if (full) setFullName(full);
      }
    } else if (user.telegramId) {
      setTelegramDetectedId(user.telegramId);
      if (user.telegramUsername) {
        setTelegramDetectedUsername(user.telegramUsername);
      }
    }

    const handleContactRequested = (event: any) => {
      const phone =
        event?.responseUnsafe?.contact?.phone_number ||
        event?.contact?.phone_number;
      if (phone) {
        const normalized = String(phone).startsWith('+') ? String(phone) : `+${phone}`;
        setPhoneNumber(normalized);
        tg?.HapticFeedback?.notificationOccurred('success');
      }
    };

    if (tg && typeof tg.onEvent === 'function') {
      tg.onEvent('contactRequested', handleContactRequested);
      return () => {
        if (typeof tg.offEvent === 'function') {
          tg.offEvent('contactRequested', handleContactRequested);
        }
      };
    }
  }, [user, isEditMode]);

  if (!isOpen) return null;

  // Request contact via Telegram WebApp if available
  const handleRequestTelegramContact = () => {
    const tg = (window as any).Telegram?.WebApp;
    if (tg && typeof tg.requestContact === 'function') {
      try {
        tg.requestContact((shared: boolean, extra?: any) => {
          if (shared) {
            const phone = extra?.responseUnsafe?.contact?.phone_number || extra?.contact?.phone_number;
            if (phone) {
              setPhoneNumber(String(phone).startsWith('+') ? String(phone) : `+${phone}`);
            }
            tg.HapticFeedback?.notificationOccurred('success');
          }
        });
      } catch (e) {
        console.warn('Telegram requestContact error:', e);
      }
    } else {
      setError("Telegram WebApp orqali kontakt ulashish imkoni bo'lmadi. Iltimos raqamni qo'lda kiriting.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setAccountExistsError(false);

    const cleanFullName = fullName.trim();
    if (cleanFullName.length < 2) {
      setError("Iltimos, ism va familiyangizni to'liq kiriting (kamida 2 ta belgi)");
      return;
    }

    const phoneDigits = phoneNumber.replace(/\D/g, '');
    if (phoneDigits.length < 9) {
      setError("Iltimos, to'g'ri telefon raqamingizni kiriting (Masalan: +998 90 123 45 67)");
      return;
    }

    const cleanSchool = schoolName.trim();
    if (cleanSchool.length < 2) {
      setError("Iltimos, maktabingiz raqami yoki nomini kiriting (Masalan: 17-maktab)");
      return;
    }

    if (needsWebCredentials) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        setError("Iltimos, to'g'ri elektron pochta manzilini kiriting");
        return;
      }
      if (password.length < 6) {
        setError("Parol kamida 6 ta belgidan iborat bo'lishi kerak");
        return;
      }
    }

    if (!privacyAccepted) {
      setError("Ro'yxatdan o'tish uchun maxfiylik va xavfsizlik shartlariga rozilik bildiring");
      return;
    }

    const effectiveRegion = region || UZBEKISTAN_REGIONS[0];
    const validDistricts = UZBEKISTAN_DISTRICTS[effectiveRegion] || [];
    const effectiveDistrict =
      district && validDistricts.includes(district) ? district : validDistricts[0] || district || 'Markaziy tumani';
    const normalizedPhone = phoneNumber.trim();

    setLoading(true);
    try {
      if (isEditMode) {
        await updateUserProfile({
          fullName: cleanFullName,
          phoneNumber: normalizedPhone,
          region: effectiveRegion,
          district: effectiveDistrict,
          schoolName: cleanSchool,
          grade,
        });
        onClose();
      } else if (needsWebCredentials) {
        await registerUser(email.trim(), password, {
          fullName: cleanFullName,
          phoneNumber: normalizedPhone,
          region: effectiveRegion,
          district: effectiveDistrict,
          schoolName: cleanSchool,
          grade,
        });
        onClose();
      } else {
        await completeOnboarding({
          fullName: cleanFullName,
          phoneNumber: normalizedPhone,
          region: effectiveRegion,
          district: effectiveDistrict,
          schoolName: cleanSchool,
          grade,
          privacyAccepted,
        });
        onClose();
      }
    } catch (err: any) {
      setError(err?.message || "Xatolik yuz berdi. Qaytadan urinib ko'ring.");
      if (err?.code === 'ACCOUNT_EXISTS' || err?.code === 'PHONE_VERIFICATION_REQUIRED') {
        setAccountExistsError(true);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <Eco3DSurface
        variant="panel"
        className="w-full max-w-lg rounded-3xl border-[#00F5A0]/35 p-5 sm:p-6 my-6 relative text-white shadow-[0_28px_72px_rgba(0,0,0,0.75)]"
      >
        {/* Close button (allowed in edit mode or when already onboarded) */}
        {(isEditMode || user.isOnboarded) && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 min-w-[44px] min-h-[44px] rounded-xl text-emerald-100/75 hover:text-white eco-well flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Yopish"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {/* Header */}
        <div className="flex items-start gap-3.5 pr-10">
          <div className="w-12 h-12 rounded-2xl eco-photo-frame shrink-0 overflow-hidden">
            <img
              src={ECO_PHOTOS.earthSprout}
              alt="EcoHero"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="space-y-1 min-w-0">
            <div className="inline-flex items-center gap-1.5 text-[10.5px] font-black uppercase tracking-[0.14em] text-[#00F5A0]">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>{isEditMode ? "PROFILNI TAHRIRLASH" : "BIRINCHI KIRISH · RO'YXATDAN O'TISH"}</span>
            </div>

            <h2 className="font-display text-xl sm:text-2xl font-black text-white tracking-tight">
              {isEditMode ? "Shaxsiy Ma'lumotlarni Yangilash" : "ECO HERO Ekotizimiga Xush Kelibsiz!"}
            </h2>

            <p className="text-xs text-emerald-100/75 leading-relaxed">
              {isEditMode
                ? "Maktab, sinf va aloqa ma'lumotlaringizni to'g'irlang."
                : "Platformadan to'liq foydalanish va sovg'alarga ega bo'lish uchun profilingizni to'ldiring."}
            </p>
          </div>
        </div>

        {/* Telegram Detection Well */}
        {telegramDetectedId && (
          <div className="mt-3 p-3 rounded-2xl eco-well border-sky-400/30 flex items-center justify-between gap-2 text-xs text-sky-200">
            <EcoMetaLine
              items={[
                'Telegram aniqlandi',
                telegramDetectedUsername || `ID: ${telegramDetectedId}`,
                'Tasdiqlangan',
              ]}
              className="text-sky-200 font-semibold"
            />
          </div>
        )}

        {/* Privacy Notice Banner */}
        <div className="mt-4 p-3.5 rounded-2xl eco-well text-xs text-emerald-100 space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-[#00F5A0] text-xs">
            <ShieldCheck className="w-4 h-4 shrink-0 text-[#00F5A0]" />
            <span>Maxfiylik va Bolalar Xavfsizligi Kafolati</span>
          </div>
          <p className="text-[11px] text-emerald-100/80 leading-normal">
            Sizning telefon raqamingiz va maktab ma'lumotlaringiz <b className="text-white">faqat sovg'alarni topshirish</b> va hisobingizni himoya qilish uchun saqlanadi. Ular hech qachon ommaga yoki boshqa o'quvchilarga ko'rsatilmaydi.
          </p>
        </div>

        {error && (
          <div className="mt-3 p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-200 text-xs space-y-2">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
            {accountExistsError && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  openAuthModal();
                }}
                className="min-h-[36px] px-3 py-1.5 rounded-lg eco-btn-neon text-[11px] font-bold cursor-pointer"
              >
                Mavjud hisobga kirish
              </button>
            )}
          </div>
        )}

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          {/* 1. Phone Number (First) */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-emerald-100">
                Telefon Raqami <span className="text-rose-400">*</span>
              </label>
              {isTelegramMiniApp && (
                <button
                  type="button"
                  onClick={handleRequestTelegramContact}
                  className="text-[10px] text-sky-400 font-semibold hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Share2 className="w-3 h-3" />
                  <span>Telegramdan olish</span>
                </button>
              )}
            </div>
            <div className="relative">
              <Phone className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-emerald-300/70" />
              <input
                type="tel"
                required
                value={phoneNumber}
                onChange={e => setPhoneNumber(e.target.value)}
                placeholder="+998 90 123 45 67"
                className="w-full min-h-[44px] pl-9 pr-3 py-2.5 rounded-xl eco-glass-input text-xs focus:outline-none focus:border-[#00F5A0] font-mono tabular-nums"
              />
            </div>
            <span className="text-[10px] text-emerald-100/65 mt-0.5 block">
              Biror sovrin yutganingizda siz bilan bog'lanish va yetkazish uchun kerak bo'ladi.
            </span>
          </div>

          {/* 2. Full Name (Second) */}
          <div>
            <label className="text-xs font-bold text-emerald-100 block mb-1">
              Haqiqiy Ism va Familiya <span className="text-rose-400">*</span>
            </label>
            <div className="relative">
              <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-emerald-300/70" />
              <input
                type="text"
                required
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                placeholder="Masalan: Anvar Qodirov"
                className="w-full min-h-[44px] pl-9 pr-3 py-2.5 rounded-xl eco-glass-input text-xs focus:outline-none focus:border-[#00F5A0]"
              />
            </div>
            <span className="text-[10px] text-emerald-100/65 mt-0.5 block">
              Sovg'ani maktabingizga rasman topshirish uchun to'liq ism-familiyangizni kiriting.
            </span>
          </div>

          {/* 3. Region & 4. District */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-emerald-100 block mb-1">
                Viloyat <span className="text-rose-400">*</span>
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-emerald-300/70 pointer-events-none" />
                <select
                  value={region}
                  onChange={e => handleRegionChange(e.target.value)}
                  className="w-full min-h-[44px] pl-9 pr-3 py-2.5 rounded-xl eco-glass-input text-xs focus:outline-none focus:border-[#00F5A0]"
                >
                  {UZBEKISTAN_REGIONS.map(reg => (
                    <option key={reg} value={reg} className="bg-[#041B12] text-white">{reg}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-emerald-100 block mb-1">
                Shahar yoki Tuman <span className="text-rose-400">*</span>
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-emerald-300/70 pointer-events-none" />
                <select
                  value={district}
                  onChange={e => setDistrict(e.target.value)}
                  className="w-full min-h-[44px] pl-9 pr-3 py-2.5 rounded-xl eco-glass-input text-xs focus:outline-none focus:border-[#00F5A0]"
                >
                  {(UZBEKISTAN_DISTRICTS[region] || []).map(dist => (
                    <option key={dist} value={dist} className="bg-[#041B12] text-white">{dist}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* School Name & Class/Grade */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-emerald-100 block mb-1">
                Maktab Raqami yoki Nomi <span className="text-rose-400">*</span>
              </label>
              <div className="relative">
                <SchoolIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-emerald-300/70" />
                <input
                  type="text"
                  required
                  value={schoolName}
                  onChange={e => setSchoolName(e.target.value)}
                  placeholder="Masalan: 17-sonli maktab"
                  className="w-full min-h-[44px] pl-9 pr-3 py-2.5 rounded-xl eco-glass-input text-xs focus:outline-none focus:border-[#00F5A0]"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-emerald-100 block mb-1">
                Sinf <span className="text-rose-400">*</span>
              </label>
              <div className="relative">
                <GraduationCap className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-emerald-300/70 pointer-events-none" />
                <select
                  value={grade}
                  onChange={e => setGrade(e.target.value)}
                  className="w-full min-h-[44px] pl-9 pr-3 py-2.5 rounded-xl eco-glass-input text-xs focus:outline-none focus:border-[#00F5A0]"
                >
                  <option value="5-sinf" className="bg-[#041B12] text-white">5-sinf</option>
                  <option value="6-sinf" className="bg-[#041B12] text-white">6-sinf</option>
                  <option value="7-sinf" className="bg-[#041B12] text-white">7-sinf</option>
                  <option value="8-sinf" className="bg-[#041B12] text-white">8-sinf</option>
                  <option value="9-sinf" className="bg-[#041B12] text-white">9-sinf</option>
                  <option value="10-sinf" className="bg-[#041B12] text-white">10-sinf</option>
                  <option value="11-sinf" className="bg-[#041B12] text-white">11-sinf</option>
                  <option value="Akademik litsey / Kollej" className="bg-[#041B12] text-white">Akademik litsey / Kollej</option>
                  <option value="Talaba" className="bg-[#041B12] text-white">Talaba</option>
                </select>
              </div>
            </div>
          </div>

          {needsWebCredentials && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-emerald-100 block mb-1">
                  Elektron Pochta <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-emerald-300/70" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="misol@maktab.uz"
                    className="w-full min-h-[44px] pl-9 pr-3 py-2.5 rounded-xl eco-glass-input text-xs focus:outline-none focus:border-[#00F5A0]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-emerald-100 block mb-1">
                  Parol <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-emerald-300/70" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Kamida 6 ta belgi"
                    className="w-full min-h-[44px] pl-9 pr-3 py-2.5 rounded-xl eco-glass-input text-xs focus:outline-none focus:border-[#00F5A0]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Privacy Consent Checkbox */}
          <div className="pt-1">
            <label className="flex items-start gap-2.5 cursor-pointer text-xs text-emerald-100/85">
              <input
                type="checkbox"
                checked={privacyAccepted}
                onChange={e => setPrivacyAccepted(e.target.checked)}
                className="mt-0.5 rounded border-emerald-500/40 bg-[#041B12] text-[#00F5A0] focus:ring-[#00F5A0] w-4 h-4 shrink-0"
              />
              <span className="leading-tight">
                Men <b className="text-white">ECO HERO</b> ekologik harakati qoidalariga rioya qilishga, ma'lumotlarim faqat shaxsiy hisobim va sovg'alar yetkazilishi uchun ishlatilishiga roziman.
              </span>
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 eco-btn-neon text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2 mt-2 min-h-[46px]"
          >
            {loading ? (
              <span>Saqlanmoqda...</span>
            ) : isEditMode ? (
              <span>Profilni Saqlash</span>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Ro'yxatdan O'tish & +{rewardSettings.welcomeBonus} EcoCoin Olish</span>
              </>
            )}
          </button>
        </form>

        <div className="mt-3 text-center space-y-1.5">
          {needsWebCredentials ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                openAuthModal();
              }}
              className="text-xs font-semibold text-[#00F5A0] hover:underline cursor-pointer"
            >
              Hisobingiz bormi? Kirish yoki Google orqali davom etish
            </button>
          ) : (
            <span className="text-[11px] text-emerald-100/65 block">
              Hisobingiz tasdiqlangan sessiya bilan himoyalangan.
            </span>
          )}
        </div>

      </Eco3DSurface>
    </div>
  );
};
