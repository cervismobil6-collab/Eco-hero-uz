import React, { useState } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  MessageSquare,
  Coins,
  Users,
  Camera,
  AlertTriangle,
  ShieldAlert,
  Save,
  History,
  FileVideo,
  UserPlus,
  MapPin,
  Phone,
  Mail,
} from 'lucide-react';
import { useEco } from '../../context/EcoContext';
import { UZBEKISTAN_REGIONS, UZBEKISTAN_DISTRICTS } from '../../data/mockData';
import { MediaCategory, RewardSettings, RosterCoordinatorEntry, UserRole } from '../../types/eco';
import { CoordinatorChampionshipPanel } from '../championship/CoordinatorChampionshipPanel';
import {
  AnimatedMetricNumber,
  Eco3DSurface,
  EcoMetaLine,
  EcoSectionHeader,
} from '../common/Eco3DPrimitives';

interface SuperAdminModerationViewProps {
  section: 'applications' | 'media_moderation' | 'problem_workflow' | 'reward_settings' | 'role_management' | 'championship_awards';
}

const CATEGORY_LABELS: Record<MediaCategory, string> = {
  tree_planting: 'Daraxt ekish',
  tree_care: 'Daraxtlarni parvarishlash va sug‘orish',
  school_garden: 'Maktab bog‘i loyihasi',
  awareness_video: 'Ekologik targ‘ibot videosi',
  waste_sorting: 'Chiqindilarni saralash',
  school_improvement: 'Maktab hududini obodonlashtirish',
  environmental_campaign: 'Ekologik aksiya / kampaniya',
};

export const SuperAdminModerationView: React.FC<SuperAdminModerationViewProps> = ({ section }) => {
  const {
    registrationApplications,
    roleRequests,
    reviewApplication,
    approveRoleRequest,
    rejectRoleRequest,
    manageUserRole,
    mediaSubmissions,
    moderateEcoMedia,
    reports,
    advanceReportWorkflow,
    rewardSettings,
    updateRewardSettings,
    adjustUserCoins,
    studentsLeaderboard,
    auditLogs,
    showNotification,
    appointRegionalCoordinator,
    appointDistrictCoordinator,
    fetchRosterDirectory,
  } = useEco();

  const [appNotes, setAppNotes] = useState<Record<string, string>>({});
  const [mediaNotes, setMediaNotes] = useState<Record<string, string>>({});
  const [mediaCoins, setMediaCoins] = useState<Record<string, string>>({});
  const [reportNotes, setReportNotes] = useState<Record<string, string>>({});

  // Role management state
  const [targetUid, setTargetUid] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('ambassador');
  const [revokeRole, setRevokeRole] = useState<string>('');
  const [roleReason, setRoleReason] = useState('');

  // Coordinator creation state (Super Admin)
  const [coordRoleType, setCoordRoleType] = useState<'regional_coordinator' | 'district_coordinator'>('district_coordinator');
  const [coordFullName, setCoordFullName] = useState('');
  const [coordRegion, setCoordRegion] = useState<string>(UZBEKISTAN_REGIONS[0] || 'Toshkent shahri');
  const [coordDistrict, setCoordDistrict] = useState<string>(
    (UZBEKISTAN_DISTRICTS[UZBEKISTAN_REGIONS[0] || 'Toshkent shahri'] || [])[0] || ''
  );
  const [coordPhone, setCoordPhone] = useState('');
  const [coordTelegram, setCoordTelegram] = useState('');
  const [coordEmail, setCoordEmail] = useState('');
  const [creatingCoord, setCreatingCoord] = useState(false);
  const [regionalCoordsList, setRegionalCoordsList] = useState<RosterCoordinatorEntry[]>([]);
  const [districtCoordsList, setDistrictCoordsList] = useState<RosterCoordinatorEntry[]>([]);

  // Reward settings form
  const [draftRewards, setDraftRewards] = useState<RewardSettings>(rewardSettings);
  const [savingRewards, setSavingRewards] = useState(false);

  // Coin adjustment form
  const [coinTargetUid, setCoinTargetUid] = useState('');
  const [coinDelta, setCoinDelta] = useState('100');
  const [coinReason, setCoinReason] = useState('');

  React.useEffect(() => {
    setDraftRewards(rewardSettings);
  }, [rewardSettings]);

  const loadCoordinatorRoster = React.useCallback(async () => {
    const dir = await fetchRosterDirectory();
    if (dir) {
      setRegionalCoordsList(dir.regionalCoordinators || []);
      setDistrictCoordsList(dir.districtCoordinators || []);
    }
  }, [fetchRosterDirectory]);

  React.useEffect(() => {
    if (section === 'role_management') {
      loadCoordinatorRoster();
    }
  }, [section, loadCoordinatorRoster]);

  const handleSaveRewards = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingRewards(true);
    await updateRewardSettings(draftRewards);
    setSavingRewards(false);
  };

  const handleAdjustCoins = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(coinDelta);
    if (!coinTargetUid || Number.isNaN(amt) || amt === 0 || coinReason.trim().length < 3) {
      showNotification('Foydalanuvchi, summa va sababni kiriting', 'warning');
      return;
    }
    const res = await adjustUserCoins(coinTargetUid, amt, coinReason.trim());
    if (res.success) {
      setCoinReason('');
    }
  };

  const handleRoleManage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetUid || roleReason.trim().length < 4) {
      showNotification('Foydalanuvchi va kamida 4 belgilik sabab kiriting', 'warning');
      return;
    }
    const res = await manageUserRole({
      targetUid,
      newRole: revokeRole ? undefined : newRole,
      revokeRole: revokeRole ? (revokeRole as UserRole) : undefined,
      reason: roleReason.trim(),
    });
    if (res.success) {
      setRoleReason('');
      setRevokeRole('');
      await loadCoordinatorRoster();
    }
  };

  const handleCreateCoordinator = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!coordFullName.trim() || !coordRegion) {
      showNotification("Koordinator F.I.Sh. va viloyatini kiriting", 'warning');
      return;
    }
    if (coordRoleType === 'district_coordinator' && !coordDistrict) {
      showNotification('Tuman koordinatori uchun tumanni tanlang', 'warning');
      return;
    }
    setCreatingCoord(true);
    try {
      const cleanTg = coordTelegram.trim().replace(/^@/, '');
      const result =
        coordRoleType === 'regional_coordinator'
          ? await appointRegionalCoordinator({
              fullName: coordFullName.trim(),
              region: coordRegion,
              phoneNumber: coordPhone.trim() || undefined,
              telegramUsername: cleanTg ? `@${cleanTg}` : undefined,
              email: coordEmail.trim() || undefined,
            })
          : await appointDistrictCoordinator({
              fullName: coordFullName.trim(),
              region: coordRegion,
              district: coordDistrict,
              phoneNumber: coordPhone.trim() || undefined,
              telegramUsername: cleanTg ? `@${cleanTg}` : undefined,
              email: coordEmail.trim() || undefined,
            });

      if (result.success) {
        setCoordFullName('');
        setCoordPhone('');
        setCoordTelegram('');
        setCoordEmail('');
        await loadCoordinatorRoster();
      }
    } finally {
      setCreatingCoord(false);
    }
  };

  if (section === 'championship_awards') {
    return <CoordinatorChampionshipPanel roleScope="super_admin" />;
  }

  if (section === 'applications') {
    const pendingApps = registrationApplications.filter(a => a.status === 'pending' || a.status === 'needs_info');
    const historyApps = registrationApplications.filter(a => a.status === 'approved' || a.status === 'rejected');

    return (
      <div className="space-y-4">
        <Eco3DSurface variant="vivid" className="p-4 sm:p-5 rounded-3xl text-[#26352A]">
          <EcoSectionHeader
            eyebrow="Super Admin Tasdiqlash Markazi"
            title="Maktab Sardori, Eko-Elchi va Koordinatorlik Arizalari"
            subtitle="Ariza tasdiqlansa nomzod avtomatik ravishda tanlangan maktabga va lavozimga biriktiriladi hamda Telegram xabar oladi."
            icon={<ShieldCheck className="w-5 h-5" />}
            action={
              <span className="px-3 py-1.5 rounded-xl bg-[#FAF3E3] border border-[#D6A83E]/40 text-xs font-black text-[#8B6545]">
                <AnimatedMetricNumber value={pendingApps.length} suffix=" ta navbatda" />
              </span>
            }
          />
        </Eco3DSurface>

        <div className="space-y-3">
          {pendingApps.length === 0 ? (
            <Eco3DSurface variant="panel" className="p-10 text-center rounded-3xl text-xs text-[#73776C]">
              Hozircha ko‘rib chiqilishi kutilayotgan yangi arizalar yo‘q.
            </Eco3DSurface>
          ) : (
            pendingApps.map(app => (
              <Eco3DSurface
                key={app.id}
                variant="card"
                interactiveTilt
                className="p-4 sm:p-5 rounded-3xl space-y-3"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="text-sm sm:text-base font-black text-[#26352A]">{app.fullName}</span>
                    </div>
                    <EcoMetaLine
                      items={[
                        app.requestedRoleName || app.requestedRole,
                        app.status,
                        `#${app.schoolNumber} ${app.officialSchoolName}`,
                        `${app.region}, ${app.district}`,
                      ]}
                      className="text-[#3F7950]"
                    />
                    <div className="text-xs text-[#73776C] font-mono tabular-nums">
                      Telegram ID: {app.telegramId || '—'} · Aloqa: {app.contactInfo}
                    </div>
                    <div className="text-xs text-[#26352A] pt-0.5 eco-well px-3 py-2 rounded-xl">
                      Tasdiqlovchi ma’lumot: {app.verificationDetails}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 min-w-[260px]">
                    <input
                      type="text"
                      placeholder="Izoh / qo‘shimcha ma’lumot so‘rovi..."
                      value={appNotes[app.id] || ''}
                      onChange={e => setAppNotes(prev => ({ ...prev, [app.id]: e.target.value }))}
                      className="px-3 py-2 min-h-[44px] rounded-xl eco-glass-input text-xs"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() => reviewApplication(app.id, 'approve', appNotes[app.id])}
                        className="flex-1 min-h-[44px] py-2 px-3 rounded-xl eco-btn-neon eco-pressable text-xs flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Tasdiqlash
                      </button>
                      <button
                        onClick={() => reviewApplication(app.id, 'request_info', appNotes[app.id] || "Qo'shimcha hujjat yuklang")}
                        className="min-h-[44px] py-2 px-3 rounded-xl eco-pressable bg-[#FAF3E3] hover:bg-[#D6A83E]/25 border border-[#D6A83E]/45 text-[#8B6545] text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5" /> So‘rash
                      </button>
                      <button
                        onClick={() => reviewApplication(app.id, 'reject', appNotes[app.id] || 'Talablarga mos kelmadi')}
                        className="min-h-[44px] py-2 px-3 rounded-xl eco-pressable bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Rad
                      </button>
                    </div>
                  </div>
                </div>
              </Eco3DSurface>
            ))
          )}
        </div>

        {/* Legacy Role Requests */}
        {roleRequests.filter(r => r.status === 'pending').length > 0 && (
          <Eco3DSurface variant="panel" className="p-4 sm:p-5 rounded-3xl space-y-3">
            <h4 className="text-sm font-black text-[#26352A]">Tezkor rol so‘rovlari</h4>
            <div className="divide-y divide-[#8B6545]/15">
              {roleRequests
                .filter(r => r.status === 'pending')
                .map(req => (
                  <div key={req.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                    <div>
                      <div className="font-bold text-[#26352A]">
                        {req.userName} · {req.requestedRoleName || req.requestedRole}
                      </div>
                      <div className="text-[#73776C]">{req.userSchool} · {req.reason}</div>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button
                        onClick={() => approveRoleRequest(req.id)}
                        className="min-h-[44px] px-3 py-1.5 rounded-xl eco-btn-neon cursor-pointer"
                      >
                        Tasdiqlash
                      </button>
                      <button
                        onClick={() => rejectRoleRequest(req.id, 'Rad etildi')}
                        className="min-h-[44px] px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-700 font-bold cursor-pointer"
                      >
                        Rad etish
                      </button>
                    </div>
                  </div>
                ))}
              </div>
          </Eco3DSurface>
        )}

        {historyApps.length > 0 && (
          <Eco3DSurface variant="panel" className="p-4 sm:p-5 rounded-3xl space-y-3">
            <h4 className="text-sm font-black text-[#26352A]">Ko‘rib chiqilgan arizalar tarixi</h4>
            <div className="divide-y divide-[#8B6545]/15">
              {historyApps.slice(0, 8).map(h => (
                <div key={h.id} className="py-2.5 flex items-center justify-between text-xs">
                  <span className="text-[#73776C]">
                    <b className="text-[#26352A]">{h.fullName}</b> · {h.requestedRoleName} · {h.officialSchoolName}
                  </span>
                  <span className={h.status === 'approved' ? 'text-[#3F7950] font-bold' : 'text-rose-700 font-bold'}>
                    {h.status}
                  </span>
                </div>
              ))}
            </div>
          </Eco3DSurface>
        )}
      </div>
    );
  }

  if (section === 'media_moderation') {
    const orderedMedia = [...mediaSubmissions].sort((a, b) => (a.status === 'PENDING' ? -1 : b.status === 'PENDING' ? 1 : 0));

    return (
      <div className="space-y-4">
        <Eco3DSurface variant="vivid" className="p-4 sm:p-5 rounded-3xl text-[#26352A]">
          <EcoSectionHeader
            eyebrow="Ekologik Dalillar"
            title="Ekologik Foto va Video Moderatsiyasi"
            subtitle="Faqat haqiqiy, takrorlanmagan ekologik dalillar tasdiqlanganda tizim sozlamalariga muvofiq EcoCoin avtomatik beriladi."
            icon={<Camera className="w-5 h-5" />}
            action={
              <span className="px-3 py-1.5 rounded-xl bg-[#EAF3EC] border border-[#3F7950]/35 text-xs font-black text-[#3F7950]">
                <AnimatedMetricNumber
                  value={mediaSubmissions.filter(m => m.status === 'PENDING').length}
                  suffix=" ta kutilmoqda"
                />
              </span>
            }
          />
        </Eco3DSurface>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {orderedMedia.map(sub => (
            <Eco3DSurface
              key={sub.id}
              variant="card"
              interactiveTilt
              className="rounded-3xl overflow-hidden flex flex-col"
            >
              <div className="aspect-video bg-[#E8DCC5] eco-photo-frame relative">
                {sub.mediaType === 'video' ? (
                  <video src={sub.mediaUrl} controls className="w-full h-full object-cover" />
                ) : (
                  <img src={sub.mediaUrl} alt={sub.description} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                )}
              </div>
              <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-[#3F7950] flex items-center gap-1">
                      {sub.mediaType === 'video' && <FileVideo className="w-3.5 h-3.5" />}
                      {CATEGORY_LABELS[sub.activityCategory] || sub.activityCategory}
                    </span>
                    <span
                      className={
                        sub.status === 'APPROVED'
                          ? 'text-[#3F7950]'
                          : sub.status === 'REJECTED'
                          ? 'text-rose-700'
                          : 'text-[#8B6545]'
                      }
                    >
                      {sub.status}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-[#26352A]">{sub.description}</p>
                  <div className="text-[11px] text-[#73776C]">
                    {sub.userName} · {sub.schoolName} · {new Date(sub.createdAt).toLocaleDateString()}
                  </div>
                  {sub.fileHash && (
                    <div className="text-[10px] font-mono text-[#73776C] truncate">SHA-256: {sub.fileHash.slice(0, 18)}...</div>
                  )}
                </div>

                {sub.status !== 'APPROVED' ? (
                  <div className="space-y-2 pt-3 border-t border-[#8B6545]/15">
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="number"
                        placeholder="ECO"
                        value={mediaCoins[sub.id] || ''}
                        onChange={e => setMediaCoins(prev => ({ ...prev, [sub.id]: e.target.value }))}
                        className="px-2.5 py-2 rounded-xl eco-glass-input text-xs font-mono tabular-nums"
                      />
                      <input
                        type="text"
                        placeholder="Moderator izohi..."
                        value={mediaNotes[sub.id] || ''}
                        onChange={e => setMediaNotes(prev => ({ ...prev, [sub.id]: e.target.value }))}
                        className="col-span-2 px-2.5 py-2 rounded-xl eco-glass-input text-xs"
                      />
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        onClick={() =>
                          moderateEcoMedia(
                            sub.id,
                            'APPROVED',
                            mediaNotes[sub.id],
                            mediaCoins[sub.id] ? Number(mediaCoins[sub.id]) : undefined
                          )
                        }
                        className="flex-1 min-h-[44px] py-2 rounded-xl eco-btn-neon text-xs cursor-pointer"
                      >
                        Tasdiqlash
                      </button>
                      <button
                        onClick={() => moderateEcoMedia(sub.id, 'NEEDS_REVISION', mediaNotes[sub.id] || 'Aniqlashtirish kerak')}
                        className="min-h-[44px] px-2.5 py-2 rounded-xl bg-[#FAF3E3] border border-[#D6A83E]/45 text-[#8B6545] text-xs font-bold cursor-pointer"
                      >
                        Tuzatish
                      </button>
                      <button
                        onClick={() => moderateEcoMedia(sub.id, 'REJECTED', mediaNotes[sub.id] || 'Tasdiqlanmadi')}
                        className="min-h-[44px] px-2.5 py-2 rounded-xl bg-rose-50 border border-rose-300 text-rose-700 text-xs font-bold cursor-pointer"
                      >
                        Rad
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="pt-2 border-t border-[#8B6545]/15 flex items-center justify-between text-xs">
                    <span className="text-[#73776C]">Berilgan mukofot:</span>
                    <span className="font-mono tabular-nums font-bold text-[#3F7950]">+{sub.awardedCoins} ECO</span>
                  </div>
                )}
              </div>
            </Eco3DSurface>
          ))}
        </div>
      </div>
    );
  }

  if (section === 'problem_workflow') {
    return (
      <div className="space-y-4">
        <Eco3DSurface variant="vivid" className="p-4 sm:p-5 rounded-3xl text-[#26352A]">
          <EcoSectionHeader
            eyebrow="Muammolar Nazorati"
            title="6-Bosqichli Ekologik Muammolar Nazorati va Yakuniy Tasdiqlash"
            subtitle="Yangi hisobotlarni tasdiqlab Maktab Sardoriga yo‘naltiring, xavfli holatlarni esa mutasaddilarga eskalatsiya qiling."
            icon={<AlertTriangle className="w-5 h-5" />}
            action={
              <span className="px-3 py-1.5 rounded-xl bg-[#EAF3EC] border border-[#3F7950]/35 text-xs font-black text-[#3F7950]">
                <AnimatedMetricNumber value={reports.length} suffix=" ta hisobot" />
              </span>
            }
          />
        </Eco3DSurface>

        <div className="space-y-3">
          {reports.map(rep => (
            <Eco3DSurface
              key={rep.id}
              variant="card"
              interactiveTilt
              className="p-4 sm:p-5 rounded-3xl flex flex-col lg:flex-row gap-4"
            >
              <div className="w-full lg:w-52 aspect-video rounded-xl overflow-hidden eco-photo-frame bg-[#E8DCC5] shrink-0">
                {rep.videoUrl && !rep.imageUrl ? (
                  <video src={rep.videoUrl} controls className="w-full h-full object-cover" />
                ) : (
                  <img src={rep.imageUrl} alt={rep.title} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                )}
              </div>
              <div className="flex-1 space-y-2 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm sm:text-base font-black text-[#26352A]">{rep.title}</h4>
                  <span className="text-xs font-bold font-mono text-[#3F7950]">{rep.status}</span>
                </div>
                <p className="text-xs text-[#26352A]/85">{rep.description}</p>
                <div className="text-[11px] text-[#73776C]">
                  {rep.reporterName} · {rep.schoolName} · {rep.region}, {rep.district}
                </div>
                {rep.isHazardous && (
                  <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-300 text-xs text-rose-700 font-semibold flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 shrink-0" />
                    <span>XAVFLI MUAMMO: O‘quvchilar jalb etilmasin — {rep.escalationTarget || "Maktab ma'muriyati / FVV"}</span>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <input
                    type="text"
                    placeholder="Moderator izohi..."
                    value={reportNotes[rep.id] || ''}
                    onChange={e => setReportNotes(prev => ({ ...prev, [rep.id]: e.target.value }))}
                    className="px-3 py-2 min-h-[44px] rounded-xl eco-glass-input text-xs flex-1 min-w-[180px]"
                  />
                  {['pending', 'PENDING_REVIEW', 'NEEDS_INFO'].includes(rep.status) && (
                    <>
                      <button
                        onClick={() => advanceReportWorkflow(rep.id, 'approve_to_captain', { note: reportNotes[rep.id] })}
                        className="min-h-[44px] px-3 py-1.5 rounded-xl eco-btn-neon text-xs cursor-pointer"
                      >
                        Sardorga yo‘naltirish
                      </button>
                      <button
                        onClick={() => advanceReportWorkflow(rep.id, 'request_info', { note: reportNotes[rep.id] || 'Aniqlik kiriting' })}
                        className="min-h-[44px] px-3 py-1.5 rounded-xl bg-[#FAF3E3] border border-[#D6A83E]/45 text-[#8B6545] text-xs font-bold cursor-pointer"
                      >
                        Ma’lumot so‘rash
                      </button>
                      <button
                        onClick={() => advanceReportWorkflow(rep.id, 'reject', { note: reportNotes[rep.id] || 'Rad etildi' })}
                        className="min-h-[44px] px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-700 text-xs font-bold cursor-pointer"
                      >
                        Rad etish
                      </button>
                    </>
                  )}
                  {!['resolved', 'RESOLVED', 'rejected', 'REJECTED'].includes(rep.status) && (
                    <>
                      <button
                        onClick={() => advanceReportWorkflow(rep.id, 'final_verify', { note: reportNotes[rep.id] })}
                        className="min-h-[44px] px-3 py-1.5 rounded-xl eco-btn-neon eco-pressable text-xs font-bold cursor-pointer"
                      >
                        Yakuniy hal etildi (Resolved)
                      </button>
                      <button
                        onClick={() =>
                          advanceReportWorkflow(rep.id, 'escalate', {
                            escalationTarget: rep.escalationTarget || 'Ekologiya inspeksiyasi',
                            note: reportNotes[rep.id] || 'Davlat organiga oshirildi',
                          })
                        }
                        className="min-h-[44px] px-3 py-1.5 rounded-xl eco-pressable bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <AlertTriangle className="w-3.5 h-3.5" /> Eskalatsiya
                      </button>
                    </>
                  )}
                </div>
              </div>
            </Eco3DSurface>
          ))}
        </div>
      </div>
    );
  }

  if (section === 'reward_settings') {
    const fields: { key: keyof RewardSettings; label: string }[] = [
      { key: 'welcomeBonus', label: 'Xush kelibsiz bonusi (Onboarding)' },
      { key: 'dailyQuiz', label: 'Kunlik Eko-Viktorina' },
      { key: 'referralInviter', label: 'Referal (Taklif qilgan)' },
      { key: 'referralInvitee', label: 'Referal (Taklif qilingan)' },
      { key: 'awarenessPost', label: 'Targ‘ibot posti / video (Past mukofot)' },
      { key: 'wasteSorting', label: 'Chiqindilarni saralash (O‘rta mukofot)' },
      { key: 'treeCareWatering', label: 'Daraxt parvarishi va sug‘orish (Yuqori)' },
      { key: 'treePlanting', label: 'Daraxt ekish (Yuqori mukofot)' },
      { key: 'gardenProject', label: 'Maktab bog‘i loyihasi (Maxsus)' },
      { key: 'environmentalCampaign', label: 'Ekologik kampaniya' },
      { key: 'schoolImprovement', label: 'Maktab hududini obodonlashtirish' },
      { key: 'problemVerified', label: 'Muammo tasdiqlanganda (1-mukofot)' },
      { key: 'problemResolved', label: 'Muammo to‘liq hal etilganda (Qo‘shimcha)' },
      { key: 'ambassadorTaskBonus', label: 'Eko-Elchi vazifasi mukofoti' },
      { key: 'duplicateWindowHours', label: 'Dublikat bloklash oynasi (soat)' },
    ];

    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Eco3DSurface variant="panel" className="lg:col-span-7 p-4 sm:p-5 rounded-3xl space-y-4">
          <EcoSectionHeader
            eyebrow="Iqtisodiy Tizim"
            title="Smart EcoCoin Mukofot Mezonlari"
            subtitle="Barcha mukofotlar markazlashgan tarzda shu sozlamalardan olinadi."
            icon={<Coins className="w-5 h-5" />}
          />
          <form onSubmit={handleSaveRewards} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {fields.map(f => (
              <div key={f.key}>
                <label className="block text-[11px] font-semibold text-[#26352A] mb-1">{f.label}</label>
                <input
                  type="number"
                  min={0}
                  value={Number(draftRewards[f.key] ?? 0)}
                  onChange={e => setDraftRewards(prev => ({ ...prev, [f.key]: Math.max(0, Number(e.target.value)) }))}
                  className="w-full px-3 py-2 min-h-[42px] rounded-xl eco-glass-input text-xs font-mono tabular-nums"
                />
              </div>
            ))}
            <div className="sm:col-span-2 pt-2">
              <button
                type="submit"
                disabled={savingRewards}
                className="w-full min-h-[44px] py-2.5 rounded-xl eco-btn-neon text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{savingRewards ? 'Saqlanmoqda...' : 'Mukofot qoidalarini saqlash'}</span>
              </button>
            </div>
          </form>
        </Eco3DSurface>

        <div className="lg:col-span-5 space-y-4">
          <Eco3DSurface variant="panel" className="p-4 sm:p-5 rounded-3xl space-y-3">
            <h3 className="text-base font-black text-[#26352A]">Qo‘lda EcoCoin Tuzatish (Audit bilan)</h3>
            <form onSubmit={handleAdjustCoins} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#26352A] mb-1">Foydalanuvchi</label>
                <select
                  value={coinTargetUid}
                  onChange={e => setCoinTargetUid(e.target.value)}
                  className="w-full px-3 py-2 min-h-[42px] rounded-xl eco-glass-input text-xs"
                >
                  <option value="" className="bg-[#F5F1E7] text-[#26352A]">Foydalanuvchini tanlang...</option>
                  {studentsLeaderboard.map(u => (
                    <option key={u.uid} value={u.uid} className="bg-[#F5F1E7] text-[#26352A]">
                      {u.fullName} ({u.schoolName}) — {u.ecoCoins} ECO
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#26352A] mb-1">
                  Miqdor (+ qo‘shish yoki - ayirish)
                </label>
                <input
                  type="number"
                  value={coinDelta}
                  onChange={e => setCoinDelta(e.target.value)}
                  className="w-full px-3 py-2 min-h-[42px] rounded-xl eco-glass-input text-xs font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#26352A] mb-1">Sabab (Audit jurnali uchun)</label>
                <input
                  type="text"
                  value={coinReason}
                  onChange={e => setCoinReason(e.target.value)}
                  placeholder="Masalan: Eko-chempionat g‘oliblik bonusi"
                  className="w-full px-3 py-2 min-h-[42px] rounded-xl eco-glass-input text-xs"
                />
              </div>
              <button
                type="submit"
                className="w-full min-h-[44px] py-2.5 rounded-xl eco-btn-neon eco-pressable text-xs cursor-pointer"
              >
                Balansni yangilash
              </button>
            </form>
          </Eco3DSurface>

          <Eco3DSurface variant="panel" className="p-4 sm:p-5 rounded-3xl space-y-3">
            <h4 className="text-sm font-black text-[#26352A] flex items-center gap-2">
              <History className="w-4 h-4 text-[#3F7950]" /> So‘nggi tanga tuzatishlari
            </h4>
            <div className="divide-y divide-[#8B6545]/15">
              {auditLogs
                .filter(l => l.action === 'manual_coin_adjustment' || l.action === 'update_reward_settings')
                .slice(0, 5)
                .map(l => (
                  <div key={l.id} className="py-2 text-xs">
                    <div className="font-bold text-[#26352A]">{l.action}</div>
                    <div className="text-[11px] text-[#73776C] truncate">{JSON.stringify(l.details)}</div>
                  </div>
                ))}
            </div>
          </Eco3DSurface>
        </div>
      </div>
    );
  }

  // role_management
  const availableCoordDistricts = UZBEKISTAN_DISTRICTS[coordRegion] || [];

  return (
    <div className="space-y-4">
      {/* Super Admin: Direct Add Regional / District Coordinator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Eco3DSurface variant="panel" className="lg:col-span-5 p-4 sm:p-5 rounded-3xl space-y-4">
          <EcoSectionHeader
            eyebrow="Hududiy Boshqaruv"
            title="Yangi Viloyat / Tuman Koordinatorini Qo‘shish"
            subtitle="Yangi koordinatorni to‘g‘ridan-to‘g‘ri yarating yoki mavjud foydalanuvchini hudud rahbarligiga tayinlang."
            icon={<UserPlus className="w-5 h-5" />}
          />

          <form onSubmit={handleCreateCoordinator} className="space-y-3">
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl eco-well">
              <button
                type="button"
                onClick={() => setCoordRoleType('district_coordinator')}
                className={`min-h-[42px] py-2 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  coordRoleType === 'district_coordinator'
                    ? 'eco-btn-neon'
                    : 'text-[#73776C] hover:text-[#26352A]'
                }`}
              >
                Tuman Koordinatori
              </button>
              <button
                type="button"
                onClick={() => setCoordRoleType('regional_coordinator')}
                className={`min-h-[42px] py-2 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  coordRoleType === 'regional_coordinator'
                    ? 'eco-btn-neon'
                    : 'text-[#73776C] hover:text-[#26352A]'
                }`}
              >
                Viloyat Koordinatori
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#26352A] mb-1">
                F.I.Sh. (To‘liq ism) <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                required
                value={coordFullName}
                onChange={e => setCoordFullName(e.target.value)}
                placeholder="Masalan: Alisher Karimov"
                className="w-full px-3 py-2 min-h-[42px] rounded-xl eco-glass-input text-xs"
              />
            </div>

            <div className={coordRoleType === 'district_coordinator' ? 'grid grid-cols-2 gap-3' : ''}>
              <div>
                <label className="block text-xs font-semibold text-[#26352A] mb-1">
                  Viloyat / Hudud <span className="text-rose-600">*</span>
                </label>
                <select
                  value={coordRegion}
                  onChange={e => {
                    const nextReg = e.target.value;
                    setCoordRegion(nextReg);
                    setCoordDistrict((UZBEKISTAN_DISTRICTS[nextReg] || [])[0] || '');
                  }}
                  className="w-full px-3 py-2 min-h-[42px] rounded-xl eco-glass-input text-xs"
                >
                  {UZBEKISTAN_REGIONS.map(r => (
                    <option key={r} value={r} className="bg-[#F5F1E7] text-[#26352A]">
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              {coordRoleType === 'district_coordinator' && (
                <div>
                  <label className="block text-xs font-semibold text-[#26352A] mb-1">
                    Tuman / Shahar <span className="text-rose-600">*</span>
                  </label>
                  <select
                    value={coordDistrict}
                    onChange={e => setCoordDistrict(e.target.value)}
                    className="w-full px-3 py-2 min-h-[42px] rounded-xl eco-glass-input text-xs"
                  >
                    {availableCoordDistricts.map(d => (
                      <option key={d} value={d} className="bg-[#F5F1E7] text-[#26352A]">
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#26352A] mb-1">
                  Telefon raqam
                </label>
                <input
                  type="tel"
                  value={coordPhone}
                  onChange={e => setCoordPhone(e.target.value)}
                  placeholder="+998 90 123 45 67"
                  className="w-full px-3 py-2 min-h-[42px] rounded-xl eco-glass-input text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#26352A] mb-1">
                  Telegram @username
                </label>
                <input
                  type="text"
                  value={coordTelegram}
                  onChange={e => setCoordTelegram(e.target.value)}
                  placeholder="@username"
                  className="w-full px-3 py-2 min-h-[42px] rounded-xl eco-glass-input text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#26352A] mb-1">
                Email (ixtiyoriy)
              </label>
              <input
                type="email"
                value={coordEmail}
                onChange={e => setCoordEmail(e.target.value)}
                placeholder="koordinator@ecohero.uz"
                className="w-full px-3 py-2 min-h-[42px] rounded-xl eco-glass-input text-xs"
              />
            </div>

            <button
              type="submit"
              disabled={creatingCoord}
              className="w-full min-h-[44px] py-2.5 rounded-xl eco-btn-neon disabled:opacity-60 text-xs flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              <UserPlus className="w-4 h-4" />
              <span>
                {creatingCoord
                  ? 'Saqlanmoqda...'
                  : coordRoleType === 'regional_coordinator'
                    ? 'Viloyat Koordinatorini Qo‘shish'
                    : 'Tuman Koordinatorini Qo‘shish'}
              </span>
            </button>
          </form>
        </Eco3DSurface>

        <Eco3DSurface variant="panel" className="lg:col-span-7 p-4 sm:p-5 rounded-3xl space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h3 className="text-base font-black text-[#26352A] flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#3F7950]" />
              <span>Faol Viloyat va Tuman Koordinatorlari</span>
            </h3>
            <EcoMetaLine items={[`${regionalCoordsList.length} viloyat`, `${districtCoordsList.length} tuman`]} />
          </div>

          <div className="space-y-4 max-h-[380px] overflow-y-auto pr-1">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#8B6545] mb-2">
                Viloyat Koordinatorlari ({regionalCoordsList.length})
              </p>
              {regionalCoordsList.length === 0 ? (
                <p className="text-xs text-[#73776C] py-2">Hozircha viloyat koordinatorlari qo‘shilmagan.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {regionalCoordsList.map(c => (
                    <div
                      key={c.uid}
                      className="p-3 rounded-2xl eco-well border border-[#D6A83E]/35 space-y-1 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#26352A] truncate">{c.fullName}</span>
                        <span className="text-[10px] font-black text-[#8B6545] shrink-0">
                          Viloyat
                        </span>
                      </div>
                      <p className="text-[11px] font-semibold text-[#8B6545]">{c.region}</p>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#73776C]">
                        {c.phoneNumber && (
                          <span className="flex items-center gap-1">
                            <Phone className="w-3 h-3" /> {c.phoneNumber}
                          </span>
                        )}
                        {c.telegramUsername && (
                          <span className="font-mono text-[#3F7950]">{c.telegramUsername}</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#3F7950] mb-2">
                Tuman Koordinatorlari ({districtCoordsList.length})
              </p>
              {districtCoordsList.length === 0 ? (
                <p className="text-xs text-[#73776C] py-2">Hozircha tuman koordinatorlari qo‘shilmagan.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {districtCoordsList.map(c => (
                    <div
                      key={c.uid}
                      className="p-3 rounded-2xl eco-well border border-[#3F7950]/25 space-y-1 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#26352A] truncate">{c.fullName}</span>
                        <span className="text-[10px] font-black text-[#3F7950] shrink-0">
                          Tuman
                        </span>
                      </div>
                      <p className="text-[11px] font-semibold text-[#3F7950]">
                        {c.region} · {c.district}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#73776C]">
                        {c.phoneNumber && (
                          <span className="flex items-center gap-1">
                            <Phone className="w-3 h-3" /> {c.phoneNumber}
                          </span>
                        )}
                        {c.telegramUsername && (
                          <span className="font-mono text-[#3F7950]">{c.telegramUsername}</span>
                        )}
                        <span className="flex items-center gap-1 tabular-nums">
                          <Mail className="w-3 h-3 opacity-70" /> {c.schoolsCount} maktab
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </Eco3DSurface>
      </div>

      {/* Existing Role Assignment / Revocation for Registered Users */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Eco3DSurface variant="panel" className="lg:col-span-5 p-4 sm:p-5 rounded-3xl space-y-4">
          <EcoSectionHeader
            eyebrow="Rol Tahrirlash"
            title="Mavjud Foydalanuvchi Lavozimini O‘zgartirish"
            icon={<Users className="w-5 h-5" />}
          />
          <form onSubmit={handleRoleManage} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[#26352A] mb-1">Foydalanuvchi</label>
              <select
                value={targetUid}
                onChange={e => setTargetUid(e.target.value)}
                className="w-full px-3 py-2 min-h-[42px] rounded-xl eco-glass-input text-xs"
              >
                <option value="" className="bg-[#F5F1E7] text-[#26352A]">Foydalanuvchini tanlang...</option>
                {studentsLeaderboard.map(u => (
                  <option key={u.uid} value={u.uid} className="bg-[#F5F1E7] text-[#26352A]">
                    {u.fullName} — [{u.role}] ({u.schoolName})
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#26352A] mb-1">Yangi lavozim</label>
                <select
                  value={newRole}
                  onChange={e => setNewRole(e.target.value as UserRole)}
                  className="w-full px-3 py-2 min-h-[42px] rounded-xl eco-glass-input text-xs"
                >
                  <option value="student" className="bg-[#F5F1E7] text-[#26352A]">O‘quvchi (student)</option>
                  <option value="ambassador" className="bg-[#F5F1E7] text-[#26352A]">Eko-Elchi (ambassador)</option>
                  <option value="school_admin" className="bg-[#F5F1E7] text-[#26352A]">Maktab Sardori (school_admin)</option>
                  <option value="district_coordinator" className="bg-[#F5F1E7] text-[#26352A]">Tuman Koordinatori</option>
                  <option value="regional_coordinator" className="bg-[#F5F1E7] text-[#26352A]">Viloyat Koordinatori</option>
                  <option value="moderator" className="bg-[#F5F1E7] text-[#26352A]">Moderator</option>
                  <option value="sponsor" className="bg-[#F5F1E7] text-[#26352A]">Homiy</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#26352A] mb-1">Yoki rolini bekor qilish</label>
                <select
                  value={revokeRole}
                  onChange={e => setRevokeRole(e.target.value)}
                  className="w-full px-3 py-2 min-h-[42px] rounded-xl eco-glass-input text-xs"
                >
                  <option value="" className="bg-[#F5F1E7] text-[#26352A]">Bekor qilinmaydi</option>
                  <option value="ambassador" className="bg-[#F5F1E7] text-[#26352A]">Eko-Elchi bekor qilish</option>
                  <option value="school_admin" className="bg-[#F5F1E7] text-[#26352A]">Maktab Sardori bekor qilish</option>
                  <option value="district_coordinator" className="bg-[#F5F1E7] text-[#26352A]">Tuman Koordinatori bekor qilish</option>
                  <option value="regional_coordinator" className="bg-[#F5F1E7] text-[#26352A]">Viloyat Koordinatori bekor qilish</option>
                  <option value="moderator" className="bg-[#F5F1E7] text-[#26352A]">Moderator bekor qilish</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#26352A] mb-1">
                O‘zgarish / bekor qilish sababi <span className="text-rose-600">*</span>
              </label>
              <textarea
                rows={3}
                required
                value={roleReason}
                onChange={e => setRoleReason(e.target.value)}
                placeholder="Audit jurnali uchun rasmiy sababni kiriting..."
                className="w-full px-3 py-2 rounded-xl eco-glass-input text-xs resize-none"
              />
            </div>
            <button
              type="submit"
              className="w-full min-h-[44px] py-2.5 rounded-xl eco-btn-neon eco-pressable text-xs cursor-pointer"
            >
              {revokeRole ? 'Rolni bekor qilish va saqlash' : 'Rolni yangilash va saqlash'}
            </button>
          </form>
        </Eco3DSurface>

        <Eco3DSurface variant="panel" className="lg:col-span-7 p-4 sm:p-5 rounded-3xl space-y-4">
          <h3 className="text-base font-black text-[#26352A]">Foydalanuvchilar va tasdiqlangan rollar</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#8B6545]/15 text-[#73776C]">
                <tr>
                  <th className="py-2.5 pr-3">Foydalanuvchi</th>
                  <th className="py-2.5 px-3">Maktab / Hudud</th>
                  <th className="py-2.5 px-3">Joriy Rol</th>
                  <th className="py-2.5 pl-3 text-right">Balans</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#8B6545]/10">
                {studentsLeaderboard.slice(0, 20).map(u => (
                  <tr key={u.uid}>
                    <td className="py-2.5 pr-3 font-bold text-[#26352A]">{u.fullName}</td>
                    <td className="py-2.5 px-3 text-[#73776C]">
                      {u.schoolName} · {u.region}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[#3F7950] font-semibold">{u.role}</td>
                    <td className="py-2.5 pl-3 text-right font-mono tabular-nums text-[#8B6545] font-bold">{(u.ecoCoins || 0).toLocaleString()} ECO</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Eco3DSurface>
      </div>
    </div>
  );
};
