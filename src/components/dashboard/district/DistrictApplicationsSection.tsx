import React, { useMemo, useState } from 'react';
import { Inbox, Search, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import { RegistrationApplication } from '../../../types/eco';
import { useEco } from '../../../context/EcoContext';
import { ROLE_LABELS_UZ } from './districtTypes';
import { Eco3DSurface, EcoSectionHeader } from '../../common/Eco3DPrimitives';

interface DistrictApplicationsSectionProps {
  applications: RegistrationApplication[];
  globalSearchQuery?: string;
  onRefresh: () => Promise<void>;
}

export const DistrictApplicationsSection: React.FC<DistrictApplicationsSectionProps> = ({
  applications,
  globalSearchQuery = '',
  onRefresh,
}) => {
  const { reviewApplication } = useEco();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'queue' | 'approved' | 'rejected' | 'all'>('queue');
  const [roleFilter, setRoleFilter] = useState<'all' | 'school_admin' | 'ambassador'>('all');
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  const effectiveQuery = (search || globalSearchQuery).trim().toLowerCase();

  const filtered = useMemo(() => {
    return applications
      .filter(a => {
        if (roleFilter !== 'all' && a.requestedRole !== roleFilter) return false;
        if (statusFilter === 'queue' && !['pending', 'needs_info'].includes(a.status)) return false;
        if (statusFilter === 'approved' && a.status !== 'approved') return false;
        if (statusFilter === 'rejected' && a.status !== 'rejected') return false;
        if (!effectiveQuery) return true;
        return `${a.fullName} ${a.officialSchoolName} ${a.contactInfo} ${a.verificationDetails}`
          .toLowerCase()
          .includes(effectiveQuery);
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [applications, roleFilter, statusFilter, effectiveQuery]);

  const queueCount = applications.filter(a => ['pending', 'needs_info'].includes(a.status)).length;

  const handleReview = async (id: string, action: 'approve' | 'reject' | 'request_info') => {
    setBusyId(id);
    try {
      const res = await reviewApplication(id, action, reviewNotes[id]?.trim() || undefined);
      if (res.success) {
        await onRefresh();
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      <Eco3DSurface tone="panel" className="p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <EcoSectionHeader
            eyebrow="Kadrlar tanlovi"
            title={`Arizalar va tasdiqlash (${filtered.length})`}
            icon={Inbox}
          />
          {queueCount > 0 && (
            <span className="px-3 py-1.5 rounded-xl bg-[#FAF3E3] border border-[#D6A83E]/45 text-[#8B6545] text-xs font-black tabular-nums self-start sm:self-center">
              {queueCount} ta navbatda
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-[#73776C] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Nomzod ismi yoki maktab..."
              className="w-full pl-9 pr-3 py-2 min-h-[44px] rounded-xl eco-glass-input text-xs outline-none"
            />
          </div>
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value as any)}
            className="px-3 py-2 min-h-[44px] rounded-xl eco-glass-input text-xs font-bold outline-none"
          >
            <option value="queue" className="bg-[#F5F1E7] text-[#26352A]">Kutilayotganlar ({queueCount})</option>
            <option value="approved" className="bg-[#F5F1E7] text-[#26352A]">Tasdiqlanganlar</option>
            <option value="rejected" className="bg-[#F5F1E7] text-[#26352A]">Rad etilganlar</option>
            <option value="all" className="bg-[#F5F1E7] text-[#26352A]">Barchasi</option>
          </select>
          <select
            value={roleFilter}
            onChange={e => setRoleFilter(e.target.value as any)}
            className="px-3 py-2 min-h-[44px] rounded-xl eco-glass-input text-xs font-bold outline-none"
          >
            <option value="all" className="bg-[#F5F1E7] text-[#26352A]">Lavozim: Barchasi</option>
            <option value="school_admin" className="bg-[#F5F1E7] text-[#26352A]">Maktab sardori</option>
            <option value="ambassador" className="bg-[#F5F1E7] text-[#26352A]">Eco Elchi</option>
          </select>
        </div>
      </Eco3DSurface>

      {filtered.length === 0 ? (
        <Eco3DSurface tone="card" className="p-10 text-center text-xs text-[#73776C]">
          Tanlangan filtr bo‘yicha arizalar topilmadi.
        </Eco3DSurface>
      ) : (
        <div className="space-y-3">
          {filtered.map(app => {
            const isQueue = ['pending', 'needs_info'].includes(app.status);
            return (
              <Eco3DSurface
                key={app.id}
                tone="card"
                className="p-4 space-y-3 text-xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-black text-[#26352A]">{app.fullName}</span>
                      <span className="px-2 py-0.5 rounded-md bg-[#E6F4F1] border border-[#54AFA0]/40 text-[#2C6B60] text-[10px] font-bold">
                        {ROLE_LABELS_UZ[app.requestedRole] || app.requestedRoleName}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md border text-[10px] font-bold ${
                          app.status === 'approved'
                            ? 'bg-[#EAF3EC] border-[#3F7950]/35 text-[#3F7950]'
                            : app.status === 'rejected'
                            ? 'bg-rose-50 border-rose-300 text-rose-700'
                            : 'bg-[#FAF3E3] border-[#D6A83E]/45 text-[#8B6545]'
                        }`}
                      >
                        {app.status === 'approved'
                          ? 'Tasdiqlangan'
                          : app.status === 'rejected'
                          ? 'Rad etilgan'
                          : app.status === 'needs_info'
                          ? "Ma'lumot so'ralgan"
                          : 'Kutilmoqda'}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#73776C]">
                      {app.officialSchoolName} · Aloqa: {app.contactInfo} ·{' '}
                      {new Date(app.createdAt).toLocaleDateString('uz-UZ')}
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-xl eco-well text-[#26352A] leading-relaxed">
                  {app.verificationDetails}
                </div>

                {app.adminNote && !isQueue && (
                  <div className="text-[11px] text-[#8B6545] font-semibold">Izoh: {app.adminNote}</div>
                )}

                {isQueue && (
                  <div className="flex flex-col sm:flex-row gap-2 pt-1">
                    <input
                      type="text"
                      value={reviewNotes[app.id] || ''}
                      onChange={e => setReviewNotes(prev => ({ ...prev, [app.id]: e.target.value }))}
                      placeholder="Izoh (ixtiyoriy, rad etishda tavsiya etiladi)..."
                      className="flex-1 px-3 py-2 min-h-[44px] rounded-xl eco-glass-input outline-none"
                    />
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={busyId === app.id}
                        onClick={() => handleReview(app.id, 'approve')}
                        className="px-4 py-2 min-h-[44px] eco-btn-neon rounded-xl flex items-center gap-1 cursor-pointer disabled:opacity-50"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Tasdiqlash</span>
                      </button>
                      <button
                        type="button"
                        disabled={busyId === app.id}
                        onClick={() => handleReview(app.id, 'request_info')}
                        className="px-3.5 py-2 min-h-[44px] bg-[#FAF3E3] text-[#8B6545] border border-[#D6A83E]/45 rounded-xl font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                      >
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>Aniqlashtirish</span>
                      </button>
                      <button
                        type="button"
                        disabled={busyId === app.id}
                        onClick={() => handleReview(app.id, 'reject')}
                        className="px-3.5 py-2 min-h-[44px] bg-rose-50 text-rose-700 border border-rose-300 rounded-xl font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Rad etish</span>
                      </button>
                    </div>
                  </div>
                )}
              </Eco3DSurface>
            );
          })}
        </div>
      )}
    </div>
  );
};
