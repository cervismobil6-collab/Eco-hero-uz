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
      <div className="min-h-screen text-[#26352A] flex flex-col items-center justify-center p-6 gap-4">
        <Loader2 className="w-10 h-10 text-[#3F7950] animate-spin" />
        <p className="text-sm font-bold text-[#73776C]">EcoHero vaucheri tekshirilmoqda...</p>
      </div>
    );
  }

  if (error || !info) {
    return (
      <div className="min-h-screen text-[#26352A] flex items-center justify-center p-4">
        <div className="max-w-md w-full rounded-3xl eco-glass-panel border-rose-400/40 p-6 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-rose-500/15 text-rose-600 mx-auto flex items-center justify-center">
            <AlertTriangle className="w-7 h-7" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-xl font-black uppercase text-[#26352A]">Vaucher Topilmadi</h1>
            <p className="text-xs sm:text-sm text-[#73776C]">{error || "Bu QR kod haqiqiy emas yoki o'chirilgan."}</p>
            <p className="text-xs font-mono text-[#8B6545]">{voucherCode}</p>
          </div>
          <button
            type="button"
            onClick={onGoHome}
            className="w-full py-3 rounded-xl eco-btn-neon text-xs uppercase tracking-wider min-h-[44px] cursor-pointer"
          >
            ECO HERO Bosh sahifaga o&apos;tish
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-[#26352A] py-8 px-4 flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="max-w-lg w-full"
      >
        <Eco3DSurface variant="vivid" className="rounded-3xl overflow-hidden">
          {/* Hero Gift Photo */}
          <div className="relative h-56 sm:h-64 bg-[#E8DCC5] overflow-hidden">
            <img
              src={info.itemImageUrl || ECO_PHOTOS.marketGifts}
              onError={(e) => { e.currentTarget.src = ECO_PHOTOS.marketGifts; }}
              alt={info.itemTitle}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/25" />

            <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#3F7950] text-[#F5F1E7] text-[10px] font-black uppercase tracking-wider shadow-md">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>EcoHero Rasmiy Yutuq</span>
            </div>

            <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-3">
              <div>
                <EcoMetaLine items={[info.sponsorName, 'Tasdiqlangan Sovg‘a']} className="text-[#FAF3E3]" />
                <h1 className="font-display text-xl sm:text-2xl font-black tracking-tight text-white leading-tight mt-0.5">
                  {info.itemTitle}
                </h1>
              </div>
              <div className="w-11 h-11 rounded-xl bg-[#FAF3E3]/95 border border-[#D6A83E]/50 text-[#8B6545] flex items-center justify-center shrink-0">
                <Gift className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Celebratory Team Greeting */}
          <div className="p-5 sm:p-6 space-y-4">
            <div className="p-4 rounded-2xl eco-well border border-[#3F7950]/25 space-y-2">
              <div className="flex items-center gap-1.5 text-[#3F7950] text-[11px] font-black uppercase tracking-wider">
                <Sparkles className="w-4 h-4 text-[#D6A83E]" />
                <span>ECO HERO Jamoasidan Tabriknoma</span>
              </div>
              <p className="text-sm font-bold text-[#26352A] leading-relaxed">
                Hurmatli <span className="text-[#3F7950]">{info.winnerName}</span>, tabiatni asrash yo&apos;lidagi
                fidokorona harakatlaringiz uchun chin qalbdan tabriklaymiz!
              </p>
              <p className="text-xs text-[#73776C] leading-relaxed">
                Siz yig&apos;gan EcoCoinlar va ekologik faolligingiz yurtimizni yanada yashil va toza qilishga xizmat
                qilmoqda. Yanada ko&apos;proq daraxt eking, ekologik vazifalarni bajaring va yangi qimmatbaho
                sovg&apos;alarni qo&apos;lga kiriting — siz haqiqiy <b className="text-[#3F7950]">EcoHero</b>siz!
              </p>
            </div>

            {/* Winner & Verification Metadata */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl eco-well space-y-1">
                <span className="text-[10px] font-black uppercase tracking-wider text-[#73776C]">G&apos;olib O&apos;quvchi</span>
                <div className="font-bold text-[#26352A] text-sm flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-[#D6A83E] shrink-0" />
                  <span>{info.winnerName}</span>
                </div>
              </div>
              <div className="p-3.5 rounded-xl eco-well space-y-1">
                <span className="text-[10px] font-black uppercase tracking-wider text-[#73776C]">Maktab</span>
                <div className="font-bold text-[#26352A] text-sm flex items-center gap-1.5">
                  <SchoolIcon className="w-4 h-4 text-[#3F7950] shrink-0" />
                  <span className="truncate">{info.schoolName}</span>
                </div>
              </div>
            </div>

            {/* Authentic Promo Code & Status */}
            <div className="p-4 rounded-2xl eco-well border border-dashed border-[#3F7950]/40 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-[#73776C] block">
                  Tasdiqlangan Promokod
                </span>
                <span className="text-xl font-black font-mono text-[#3F7950] tracking-wider">
                  {info.voucherCode}
                </span>
              </div>
              <div className="flex flex-col items-center sm:items-end gap-1">
                <span
                  className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 border ${
                    info.status === 'delivered'
                      ? 'bg-[#EAF3EC] text-[#3F7950] border-[#3F7950]/35'
                      : 'bg-[#FAF3E3] text-[#8B6545] border-[#D6A83E]/45'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {info.status === 'delivered'
                    ? 'Topshirilgan'
                    : info.verifiedBySchoolAdmin
                    ? 'Maktab admini tasdiqlagan'
                    : 'Topshirish kutilmoqda'}
                </span>
                <span className="text-[10px] text-[#73776C] tabular-nums">
                  {new Date(info.createdAt).toLocaleDateString('uz-UZ')}
                </span>
              </div>
            </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={onGoShop}
              className="flex-1 py-3 px-4 rounded-xl eco-btn-neon text-xs uppercase tracking-wider flex items-center justify-center gap-2 min-h-[44px] cursor-pointer"
            >
              <Leaf className="w-4 h-4" />
              <span>Yana Sovg&apos;alar Ko&apos;rish</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onGoHome}
              className="py-3 px-5 rounded-xl eco-glass-subtle hover:border-[#3F7950]/45 text-[#26352A] font-black text-xs uppercase tracking-wider min-h-[44px] cursor-pointer"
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
