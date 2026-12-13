import React, { useEffect, useState } from 'react';
import {
  Users,
  Copy,
  Check,
  Share2,
  Sparkles,
  Award,
  Coins,
  ShieldCheck,
  QrCode,
  ArrowRight,
  TrendingUp,
  UserPlus,
  Send,
  Zap,
  Target,
  Clock,
} from 'lucide-react';
import { motion, Variants, AnimatePresence } from 'framer-motion';
import QRCode from 'qrcode';
import { useEco } from '../context/EcoContext';
import { AnimatedMetricNumber, Eco3DSurface, EcoMetaLine, EcoSectionHeader } from '../components/common/Eco3DPrimitives';
import { ECO_PHOTOS } from '../utils/ecoPhotos';

export const EcoReferralPage: React.FC = () => {
  const { user, referrals, claimReferral, triggerHaptic, showNotification } = useEco();
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [manualCode, setManualCode] = useState('');
  const [claiming, setClaiming] = useState(false);
  const [claimMessage, setClaimMessage] = useState<{ text: string; success: boolean } | null>(null);
  const [filter, setFilter] = useState<'all' | 'rewarded' | 'pending'>('all');
  const [showQrModal, setShowQrModal] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  const botUsername = 'Ecoheros_bot';
  const telegramBotLink = `https://t.me/${botUsername}?start=ref_${user.uid}`;
  const userReferralCode = user.referralCode || `ECO${user.uid.slice(-4).toUpperCase()}`;

  useEffect(() => {
    if (!showQrModal) return;
    QRCode.toDataURL(telegramBotLink, { width: 240, margin: 1 })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(null));
  }, [showQrModal, telegramBotLink]);

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 100 } },
  };

  const copyToClipboard = (text: string, isCode: boolean = false) => {
    navigator.clipboard.writeText(text);
    triggerHaptic('light');
    if (isCode) {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2500);
    } else {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handleShareTelegram = () => {
    triggerHaptic('medium');
    const shareText = `🌿 Salom! Men ECO HERO platformasida atrof-muhitni tozalab, EcoCoin tangalari yig'moqdaman! Sen ham qo'shil va +50 EcoCoin bonus ol: ${telegramBotLink}`;
    const shareUrl = `https://t.me/share/url?url=${encodeURIComponent(telegramBotLink)}&text=${encodeURIComponent(
      "🌿 Salom! Men ECO HERO platformasida atrof-muhitni tozalab, EcoCoin tangalari yig'moqdaman! Sen ham qo'shil va +50 EcoCoin bonus ol:"
    )}`;

    const tg = (window as any)?.Telegram?.WebApp;
    if (tg?.openTelegramLink) {
      tg.openTelegramLink(shareUrl);
      return;
    }

    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(shareText).catch(() => {});
    }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
    showNotification("Taklif matni va havola nusxalandi! Telegramda do'stlaringizga yuboring.", 'success');
  };

  const handleClaimManual = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCode.trim()) return;
    setClaiming(true);
    setClaimMessage(null);
    const result = await claimReferral(manualCode.trim());
    setClaiming(false);
    setClaimMessage({
      text: result.message,
      success: result.success,
    });
    if (result.success) {
      setManualCode('');
    }
  };

  const userReferrals = referrals.filter(r => r.referrerUid === user.uid);
  const filteredReferrals = userReferrals.filter(r => {
    if (filter === 'rewarded') return r.status === 'rewarded';
    if (filter === 'pending') return r.status === 'pending';
    return true;
  });

  const totalInvited = userReferrals.length;
  const verifiedCount = userReferrals.filter(r => r.status === 'rewarded' || r.status === 'verified').length;
  const totalEarnedCoins = userReferrals
    .filter(r => r.status === 'rewarded')
    .reduce((sum, r) => sum + r.rewardCoins, 0);

  const getTier = (count: number) => {
    if (count >= 15) return { name: "Oliy Eko-Elchi", target: 25, bonus: 500, color: "text-amber-400", bg: "bg-amber-400/10" };
    if (count >= 5) return { name: "Eko-Lider", target: 15, bonus: 250, color: "text-sky-400", bg: "bg-sky-400/10" };
    return { name: "Eko-Targ'ibotchi", target: 5, bonus: 100, color: "text-emerald-400", bg: "bg-emerald-400/10" };
  };
  const currentTier = getTier(totalInvited);
  const progressPercent = Math.min((totalInvited / currentTier.target) * 100, 100);

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="max-w-7xl mx-auto px-3 sm:px-5 py-3 sm:py-4 pb-24 space-y-3.5 text-white"
    >
      {/* 1. 3D Referral Hero */}
      <motion.section variants={itemVariants}>
        <Eco3DSurface variant="vivid" className="relative overflow-hidden rounded-2xl p-3 sm:p-4">
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-center">
            <div className="lg:col-span-7 flex items-start gap-3">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl eco-photo-frame shrink-0">
                <img
                  src={ECO_PHOTOS.youthPlanting}
                  alt="Eco Referral"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-0.5 min-w-0">
                <EcoMetaLine items={['Aqlli Referal Tizimi', '+100 ECO taklif uchun', '+50 ECO do‘stga']} className="text-[#00F5A0]" />
                <h1 className="font-display text-lg sm:text-2xl font-black tracking-tight leading-tight text-white">
                  Do‘stlarni chorlang, <span className="text-[#00F5A0]">+100 EcoCoin</span> ishlang!
                </h1>
                <p className="text-[11px] sm:text-xs text-emerald-100/75 leading-snug max-w-xl">
                  Har bir birinchi marta qo‘shilgan faol o‘quvchi uchun sizga +100, do‘stingizga esa +50 EcoCoin bonus beriladi.
                </p>
              </div>
            </div>

            {/* Tier Card */}
            <div className="lg:col-span-5">
              <div className="p-3 rounded-xl eco-well space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10.5px] font-black text-emerald-100/70 uppercase tracking-wider">Taklifchi Darajasi</span>
                  <div className={`p-1.5 rounded-lg ${currentTier.bg} ${currentTier.color}`}>
                    <Award className="w-3.5 h-3.5" />
                  </div>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <div className={`text-base sm:text-lg font-black ${currentTier.color}`}>{currentTier.name}</div>
                  <div className="text-[11px] text-emerald-100/70 font-semibold tabular-nums">
                    Keyingi: {currentTier.target} (+{currentTier.bonus} ECO)
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="w-full h-2 rounded-full bg-emerald-950/80 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${progressPercent}%` }}
                      className="relative overflow-hidden eco-progress-sheen h-full bg-gradient-to-r from-[#00F5A0] to-[#10B981] rounded-full"
                    />
                  </div>
                  <div className="flex justify-between text-[10px] font-black text-emerald-100/70 font-mono tabular-nums">
                    <span>{totalInvited} ta taklif</span>
                    <span>Maqsad: {currentTier.target}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Eco3DSurface>
      </motion.section>

      {/* 2. Sharing & Referral Actions */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
        {/* Link Sharing Card */}
        <Eco3DSurface variant="card" interactiveTilt className="lg:col-span-8 p-3 sm:p-4 rounded-2xl space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/20 flex items-center justify-center text-[#00F5A0]">
                <Send className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-black text-white">
                  Shaxsiy Taklif Havolangiz
                </h3>
                <p className="text-[11px] text-emerald-100/70">
                  Havolani nusxalang va sinfdoshlaringizga yuboring
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowQrModal(true)}
              title="QR kodni ko‘rish"
              aria-label="QR kodni ko‘rish"
              className="min-w-[38px] min-h-[38px] rounded-xl eco-well text-[#00F5A0] flex items-center justify-center hover:border-[#00F5A0]/50 transition-all cursor-pointer shrink-0"
            >
              <QrCode className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-col xl:flex-row items-stretch gap-2 p-2 rounded-xl eco-well">
            <div className="flex-1 px-3 py-2 rounded-lg eco-glass-input text-xs font-mono text-emerald-100 truncate flex items-center">
              {telegramBotLink}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => copyToClipboard(telegramBotLink, false)}
                className="flex-1 xl:flex-none min-h-[38px] px-3.5 py-2 eco-btn-neon text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedLink ? 'Nusxalandi' : 'Havolani nusxalash'}</span>
              </button>
              <button
                onClick={handleShareTelegram}
                className="flex-1 xl:flex-none min-h-[38px] px-3.5 py-2 bg-sky-500 hover:bg-sky-400 text-white font-black text-xs rounded-xl border-b-[2px] border-sky-700 active:translate-y-[1px] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Telegram</span>
              </button>
            </div>
          </div>
        </Eco3DSurface>

        {/* Promo Code Card */}
        <Eco3DSurface variant="card" interactiveTilt className="lg:col-span-4 p-3 sm:p-4 rounded-2xl space-y-3">
          <div className="space-y-1">
            <span className="text-[10.5px] font-bold text-emerald-100/70 uppercase tracking-wider">Sizning Promokodingiz</span>
            <div className="p-2.5 rounded-xl eco-well border border-dashed border-emerald-500/35 flex items-center justify-between">
              <span className="text-lg font-black text-[#00F5A0] font-mono tracking-widest">
                {userReferralCode}
              </span>
              <button
                onClick={() => copyToClipboard(userReferralCode, true)}
                aria-label="Promokodni nusxalash"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#00F5A0] hover:bg-emerald-500/15 rounded-lg transition-all cursor-pointer"
              >
                {copiedCode ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <form onSubmit={handleClaimManual} className="space-y-2 pt-3 border-t border-emerald-500/20">
            <label className="text-[11px] font-bold text-emerald-100/75">Do‘stingiz kodi bormi?</label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="KODNI KIRITING"
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value.toUpperCase())}
                className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl eco-glass-input text-xs font-black tracking-wider uppercase focus:outline-none"
              />
              <button
                type="submit"
                disabled={claiming || !manualCode.trim()}
                aria-label="Kodni tasdiqlash"
                className="min-h-[44px] min-w-[44px] px-4 eco-btn-neon text-xs rounded-xl disabled:opacity-50 cursor-pointer flex items-center justify-center"
              >
                {claiming ? '...' : <ArrowRight className="w-4 h-4" />}
              </button>
            </div>
            <AnimatePresence>
              {claimMessage && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className={`text-xs font-bold text-center ${claimMessage.success ? 'text-[#00F5A0]' : 'text-rose-400'}`}
                >
                  {claimMessage.text}
                </motion.p>
              )}
              </AnimatePresence>
          </form>
        </Eco3DSurface>
      </section>

      {/* 3. Stats Dashboard */}
      <motion.section variants={itemVariants} className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        {[
          { label: 'Jami Takliflar', numVal: totalInvited, prefix: '', suffix: '', icon: Users, color: 'text-sky-400', sub: 'Yuborilgan takliflar' },
          { label: 'Tasdiqlanganlar', numVal: verifiedCount, prefix: '', suffix: '', icon: ShieldCheck, color: 'text-[#00F5A0]', sub: 'Faol o‘quvchilar' },
          { label: 'Ishlangan Tanga', numVal: totalEarnedCoins, prefix: '+', suffix: '', icon: Coins, color: 'text-amber-400', sub: 'Referal daromadi' },
          { label: 'Konversiya', numVal: totalInvited > 0 ? Math.round((verifiedCount / totalInvited) * 100) : 100, prefix: '', suffix: '%', icon: TrendingUp, color: 'text-emerald-400', sub: 'Faollik darajasi' },
        ].map((stat) => (
          <Eco3DSurface key={stat.label} variant="card" interactiveTilt className="p-3 sm:p-3.5 rounded-xl space-y-1.5 text-center">
            <div className={`w-8 h-8 rounded-lg eco-well flex items-center justify-center mx-auto ${stat.color}`}>
              <stat.icon className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-black text-white tabular-nums">
                <AnimatedMetricNumber value={stat.numVal} prefix={stat.prefix} suffix={stat.suffix} />
              </div>
              <div className="text-xs font-bold text-emerald-100/90">{stat.label}</div>
            </div>
            <p className="text-[10.5px] text-emerald-100/65">{stat.sub}</p>
          </Eco3DSurface>
        ))}
      </motion.section>

      {/* 4. Referral Rules / How it works */}
      <motion.section variants={itemVariants}>
        <Eco3DSurface variant="panel" className="p-3.5 sm:p-4 rounded-2xl text-white space-y-3.5">
          <EcoSectionHeader
            eyebrow="Shaffof hamkorlik"
            title="Referal Tizimi Qanday Ishlaydi?"
            subtitle="Adolatli va shaffof ekologik hamkorlik orqali mukofot oling."
            icon={<Zap className="w-4 h-4" />}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              { step: '01', title: 'Havolani Yuboring', desc: 'Telegram havolangizni sinfdoshlar yoki maktab guruhlariga ulashing.', icon: Send },
              { step: '02', title: "Do'st Qo'shiladi", desc: "Do'stingiz birinchi marta botga kirib maktabini tanlaganda +50 EcoCoin oladi.", icon: UserPlus },
              { step: '03', title: 'Mukofot Oling', desc: "Yangi a'zo to'liq ro'yxatdan o'tganda sizga +100 EcoCoin o'tkaziladi.", icon: Award },
            ].map((s) => (
              <div key={s.step} className="p-3 rounded-xl eco-well space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-[#00F5A0] flex items-center justify-center border border-emerald-500/20">
                    <s.icon className="w-4 h-4" />
                  </div>
                  <span className="text-base font-black text-[#00F5A0]/40 font-mono">{s.step}</span>
                </div>
                <h3 className="text-xs sm:text-sm font-black text-white">{s.title}</h3>
                <p className="text-[11px] text-emerald-100/75 leading-snug">{s.desc}</p>
              </div>
            ))}
          </div>

          <div className="pt-2.5 border-t border-emerald-500/15 flex items-center gap-2 text-[11px] text-emerald-100/80">
            <ShieldCheck className="w-4 h-4 text-[#00F5A0] shrink-0" />
            <p>
              <b>Himoya tizimi:</b> Do‘stingiz botga faqat birinchi marta qo‘shilgandagina bonus beriladi. Takroriy yoki soxta hisoblar bloklanadi.
            </p>
          </div>
        </Eco3DSurface>
      </motion.section>

      {/* 5. History Table */}
      <motion.section variants={itemVariants} className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
          <div>
            <h3 className="text-lg sm:text-xl font-black text-white">Takliflar Tarixi</h3>
            <p className="text-xs text-emerald-100/70">Siz taklif qilgan eko-qahramonlar ro‘yxati</p>
          </div>

          <div className="flex items-center p-1 rounded-xl eco-glass-subtle w-fit">
            {[
              { id: 'all', label: `Barchasi (${userReferrals.length})` },
              { id: 'rewarded', label: `Tasdiqlangan (${verifiedCount})` },
              { id: 'pending', label: 'Kutilmoqda' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setFilter(t.id as any)}
                className={`px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  filter === t.id
                    ? 'eco-btn-neon'
                    : 'text-emerald-100/75 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl eco-glass-card overflow-hidden">
          {filteredReferrals.length === 0 ? (
            <div className="p-10 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center mx-auto text-[#00F5A0]">
                <Target className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h4 className="text-base font-black text-white">Hali hech kim taklif qilinmagan</h4>
                <p className="text-xs text-emerald-100/70 max-w-xs mx-auto">Birinchi do‘stingizni taklif qiling va bonus tangalarni oling.</p>
              </div>
              <button
                onClick={handleShareTelegram}
                className="min-h-[44px] px-6 py-2.5 eco-btn-neon rounded-xl text-xs cursor-pointer"
              >
                Hoziroq taklif qilish
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 z-10 bg-[#041B12]/95 backdrop-blur-md text-[10px] font-black uppercase tracking-wider text-emerald-100/75 border-b border-emerald-500/20">
                  <tr>
                    <th className="px-4 sm:px-5 py-3">O‘quvchi F.I.Sh</th>
                    <th className="px-4 sm:px-5 py-3">Maktab / Tuman</th>
                    <th className="px-4 sm:px-5 py-3">Sana</th>
                    <th className="px-4 sm:px-5 py-3">Holat</th>
                    <th className="px-4 sm:px-5 py-3 text-right">Mukofot</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-500/15">
                  {filteredReferrals.map((item) => (
                    <tr key={item.id} className="hover:bg-emerald-500/[0.06] transition-colors">
                      <td className="px-4 sm:px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-[#00F5A0] font-black flex items-center justify-center text-xs border border-emerald-500/25 shrink-0">
                            {item.referredName.charAt(0)}
                          </div>
                          <div className="font-bold text-white">{item.referredName}</div>
                        </div>
                      </td>
                      <td className="px-4 sm:px-5 py-3.5 text-emerald-100/80 font-medium">
                        {item.referredSchool}
                      </td>
                      <td className="px-4 sm:px-5 py-3.5 text-emerald-100/70 font-mono tabular-nums">
                        {new Date(item.createdAt).toLocaleDateString('uz-UZ', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="px-4 sm:px-5 py-3.5">
                        {item.status === 'rewarded' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/15 text-[#00F5A0] text-[10px] font-black">
                            <Check className="w-3 h-3" /> Berildi
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-400 text-[10px] font-black">
                            <Clock className="w-3 h-3" /> Kutilmoqda
                          </span>
                        )}
                      </td>
                      <td className="px-4 sm:px-5 py-3.5 text-right font-mono font-black text-amber-400 tabular-nums">
                        +{item.rewardCoins} ECO
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </motion.section>

      {/* QR Modal */}
      <AnimatePresence>
        {showQrModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="w-full max-w-sm eco-glass-panel rounded-3xl p-6 space-y-5 text-center"
            >
              <div className="space-y-1">
                <h3 className="text-xl font-black text-white">Shaxsiy Eko-QR</h3>
                <p className="text-xs text-emerald-100/75">Sinfdoshlaringiz skaner qilib darhol qo‘shilishlari mumkin.</p>
              </div>

              <div className="p-4 bg-white rounded-2xl inline-block border border-emerald-500/20 shadow-lg">
                {qrDataUrl ? (
                  <img src={qrDataUrl} alt="EcoHero Taklif QR Kodi" className="w-48 h-48 mx-auto rounded-lg" />
                ) : (
                  <div className="w-48 h-48 flex items-center justify-center text-xs text-slate-600">QR yuklanmoqda...</div>
                )}
              </div>

              <div className="space-y-1">
                <div className="text-[10px] font-bold text-emerald-100/70 uppercase tracking-wider">Promokod</div>
                <div className="text-2xl font-black text-[#00F5A0] font-mono tracking-widest">{userReferralCode}</div>
              </div>

              <button
                onClick={() => setShowQrModal(false)}
                className="w-full min-h-[44px] py-2.5 eco-btn-neon text-xs rounded-xl cursor-pointer"
              >
                Yopish
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
