import React, { useState } from 'react';
import {
  X,
  Lock,
  User,
  AlertCircle,
  KeyRound,
  Phone,
  AtSign,
  CheckCircle2,
} from 'lucide-react';
import { useEco } from '../../context/EcoContext';
import { UZBEKISTAN_REGIONS, UZBEKISTAN_DISTRICTS } from '../../data/mockData';
import { Eco3DSurface, EcoMetaLine } from '../common/Eco3DPrimitives';
import { ECO_PHOTOS } from '../../utils/ecoPhotos';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const {
    loginUser,
    registerUser,
    loginWithGoogle,
    loginWithTelegramCode,
    requestPhoneOtp,
    verifyPhoneOtp,
  } = useEco();

  const [mode, setMode] = useState<'login' | 'phone' | 'register' | 'telegram'>('login');
  const [tgCode, setTgCode] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('+998 ');
  const [region, setRegion] = useState(UZBEKISTAN_REGIONS[0]);
  const [district, setDistrict] = useState((UZBEKISTAN_DISTRICTS[UZBEKISTAN_REGIONS[0]] || [])[0] || 'Shayxontohur tumani');
  const [schoolName, setSchoolName] = useState('');
  const [grade, setGrade] = useState('9-sinf');

  // Phone OTP flow state
  const [otpPhone, setOtpPhone] = useState('+998 ');
  const [otpCode, setOtpCode] = useState('');
  const [otpStep, setOtpStep] = useState<'request' | 'verify'>('request');
  const [otpInfo, setOtpInfo] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recoveryMethods, setRecoveryMethods] = useState<string[] | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setRecoveryMethods(null);
    setLoading(true);

    try {
      if (mode === 'telegram') {
        await loginWithTelegramCode(tgCode);
        onClose();
      } else if (mode === 'phone') {
        if (otpStep === 'request') {
          const res = await requestPhoneOtp(otpPhone);
          setOtpInfo(res.message || null);
          if (res.deliveryChannel === 'telegram') {
            setOtpStep('verify');
          } else if (res.hasExistingAccount) {
            setRecoveryMethods(['google', 'telegram', ...(res.hasPassword ? ['password'] : [])]);
          }
        } else {
          await verifyPhoneOtp(otpPhone, otpCode);
          onClose();
        }
      } else if (mode === 'login') {
        await loginUser(email, password);
        onClose();
      } else {
        const cleanName = fullName.trim();
        const cleanPhoneDigits = phoneNumber.replace(/\D/g, '');
        const cleanSchool = schoolName.trim();
        const cleanEmail = email.trim();
        if (cleanName.length < 2) {
          throw new Error("Iltimos, ism va familiyangizni to'liq kiriting (kamida 2 ta belgi).");
        }
        if (cleanPhoneDigits.length < 9) {
          throw new Error("Iltimos, to'g'ri telefon raqamingizni kiriting (kamida 9 ta raqam).");
        }
        if (cleanSchool.length < 2) {
          throw new Error("Iltimos, maktabingiz nomi yoki raqamini kiriting.");
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
          throw new Error("Iltimos, to'g'ri elektron pochta manzilini kiriting.");
        }
        if (password.length < 6) {
          throw new Error("Parol kamida 6 ta belgidan iborat bo'lishi kerak.");
        }
        await registerUser(cleanEmail, password, {
          fullName: cleanName,
          phoneNumber: phoneNumber.trim(),
          role: 'student',
          region,
          district,
          schoolName: cleanSchool,
          grade: grade.trim() || '9-sinf',
        });
        onClose();
      }
    } catch (err: any) {
      setError(err?.message || "Xatolik yuz berdi. Qaytadan urinib ko'ring.");
      if (err?.code === 'ACCOUNT_EXISTS' && Array.isArray(err?.availableMethods)) {
        setRecoveryMethods(err.availableMethods);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setRecoveryMethods(null);
    setLoading(true);
    try {
      await loginWithGoogle();
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Google orqali kirishda xatolik yuz berdi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <Eco3DSurface
        variant="panel"
        className="w-full max-w-md rounded-3xl border-[#00F5A0]/35 p-5 sm:p-6 space-y-5 my-6 relative text-white shadow-[0_28px_72px_rgba(0,0,0,0.75)]"
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 min-w-[44px] min-h-[44px] rounded-xl text-emerald-100/75 hover:text-white eco-well flex items-center justify-center cursor-pointer transition-colors"
          aria-label="Yopish"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="flex items-start gap-3.5 pr-12">
          <div className="w-12 h-12 rounded-2xl eco-photo-frame shrink-0 overflow-hidden">
            <img
              src={ECO_PHOTOS.heroForest}
              alt="EcoHero"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="space-y-1 min-w-0">
            <EcoMetaLine
              items={['ECO HERO', 'Yagona Account Tizimi']}
              className="text-[10px] font-black uppercase tracking-wider text-[#00F5A0]"
            />
            <h2 className="font-display text-xl font-black text-white tracking-tight">
              {mode === 'login'
                ? 'Tizimga Kirish'
                : mode === 'phone'
                ? 'Telefon Orqali Kirish'
                : mode === 'telegram'
                ? 'Telegram Orqali Kirish'
                : "Eko-Qahramon Bo'lish"}
            </h2>
            <p className="text-xs text-emerald-100/75 leading-relaxed">
              {mode === 'login'
                ? 'Email, telefon raqam yoki @username orqali yagona hisobingizga kiring'
                : mode === 'phone'
                ? 'Telegramga ulangan telefon raqamingizga bir martalik kod oling'
                : mode === 'telegram'
                ? 'Telegram botdagi hisobingiz va balansingizni Web / PWA ilovaga ulang'
                : "O'zbekiston yoshlari ekologik ekotizimida ro'yxatdan o'ting"}
            </p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="grid grid-cols-4 rounded-xl eco-well p-1 text-[11px] font-bold gap-1">
          {[
            { id: 'login' as const, label: 'Kirish' },
            { id: 'phone' as const, label: 'Telefon' },
            { id: 'register' as const, label: "Ro'yxat" },
            { id: 'telegram' as const, label: 'Telegram' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setMode(tab.id);
                setError(null);
                setRecoveryMethods(null);
                setOtpInfo(null);
                setOtpStep('request');
                setOtpCode('');
              }}
              className={`min-h-[40px] py-2 rounded-lg transition-colors cursor-pointer ${
                mode === tab.id
                  ? 'eco-btn-neon'
                  : 'text-emerald-100/75 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-200 text-xs space-y-2">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
              <span>{error}</span>
            </div>
            {recoveryMethods && recoveryMethods.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {recoveryMethods.includes('google') && (
                  <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    className="min-h-[36px] px-2.5 py-1 rounded-lg eco-btn-neon text-[10px] cursor-pointer"
                  >
                    Google bilan kirish
                  </button>
                )}
                {recoveryMethods.includes('password') && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setError(null);
                      setRecoveryMethods(null);
                    }}
                    className="min-h-[36px] px-2.5 py-1 rounded-lg eco-glass-subtle border-[#00F5A0]/40 text-[#00F5A0] font-extrabold text-[10px] cursor-pointer"
                  >
                    Parol bilan kirish
                  </button>
                )}
                {recoveryMethods.includes('telegram') && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('telegram');
                      setError(null);
                      setRecoveryMethods(null);
                    }}
                    className="min-h-[36px] px-2.5 py-1 rounded-lg bg-sky-500/20 border border-sky-400/40 text-sky-300 font-extrabold text-[10px] cursor-pointer"
                  >
                    Telegram /web kodi
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {otpInfo && (
          <div className="p-3 rounded-xl bg-emerald-500/15 border border-[#00F5A0]/35 text-emerald-100 text-xs flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#00F5A0]" />
            <span>{otpInfo}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">

          {mode === 'register' && (
            <>
              <div>
                <label className="text-xs font-bold text-emerald-100 block mb-1">
                  To'liq Ism va Familiya
                </label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-emerald-300/70" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    placeholder="Masalan: Sardor Aliyev"
                    className="w-full min-h-[44px] pl-9 pr-3 py-2.5 rounded-xl eco-glass-input text-xs focus:outline-none focus:border-[#00F5A0]"
                  />
                </div>
              </div>

              <p className="text-[11px] text-emerald-100/85 eco-well rounded-xl px-3 py-2.5">
                Yangi hisoblar &quot;O&apos;quvchi&quot; maqomida ochiladi. Agar email yoki raqam avval ro&apos;yxatdan o&apos;tgan bo&apos;lsa, yagona hisobingizga ulanadi.
              </p>

              <div>
                <label className="text-xs font-bold text-emerald-100 block mb-1">
                  Telefon Raqami
                </label>
                <input
                  type="tel"
                  required
                  value={phoneNumber}
                  onChange={e => setPhoneNumber(e.target.value)}
                  placeholder="+998 90 123 45 67"
                  className="w-full min-h-[44px] px-3 py-2.5 rounded-xl eco-glass-input text-xs focus:outline-none focus:border-[#00F5A0] font-mono tabular-nums"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-emerald-100 block mb-1">
                    Viloyat
                  </label>
                  <select
                    value={region}
                    onChange={e => {
                      const nextReg = e.target.value;
                      setRegion(nextReg);
                      const list = UZBEKISTAN_DISTRICTS[nextReg] || [];
                      setDistrict(list[0] || '');
                    }}
                    className="w-full min-h-[44px] px-3 py-2.5 rounded-xl eco-glass-input text-xs focus:outline-none focus:border-[#00F5A0]"
                  >
                    {UZBEKISTAN_REGIONS.map(reg => (
                      <option key={reg} value={reg} className="bg-[#041B12] text-white">{reg}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-emerald-100 block mb-1">
                    Tuman / Shahar
                  </label>
                  <select
                    value={district}
                    onChange={e => setDistrict(e.target.value)}
                    className="w-full min-h-[44px] px-3 py-2.5 rounded-xl eco-glass-input text-xs focus:outline-none focus:border-[#00F5A0]"
                  >
                    {(UZBEKISTAN_DISTRICTS[region] || []).map(dist => (
                      <option key={dist} value={dist} className="bg-[#041B12] text-white">{dist}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-emerald-100 block mb-1">
                    Maktab nomi / raqami
                  </label>
                  <input
                    type="text"
                    required
                    value={schoolName}
                    onChange={e => setSchoolName(e.target.value)}
                    placeholder="17-maktab"
                    className="w-full min-h-[44px] px-3 py-2.5 rounded-xl eco-glass-input text-xs focus:outline-none focus:border-[#00F5A0]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-emerald-100 block mb-1">
                    Sinf / Guruh
                  </label>
                  <input
                    type="text"
                    value={grade}
                    onChange={e => setGrade(e.target.value)}
                    placeholder="9-'B'"
                    className="w-full min-h-[44px] px-3 py-2.5 rounded-xl eco-glass-input text-xs focus:outline-none focus:border-[#00F5A0]"
                  />
                </div>
              </div>
            </>
          )}

          {mode === 'phone' ? (
            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-emerald-100 block mb-1">
                  Telefon Raqami
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-emerald-300/70" />
                  <input
                    type="tel"
                    required
                    value={otpPhone}
                    onChange={e => {
                      setOtpPhone(e.target.value);
                      if (otpStep !== 'request') {
                        setOtpStep('request');
                        setOtpCode('');
                        setOtpInfo(null);
                      }
                    }}
                    placeholder="+998 90 123 45 67"
                    className="w-full min-h-[44px] pl-9 pr-3 py-2.5 rounded-xl eco-glass-input text-xs font-mono tabular-nums focus:outline-none focus:border-[#00F5A0]"
                  />
                </div>
              </div>
              {otpStep === 'verify' && (
                <div>
                  <label className="text-xs font-bold text-emerald-100 block mb-1">
                    6 Xonali Tasdiqlash Kodi
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={otpCode}
                    onChange={e => setOtpCode(e.target.value)}
                    placeholder="123456"
                    className="w-full min-h-[44px] px-3 py-2.5 rounded-xl eco-glass-input border-[#00F5A0]/40 text-xs font-mono tabular-nums tracking-widest focus:outline-none focus:border-[#00F5A0]"
                  />
                </div>
              )}
            </div>
          ) : mode === 'telegram' ? (
            <div className="space-y-3">
              <div className="p-3.5 rounded-2xl eco-well text-xs text-emerald-100 space-y-1.5">
                <p className="font-bold text-[#00F5A0]">
                  Bot va Web / PWA yagona xotirasini ulash:
                </p>
                <p className="text-[11px] leading-relaxed">
                  1. Telegram botga kirib <code className="font-mono font-bold text-white">/web</code> buyrug&apos;ini yuboring.
                  <br />
                  2. Bot bergan 6 belgili kodni pastga kiriting yoki tayyor havolani bosing.
                </p>
              </div>
              <div>
                <label className="text-xs font-bold text-emerald-100 block mb-1">
                  Telegram Bot Kirish Kodi
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-emerald-300/70" />
                  <input
                    type="text"
                    required
                    value={tgCode}
                    onChange={e => setTgCode(e.target.value.toUpperCase())}
                    placeholder="Masalan: A3F9C2"
                    className="w-full min-h-[44px] pl-9 pr-3 py-2.5 rounded-xl eco-glass-input text-xs font-mono tracking-widest uppercase focus:outline-none focus:border-[#00F5A0]"
                  />
                </div>
              </div>
            </div>
          ) : (
            <>
              <div>
                <label className="text-xs font-bold text-emerald-100 block mb-1">
                  {mode === 'login' ? 'Email, Telefon yoki @username' : 'Elektron Pochta'}
                </label>
                <div className="relative">
                  <AtSign className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-emerald-300/70" />
                  <input
                    type={mode === 'login' ? 'text' : 'email'}
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder={mode === 'login' ? 'email@gmail.com, +998901234567 yoki @username' : 'misol@maktab.uz'}
                    className="w-full min-h-[44px] pl-9 pr-3 py-2.5 rounded-xl eco-glass-input text-xs focus:outline-none focus:border-[#00F5A0]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-emerald-100 block mb-1">
                  Maxfiy Parol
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
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 eco-btn-neon text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer disabled:opacity-50 min-h-[44px]"
          >
            {loading
              ? 'Bajarilmoqda...'
              : mode === 'phone'
              ? otpStep === 'request'
                ? 'Kod Yuborish'
                : 'Tasdiqlash va Kirish'
              : mode === 'telegram'
              ? 'Telegram Kodi Bilan Kirish'
              : mode === 'login'
              ? 'Tizimga Kirish'
              : "Ro'yxatdan O'tish"}
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={handleGoogleSignIn}
            className="w-full py-2.5 eco-well hover:border-[#00F5A0]/50 text-white font-bold text-xs rounded-xl transition-all cursor-pointer disabled:opacity-50 min-h-[44px]"
          >
            Google akkaunt bilan kirish
          </button>
        </form>
      </Eco3DSurface>
    </div>
  );
};
