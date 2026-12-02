import React from 'react';
import { Home, MapPin, Sparkles, ShieldAlert, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useEco } from '../../context/EcoContext';

export const MobileNav: React.FC = () => {
  const { activeTab, setActiveTab, triggerHaptic, t } = useEco();

  if (['ai', 'quiz', 'knowledge', 'innovation'].includes(activeTab)) {
    return null;
  }

  const items = [
    { id: 'home', label: t('nav.mobileHome'), icon: Home },
    { id: 'map', label: t('nav.mobileMap'), icon: MapPin },
    { id: 'ai', label: t('nav.ai'), icon: Sparkles, isCenter: true },
    { id: 'admin', label: t('nav.admin'), icon: ShieldAlert },
    { id: 'shop', label: t('nav.shop'), icon: ShoppingBag },
  ];

  const isUnifiedEcoView = !['map', 'recycle'].includes(activeTab);

  return (
    <div className="fixed bottom-3 sm:bottom-5 left-3 right-3 sm:left-4 sm:right-4 max-w-md mx-auto z-50 xl:hidden">
      <nav
        aria-label="Mobil navigatsiya"
        className={`backdrop-blur-xl border shadow-lg rounded-[26px] px-2 py-1.5 ${
          isUnifiedEcoView
            ? 'bg-[#041B12]/86 border-emerald-400/28 shadow-black/50'
            : 'bg-white/95 dark:bg-[#06150F]/95 border-[var(--eco-border)]'
        }`}
      >
        <div className="flex items-center justify-between relative">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            if (item.isCenter) {
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    triggerHaptic('medium');
                    setActiveTab(item.id);
                  }}
                  aria-label={item.label}
                  className="relative -mt-8 group cursor-pointer"
                >
                  <motion.div
                    whileTap={{ scale: 0.92 }}
                    style={
                      isUnifiedEcoView
                        ? {
                            background: 'linear-gradient(135deg, #00F5A0 0%, #22C55E 100%)',
                            color: '#03150D',
                          }
                        : {
                            backgroundColor: 'var(--eco-button)',
                            color: 'var(--eco-button-text)',
                          }
                    }
                    className={`w-13 h-13 rounded-2xl flex items-center justify-center border-2 transition-all duration-200 ${
                      isUnifiedEcoView
                        ? 'border-[#041B12] shadow-[0_0_24px_rgba(0,245,160,0.48)]'
                        : 'border-white dark:border-[#06150F] shadow-md'
                    }`}
                  >
                    <Icon className="w-6 h-6" />
                  </motion.div>
                  <span
                    style={isUnifiedEcoView ? { color: '#00F5A0' } : { color: 'var(--eco-primary)' }}
                    className="block text-[9px] font-black uppercase tracking-wider mt-1"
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
                className="relative flex flex-col items-center justify-center min-w-[52px] min-h-[48px] px-2 py-1 rounded-2xl transition-colors cursor-pointer"
              >
                <AnimatePresence>
                  {isActive && (
                    <motion.div
                      layoutId="mobile-nav-active"
                      style={
                        isUnifiedEcoView
                          ? {
                              backgroundColor: 'rgba(0, 245, 160, 0.14)',
                              borderColor: 'rgba(52, 211, 153, 0.35)',
                            }
                          : {
                              backgroundColor: 'var(--eco-accent-soft)',
                              borderColor: 'var(--eco-border)',
                            }
                      }
                      className="absolute inset-0.5 rounded-2xl border"
                      transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                    />
                  )}
                </AnimatePresence>

                <Icon
                  style={
                    isActive
                      ? { color: isUnifiedEcoView ? '#00F5A0' : 'var(--eco-primary)' }
                      : undefined
                  }
                  className={`w-5 h-5 relative z-10 transition-colors duration-200 ${
                    isActive
                      ? ''
                      : isUnifiedEcoView
                      ? 'text-emerald-100/70'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                />

                <span
                  style={
                    isActive
                      ? { color: isUnifiedEcoView ? '#00F5A0' : 'var(--eco-primary)' }
                      : undefined
                  }
                  className={`text-[9px] font-extrabold tracking-tight mt-0.5 relative z-10 transition-colors ${
                    isActive
                      ? ''
                      : isUnifiedEcoView
                      ? 'text-emerald-100/70'
                      : 'text-slate-400 dark:text-slate-500'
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

