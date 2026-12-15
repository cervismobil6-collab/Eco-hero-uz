import React, { useEffect, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Gift,
  Leaf,
  Loader2,
  ShieldCheck,
  Sparkles,
  School as SchoolIcon,
  ArrowRight,
  AlertTriangle,
} from 'lucide-react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { PublicVoucherInfo } from '../types/eco';
import { apiUrl, parseApiJson } from '../utils/api';
import { Eco3DSurface, EcoMetaLine } from '../components/common/Eco3DPrimitives';
import { ECO_PHOTOS } from '../utils/ecoPhotos';

interface VoucherPublicPageProps {
  voucherCode: string;
  onGoHome: () => void;
  onGoShop: () => void;
}

export const VoucherPublicPage: React.FC<VoucherPublicPageProps> = ({ voucherCode, onGoHome, onGoShop }) => {
  const [loading, setLoading] = useState(true);
  const [info, setInfo] = useState<PublicVoucherInfo | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(apiUrl(`/api/shop/voucher/public/${encodeURIComponent(voucherCode)}`))
      .then(async res => {
        const data = await parseApiJson<PublicVoucherInfo & { valid?: boolean; error?: string }>(res);
        if (!active) return;
        if (!res.ok || !data.valid) {
          setError(data.error || "Ushbu QR kod bo'yicha vaucher topilmadi.");
          return;
        }
        setInfo(data);
        try {
          confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
        } catch {
          // ignore confetti errors in headless mode
        }
      })
      .catch((err: any) => {
        if (active) setError(err?.message || "Server bilan aloqa o'rnatib bo'lmadi.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [voucherCode]);

  if (loading) {
    return (
      <div className="min-h-screen text-white flex flex-col items-center justify-center p-6 gap-4">
        <Loader2 className="w-10 h-10 text-[#6EE7B7] animate-spin" />
        <p className="text-sm font-bold text-[#CBD5CE]">EcoHero vaucheri tekshirilmoqda...</p>
      </div>
    );
  }

  if (error || !info) {
    return (
      <div className="min-h-screen text-white flex items-center justify-center p-4">
        <div className="max-w-md w-full rounded-3xl eco-glass-panel border-t-4 border-t-[#B84233] p-6 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#B84233]/85 border border-[#E06A59]/40 text-white mx-auto flex items-center justify-center shadow-md">
            <AlertTriangle className="w-7 h-7" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-xl font-black uppercase text-white">Vaucher Topilmadi</h1>
            <p className="text-xs sm:text-sm text-[#CBD5CE]">{error || "Bu QR kod haqiqiy emas yoki o'chirilgan."}</p>
            <p className="text-xs font-mono text-[#FFD166] font-bold">{voucherCode}</p>
          </div>
          <button
            type="button"
            onClick={onGoHome}
            className="w-full py-3 rounded-xl eco-btn-charcoal text-xs uppercase tracking-wider min-h-[44px] cursor-pointer"
          >
            ECO HERO Bosh sahifaga o&apos;tish
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-white py-8 px-4 flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="max-w-lg w-full"
      >
        <Eco3DSurface variant="card" className="rounded-3xl overflow-hidden border-t-4 border-t-[#2D6A42]">
          {/* Hero Gift Photo */}
          <div className="relative h-56 sm:h-64 bg-[#1E1916] overflow-hidden">
            <img
              src={info.itemImageUrl || ECO_PHOTOS.marketGifts}
              onError={(e) => { e.currentTarget.src = ECO_PHOTOS.marketGifts; }}
              alt={info.itemTitle}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1E1916]/90 via-[#1E1916]/40 to-black/25" />

            <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#B84233] text-white text-[10px] font-black uppercase tracking-wider shadow-md">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>EcoHero Rasmiy Yutuq</span>
            </div>

            <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-3">
              <div>
                <EcoMetaLine items={[info.sponsorName, 'Tasdiqlangan Sovg‘a']} className="text-[#FCD34D]" />
                <h1 className="font-display text-xl sm:text-2xl font-black tracking-tight text-white leading-tight mt-0.5">
                  {info.itemTitle}
                </h1>
              </div>
              <div className="w-11 h-11 rounded-xl bg-[#6D442B] border border-[#8B5A3C]/60 text-[#FCD34D] flex items-center justify-center shrink-0 shadow-md">
                <Gift className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Celebratory Team Greeting */}
          <div className="p-5 sm:p-6 space-y-4">
            <div className="p-4 rounded-2xl bg-black/45 backdrop-blur-md border border-white/15 text-white space-y-2 shadow-sm">
              <div className="flex items-center gap-1.5 text-[#FFD166] text-[11px] font-black uppercase tracking-wider">
                <Sparkles className="w-4 h-4 text-[#FFD166]" />
                <span>ECO HERO Jamoasidan Tabriknoma</span>
              </div>
              <p className="text-sm font-bold text-white leading-relaxed">
                Hurmatli <span className="text-[#6EE7B7]">{info.winnerName}</span>, tabiatni asrash yo&apos;lidagi
                fidokorona harakatlaringiz uchun chin qalbdan tabriklaymiz!
              </p>
              <p className="text-xs text-[#CBD5CE] leading-relaxed">
                Siz yig&apos;gan EcoCoinlar va ekologik faolligingiz yurtimizni yanada yashil va toza qilishga xizmat
                qilmoqda. Yanada ko&apos;proq daraxt eking, ekologik vazifalarni bajaring va yangi qimmatbaho
                sovg&apos;alarni qo&apos;lga kiriting — siz haqiqiy <b className="text-[#6EE7B7]">EcoHero</b>siz!
              </p>
            </div>

            {/* Winner & Verification Metadata */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-[#6D442B]/80 backdrop-blur-md border border-[#FFD166]/30 text-white space-y-1 shadow-sm">
                <span className="text-[10px] font-black uppercase tracking-wider text-white/80">G&apos;olib O&apos;quvchi</span>
                <div className="font-bold text-white text-sm flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-[#FFD166] shrink-0" />
                  <span>{info.winnerName}</span>
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#2D6A42]/80 backdrop-blur-md border border-[#6EE7B7]/30 text-white space-y-1 shadow-sm">
                <span className="text-[10px] font-black uppercase tracking-wider text-white/80">Maktab</span>
                <div className="font-bold text-white text-sm flex items-center gap-1.5">
                  <SchoolIcon className="w-4 h-4 text-[#6EE7B7] shrink-0" />
                  <span className="truncate">{info.schoolName}</span>
                </div>
              </div>
            </div>

            {/* Authentic Promo Code & Status */}
            <div className="p-4 rounded-2xl bg-black/45 backdrop-blur-md border border-dashed border-[#FFD166]/45 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-[#CBD5CE] block">
                  Tasdiqlangan Promokod
                </span>
                <span className="text-xl font-black font-mono text-[#FFD166] tracking-wider">
                  {info.voucherCode}
                </span>
              </div>
              <div className="flex flex-col items-center sm:items-end gap-1">
                <span
                  className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 text-white shadow-sm ${
                    info.status === 'delivered'
                      ? 'bg-[#2D6A42]/85 border border-[#6EE7B7]/35'
                      : 'bg-[#B84233]/85 border border-[#E06A59]/35'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {info.status === 'delivered'
                    ? 'Topshirilgan'
                    : info.verifiedBySchoolAdmin
                    ? 'Maktab admini tasdiqlagan'
                    : 'Topshirish kutilmoqda'}
                </span>
                <span className="text-[10px] text-[#CBD5CE] font-semibold tabular-nums">
                  {new Date(info.createdAt).toLocaleDateString('uz-UZ')}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={onGoShop}
                className="flex-1 py-3 px-4 rounded-xl eco-btn-crimson text-xs uppercase tracking-wider flex items-center justify-center gap-2 min-h-[44px] cursor-pointer"
              >
                <Leaf className="w-4 h-4" />
                <span>Yana Sovg&apos;alar Ko&apos;rish</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onGoHome}
                className="py-3 px-5 rounded-xl eco-btn-charcoal font-black text-xs uppercase tracking-wider min-h-[44px] cursor-pointer"
              >
                Bosh Sahifa
              </button>
            </div>
          </div>
        </Eco3DSurface>
      </motion.div>
    </div>
  );
};
