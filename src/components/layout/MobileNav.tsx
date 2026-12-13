import React from 'react';
import { Home, MapPin, Sparkles, ShieldAlert, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useEco } from '../../context/EcoContext';
import futuristicAiCoreImg from '../../assets/images/futuristic_eco_ai_core_1796305333985.webp';

export const MobileNav: React.FC = () => {
  const { activeTab, setActiveTab, triggerHaptic, t } = useEco();

  const items = [
    { id: 'home', label: t('nav.mobileHome'), icon: Home },
    { id: 'map', label: t('nav.mobileMap'), icon: MapPin },
    { id: 'ai', label: t('nav.ai'), icon: Sparkles, isCenter: true },
    { id: 'admin', label: t('nav.admin'), icon: ShieldAlert },
    { id: 'shop', label: t('nav.shop'), icon: ShoppingBag },
  ];

  const isAiActive = ['ai', 'quiz', 'knowledge', 'innovation'].includes(activeTab);

  return (
    <div className="fixed bottom-2.5 sm:bottom-4 left-3 right-3 sm:left-4 sm:right-4 max-w-md mx-auto z-50 xl:hidden">
      <nav
        aria-label="Mobil navigatsiya"
        className="backdrop-blur-2xl backdrop-saturate-145 border rounded-[22px] px-1.5 py-1 bg-[#031F14]/72 border-emerald-300/26 shadow-[0_14px_34px_-10px_rgba(0,0,0,0.62),inset_0_1px_0_rgba(236,253,245,0.18)]"
      >
        <div className="flex items-center justify-between relative">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.id === 'ai'
                ? isAiActive
                : item.id === 'map'
                ? ['map', 'recycle'].includes(activeTab)
                : activeTab === item.id;

            if (item.isCenter) {
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    triggerHaptic('medium');
                    setActiveTab(item.id);
                  }}
                  aria-label={item.label}
                  className="relative -mt-5 group cursor-pointer min-w-[50px] flex flex-col items-center"
                >
                  <motion.div
                    whileTap={{ scale: 0.92 }}
                    style={{
                      background: 'linear-gradient(135deg, #22c55e 0%, #059669 100%)',
                      color: '#03150D',
                    }}
                    className={`relative w-11 h-11 rounded-2xl overflow-hidden flex items-center justify-center border-2 transition-all duration-200 ${
                      isActive
                        ? 'border-white shadow-[0_6px_18px_rgba(16,185,129,0.55),inset_0_1px_0_rgba(255,255,255,0.6)]'
                        : 'border-emerald-300/70 shadow-[0_6px_16px_rgba(16,185,129,0.32),inset_0_1px_0_rgba(255,255,255,0.35)]'
                    }`}
                  >
                    <img
                      src={futuristicAiCoreImg}
                      alt=""
                      className="absolute inset-0 w-full h-full object-cover opacity-90"
                    />
                    <div className="absolute inset-0 bg-emerald-950/20" />
                    <Icon className="w-5 h-5 relative z-10 text-[#00F5A0]" />
                  </motion.div>
                  <span
                    style={{ color: '#00F5A0' }}
                    className="block text-[9px] font-extrabold uppercase tracking-wider mt-0.5 drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]"
                  >
                    {item.label}
                  </span>
                </button>
              );
            }

            return (
              <button
                key={item.id}
                onClick={() => {
                  triggerHaptic('light');
                  setActiveTab(item.id);
                }}
                className="relative flex flex-col items-center justify-center min-w-[52px] min-h-[44px] px-2 py-1 rounded-2xl transition-colors cursor-pointer"
              >
                <AnimatePresence>
                  {isActive && (
                    <motion.div
                      layoutId="mobile-nav-active"
                      style={{
                        backgroundColor: 'rgba(0, 245, 160, 0.16)',
                        borderColor: 'rgba(52, 211, 153, 0.42)',
                        boxShadow: 'inset 0 1px 0 rgba(187, 247, 208, 0.25)',
                      }}
                      className="absolute inset-0.5 rounded-2xl border"
                      transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                    />
                  )}
                </AnimatePresence>

                <Icon
                  style={isActive ? { color: '#00F5A0' } : undefined}
                  className={`w-[18px] h-[18px] relative z-10 transition-colors duration-200 ${
                    isActive ? '' : 'text-emerald-100/70'
                  }`}
                />

                <span
                  style={isActive ? { color: '#00F5A0' } : undefined}
                  className={`text-[9px] font-extrabold tracking-tight mt-0.5 relative z-10 transition-colors ${
                    isActive ? '' : 'text-emerald-100/70'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

