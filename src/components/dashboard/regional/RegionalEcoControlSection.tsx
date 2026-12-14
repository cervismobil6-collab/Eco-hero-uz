import React, { useMemo, useState } from 'react';
import {
  ShieldAlert,
  Search,
  CheckCircle2,
  Send,
  AlertTriangle,
  XCircle,
  Eye,
  Clock,
  MapPin,
  Target,
  Coins,
} from 'lucide-react';
import { EcoReport, MissionSubmission, RegionalDistrictSummary } from '../../../types/eco';
import { REPORT_CATEGORY_LABELS } from '../district/districtTypes';
import { getRegionalStatusLabel } from './regionalTypes';
import { resolveMediaUrl } from '../../../utils/api';
import {
  AnimatedMetricNumber,
  Eco3DSurface,
  EcoSectionHeader,
} from '../../common/Eco3DPrimitives';

interface RegionalEcoControlSectionProps {
  region: string;
  districts: RegionalDistrictSummary[];
  reports: EcoReport[];
  missionSubmissions?: MissionSubmission[];
  globalSearchQuery: string;
  initialDistrictFilter?: string;
  onDispatchReport: (
    reportId: string,
    action: 'dispatch_to_district' | 'verify' | 'resolve' | 'escalate' | 'request_info' | 'reject',
    payload?: { note?: string; targetDistrict?: string }
  ) => Promise<{ success: boolean }>;
}

export const RegionalEcoControlSection: React.FC<RegionalEcoControlSectionProps> = ({
  districts,
  reports,
  missionSubmissions = [],
  globalSearchQuery,
  initialDistrictFilter = 'all',
  onDispatchReport,
}) => {
  const [search, setSearch] = useState('');
  const [districtFilter, setDistrictFilter] = useState<string>(initialDistrictFilter || 'all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const [inspectReport, setInspectReport] = useState<EcoReport | null>(null);
  const [dispatchNote, setDispatchNote] = useState('');
  const [dispatchDistrict, setDispatchDistrict] = useState('');
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);

  const q = (search || globalSearchQuery).trim().toLowerCase();

  const filteredReports = useMemo(() => {
    return [...reports]
      .filter(r => {
        if (districtFilter !== 'all' && r.district?.toLowerCase() !== districtFilter.toLowerCase()) return false;
        if (categoryFilter !== 'all' && r.category !== categoryFilter) return false;
        if (statusFilter !== 'all') {
          const s = String(r.status || '').toLowerCase();
          if (statusFilter === 'pending' && !['pending', 'pending_review', 'needs_info'].includes(s)) return false;
          if (statusFilter === 'in_progress' && !['in_progress', 'assigned', 'verified', 'approved'].includes(s)) return false;
          if (statusFilter === 'escalated' && s !== 'escalated' && !r.isHazardous) return false;
          if (statusFilter === 'resolved' && s !== 'resolved') return false;
          if (statusFilter === 'rejected' && s !== 'rejected') return false;
        }
        if (!q) return true;
        return (
          r.title.toLowerCase().includes(q) ||
          (r.district || '').toLowerCase().includes(q) ||
          (r.schoolName || '').toLowerCase().includes(q) ||
          (r.reporterName || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [reports, districtFilter, categoryFilter, statusFilter, q]);

  const districtStats = useMemo(() => {
    return [...districts]
      .filter(d => d.totalReports > 0 || d.coordinator)
      .slice(0, 6);
  }, [districts]);

  const openInspector = (rep: EcoReport) => {
    setInspectReport(rep);
    setDispatchNote('');
    setDispatchDistrict(rep.district || districts[0]?.district || '');
  };

  const runAction = async (
    repId: string,
    action: 'dispatch_to_district' | 'verify' | 'resolve' | 'escalate' | 'request_info' | 'reject',
    noteOverride?: string
  ) => {
    setActionBusyId(repId);
    try {
      const res = await onDispatchReport(repId, action, {
        note: noteOverride !== undefined ? noteOverride : dispatchNote.trim() || undefined,
        targetDistrict: action === 'dispatch_to_district' ? dispatchDistrict || undefined : undefined,
      });
      if (res.success && inspectReport?.id === repId) {
        setInspectReport(null);
      }
    } finally {
      setActionBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Compact District Resolution Performance Strip */}
      {districtStats.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2.5">
          {districtStats.map(d => {
            const pct = d.totalReports > 0 ? Math.round((d.resolvedReports / d.totalReports) * 100) : 0;
            const active = districtFilter === d.district;
            return (
              <Eco3DSurface
                key={d.district}
                tone={active ? 'vivid' : 'card'}
                interactiveTilt
                onClick={() => setDistrictFilter(active ? 'all' : d.district)}
                className={`p-3 min-h-[44px] text-left cursor-pointer space-y-1 ${
                  active ? '!border-[#3F7950]' : 'hover:border-[#3F7950]/45'
                }`}
              >
                <div className="text-xs font-extrabold text-[#26352A] truncate">{d.district}</div>
                <div className="text-[11px] text-[#73776C] truncate">
                  {d.coordinator ? d.coordinator.fullName : 'Koordinator yo‘q'}
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono tabular-nums pt-0.5">
                  <span className="text-[#3F7950] font-black">
                    {d.resolvedReports}/{d.totalReports}
                  </span>
                  <span className="text-[#73776C]">
                    <AnimatedMetricNumber value={pct} suffix="%" />
                  </span>
                </div>
              </Eco3DSurface>
            );
          })}
        </div>
      )}

      {/* Read-only Regional Mission Monitoring Across Districts */}
      <Eco3DSurface tone="card" className="p-4 sm:p-5 space-y-3">
        <EcoSectionHeader
          eyebrow="Monitoring"
          title="Tumanlar kesimida missiyalar natijasi"
          icon={Target}
          action={
            <div className="flex items-center gap-3 text-[11px] font-bold tabular-nums">
              <span className="text-[#8B6545]">
                Kutilmoqda: <AnimatedMetricNumber value={missionSubmissions.filter(s => s.status === 'pending').length} />
              </span>
              <span className="text-[#3F7950]">
                Tasdiqlangan: <AnimatedMetricNumber value={missionSubmissions.filter(s => s.status === 'approved').length} />
              </span>
              <span className="text-[#73776C]">
                Jami: <AnimatedMetricNumber value={missionSubmissions.length} />
              </span>
            </div>
          }
        />

        {missionSubmissions.length === 0 ? (
          <p className="text-xs text-[#73776C]">
            Hozircha viloyat tumanlari bo‘yicha ekologik missiya dalillari kelib tushmagan.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {Array.from(
              missionSubmissions.reduce((acc, sub) => {
                const key = sub.district || 'Tuman ko‘rsatilmagan';
                const row = acc.get(key) || {
                  district: key,
                  pending: 0,
                  approved: 0,
                  rejected: 0,
                  coins: 0,
                };
                if (sub.status === 'pending') row.pending += 1;
                else if (sub.status === 'approved') {
                  row.approved += 1;
                  row.coins += Number(sub.awardedCoins || 0);
                } else if (sub.status === 'rejected') row.rejected += 1;
                acc.set(key, row);
                return acc;
              }, new Map<string, { district: string; pending: number; approved: number; rejected: number; coins: number }>())
            )
              .map(([, stat]) => stat)
              .filter(stat =>
                districtFilter === 'all'
                  ? true
                  : stat.district.toLowerCase() === districtFilter.toLowerCase()
              )
              .sort((a, b) => b.approved - a.approved || b.pending - a.pending)
              .map(stat => (
                <div
                  key={stat.district}
                  className="p-3 rounded-2xl eco-well space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#26352A] truncate">
                      {stat.district}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-[#8B6545] tabular-nums shrink-0">
                      <Coins className="w-3 h-3 text-[#D6A83E]" />+<AnimatedMetricNumber value={stat.coins} />
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-semibold tabular-nums">
                    <span className="text-[#3F7950]">Tasdiq: {stat.approved}</span>
                    <span className="text-[#8B6545]">Kutilmoqda: {stat.pending}</span>
                    <span className="text-rose-700">Rad: {stat.rejected}</span>
                  </div>
                </div>
              ))}
          </div>
        )}
      </Eco3DSurface>

      {/* Search & Multi-filter Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
        <div className="relative sm:col-span-2">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#73776C]" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Muammo sarlavhasi, tuman yoki maktab..."
            className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl eco-glass-input text-xs outline-none"
          />
        </div>
        <select
          value={districtFilter}
          onChange={e => setDistrictFilter(e.target.value)}
          className="min-h-[44px] px-3 py-2 rounded-xl eco-glass-input text-xs font-semibold outline-none"
        >
          <option value="all" className="bg-[#F5F1E7] text-[#26352A]">Barcha tumanlar</option>
          {districts.map(d => (
            <option key={d.district} value={d.district} className="bg-[#F5F1E7] text-[#26352A]">
              {d.district}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="min-h-[44px] px-3 py-2 rounded-xl eco-glass-input text-xs font-semibold outline-none"
        >
          <option value="all" className="bg-[#F5F1E7] text-[#26352A]">Barcha holatlar</option>
          <option value="pending" className="bg-[#F5F1E7] text-[#26352A]">Kutilmoqda</option>
          <option value="in_progress" className="bg-[#F5F1E7] text-[#26352A]">Jarayonda</option>
          <option value="escalated" className="bg-[#F5F1E7] text-[#26352A]">Eskalatsiya / Xavfli</option>
          <option value="resolved" className="bg-[#F5F1E7] text-[#26352A]">Hal etilgan</option>
          <option value="rejected" className="bg-[#F5F1E7] text-[#26352A]">Rad etilgan</option>
        </select>
        <select
          value={categoryFilter}
          onChange={e => setCategoryFilter(e.target.value)}
          className="min-h-[44px] px-3 py-2 rounded-xl eco-glass-input text-xs font-semibold outline-none"
        >
          <option value="all" className="bg-[#F5F1E7] text-[#26352A]">Barcha toifalar</option>
          {Object.entries(REPORT_CATEGORY_LABELS).map(([k, lbl]) => (
            <option key={k} value={k} className="bg-[#F5F1E7] text-[#26352A]">
              {lbl}
            </option>
          ))}
        </select>
      </div>

      {/* Reports Grid with Before & After Preview */}
      {filteredReports.length === 0 ? (
        <Eco3DSurface tone="card" className="p-10 text-center text-xs text-[#73776C]">
          Tanlangan mezonlar bo‘yicha ekologik hisobotlar topilmadi.
        </Eco3DSurface>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {filteredReports.map(rep => {
            const st = getRegionalStatusLabel(rep.status);
            const beforeSrc = resolveMediaUrl(rep.imageUrl);
            const afterSrc = resolveMediaUrl(rep.resolvedImageUrl);
            return (
              <Eco3DSurface
                tone="card"
                interactiveTilt
                key={rep.id}
                className="flex flex-col justify-between"
              >
                <div>
                  {/* Before / After visual strip */}
                  <div className={`grid ${afterSrc ? 'grid-cols-2' : 'grid-cols-1'} h-40 bg-[#E8DCC5] relative`}>
                    <div className="relative overflow-hidden border-r border-[#8B6545]/20">
                      {beforeSrc ? (
                        <img src={beforeSrc} alt={rep.title} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[11px] text-[#73776C]">
                          Oldingi rasm yo‘q
                        </div>
                      )}
                      <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded bg-black/70 text-[10px] font-bold text-white">
                        Oldingi
                      </span>
                    </div>
                    {afterSrc && (
                      <div className="relative overflow-hidden">
                        <img src={afterSrc} alt={`${rep.title} natija`} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                        <span className="absolute bottom-1.5 right-1.5 px-2 py-0.5 rounded bg-[#3F7950]/90 text-[10px] font-bold text-[#F5F1E7]">
                          Keyingi
                        </span>
                      </div>
                    )}
                    {rep.isHazardous && (
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-rose-600 text-[10px] font-black text-white inline-flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        <span>XAVFLI</span>
                      </span>
                    )}
                  </div>

                  <div className="p-3.5 space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-bold">
                        <span className={`w-2 h-2 rounded-full ${st.dotCls}`} />
                        <span className={st.textCls}>{st.label}</span>
                      </span>
                      <span className="text-[11px] text-[#73776C] font-mono tabular-nums">
                        {new Date(rep.createdAt).toLocaleDateString('uz-UZ')}
                      </span>
                    </div>

                    <h4 className="text-sm font-extrabold text-[#26352A] line-clamp-1">
                      {rep.title}
                    </h4>

                    <div className="text-[11px] text-[#73776C] truncate flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#3F7950] shrink-0" />
                      <span>
                        {rep.district} · {rep.schoolName || 'Maktab ko‘rsatilmagan'}
                      </span>
                    </div>

                    <p className="text-[11px] text-[#73776C] line-clamp-2 leading-relaxed">
                      {rep.description}
                    </p>
                  </div>
                </div>

                <div className="p-3 pt-0 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openInspector(rep)}
                    className="flex-1 min-h-[44px] px-3 py-2 rounded-xl eco-btn-neon eco-pressable text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Ko‘rish &amp; Nazorat</span>
                  </button>
                  {!['resolved', 'RESOLVED'].includes(rep.status) && (
                    <button
                      type="button"
                      disabled={actionBusyId === rep.id}
                      onClick={() => runAction(rep.id, 'resolve', 'Viloyat koordinatori tomonidan yakunlandi')}
                      className="min-h-[44px] min-w-[44px] px-3 py-2 rounded-xl bg-[#EAF3EC] hover:bg-[#3F7950] hover:text-[#F5F1E7] border border-[#3F7950]/35 text-[#3F7950] text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50 eco-pressable transition-colors"
                      title="Hal qilindi deb belgilash"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </Eco3DSurface>
            );
          })}
        </div>
      )}

      {/* Inspection & Re-dispatch Modal */}
      {inspectReport && (
        <div className="fixed inset-0 z-50 bg-[#26352A]/55 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <Eco3DSurface tone="panel" className="w-full max-w-2xl p-5 space-y-4 shadow-2xl my-auto text-[#26352A]">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-0.5 min-w-0">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#3F7950]">
                  Ekologik Nazorat Tafsiloti · {inspectReport.district}
                </div>
                <h3 className="text-lg font-black text-[#26352A]">{inspectReport.title}</h3>
                <p className="text-xs text-[#73776C]">
                  {inspectReport.schoolName || 'Maktab ko‘rsatilmagan'} · Xabar beruvchi: {inspectReport.reporterName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectReport(null)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl eco-glass-subtle text-[#73776C] hover:text-[#26352A] cursor-pointer shrink-0"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {/* Side-by-side Before & After Photos */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <div className="text-[11px] font-bold text-[#73776C]">Oldingi holat (Muammo rasmi)</div>
                <div className="h-48 rounded-2xl overflow-hidden eco-photo-frame eco-well">
                  {inspectReport.imageUrl ? (
                    <img
                      src={resolveMediaUrl(inspectReport.imageUrl)}
                      alt="Oldingi holat"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-[#73776C]">
                      Rasm yuklanmagan
                    </div>
                  )}
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-[11px] font-bold text-[#3F7950]">Keyingi holat (Natija rasmi)</div>
                <div className="h-48 rounded-2xl overflow-hidden eco-photo-frame eco-well">
                  {inspectReport.resolvedImageUrl ? (
                    <img
                      src={resolveMediaUrl(inspectReport.resolvedImageUrl)}
                      alt="Keyingi holat"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-[#73776C] px-4 text-center">
                      Hozircha bartaraf etilgan keyingi rasm yuklanmagan
                    </div>
                  )}
                </div>
              </div>
            </div>

            <p className="text-xs text-[#26352A] leading-relaxed p-3 rounded-xl eco-well">
              {inspectReport.description}
            </p>

            {/* Status history */}
            {Array.isArray(inspectReport.statusHistory) && inspectReport.statusHistory.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold text-[#73776C] flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Ko‘rib chiqish tarixi</span>
                </div>
                <div className="space-y-1 max-h-28 overflow-y-auto pr-1 text-[11px]">
                  {inspectReport.statusHistory.map((ev, i) => (
                    <div
                      key={i}
                      className="px-2.5 py-1.5 rounded-lg eco-well flex items-center justify-between gap-2 text-[#26352A]"
                    >
                      <span className="truncate">
                        <b className="text-[#3F7950]">{ev.actorName}</b>: {ev.note || ev.status}
                      </span>
                      <span className="font-mono text-[10px] text-[#73776C] tabular-nums shrink-0">
                        {new Date(ev.timestamp).toLocaleDateString('uz-UZ')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Dispatch to district coordinator */}
            <div className="p-3.5 rounded-2xl eco-well border border-[#3F7950]/25 space-y-2.5 text-xs">
              <div className="font-extrabold text-[#26352A] flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-[#8B6545]" />
                <span>Tuman koordinatoriga qayta ishlash uchun yuborish yoki qaror qabul qilish</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <select
                  value={dispatchDistrict}
                  onChange={e => setDispatchDistrict(e.target.value)}
                  className="min-h-[44px] px-3 py-2 rounded-xl eco-glass-input outline-none"
                >
                  {districts.map(d => (
                    <option key={d.district} value={d.district} className="bg-[#F5F1E7] text-[#26352A]">
                      {d.district}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={dispatchNote}
                  onChange={e => setDispatchNote(e.target.value)}
                  placeholder="Ko‘rsatma yoki izoh yozing..."
                  className="sm:col-span-2 min-h-[44px] px-3 py-2 rounded-xl eco-glass-input outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  disabled={actionBusyId === inspectReport.id}
                  onClick={() => runAction(inspectReport.id, 'dispatch_to_district')}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl eco-btn-neon eco-pressable font-black inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Tuman koordinatoriga yuborish</span>
                </button>
                <button
                  type="button"
                  disabled={actionBusyId === inspectReport.id}
                  onClick={() => runAction(inspectReport.id, 'resolve')}
                  className="min-h-[44px] px-3 py-2 rounded-xl bg-[#EAF3EC] hover:bg-[#3F7950] hover:text-[#F5F1E7] border border-[#3F7950]/35 text-[#3F7950] font-bold cursor-pointer disabled:opacity-50 transition-colors"
                >
                  Hal qilindi
                </button>
                <button
                  type="button"
                  disabled={actionBusyId === inspectReport.id}
                  onClick={() => runAction(inspectReport.id, 'escalate')}
                  className="min-h-[44px] px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-700 font-bold cursor-pointer disabled:opacity-50"
                >
                  Ustuvor nazorat
                </button>
                <button
                  type="button"
                  disabled={actionBusyId === inspectReport.id}
                  onClick={() => runAction(inspectReport.id, 'reject')}
                  className="min-h-[44px] px-3 py-2 rounded-xl eco-glass-subtle hover:bg-[#E8DCC5] text-[#26352A] font-bold cursor-pointer disabled:opacity-50"
                >
                  Rad etish
                </button>
              </div>
            </div>
          </Eco3DSurface>
        </div>
      )}
    </div>
  );
};
