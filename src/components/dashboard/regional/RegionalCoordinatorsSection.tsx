import React, { useMemo, useState } from 'react';
import {
  UserPlus,
  Inbox,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Users,
  Send,
  Search,
  ShieldOff,
  ShieldCheck,
  MapPin,
  Sliders,
  MessageSquare,
} from 'lucide-react';
import {
  EcoReport,
  RegionalDistrictSummary,
  RegionalSectionId,
  RegistrationApplication,
  RosterCoordinatorEntry,
} from '../../../types/eco';
import { UZBEKISTAN_DISTRICTS, UZBEKISTAN_REGIONS } from '../../../data/mockData';
import { EcoTelegramChatPanel } from '../../chat/EcoTelegramChatPanel';
import { slugifyRegionalKey } from './regionalTypes';
import { ECO_PHOTOS } from '../../../utils/ecoPhotos';
import { Eco3DSurface } from '../../common/Eco3DPrimitives';

const APP_ROLE_LABELS: Record<string, string> = {
  district_coordinator: 'Tuman Koordinatori',
  school_admin: 'Maktab Sardori',
  ambassador: 'Eco Elchi',
};

interface RegionalCoordinatorsSectionProps {
  region: string;
  isSuperAdminViewer: boolean;
  districts: RegionalDistrictSummary[];
  coordinators: RosterCoordinatorEntry[];
  applications: RegistrationApplication[];
  reports: EcoReport[];
  globalSearchQuery: string;
  onAppointCoordinator: (payload: {
    fullName: string;
    phoneNumber?: string;
    telegramUsername?: string;
    email?: string;
    district: string;
    region?: string;
  }) => Promise<{ success: boolean }>;
  onReviewApplication: (appId: string, action: 'approve' | 'reject' | 'request_info', note?: string) => Promise<{ success: boolean }>;
  onManageCoordinator: (
    uid: string,
    payload: {
      action: 'reassign' | 'suspend' | 'activate' | 'revoke' | 'update_contact';
      district?: string;
      reason?: string;
      phoneNumber?: string;
      telegramUsername?: string;
    }
  ) => Promise<{ success: boolean }>;
  onNavigateSection: (section: RegionalSectionId) => void;
  onInspectDistrictReports: (district: string) => void;
}

export const RegionalCoordinatorsSection: React.FC<RegionalCoordinatorsSectionProps> = ({
  region,
  isSuperAdminViewer,
  districts,
  coordinators,
  applications,
  reports,
  globalSearchQuery,
  onAppointCoordinator,
  onReviewApplication,
  onManageCoordinator,
  onInspectDistrictReports,
}) => {
  const [subTab, setSubTab] = useState<'directory' | 'applications' | 'appoint' | 'chat'>('directory');
  const [localSearch, setLocalSearch] = useState('');
  const [selectedDistrictFilter, setSelectedDistrictFilter] = useState('all');

  // Appoint form
  const [targetRegion, setTargetRegion] = useState(region || UZBEKISTAN_REGIONS[0]);
  const availableDistricts = useMemo(
    () => UZBEKISTAN_DISTRICTS[targetRegion] || districts.map(d => d.district),
    [targetRegion, districts]
  );
  const [selectedDistrict, setSelectedDistrict] = useState(availableDistricts[0] || '');
  const [coordFullName, setCoordFullName] = useState('');
  const [coordPhone, setCoordPhone] = useState('');
  const [coordTelegram, setCoordTelegram] = useState('');
  const [coordEmail, setCoordEmail] = useState('');
  const [coordSubmitting, setCoordSubmitting] = useState(false);

  // Applications review
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [reviewBusyId, setReviewBusyId] = useState<string | null>(null);

  // Manage modal
  const [editingCoord, setEditingCoord] = useState<RegionalDistrictSummary['coordinator'] & { district: string } | null>(null);
  const [editAction, setEditAction] = useState<'reassign' | 'suspend' | 'activate' | 'revoke' | 'update_contact'>('reassign');
  const [editDistrict, setEditDistrict] = useState('');
  const [editReason, setEditReason] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editTelegram, setEditTelegram] = useState('');
  const [editBusy, setEditBusy] = useState(false);

  // Chat focus
  const [chatChannelId, setChatChannelId] = useState('');

  const pendingApps = useMemo(
    () => applications.filter(a => ['pending', 'needs_info'].includes(a.status)),
    [applications]
  );

  const q = (localSearch || globalSearchQuery).trim().toLowerCase();

  const mergedDistrictCoords = useMemo(() => {
    return districts.filter(d => {
      if (selectedDistrictFilter !== 'all' && d.district !== selectedDistrictFilter) return false;
      if (!q) return true;
      return (
        d.district.toLowerCase().includes(q) ||
        (d.coordinator?.fullName || '').toLowerCase().includes(q) ||
        (d.coordinator?.telegramUsername || '').toLowerCase().includes(q)
      );
    });
  }, [districts, selectedDistrictFilter, q]);

  const handleAppointSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!coordFullName.trim() || !selectedDistrict) return;
    setCoordSubmitting(true);
    try {
      const res = await onAppointCoordinator({
        fullName: coordFullName.trim(),
        phoneNumber: coordPhone.trim() || undefined,
        telegramUsername: coordTelegram.trim() || undefined,
        email: coordEmail.trim() || undefined,
        district: selectedDistrict,
        region: isSuperAdminViewer ? targetRegion : region,
      });
      if (res.success) {
        setCoordFullName('');
        setCoordPhone('');
        setCoordTelegram('');
        setCoordEmail('');
        setSubTab('directory');
      }
    } finally {
      setCoordSubmitting(false);
    }
  };

  const handleReview = async (id: string, action: 'approve' | 'reject' | 'request_info') => {
    setReviewBusyId(id);
    try {
      await onReviewApplication(id, action, reviewNotes[id] || undefined);
    } finally {
      setReviewBusyId(null);
    }
  };

  const openManageModal = (d: RegionalDistrictSummary) => {
    if (!d.coordinator) return;
    setEditingCoord({ ...d.coordinator, district: d.district });
    setEditAction(d.coordinator.status === 'suspended' ? 'activate' : 'reassign');
    setEditDistrict(d.district);
    setEditReason('');
    setEditPhone(d.coordinator.phoneNumber || '');
    setEditTelegram(d.coordinator.telegramUsername || '');
  };

  const submitManageCoord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCoord) return;
    setEditBusy(true);
    try {
      const res = await onManageCoordinator(editingCoord.uid, {
        action: editAction,
        district: editAction === 'reassign' ? editDistrict : undefined,
        reason: editReason.trim() || undefined,
        phoneNumber: editAction === 'update_contact' ? editPhone.trim() : undefined,
        telegramUsername: editAction === 'update_contact' ? editTelegram.trim() : undefined,
      });
      if (res.success) {
        setEditingCoord(null);
      }
    } finally {
      setEditBusy(false);
    }
  };

  const openDirectChat = (coordUid?: string) => {
    const regSlug = slugifyRegionalKey(region || 'toshkent_shahri');
    setChatChannelId(coordUid ? `reg_dm:${regSlug}:${coordUid}` : `reg_group:${regSlug}`);
    setSubTab('chat');
  };

  return (
    <div className="space-y-4">
      {/* Sub-tabs */}
      <Eco3DSurface tone="panel" className="flex flex-wrap gap-2 p-1.5">
        {[
          { id: 'directory' as const, label: `Tumanlar & Koordinatorlar (${coordinators.length})` },
          { id: 'applications' as const, label: `Yangi arizalar (${pendingApps.length})` },
          { id: 'appoint' as const, label: 'Koordinator saylash' },
          { id: 'chat' as const, label: 'Koordinatorlar chati' },
        ].map(t => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id)}
            className={`tv-focus flex-1 min-w-[140px] min-h-[44px] px-3 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
              subTab === t.id
                ? 'eco-btn-neon'
                : 'text-[#CBD5CE] hover:text-white hover:bg-white/10'
            }`}
          >
            {t.label}
          </button>
        ))}
      </Eco3DSurface>

      {subTab === 'directory' && (
        <div className="space-y-3.5">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#CBD5CE]" />
              <input
                type="text"
                value={localSearch}
                onChange={e => setLocalSearch(e.target.value)}
                placeholder="Koordinator ismi yoki tuman nomi bo‘yicha qidirish..."
                className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl eco-glass-input text-xs outline-none"
              />
            </div>
            <select
              value={selectedDistrictFilter}
              onChange={e => setSelectedDistrictFilter(e.target.value)}
              className="min-h-[44px] px-3.5 py-2 rounded-xl eco-glass-input text-xs font-semibold outline-none"
            >
              <option value="all" className="bg-[#141B17] text-white">Barcha tumanlar ({districts.length})</option>
              {districts.map(d => (
                <option key={d.district} value={d.district} className="bg-[#141B17] text-white">
                  {d.district}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {mergedDistrictCoords.map(d => {
              const distReports = reports.filter(
                r => r.district?.toLowerCase() === d.district.toLowerCase()
              ).length;
              return (
                <Eco3DSurface
                  key={d.district}
                  tone="card"
                  interactiveTilt
                  className="p-4 space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={d.coordinator?.avatarUrl || ECO_PHOTOS.defaultAvatar}
                          alt={d.coordinator?.fullName || d.district}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-full object-cover border border-[#6EE7B7]/35 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-black text-[#6EE7B7] truncate flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 shrink-0" />
                            <span>{d.district}</span>
                          </div>
                          <div className="text-sm font-extrabold text-white truncate">
                            {d.coordinator ? d.coordinator.fullName : 'Koordinator tayinlanmagan'}
                          </div>
                          {d.coordinator && (
                            <div className="text-[11px] text-[#CBD5CE] truncate">
                              {d.coordinator.telegramUsername || d.coordinator.phoneNumber || 'Aloqa ko‘rsatilmagan'}
                              {d.coordinator.status === 'suspended' && ' · Vaqtincha to‘xtatilgan'}
                            </div>
                          )}
                        </div>
                      </div>
                      <span
                        className={`w-2.5 h-2.5 rounded-full shrink-0 mt-1.5 ${
                          !d.coordinator
                            ? 'bg-[#CBD5CE]/40'
                            : d.coordinator.status === 'suspended'
                            ? 'bg-[#E06A59]'
                            : 'bg-[#6EE7B7]'
                        }`}
                        title={
                          !d.coordinator
                            ? 'Tayinlanmagan'
                            : d.coordinator.status === 'suspended'
                            ? 'To‘xtatilgan'
                            : 'Faol'
                        }
                      />
                    </div>

                    {/* Compact district telemetry row */}
                    <div className="grid grid-cols-4 gap-1.5 p-2.5 rounded-xl eco-well text-center">
                      <div>
                        <div className="text-[10px] text-[#CBD5CE]">Maktab</div>
                        <div className="text-xs font-black font-mono tabular-nums text-white">{d.schoolsCount}</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-[#CBD5CE]">O‘quvchi</div>
                        <div className="text-xs font-black font-mono tabular-nums text-white">{d.studentsCount}</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-[#CBD5CE]">Hal/Jami</div>
                        <div className="text-xs font-black font-mono tabular-nums text-[#6EE7B7]">
                          {d.resolvedReports}/{distReports || d.totalReports}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-[#CBD5CE]">EcoCoin</div>
                        <div className="text-xs font-black font-mono tabular-nums text-[#FFD166]">
                          {d.totalCoins}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => onInspectDistrictReports(d.district)}
                      className="tv-focus flex-1 min-h-[44px] px-2.5 py-1.5 rounded-xl eco-glass-subtle hover:border-[#6EE7B7]/45 text-white text-[11px] font-bold cursor-pointer"
                    >
                      Hisobotlar
                    </button>
                    {d.coordinator ? (
                      <>
                        <button
                          type="button"
                          onClick={() => openDirectChat(d.coordinator!.uid)}
                          className="tv-focus min-h-[44px] px-2.5 py-1.5 rounded-xl bg-[#2D6A42]/45 hover:bg-[#2D6A42]/75 border border-[#6EE7B7]/40 text-[#6EE7B7] hover:text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <Send className="w-3 h-3" />
                          <span>Chat</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openManageModal(d)}
                          className="tv-focus min-h-[44px] px-2.5 py-1.5 rounded-xl bg-[#6D442B]/45 hover:bg-[#6D442B]/70 border border-[#FFD166]/45 text-[#FFD166] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <Sliders className="w-3 h-3" />
                          <span>Vakolat</span>
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedDistrict(d.district);
                          setSubTab('appoint');
                        }}
                        className="tv-focus flex-1 min-h-[44px] px-3 py-1.5 rounded-xl eco-btn-neon text-[11px] cursor-pointer"
                      >
                        + Tayinlash
                      </button>
                    )}
                  </div>
                </Eco3DSurface>
              );
            })}
          </div>
        </div>
      )}

      {subTab === 'applications' && (
        <Eco3DSurface tone="card" className="p-4 sm:p-5 space-y-3.5">
          <div className="flex items-center gap-2">
            <Inbox className="w-5 h-5 text-[#7DD3FC]" />
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-white">
                Koordinator va Hududiy Arizalar Navbati ({pendingApps.length})
              </h3>
              <p className="text-[11px] text-[#CBD5CE]">
                Tuman koordinatori, maktab sardori va Eco Elchi lavozimlariga topshirilgan arizalar
              </p>
            </div>
          </div>

          {pendingApps.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#CBD5CE]">
              Hozircha viloyat bo‘yicha kutilayotgan yangi arizalar yo‘q.
            </div>
          ) : (
            <div className="space-y-3">
              {pendingApps.map(app => (
                <div
                  key={app.id}
                  className="p-3.5 rounded-2xl eco-glass-subtle space-y-3 text-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="font-bold text-sm text-white">{app.fullName}</div>
                      <div className="text-[11px] text-[#CBD5CE]">
                        {APP_ROLE_LABELS[app.requestedRole] || app.requestedRole} · {app.district} · {app.officialSchoolName}
                      </div>
                      <div className="text-[11px] text-[#CBD5CE]/85">
                        Aloqa: {app.contactInfo} {app.telegramUsername ? `· ${app.telegramUsername}` : ''}
                      </div>
                    </div>
                    <span className="font-bold text-[11px] text-[#FFD166]">
                      {app.status === 'needs_info' ? 'Qo‘shimcha ma’lumot so‘ralgan' : 'Tasdiq kutilmoqda'}
                    </span>
                  </div>
                  <p className="text-[#CBD5CE] leading-relaxed">{app.verificationDetails}</p>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={reviewNotes[app.id] || ''}
                      onChange={e => setReviewNotes(prev => ({ ...prev, [app.id]: e.target.value }))}
                      placeholder="Koordinator izohi (ixtiyoriy)"
                      className="flex-1 min-h-[44px] px-3 py-2 rounded-xl eco-glass-input text-xs outline-none"
                    />
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        disabled={reviewBusyId === app.id}
                        onClick={() => handleReview(app.id, 'approve')}
                        className="tv-focus min-h-[44px] px-3.5 py-2 rounded-xl eco-btn-neon inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Tasdiqlash</span>
                      </button>
                      <button
                        type="button"
                        disabled={reviewBusyId === app.id}
                        onClick={() => handleReview(app.id, 'request_info')}
                        className="tv-focus min-h-[44px] px-3 py-2 rounded-xl bg-[#6D442B]/45 hover:bg-[#6D442B]/70 border border-[#FFD166]/45 text-[#FFD166] font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                      >
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>So‘rash</span>
                      </button>
                      <button
                        type="button"
                        disabled={reviewBusyId === app.id}
                        onClick={() => handleReview(app.id, 'reject')}
                        className="tv-focus min-h-[44px] px-3 py-2 rounded-xl bg-[#B84233]/35 hover:bg-[#B84233]/55 border border-[#E06A59]/45 text-[#FCA5A5] font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Rad</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Eco3DSurface>
      )}

      {subTab === 'appoint' && (
        <form
          onSubmit={handleAppointSubmit}
          className="max-w-2xl p-5 rounded-2xl eco-glass-card space-y-4"
        >
          <div className="flex items-center gap-2.5">
            <UserPlus className="w-5 h-5 text-[#6EE7B7]" />
            <div>
              <h3 className="text-base font-extrabold text-white">
                Yangi Tuman Koordinatori Tayinlash
              </h3>
              <p className="text-[11px] text-[#CBD5CE]">
                Tanlangan tuman yoki shahar uchun mas’ul koordinator vakolatini rasmiylashtiring
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="sm:col-span-2">
              <label className="block font-semibold text-[#CBD5CE] mb-1">Nomzod F.I.Sh. *</label>
              <input
                type="text"
                required
                value={coordFullName}
                onChange={e => setCoordFullName(e.target.value)}
                placeholder="Masalan: Azizbek Rahimov"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl eco-glass-input outline-none"
              />
            </div>
            {isSuperAdminViewer && (
              <div className="sm:col-span-2">
                <label className="block font-semibold text-[#CBD5CE] mb-1">Viloyat *</label>
                <select
                  value={targetRegion}
                  onChange={e => setTargetRegion(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl eco-glass-input outline-none"
                >
                  {UZBEKISTAN_REGIONS.map(r => (
                    <option key={r} value={r} className="bg-[#141B17] text-white">
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="sm:col-span-2">
              <label className="block font-semibold text-[#CBD5CE] mb-1">Tuman / Shahar *</label>
              <select
                value={selectedDistrict}
                onChange={e => setSelectedDistrict(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl eco-glass-input outline-none"
              >
                {availableDistricts.map(d => (
                  <option key={d} value={d} className="bg-[#141B17] text-white">
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-[#CBD5CE] mb-1">Telefon raqam</label>
              <input
                type="text"
                value={coordPhone}
                onChange={e => setCoordPhone(e.target.value)}
                placeholder="+998 90 123 45 67"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl eco-glass-input outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#CBD5CE] mb-1">Telegram username</label>
              <input
                type="text"
                value={coordTelegram}
                onChange={e => setCoordTelegram(e.target.value)}
                placeholder="@koordinator_uz"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl eco-glass-input outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-semibold text-[#CBD5CE] mb-1">Email</label>
              <input
                type="email"
                value={coordEmail}
                onChange={e => setCoordEmail(e.target.value)}
                placeholder="koordinator@ecohero.uz"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl eco-glass-input outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={coordSubmitting}
            className="tv-focus w-full min-h-[46px] py-2.5 rounded-xl eco-btn-neon text-xs cursor-pointer disabled:opacity-60"
          >
            {coordSubmitting ? 'Tayinlanmoqda...' : 'Tuman Koordinatorini tayinlash'}
          </button>
        </form>
      )}

      {subTab === 'chat' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-2xl eco-glass-card">
            <div className="text-xs font-bold text-white flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#6EE7B7]" />
              <span>Viloyat Kengashi va Tuman Koordinatorlari bilan tezkor aloqa</span>
            </div>
            <button
              type="button"
              onClick={() => openDirectChat()}
              className="tv-focus min-h-[44px] px-3 py-1.5 rounded-xl bg-[#2D6A42]/45 border border-[#6EE7B7]/40 text-[#6EE7B7] hover:bg-[#2D6A42]/75 hover:text-white transition-colors text-xs font-bold cursor-pointer"
            >
              Umumiy viloyat guruhiga o‘tish
            </button>
          </div>
          <EcoTelegramChatPanel
            defaultChannelId={chatChannelId}
            allowedScopes={['regional_coordinators']}
            title="Viloyat va Tuman Koordinatorlari Chati"
          />
        </div>
      )}

      {/* Authority Management Modal */}
      {editingCoord && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <form
            onSubmit={submitManageCoord}
            className="w-full max-w-md p-5 rounded-3xl eco-glass-modal space-y-4 shadow-2xl text-white"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-black text-white">Koordinator Vakolatini Boshqarish</h3>
                <p className="text-xs text-[#CBD5CE]">
                  {editingCoord.fullName} · {editingCoord.district}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingCoord(null)}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl eco-glass-subtle text-[#CBD5CE] hover:text-white cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { id: 'reassign' as const, label: 'Tumanni almashtirish', icon: MapPin },
                editingCoord.status === 'suspended'
                  ? { id: 'activate' as const, label: 'Qayta faollashtirish', icon: ShieldCheck }
                  : { id: 'suspend' as const, label: 'Vaqtincha to‘xtatish', icon: ShieldOff },
                { id: 'update_contact' as const, label: 'Aloqani tahrirlash', icon: Users },
                { id: 'revoke' as const, label: 'Vakolatni bekor qilish', icon: XCircle },
              ].map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setEditAction(opt.id)}
                  className={`tv-focus min-h-[44px] px-3 py-2 rounded-xl border text-left font-bold flex items-center gap-1.5 cursor-pointer ${
                    editAction === opt.id
                      ? 'bg-[#2D6A42]/50 border-[#6EE7B7]/60 text-[#6EE7B7]'
                      : 'eco-glass-subtle text-white'
                  }`}
                >
                  <opt.icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{opt.label}</span>
                </button>
              ))}
            </div>

            {editAction === 'reassign' && (
              <div className="space-y-1 text-xs">
                <label className="font-semibold text-[#CBD5CE]">Yangi biriktiriladigan tuman</label>
                <select
                  value={editDistrict}
                  onChange={e => setEditDistrict(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl eco-glass-input outline-none"
                >
                  {(UZBEKISTAN_DISTRICTS[region] || districts.map(d => d.district)).map(d => (
                    <option key={d} value={d} className="bg-[#141B17] text-white">
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {editAction === 'update_contact' && (
              <div className="space-y-2.5 text-xs">
                <div>
                  <label className="font-semibold text-[#CBD5CE]">Telefon raqam</label>
                  <input
                    type="text"
                    value={editPhone}
                    onChange={e => setEditPhone(e.target.value)}
                    className="w-full mt-1 min-h-[44px] px-3 py-2 rounded-xl eco-glass-input outline-none"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#CBD5CE]">Telegram username</label>
                  <input
                    type="text"
                    value={editTelegram}
                    onChange={e => setEditTelegram(e.target.value)}
                    className="w-full mt-1 min-h-[44px] px-3 py-2 rounded-xl eco-glass-input outline-none"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1 text-xs">
              <label className="font-semibold text-[#CBD5CE]">Asos / izoh</label>
              <input
                type="text"
                value={editReason}
                onChange={e => setEditReason(e.target.value)}
                placeholder="Audit tarixiga yoziladigan izoh..."
                className="w-full min-h-[44px] px-3 py-2 rounded-xl eco-glass-input outline-none"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setEditingCoord(null)}
                className="tv-focus flex-1 min-h-[44px] rounded-xl eco-glass-subtle text-white hover:border-white/35 text-xs font-bold cursor-pointer"
              >
                Bekor qilish
              </button>
              <button
                type="submit"
                disabled={editBusy}
                className="tv-focus flex-1 min-h-[44px] rounded-xl eco-btn-neon text-xs cursor-pointer disabled:opacity-60"
              >
                {editBusy ? 'Saqlanmoqda...' : 'Saqlash'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
