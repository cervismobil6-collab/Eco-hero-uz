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
        className="backdrop-blur-2xl backdrop-saturate-150 border rounded-[22px] px-1.5 py-1 bg-[#F5F1E7]/92 border-[#8B6545]/22 shadow-[0_14px_34px_-10px_rgba(38,53,42,0.22),inset_0_1px_0_rgba(255,255,255,0.85)]"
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
                      background: 'linear-gradient(135deg, #3F7950 0%, #69A96B 100%)',
                      color: '#F5F1E7',
                    }}
                    className={`relative w-11 h-11 rounded-2xl overflow-hidden flex items-center justify-center border-2 transition-all duration-200 ${
                      isActive
                        ? 'border-[#D6A83E] shadow-[0_8px_20px_rgba(63,121,80,0.45),0_0_0_2px_rgba(214,168,62,0.35)]'
                        : 'border-[#F5F1E7] shadow-[0_6px_16px_rgba(63,121,80,0.35),inset_0_1px_0_rgba(255,255,255,0.4)]'
                    }`}
                  >
                    <img
                      src={futuristicAiCoreImg}
                      alt=""
                      className="absolute inset-0 w-full h-full object-cover opacity-85"
                    />
                    <div className="absolute inset-0 bg-[#3F7950]/35" />
                    <Icon className="w-5 h-5 relative z-10 text-[#F5F1E7] drop-shadow" />
                  </motion.div>
                  <span
                    className="block text-[9px] font-extrabold uppercase tracking-wider mt-0.5 text-[#3F7950]"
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
                        backgroundColor: 'rgba(63, 121, 80, 0.13)',
                        borderColor: 'rgba(214, 168, 62, 0.45)',
                        boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.7)',
                      }}
                      className="absolute inset-0.5 rounded-2xl border"
                      transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                    />
                  )}
                </AnimatePresence>

                <Icon
                  className={`w-[18px] h-[18px] relative z-10 transition-colors duration-200 ${
                    isActive ? 'text-[#3F7950]' : 'text-[#8B6545]'
                  }`}
                />

                <span
                  className={`text-[9px] font-extrabold tracking-tight mt-0.5 relative z-10 transition-colors ${
                    isActive ? 'text-[#3F7950]' : 'text-[#8B6545]'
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
