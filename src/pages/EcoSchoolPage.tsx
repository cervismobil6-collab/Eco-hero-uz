import React, { useState } from 'react';
import {
  School as SchoolIcon,
  Award,
  Users,
  TreePine,
  Star,
  Copy,
  Target,
  Check,
  X,
  Plus,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useEco } from '../context/EcoContext';
import { UZBEKISTAN_REGIONS, UZBEKISTAN_DISTRICTS } from '../data/mockData';
import { resolveMediaUrl } from '../utils/api';
import { AnimatedMetricNumber, Eco3DSurface, EcoMetaLine, EcoSectionHeader } from '../components/common/Eco3DPrimitives';
import { ECO_PHOTOS } from '../utils/ecoPhotos';

export const EcoSchoolPage: React.FC = () => {
  const {
    schools,
    registerSchool,
    user,
    reports,
    appointAmbassador,
    openRoleRequestModal,
    setActiveTab,
    showNotification,
  } = useEco();

  const [selectedSchoolId, setSelectedSchoolId] = useState<string>(schools[0]?.id || '');
  const selectedSchool = schools.find(s => s.id === selectedSchoolId) || schools[0];

  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [showAmbassadorModal, setShowAmbassadorModal] = useState(false);
  const [inviteCopied, setInviteCopied] = useState(false);

  // Add School Form State
  const [schoolNameInput, setSchoolNameInput] = useState('');
  const [schoolNumberInput, setSchoolNumberInput] = useState('');
  const [schoolRegionInput, setSchoolRegionInput] = useState(user.region || UZBEKISTAN_REGIONS[0]);
  const [schoolDistrictInput, setSchoolDistrictInput] = useState(
    (UZBEKISTAN_DISTRICTS[user.region || UZBEKISTAN_REGIONS[0]] || [])[0] || ''
  );
  const [schoolAdminEmailInput, setSchoolAdminEmailInput] = useState(user.email || '');
  const [schoolAmbInput, setSchoolAmbInput] = useState(user.fullName || '');

  // Ambassador Form State (for admins appointing or users applying)
  const [ambNameInput, setAmbNameInput] = useState(user.fullName || '');
  const [ambEmailInput, setAmbEmailInput] = useState(user.email || '');

  const isAdmin = user.role === 'super_admin' || user.role === 'school_admin' || user.role === 'regional_coordinator';

  const handleCopyInviteLink = () => {
    if (!selectedSchool) return;
    navigator.clipboard.writeText(`https://t.me/Ecoheros_bot?start=school_${selectedSchool.id}`);
    setInviteCopied(true);
    showNotification('Maktab taklif havolasi nusxalandi!', 'success');
    setTimeout(() => setInviteCopied(false), 2000);
  };

  const handleRegionChange = (regionVal: string) => {
    setSchoolRegionInput(regionVal);
    const dists = UZBEKISTAN_DISTRICTS[regionVal] || [];
    setSchoolDistrictInput(dists[0] || '');
  };

  const handleRegisterSchoolSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!schoolNameInput.trim()) return;
    const created = registerSchool({
      name: schoolNameInput.trim(),
      number: schoolNumberInput.trim() || schoolNameInput.replace(/\D/g, '') || '1',
      region: schoolRegionInput,
      district: schoolDistrictInput || 'Markaziy tuman',
      ambassadorName: schoolAmbInput.trim() || 'Tayinlanmoqda',
      adminEmail: schoolAdminEmailInput.trim() || user.email,
      registeredStudentsCount: 1,
    });
    setSelectedSchoolId(created.id);
    setSchoolNameInput('');
    setSchoolNumberInput('');
    setShowRegisterModal(false);
  };

  const handleAmbassadorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSchool) return;
    if (isAdmin) {
      await appointAmbassador(selectedSchool.id, ambNameInput.trim() || user.fullName, ambEmailInput.trim() || user.email);
      setShowAmbassadorModal(false);
    } else {
      setShowAmbassadorModal(false);
      openRoleRequestModal('ambassador');
    }
  };

  const schoolReports = selectedSchool
    ? reports.filter(
        r =>
          r.schoolId === selectedSchool.id ||
          (selectedSchool.number && r.schoolName?.includes(selectedSchool.number)) ||
          r.region === selectedSchool.region
      )
    : [];

  return (
    <div className="pb-24 text-white">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-3 sm:py-4 space-y-3.5">
        {/* 3D School Network Hero */}
        <Eco3DSurface variant="vivid" className="relative overflow-hidden rounded-2xl p-3 sm:p-4 text-white">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl eco-photo-frame shrink-0">
                <img
                  src={ECO_PHOTOS.tashkentSchool}
                  alt="Eco Schools"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0 space-y-0.5">
                <EcoMetaLine items={["Maktablar Tarmog'i", `${schools.length} ta maktab`, 'Real-time reyting']} className="text-[#00F5A0]" />
                <h1 className="font-display text-lg sm:text-2xl font-black tracking-tight leading-tight text-white">
                  Eko-<span className="text-[#00F5A0]">Maktablar</span>
                </h1>
                <p className="text-[11px] sm:text-xs text-emerald-100/80 max-w-2xl">
                  O&apos;zbekiston maktablari ECO HERO tarmog&apos;ida bellashadi. Maktabingiz reytingini ko&apos;taring!
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                onClick={() => setShowRegisterModal(true)}
                className="min-h-[38px] px-3.5 py-2 eco-glass-subtle hover:border-[#00F5A0]/40 text-white rounded-xl font-bold text-xs transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5 text-[#00F5A0]" /> Maktab qo&apos;shish
              </button>
              {(isAdmin || user.role !== 'ambassador') && (
                <button
                  onClick={() => setShowAmbassadorModal(true)}
                  className="min-h-[38px] px-4 py-2 eco-btn-neon rounded-xl text-xs cursor-pointer"
                >
                  {isAdmin ? 'Elchi Tayinlash' : "Eko-Elchi Bo'lish"}
                </button>
              )}
            </div>
          </div>
        </Eco3DSurface>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
          {/* Left: Directory Sidebar */}
          <div className="lg:col-span-4 space-y-3">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-xs font-black text-emerald-100/70 uppercase tracking-wider">Maktablar Bazasi</h3>
              <span className="text-xs font-bold text-[#00F5A0] tabular-nums">{schools.length} Maktab</span>
            </div>

            <div className="space-y-2 max-h-[560px] overflow-y-auto pr-1 scrollbar-hide">
              {schools.map(sc => (
                <motion.button
                  whileHover={{ x: 2 }}
                  key={sc.id}
                  onClick={() => setSelectedSchoolId(sc.id)}
                  className={`w-full min-h-[40px] p-2.5 rounded-xl border transition-all text-left cursor-pointer ${
                    selectedSchool?.id === sc.id
                      ? 'eco-glass-panel border-emerald-400/45 text-white'
                      : 'eco-glass-card hover:border-emerald-400/35 text-white'
                  }`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <div className={`text-sm font-black font-mono tabular-nums ${selectedSchool?.id === sc.id ? 'text-[#00F5A0]' : 'text-emerald-100/65'}`}>
                      #{sc.ratingRank}
                    </div>
                    <div
                      className={`px-2 py-0.5 rounded-md text-[10px] font-black tabular-nums ${
                        selectedSchool?.id === sc.id
                          ? 'bg-emerald-500/20 text-[#00F5A0] border border-emerald-500/30'
                          : 'bg-emerald-500/15 text-[#00F5A0]'
                      }`}
                    >
                      {sc.totalCoins} ECO
                    </div>
                  </div>
                  <h4 className="font-black text-xs sm:text-sm tracking-tight mb-0.5 truncate text-white">
                    {sc.name}
                  </h4>
                  <div className="text-[11px] font-medium text-emerald-100/75">
                    {sc.region} · {sc.district}
                  </div>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Right: School Profile Details */}
          <div className="lg:col-span-8">
            {selectedSchool && (
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedSchool.id}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  className="eco-glass-card rounded-2xl overflow-hidden"
                >
                  <div className="p-3 sm:p-4 border-b border-emerald-500/15 bg-gradient-to-br from-emerald-950/60 to-transparent flex items-center gap-3">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl eco-photo-frame shrink-0">
                      <img
                        src={selectedSchool.logoUrl ? resolveMediaUrl(selectedSchool.logoUrl) : ECO_PHOTOS.schoolCourtyard}
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          e.currentTarget.src = ECO_PHOTOS.schoolCourtyard;
                        }}
                        className="w-full h-full object-cover"
                        alt={selectedSchool.name}
                      />
                    </div>
                    <div className="space-y-1 min-w-0">
                      <EcoMetaLine items={[selectedSchool.region, selectedSchool.district, `#${selectedSchool.ratingRank} O‘rin`]} className="text-[#00F5A0]" />
                      <h2 className="font-display text-lg sm:text-2xl font-black text-white tracking-tight leading-tight truncate">
                        {selectedSchool.name}
                      </h2>
                    </div>
                  </div>

                  <div className="p-3 sm:p-4 space-y-3.5">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {[
                        { label: 'Jami EcoCoin', val: selectedSchool.totalCoins || 0, icon: Star, color: 'text-amber-400' },
                        { label: 'Ekildi (daraxt)', val: selectedSchool.treesPlanted || 0, icon: TreePine, color: 'text-emerald-400' },
                        {
                          label: "O'quvchilar",
                          val: selectedSchool.registeredStudentsCount ?? 0,
                          icon: Users,
                          color: 'text-sky-400',
                        },
                        { label: 'Tozalashlar', val: selectedSchool.cleanupsCompleted || 0, icon: Target, color: 'text-[#00F5A0]' },
                      ].map(m => (
                        <div key={m.label} className="p-2.5 rounded-xl eco-well space-y-0.5">
                          <div className="text-[10px] font-bold text-emerald-100/70 flex items-center gap-1.5">
                            <m.icon className={`w-3.5 h-3.5 ${m.color}`} /> {m.label}
                          </div>
                          <div className="text-lg font-black text-white tracking-tight tabular-nums">
                            <AnimatedMetricNumber value={m.val} />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="p-3 eco-well rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/25 text-[#00F5A0] flex items-center justify-center shrink-0">
                          <Award className="w-5 h-5" />
                        </div>
                        <div className="space-y-0.5">
                          <div className="text-[10px] font-bold text-emerald-100/65 uppercase tracking-wider">Maktab Eko-Elchisi</div>
                          <div className="text-sm font-black text-white">
                            {selectedSchool.ambassadorName || 'Tayinlanmoqda'}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={handleCopyInviteLink}
                        className="w-full sm:w-auto min-h-[38px] px-4 py-2 eco-btn-neon rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        {inviteCopied ? 'Nusxalandi!' : 'Taklif Havolasi'}
                        {inviteCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-black text-emerald-100/70 uppercase tracking-wider">Maktab faoliyati</h4>
                        <button
                          onClick={() => setActiveTab('map')}
                          className="min-h-[36px] px-2 text-xs font-bold text-[#00F5A0] hover:underline cursor-pointer"
                        >
                          Barchasini ko&apos;rish
                        </button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {schoolReports.slice(0, 4).map(rep => (
                          <div
                            key={rep.id}
                            className="p-2.5 eco-glass-subtle rounded-xl hover:border-emerald-400/35 transition-all flex gap-2.5 items-center"
                          >
                            <img
                              src={resolveMediaUrl(rep.imageUrl)}
                              referrerPolicy="no-referrer"
                              className="w-12 h-12 rounded-xl object-cover shrink-0 border border-emerald-500/20"
                              alt={rep.title}
                            />
                            <div className="min-w-0">
                              <div className="font-bold text-xs text-white truncate">{rep.title}</div>
                              <div className="text-[10px] font-bold text-[#00F5A0]">{rep.status}</div>
                            </div>
                          </div>
                        ))}
                        {schoolReports.length === 0 && (
                          <div className="col-span-2 text-xs text-emerald-100/65 italic py-3">
                            Ushbu maktab bo&apos;yicha hali hisobotlar kiritilmagan.
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        </div>
      </div>

      {/* Add School Modal */}
      <AnimatePresence>
        {showRegisterModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.form
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onSubmit={handleRegisterSchoolSubmit}
              className="w-full max-w-lg eco-glass-panel rounded-3xl p-5 sm:p-6 space-y-4 text-white"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-black tracking-tight text-white">Yangi Maktab Qo&apos;shish</h3>
                <button
                  type="button"
                  onClick={() => setShowRegisterModal(false)}
                  className="min-h-[44px] min-w-[44px] rounded-xl eco-glass-subtle text-emerald-100/80 hover:text-white flex items-center justify-center cursor-pointer"
                  aria-label="Yopish"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-[11px] font-bold text-emerald-100/75">Maktab nomi</label>
                  <input
                    required
                    value={schoolNameInput}
                    onChange={e => setSchoolNameInput(e.target.value)}
                    placeholder="Masalan: Yunusobod 240-maktab"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl eco-glass-input text-xs font-bold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-emerald-100/75">Maktab raqami</label>
                  <input
                    value={schoolNumberInput}
                    onChange={e => setSchoolNumberInput(e.target.value)}
                    placeholder="240"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl eco-glass-input text-xs font-bold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-emerald-100/75">Viloyat</label>
                  <select
                    value={schoolRegionInput}
                    onChange={e => handleRegionChange(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl eco-glass-input text-xs font-bold"
                  >
                    {UZBEKISTAN_REGIONS.map(r => (
                      <option key={r} value={r} className="bg-[#041B12] text-white">
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-[11px] font-bold text-emerald-100/75">Tuman / Shahar</label>
                  <select
                    value={schoolDistrictInput}
                    onChange={e => setSchoolDistrictInput(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl eco-glass-input text-xs font-bold"
                  >
                    {(UZBEKISTAN_DISTRICTS[schoolRegionInput] || ['Markaziy tuman']).map(d => (
                      <option key={d} value={d} className="bg-[#041B12] text-white">
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-emerald-100/75">Mas&apos;ul elchi</label>
                  <input
                    value={schoolAmbInput}
                    onChange={e => setSchoolAmbInput(e.target.value)}
                    placeholder="Ism Familiya"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl eco-glass-input text-xs font-bold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-emerald-100/75">Email</label>
                  <input
                    type="email"
                    value={schoolAdminEmailInput}
                    onChange={e => setSchoolAdminEmailInput(e.target.value)}
                    placeholder="school@ecohero.uz"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl eco-glass-input text-xs font-bold"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full min-h-[44px] py-3 eco-btn-neon rounded-xl text-xs cursor-pointer"
              >
                Maktabni Bazaga Qo&apos;shish
              </button>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      {/* Ambassador Modal */}
      <AnimatePresence>
        {showAmbassadorModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.form
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onSubmit={handleAmbassadorSubmit}
              className="w-full max-w-md eco-glass-panel rounded-3xl p-5 sm:p-6 space-y-4 text-white"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-black tracking-tight text-white">
                  {isAdmin ? 'Eko-Elchi Tayinlash' : "Eko-Elchi Bo'lish"}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowAmbassadorModal(false)}
                  className="min-h-[44px] min-w-[44px] rounded-xl eco-glass-subtle text-emerald-100/80 hover:text-white flex items-center justify-center cursor-pointer"
                  aria-label="Yopish"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-xs text-emerald-100/75 font-medium">
                {selectedSchool?.name} uchun eko-tadbirlarni muvofiqlashtiruvchi rasmiy elchi.
              </p>

              {isAdmin ? (
                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-emerald-100/75">Nomzod F.I.Sh</label>
                    <input
                      required
                      value={ambNameInput}
                      onChange={e => setAmbNameInput(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl eco-glass-input text-xs font-bold"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-emerald-100/75">Email</label>
                    <input
                      required
                      type="email"
                      value={ambEmailInput}
                      onChange={e => setAmbEmailInput(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl eco-glass-input text-xs font-bold"
                    />
                  </div>
                </div>
              ) : null}

              <button
                type="submit"
                className="w-full min-h-[44px] py-3 eco-btn-neon rounded-xl text-xs cursor-pointer"
              >
                {isAdmin ? 'Elchini Tayinlash' : "Ariza Yuborish"}
              </button>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
