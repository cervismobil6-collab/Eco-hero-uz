import React, { useState } from 'react';
import {
  Check,
  Crown,
  Globe,
  GraduationCap,
  HeartHandshake,
  Loader2,
  MapPin,
  Plus,
  Shield,
  ShieldAlert,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useEco } from '../../context/EcoContext';
import { UserRole } from '../../types/eco';

export const ROLE_DISPLAY_META: Record<
  UserRole,
  {
    label: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
    badgeClass: string;
  }
> = {
  super_admin: {
    label: 'Super Admin',
    description: "To'liq tizim nazorati, rollar va barcha hududlar boshqaruvi",
    icon: Crown,
    badgeClass: 'bg-[#D6A83E]/20 text-[#8B6545] border-[#D6A83E]/45',
  },
  regional_coordinator: {
    label: 'Viloyat Admin',
    description: 'Viloyat tumanlari, maktablari va ekologik chempionat nazorati',
    icon: Globe,
    badgeClass: 'bg-[#B58A60]/18 text-[#8B6545] border-[#B58A60]/40',
  },
  district_coordinator: {
    label: 'Tuman Ekolog',
    description: 'Tuman maktablari, missiya dalillari va muammolarni tekshirish',
    icon: MapPin,
    badgeClass: 'bg-[#D6A83E]/16 text-[#8B6545] border-[#D6A83E]/38',
  },
  school_admin: {
    label: 'Maktab Rahbari',
    description: "O'z maktabi o'quvchilari, eko-elchilar va hisobotlarni boshqarish",
    icon: Shield,
    badgeClass: 'bg-[#3F7950]/14 text-[#3F7950] border-[#3F7950]/30',
  },
  ambassador: {
    label: 'Eco Elchi',
    description: "Maktab eko-patruli, media va ekologik muammolarni hal qilish",
    icon: Sparkles,
    badgeClass: 'bg-[#54AFA0]/18 text-[#2F7569] border-[#54AFA0]/35',
  },
  student: {
    label: 'O‘quvchi',
    description: 'Missiyalar, eko-testlar, reyting va Eco Bozor sovg‘alari',
    icon: GraduationCap,
    badgeClass: 'bg-[#69A96B]/16 text-[#3F7950] border-[#69A96B]/35',
  },
  moderator: {
    label: 'Moderator',
    description: 'Media kontent, hisobotlar va vaucherlarni tekshirish',
    icon: ShieldAlert,
    badgeClass: 'bg-[#54AFA0]/15 text-[#2F7569] border-[#54AFA0]/35',
  },
  sponsor: {
    label: 'Homiy',
    description: 'Ekologik aksiyalar, reklama va Eco Bozor hamkorlik loyihalari',
    icon: HeartHandshake,
    badgeClass: 'bg-[#E8DCC5] text-[#8B6545] border-[#8B6545]/30',
  },
};

const ALL_ROLES_ORDER: UserRole[] = [
  'super_admin',
  'regional_coordinator',
  'district_coordinator',
  'school_admin',
  'ambassador',
  'moderator',
  'sponsor',
  'student',
];

export const RoleSwitcherModal: React.FC = () => {
  const {
    user,
    isSuperAdmin,
    roleSwitcherOpen,
    closeRoleSwitcher,
    switchRole,
    openRoleRequestModal,
    rolePermissions,
  } = useEco();

  const [switchingTo, setSwitchingTo] = useState<UserRole | null>(null);

  if (!roleSwitcherOpen) return null;

  const assignedRoles: UserRole[] = isSuperAdmin
    ? ALL_ROLES_ORDER
    : ALL_ROLES_ORDER.filter(
        (r) => r === 'student' || r === user.role || (Array.isArray(user.approvedRoles) && user.approvedRoles.includes(r))
      );

  const handleSelectRole = async (targetRole: UserRole) => {
    if (targetRole === user.role) {
      closeRoleSwitcher();
      return;
    }
    setSwitchingTo(targetRole);
    try {
      await switchRole(targetRole);
      closeRoleSwitcher();
    } finally {
      setSwitchingTo(null);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-[#26352A]/50 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 12 }}
          className="w-full max-w-md rounded-3xl eco-glass-panel border-[#8B6545]/25 overflow-hidden text-[#26352A] shadow-[0_24px_64px_rgba(38,53,42,0.22)]"
        >
          <div className="p-5 border-b border-[#8B6545]/16 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-2xl eco-well border-[#3F7950]/30 flex items-center justify-center text-[#3F7950] shrink-0">
                <UserCheck className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="font-display text-base font-black text-[#26352A] truncate">
                  Rolni almashtirish
                </h2>
                <p className="text-[11px] text-[#73776C] truncate tabular-nums">
                  Sizning yagona hisobingizga biriktirilgan rollar ({assignedRoles.length})
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={closeRoleSwitcher}
              aria-label="Yopish"
              className="p-2 rounded-xl text-[#73776C] hover:text-[#26352A] eco-well cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-2 max-h-[65vh] overflow-y-auto">
            {assignedRoles.map((roleKey) => {
              const meta = ROLE_DISPLAY_META[roleKey];
              const serverMeta = rolePermissions.find((rp) => rp.role === roleKey);
              const Icon = meta.icon;
              const isCurrent = user.role === roleKey;
              const isBusy = switchingTo === roleKey;

              return (
                <button
                  key={roleKey}
                  type="button"
                  disabled={switchingTo !== null}
                  onClick={() => handleSelectRole(roleKey)}
                  className={`w-full p-3.5 rounded-2xl border text-left transition-all flex items-center gap-3 cursor-pointer min-h-[56px] eco-pressable ${
                    isCurrent
                      ? 'bg-gradient-to-r from-[#3F7950]/14 to-[#69A96B]/14 border-[#3F7950]/55 shadow-[0_8px_20px_-8px_rgba(63,121,80,0.22)]'
                      : 'eco-well hover:border-[#3F7950]/45'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${meta.badgeClass}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-black text-[#26352A]">
                        {serverMeta?.labelUz || meta.label}
                      </span>
                      {isCurrent && (
                        <span className="text-[10px] font-black uppercase tracking-wider text-[#3F7950]">
                          · Faol
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#73776C] line-clamp-1 mt-0.5">
                      {serverMeta?.descriptionUz || meta.description}
                    </p>
                  </div>
                  <div className="shrink-0">
                    {isBusy ? (
                      <Loader2 className="w-4 h-4 animate-spin text-[#3F7950]" />
                    ) : isCurrent ? (
                      <div className="w-7 h-7 rounded-xl bg-[#3F7950] text-[#F5F1E7] flex items-center justify-center">
                        <Check className="w-4 h-4 stroke-[3]" />
                      </div>
                    ) : null}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="p-4 border-t border-[#8B6545]/16 eco-well rounded-none flex items-center justify-between gap-2">
            <span className="text-[11px] text-[#73776C] font-medium">
              Rol o‘zgarganda hech bir vakolat o‘chirilmaydi
            </span>
            <button
              type="button"
              onClick={() => {
                closeRoleSwitcher();
                openRoleRequestModal('ambassador');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl eco-glass-subtle hover:border-[#3F7950]/60 text-[#3F7950] text-[11px] font-extrabold cursor-pointer min-h-[44px] shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              Yangi rolga ariza
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
