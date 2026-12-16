import React from 'react';
import { Leaf, Globe, Heart, ShieldCheck } from 'lucide-react';
import { useEco } from '../../context/EcoContext';
import { resolveMediaUrl } from '../../utils/api';

export const Footer: React.FC = () => {
  const { setActiveTab, siteSettings, t, resolveSiteImage } = useEco();
  const customLogoRaw = resolveSiteImage('logoUrl', '/icon-192.png');
  const hasCustomLogo = Boolean(customLogoRaw && customLogoRaw !== '/icon-192.png');
  const brandName = (siteSettings.brand?.appName || t('brand.name') || 'EcoHero').trim();
  const botHandle = `@${(siteSettings.brand?.botUsername || 'Ecoheros_bot').replace(/^@/, '')}`;
  return (
    <footer
      className="relative z-10 w-full text-[#D6CEC4] border-t pt-8 pb-24 md:pb-10 text-xs bg-[#0E1411]/66 backdrop-blur-2xl backdrop-saturate-150 border-white/14 shadow-[0_-14px_34px_-16px_rgba(0,0,0,0.5)] eco-perf-section"
    >
      <div className="tv-container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 mb-8">

          {/* Brand Info */}
          <div className="md:col-span-1 space-y-3">
            <div className="flex items-center gap-2.5">
              <div
                style={
                  hasCustomLogo
                    ? undefined
                    : { background: 'linear-gradient(135deg, #2D6A42 0%, #529963 100%)', color: '#FFFFFF' }
                }
                className="w-8 h-8 rounded-xl flex items-center justify-center font-bold overflow-hidden shadow-[0_6px_14px_-4px_rgba(45,106,66,0.45)]"
              >
                {hasCustomLogo ? (
                  <img
                    src={resolveMediaUrl(customLogoRaw)}
                    alt={brandName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Leaf className="w-4 h-4 stroke-[2.4]" />
                )}
              </div>
              <span className="font-display text-white font-bold text-lg tracking-tight">
                {brandName}
              </span>
            </div>
            <p className="text-[#C7BEB3] leading-relaxed">
              {t('footer.description')}
            </p>
            <div className="flex items-center gap-2 text-[#8CE09F] font-semibold">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>{t('brand.partnerLine')}</span>
            </div>
          </div>

          {/* Sahifalar */}
          <div>
            <h4 className="text-white font-bold mb-3 text-sm">{t('footer.sectionsTitle')}</h4>
            <ul className="space-y-2 text-[#C7BEB3]">
              <li>
                <button onClick={() => setActiveTab('map')} className="tv-focus rounded-md px-1 py-0.5 hover:text-[#8CE09F] transition-colors cursor-pointer">
                  Ekologik muammolar xaritasi
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('monitoring')} className="tv-focus rounded-md px-1 py-0.5 hover:text-[#8CE09F] transition-colors cursor-pointer">
                  ECO Monitoring (Ob-havo va Havo Sifati)
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('report')} className="tv-focus rounded-md px-1 py-0.5 hover:text-[#E06A59] transition-colors cursor-pointer">
                  Muammo haqida xabar berish
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('ai')} className="tv-focus rounded-md px-1 py-0.5 hover:text-[#8CE09F] transition-colors cursor-pointer">
                  EcoHero AI Eko-tahlil
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('shop')} className="tv-focus rounded-md px-1 py-0.5 hover:text-[#8CE09F] transition-colors cursor-pointer">
                  {t('nav.shop')}
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('rating')} className="tv-focus rounded-md px-1 py-0.5 hover:text-[#8CE09F] transition-colors cursor-pointer">
                  Maktablar va O&apos;quvchilar Reytingi
                </button>
              </li>
            </ul>
          </div>

          {/* Dasturlar */}
          <div>
            <h4 className="text-white font-bold mb-3 text-sm">{t('footer.programsTitle')}</h4>
            <ul className="space-y-2 text-[#C7BEB3]">
              <li>
                <button onClick={() => setActiveTab('school')} className="tv-focus rounded-md px-1 py-0.5 hover:text-[#8CE09F] transition-colors cursor-pointer">
                  ECO Ambassador (Eko-Elchi) tizimi
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('media')} className="tv-focus rounded-md px-1 py-0.5 hover:text-[#8CE09F] transition-colors cursor-pointer">
                  Eko-media va yutuqlar
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('partners')} className="tv-focus rounded-md px-1 py-0.5 hover:text-[#8CE09F] transition-colors cursor-pointer">
                  Vazirliklar va Homiylar
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('coins')} className="tv-focus rounded-md px-1 py-0.5 hover:text-[#8CE09F] transition-colors cursor-pointer">
                  EcoCoin qanday ishlanadi?
                </button>
              </li>
            </ul>
          </div>

          {/* Telegram va aloqa */}
          <div>
            <h4 className="text-white font-bold mb-3 text-sm">{t('footer.telegramTitle')}</h4>
            <p className="text-[#C7BEB3] mb-3 leading-relaxed">
              Bot orqali Telegramdan chiqmasdan rasmlarni yuborishingiz va ballaringizni kuzatishingiz mumkin:
            </p>
            <div className="p-3 bg-[#6D442B]/42 backdrop-blur-md border border-[#D9B69C]/30 rounded-xl space-y-1">
              <div className="text-[#8CE09F] font-mono font-semibold">{botHandle}</div>
              <div className="text-[11px] text-[#EDE3D5]">Telegram orqali tezkor xabarnoma</div>
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-[11px] text-[#7DD3FC]">
              <Globe className="w-3.5 h-3.5 text-[#38BDF8]" />
              <span>O&apos;zbekiston Respublikasi bo&apos;ylab</span>
            </div>
          </div>
        </div>

        <div className="border-t border-white/14 pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[#C7BEB3] text-[11px]">
          <div>
            {t('footer.copyright')}
          </div>
          <div className="flex items-center gap-1 text-white">
            <span>{t('footer.madeWith')}</span>
            <Heart className="w-3.5 h-3.5 text-[#E06A59] fill-[#E06A59]" />
          </div>
        </div>
      </div>
    </footer>
  );
};
