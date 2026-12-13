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
      className="relative z-10 w-full text-emerald-100/85 border-t pt-10 pb-24 xl:pb-10 text-xs bg-[#02120B]/94 backdrop-blur-2xl border-[#00F5A0]/20 shadow-[0_-18px_44px_-16px_rgba(0,0,0,0.8)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">

          {/* Brand Info */}
          <div className="md:col-span-1 space-y-3">
            <div className="flex items-center gap-2.5">
              <div
                style={
                  hasCustomLogo
                    ? undefined
                    : { backgroundColor: '#00F5A0', color: '#03150D' }
                }
                className="w-8 h-8 rounded-xl flex items-center justify-center font-bold overflow-hidden shadow-[0_0_12px_rgba(0,245,160,0.3)]"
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
            <p className="text-emerald-100/75 leading-relaxed">
              {t('footer.description')}
            </p>
            <div className="flex items-center gap-2 text-[#00F5A0] font-semibold">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>{t('brand.partnerLine')}</span>
            </div>
          </div>

          {/* Sahifalar */}
          <div>
            <h4 className="text-white font-bold mb-3 text-sm">{t('footer.sectionsTitle')}</h4>
            <ul className="space-y-2 text-emerald-100/80">
              <li>
                <button onClick={() => setActiveTab('map')} className="hover:text-[#00F5A0] transition-colors cursor-pointer">
                  Ekologik muammolar xaritasi
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('monitoring')} className="hover:text-[#00F5A0] transition-colors cursor-pointer">
                  ECO Monitoring (Ob-havo va Havo Sifati)
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('report')} className="hover:text-[#00F5A0] transition-colors cursor-pointer">
                  Muammo haqida xabar berish
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('ai')} className="hover:text-[#00F5A0] transition-colors cursor-pointer">
                  EcoHero AI Eko-tahlil
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('shop')} className="hover:text-[#00F5A0] transition-colors cursor-pointer">
                  {t('nav.shop')}
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('rating')} className="hover:text-[#00F5A0] transition-colors cursor-pointer">
                  Maktablar va O&apos;quvchilar Reytingi
                </button>
              </li>
            </ul>
          </div>

          {/* Dasturlar */}
          <div>
            <h4 className="text-white font-bold mb-3 text-sm">{t('footer.programsTitle')}</h4>
            <ul className="space-y-2 text-emerald-100/80">
              <li>
                <button onClick={() => setActiveTab('school')} className="hover:text-[#00F5A0] transition-colors cursor-pointer">
                  ECO Ambassador (Eko-Elchi) tizimi
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('media')} className="hover:text-[#00F5A0] transition-colors cursor-pointer">
                  Eko-media va yutuqlar
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('partners')} className="hover:text-[#00F5A0] transition-colors cursor-pointer">
                  Vazirliklar va Homiylar
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('coins')} className="hover:text-[#00F5A0] transition-colors cursor-pointer">
                  EcoCoin qanday ishlanadi?
                </button>
              </li>
            </ul>
          </div>

          {/* Telegram va aloqa */}
          <div>
            <h4 className="text-white font-bold mb-3 text-sm">{t('footer.telegramTitle')}</h4>
            <p className="text-emerald-100/75 mb-3 leading-relaxed">
              Bot orqali Telegramdan chiqmasdan rasmlarni yuborishingiz va ballaringizni kuzatishingiz mumkin:
            </p>
            <div className="p-3 bg-[#062418]/90 rounded-xl border border-emerald-400/28 space-y-1">
              <div className="text-[#00F5A0] font-mono font-semibold">{botHandle}</div>
              <div className="text-[11px] text-emerald-100/75">Telegram orqali tezkor xabarnoma</div>
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-[11px] text-emerald-200/70">
              <Globe className="w-3.5 h-3.5 text-[#00F5A0]" />
              <span>O&apos;zbekiston Respublikasi bo&apos;ylab</span>
            </div>
          </div>
        </div>

        <div className="border-t border-emerald-400/20 pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-emerald-200/65 text-[11px]">
          <div>
            {t('footer.copyright')}
          </div>
          <div className="flex items-center gap-1 text-emerald-100/75">
            <span>{t('footer.madeWith')}</span>
            <Heart className="w-3.5 h-3.5 text-[#00F5A0] fill-[#00F5A0]" />
          </div>
        </div>
      </div>
    </footer>
  );
};
