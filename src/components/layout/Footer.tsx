import React from 'react';
import { Leaf, Globe, Heart, ShieldCheck } from 'lucide-react';
import { useEco } from '../../context/EcoContext';
import { resolveMediaUrl } from '../../utils/api';

export const Footer: React.FC = () => {
  const { activeTab, setActiveTab, siteSettings, t, resolveSiteImage } = useEco();
  const customLogoRaw = resolveSiteImage('logoUrl', '/icon-192.png');
  const hasCustomLogo = Boolean(customLogoRaw && customLogoRaw !== '/icon-192.png');
  const brandName = (siteSettings.brand?.appName || t('brand.name') || 'EcoHero').trim();
  const botHandle = `@${(siteSettings.brand?.botUsername || 'Ecoheros_bot').replace(/^@/, '')}`;
  const isHomeView = activeTab === 'home';

  return (
    <footer
      className={`relative z-10 w-full text-slate-300 border-t pt-12 pb-24 xl:pb-12 text-xs ${
        isHomeView
          ? 'bg-[#03150D]/78 backdrop-blur-md border-emerald-400/20'
          : 'bg-[#06130E] dark:bg-[#030A07] text-slate-400 border-[var(--eco-border)]'
      }`}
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
                    : { backgroundColor: 'var(--eco-primary)', color: 'var(--eco-button-text)' }
                }
                className="w-8 h-8 rounded-xl flex items-center justify-center font-bold overflow-hidden"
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
            <p className="text-slate-400 leading-relaxed">
              {t('footer.description')}
            </p>
            <div className="flex items-center gap-2 text-emerald-400">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>{t('brand.partnerLine')}</span>
            </div>
          </div>

          {/* Sahifalar */}
          <div>
            <h4 className="text-white font-semibold mb-3 text-sm">{t('footer.sectionsTitle')}</h4>
            <ul className="space-y-2">
              <li>
                <button onClick={() => setActiveTab('map')} className="hover:text-emerald-400 transition-colors cursor-pointer">
                  Ekologik muammolar xaritasi
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('report')} className="hover:text-emerald-400 transition-colors cursor-pointer">
                  Muammo haqida xabar berish
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('ai')} className="hover:text-emerald-400 transition-colors cursor-pointer">
                  EcoHero AI Eko-tahlil
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('shop')} className="hover:text-emerald-400 transition-colors cursor-pointer">
                  {t('nav.shop')}
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('rating')} className="hover:text-emerald-400 transition-colors cursor-pointer">
                  Maktablar va O&apos;quvchilar Reytingi
                </button>
              </li>
            </ul>
          </div>

          {/* Dasturlar */}
          <div>
            <h4 className="text-white font-semibold mb-3 text-sm">{t('footer.programsTitle')}</h4>
            <ul className="space-y-2">
              <li>
                <button onClick={() => setActiveTab('school')} className="hover:text-emerald-400 transition-colors cursor-pointer">
                  ECO Ambassador (Eko-Elchi) tizimi
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('media')} className="hover:text-emerald-400 transition-colors cursor-pointer">
                  Eko-media va yutuqlar
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('partners')} className="hover:text-emerald-400 transition-colors cursor-pointer">
                  Vazirliklar va Homiylar
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('coins')} className="hover:text-emerald-400 transition-colors cursor-pointer">
                  EcoCoin qanday ishlanadi?
                </button>
              </li>
            </ul>
          </div>

          {/* Telegram va aloqa */}
          <div>
            <h4 className="text-white font-semibold mb-3 text-sm">{t('footer.telegramTitle')}</h4>
            <p className="text-slate-400 mb-3 leading-relaxed">
              Bot orqali Telegramdan chiqmasdan rasmlarni yuborishingiz va ballaringizni kuzatishingiz mumkin:
            </p>
            <div className="p-3 bg-[#091E16] rounded-xl border border-emerald-500/20 space-y-1">
              <div className="text-emerald-400 font-mono font-medium">{botHandle}</div>
              <div className="text-[11px] text-slate-400">Telegram orqali tezkor xabarnoma</div>
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-500">
              <Globe className="w-3.5 h-3.5" />
              <span>O&apos;zbekiston Respublikasi bo&apos;ylab</span>
            </div>
          </div>
        </div>

        <div className="border-t border-emerald-500/15 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-slate-500 text-[11px]">
          <div>
            {t('footer.copyright')}
          </div>
          <div className="flex items-center gap-1 text-slate-400">
            <span>{t('footer.madeWith')}</span>
            <Heart className="w-3.5 h-3.5 text-emerald-500 fill-emerald-500" />
          </div>
        </div>
      </div>
    </footer>
  );
};
