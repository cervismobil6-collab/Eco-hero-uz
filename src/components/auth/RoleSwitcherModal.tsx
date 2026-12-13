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
    badgeClass: 'bg-amber-400/15 text-amber-400 border-amber-400/30',
  },
  regional_coordinator: {
    label: 'Viloyat Admin',
    description: 'Viloyat tumanlari, maktablari va ekologik chempionat nazorati',
    icon: Globe,
    badgeClass: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
  },
  district_coordinator: {
    label: 'Tuman Ekolog',
    description: 'Tuman maktablari, missiya dalillari va muammolarni tekshirish',
    icon: MapPin,
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  },
  school_admin: {
    label: 'Maktab Rahbari',
    description: "O'z maktabi o'quvchilari, eko-elchilar va hisobotlarni boshqarish",
    icon: Shield,
    badgeClass: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  },
  ambassador: {
    label: 'Eco Elchi',
    description: "Maktab eko-patruli, media va ekologik muammolarni hal qilish",
    icon: Sparkles,
    badgeClass: 'bg-teal-500/15 text-teal-300 border-teal-500/30',
  },
  student: {
    label: 'O‘quvchi',
    description: 'Missiyalar, eko-testlar, reyting va Eco Bozor sovg‘alari',
    icon: GraduationCap,
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  },
  moderator: {
    label: 'Moderator',
    description: 'Media kontent, hisobotlar va vaucherlarni tekshirish',
    icon: ShieldAlert,
    badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  },
  sponsor: {
    label: 'Homiy',
    description: 'Ekologik aksiyalar, reklama va Eco Bozor hamkorlik loyihalari',
    icon: HeartHandshake,
    badgeClass: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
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
      <div className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 12 }}
          className="w-full max-w-md rounded-3xl eco-glass-panel border-[#00F5A0]/35 overflow-hidden text-white shadow-[0_28px_72px_rgba(0,0,0,0.75)]"
        >
          <div className="p-5 border-b border-emerald-500/20 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-2xl eco-well border-[#00F5A0]/35 flex items-center justify-center text-[#00F5A0] shrink-0">
                <UserCheck className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="font-display text-base font-black text-white truncate">
                  Rolni almashtirish
                </h2>
                <p className="text-[11px] text-emerald-100/75 truncate tabular-nums">
                  Sizning yagona hisobingizga biriktirilgan rollar ({assignedRoles.length})
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={closeRoleSwitcher}
              aria-label="Yopish"
              className="p-2 rounded-xl text-emerald-100/75 hover:text-white eco-well cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center transition-colors"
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
                      ? 'bg-gradient-to-r from-[#00F5A0]/20 to-emerald-500/15 border-[#00F5A0]/60 shadow-[0_8px_24px_-8px_rgba(0,245,160,0.3)]'
                      : 'eco-well hover:border-[#00F5A0]/45'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${meta.badgeClass}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-black text-white">
                        {serverMeta?.labelUz || meta.label}
                      </span>
                      {isCurrent && (
                        <span className="text-[10px] font-black uppercase tracking-wider text-[#00F5A0]">
                          · Faol
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-emerald-100/75 line-clamp-1 mt-0.5">
                      {serverMeta?.descriptionUz || meta.description}
                    </p>
                  </div>
                  <div className="shrink-0">
                    {isBusy ? (
                      <Loader2 className="w-4 h-4 animate-spin text-[#00F5A0]" />
                    ) : isCurrent ? (
                      <div className="w-7 h-7 rounded-xl bg-[#00F5A0] text-[#03150D] flex items-center justify-center">
                        <Check className="w-4 h-4 stroke-[3]" />
                      </div>
                    ) : null}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="p-4 border-t border-emerald-500/20 eco-well rounded-none flex items-center justify-between gap-2">
            <span className="text-[11px] text-emerald-100/75 font-medium">
              Rol o‘zgarganda hech bir vakolat o‘chirilmaydi
            </span>
            <button
              type="button"
              onClick={() => {
                closeRoleSwitcher();
                openRoleRequestModal('ambassador');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl eco-glass-subtle hover:border-[#00F5A0]/60 text-[#00F5A0] text-[11px] font-extrabold cursor-pointer min-h-[44px] shrink-0"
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
