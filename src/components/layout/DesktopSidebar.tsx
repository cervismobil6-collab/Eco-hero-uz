import React, { useState } from 'react';
import {
  Activity,
  Award,
  BarChart3,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Coins,
  Globe,
  Leaf,
  MapPin,
  School as SchoolIcon,
  ShieldAlert,
  ShoppingBag,
  Sparkles,
  Target,
  Trophy,
  Users,
  Video,
} from 'lucide-react';
import { useEco } from '../../context/EcoContext';
import ecoCoin3dImg from '../../assets/images/eco_coin_3d_badge_1796305334814.webp';

interface DesktopSidebarProps {
  compactDefault?: boolean;
}

export const DesktopSidebar: React.FC<DesktopSidebarProps> = ({ compactDefault = false }) => {
  const { activeTab, setActiveTab, user, t, triggerHaptic } = useEco();
  const [collapsed, setCollapsed] = useState(compactDefault);

  const canViewChampionship = [
    'school_admin',
    'district_coordinator',
    'regional_coordinator',
    'super_admin',
  ].includes(user.role);

  const primaryLinks = [
    { id: 'home', label: t('nav.home'), icon: Leaf, accent: 'green' },
    { id: 'map', label: t('nav.map'), icon: MapPin, accent: 'blue' },
    { id: 'missions', label: t('nav.missions'), icon: Target, accent: 'crimson' },
    { id: 'eco_bilim', label: t('nav.ecoBilim'), icon: BookOpen, accent: 'green' },
    { id: 'monitoring', label: 'Eco Monitoring', icon: Activity, accent: 'blue' },
    { id: 'ai', label: t('nav.ai'), icon: Sparkles, accent: 'green' },
  ];

  const secondaryLinks = [
    { id: 'rating', label: t('nav.rating'), icon: Award },
    { id: 'shop', label: t('nav.shop'), icon: ShoppingBag },
    { id: 'coins', label: 'Hamyon', icon: Coins },
    { id: 'rewards', label: 'Mukofotlar', icon: Trophy },
    { id: 'media', label: t('nav.media'), icon: Video },
    { id: 'impact', label: 'Analitika', icon: BarChart3 },
    { id: 'school', label: 'Maktab', icon: SchoolIcon },
    ...(canViewChampionship ? [{ id: 'championship', label: 'Battle', icon: Trophy }] : []),
    { id: 'referral', label: 'Invite', icon: Users },
    { id: 'partners', label: 'Partners', icon: Globe },
    { id: 'admin', label: t('nav.admin'), icon: ShieldAlert },
  ];

  const isLinkActive = (id: string) =>
    activeTab === id ||
    (id === 'missions' && activeTab === 'tasks') ||
    (id === 'eco_bilim' && ['bilim', 'eco_tests'].includes(activeTab)) ||
    (id === 'ai' && ['quiz', 'knowledge', 'innovation'].includes(activeTab)) ||
    (id === 'map' && activeTab === 'recycle') ||
    (id === 'monitoring' &&
      ['eco_monitoring', 'eco-monitoring', 'eco_intelligence'].includes(activeTab));

  const handleSelect = (id: string) => {
    triggerHaptic('light');
    setActiveTab(id);
  };

  return (
    <aside
      aria-label="Yon navigatsiya paneli"
      className={`hidden lg:flex min-[1920px]:hidden flex-col shrink-0 sticky top-16 h-[calc(100vh-4rem)] z-30 transition-[width] duration-200 border-r border-white/12 bg-[#0E1411]/55 backdrop-blur-xl ${
        collapsed ? 'w-[74px]' : 'w-[228px] xl:w-[244px]'
      }`}
    >
      <div className="flex items-center justify-between px-3 pt-3 pb-2 border-b border-white/10">
        {!collapsed && (
          <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#D9B69C] truncate">
            Ekotizim Menyusi
          </span>
        )}
        <button
          type="button"
          onClick={() => setCollapsed(v => !v)}
          aria-label={collapsed ? 'Menyuni kengaytirish' : 'Menyuni yig‘ish'}
          title={collapsed ? 'Menyuni kengaytirish' : 'Menyuni yig‘ish'}
          className="tv-focus w-8 h-8 rounded-xl bg-white/8 hover:bg-white/16 border border-white/14 text-white flex items-center justify-center cursor-pointer transition-colors ml-auto shrink-0"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto scrollbar-hide px-2.5 py-3 space-y-4">
        <div className="space-y-1">
          {primaryLinks.map(link => {
            const Icon = link.icon;
            const active = isLinkActive(link.id);
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => handleSelect(link.id)}
                title={collapsed ? link.label : undefined}
                className={`tv-focus w-full flex items-center gap-2.5 px-2.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  collapsed ? 'justify-center' : 'justify-start'
                } ${
                  active
                    ? 'bg-gradient-to-r from-[#2D6A42] to-[#438A58] text-white shadow-md shadow-[#2D6A42]/30 border border-[#6EE7B7]/35'
                    : 'text-[#E5ECE7]/85 hover:text-white hover:bg-white/10 border border-transparent'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active
                      ? 'text-white'
                      : link.accent === 'crimson'
                      ? 'text-[#E06A59]'
                      : link.accent === 'blue'
                      ? 'text-[#38BDF8]'
                      : 'text-[#6EE7B7]'
                  }`}
                />
                {!collapsed && <span className="truncate">{link.label}</span>}
              </button>
            );
          })}
        </div>

        <div className="h-px bg-white/12 mx-1" />

        <div className="space-y-1">
          {!collapsed && (
            <div className="px-2 pb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#CBD5CE]/70">
              Bo‘limlar
            </div>
          )}
          {secondaryLinks.map(link => {
            const Icon = link.icon;
            const active = isLinkActive(link.id);
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => handleSelect(link.id)}
                title={collapsed ? link.label : undefined}
                className={`tv-focus w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  collapsed ? 'justify-center' : 'justify-start'
                } ${
                  active
                    ? 'bg-[#6D442B]/80 text-[#FFD166] border border-[#FFD166]/35 shadow-sm'
                    : 'text-[#D6E2DA]/85 hover:text-white hover:bg-white/10 border border-transparent'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? 'text-[#FFD166]' : 'text-[#D9B69C]'
                  }`}
                />
                {!collapsed && <span className="truncate">{link.label}</span>}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Bottom Compact EcoCoin Summary */}
      <div className="p-2.5 border-t border-white/10">
        <button
          type="button"
          onClick={() => handleSelect('coins')}
          title="EcoCoin hamyoni"
          className={`tv-focus w-full rounded-xl eco-surface-charcoal p-2 flex items-center gap-2.5 cursor-pointer hover:border-[#FFD166]/50 transition-colors ${
            collapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          <img
            src={ecoCoin3dImg}
            alt="EcoCoin"
            className="w-7 h-7 rounded-full object-cover border border-[#FFD166]/65 shrink-0"
          />
          {!collapsed && (
            <div className="min-w-0 flex-1 text-left">
              <div className="text-[10px] text-[#D5C9BC] font-semibold">EcoCoin</div>
              <div className="font-mono text-xs font-extrabold text-[#FFD166] tabular-nums truncate">
                {Number(user.ecoCoins || 0).toLocaleString()} EC
              </div>
            </div>
          )}
        </button>
      </div>
    </aside>
  );
};
