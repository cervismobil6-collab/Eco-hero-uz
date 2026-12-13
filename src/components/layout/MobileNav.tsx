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
    <div className="fixed bottom-2 sm:bottom-3.5 left-3 right-3 sm:left-4 sm:right-4 max-w-md mx-auto z-50 xl:hidden">
      <nav
        aria-label="Mobil navigatsiya"
        className="backdrop-blur-2xl border rounded-[24px] px-2 py-1 bg-[#031810]/94 border-[#00F5A0]/30 shadow-[0_18px_40px_-8px_rgba(0,0,0,0.82),inset_0_1px_0_rgba(167,243,208,0.18)]"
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
                  className="relative -mt-6 group cursor-pointer"
                >
                  <motion.div
                    whileTap={{ scale: 0.92 }}
                    style={{
                      background: 'linear-gradient(135deg, #34f5b0 0%, #059669 100%)',
                      color: '#03150D',
                    }}
                    className={`relative w-12 h-12 rounded-2xl overflow-hidden flex items-center justify-center border-2 transition-all duration-200 ${
                      isActive
                        ? 'border-white shadow-[0_0_28px_rgba(0,245,160,0.72),inset_0_1px_0_rgba(255,255,255,0.65)]'
                        : 'border-[#00F5A0]/80 shadow-[0_8px_22px_rgba(0,245,160,0.42)]'
                    }`}
                  >
                    <img
                      src={futuristicAiCoreImg}
                      alt=""
                      className="absolute inset-0 w-full h-full object-cover opacity-90"
                    />
                    <div className="absolute inset-0 bg-emerald-950/20" />
                    <Icon className="w-5 h-5 relative z-10 text-[#00F5A0] drop-shadow-[0_0_8px_rgba(0,245,160,0.9)]" />
                  </motion.div>
                  <span
                    style={{ color: '#00F5A0' }}
                    className="block text-[9px] font-extrabold uppercase tracking-wider mt-0.5"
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

