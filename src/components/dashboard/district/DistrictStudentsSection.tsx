import React, { useMemo, useState } from 'react';
import { Search, GraduationCap, Edit2, X, CheckCircle2, Coins, FileText, Trees } from 'lucide-react';
import { RosterStudentEntry, School } from '../../../types/eco';
import { useEco } from '../../../context/EcoContext';
import { AnimatedMetricNumber, Eco3DSurface, EcoSectionHeader } from '../../common/Eco3DPrimitives';

interface DistrictStudentsSectionProps {
  students: RosterStudentEntry[];
  schools: School[];
  globalSearchQuery?: string;
  onRefresh: () => Promise<void>;
}

export const DistrictStudentsSection: React.FC<DistrictStudentsSectionProps> = ({
  students,
  schools,
  globalSearchQuery = '',
  onRefresh,
}) => {
  const { updateDistrictStudent } = useEco();

  const [search, setSearch] = useState('');
  const [schoolFilter, setSchoolFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'coins' | 'reports' | 'trees' | 'name'>('coins');

  const [editingStudent, setEditingStudent] = useState<RosterStudentEntry | null>(null);
  const [editSchoolId, setEditSchoolId] = useState('');
  const [editGrade, setEditGrade] = useState('');
  const [saving, setSaving] = useState(false);

  const effectiveQuery = (search || globalSearchQuery).trim().toLowerCase();

  const filtered = useMemo(() => {
    const list = students.filter(st => {
      if (schoolFilter !== 'all' && st.schoolId !== schoolFilter && st.schoolName !== schoolFilter) return false;
      if (!effectiveQuery) return true;
      return `${st.fullName} ${st.schoolName} ${st.grade || ''} ${st.telegramUsername || ''}`
        .toLowerCase()
        .includes(effectiveQuery);
    });
    return [...list].sort((a, b) => {
      if (sortBy === 'reports') return (b.reportsCount || 0) - (a.reportsCount || 0);
      if (sortBy === 'trees') return (b.treesPlanted || 0) - (a.treesPlanted || 0);
      if (sortBy === 'name') return a.fullName.localeCompare(b.fullName);
      return (b.ecoCoins || 0) - (a.ecoCoins || 0);
    });
  }, [students, schoolFilter, effectiveQuery, sortBy]);

  const totalCoins = useMemo(
    () => filtered.reduce((sum, s) => sum + (s.ecoCoins || 0), 0),
    [filtered]
  );

  const openEdit = (st: RosterStudentEntry) => {
    setEditingStudent(st);
    setEditSchoolId(st.schoolId || schools[0]?.id || '');
    setEditGrade(st.grade || '9-A');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;
    setSaving(true);
    try {
      const res = await updateDistrictStudent(editingStudent.uid, {
        schoolId: editSchoolId || undefined,
        grade: editGrade.trim() || undefined,
      });
      if (res.success) {
        setEditingStudent(null);
        await onRefresh();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <Eco3DSurface tone="panel" className="p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <EcoSectionHeader
            eyebrow="Kadrlar va o‘quvchilar"
            title={`Tuman o‘quvchilari (${filtered.length})`}
            icon={GraduationCap}
          />
          <div className="px-3.5 py-2 rounded-xl eco-well border border-emerald-500/30 text-xs font-black text-[#00F5A0] font-mono tabular-nums self-start sm:self-center">
            Jami balans: <AnimatedMetricNumber value={totalCoins} /> ECO
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-emerald-300/70 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Ism, sinf yoki @username..."
              className="w-full pl-9 pr-3 py-2 min-h-[44px] rounded-xl eco-glass-input text-xs outline-none"
            />
          </div>

          <select
            value={schoolFilter}
            onChange={e => setSchoolFilter(e.target.value)}
            className="px-3 py-2 min-h-[44px] rounded-xl eco-glass-input text-xs font-bold outline-none"
          >
            <option value="all" className="bg-[#041B12] text-white">Maktab: Barchasi ({schools.length})</option>
            {schools.map(sc => (
              <option key={sc.id} value={sc.id} className="bg-[#041B12] text-white">
                {sc.name}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value as any)}
            className="px-3 py-2 min-h-[44px] rounded-xl eco-glass-input text-xs font-bold outline-none"
          >
            <option value="coins" className="bg-[#041B12] text-white">Saralash: EcoCoin</option>
            <option value="reports" className="bg-[#041B12] text-white">Hisobotlar soni</option>
            <option value="trees" className="bg-[#041B12] text-white">Ekilgan daraxtlar</option>
            <option value="name" className="bg-[#041B12] text-white">Ism (A–Z)</option>
          </select>
        </div>
      </Eco3DSurface>

      {filtered.length === 0 ? (
        <Eco3DSurface tone="card" className="p-10 text-center text-xs text-emerald-100/60">
          O‘quvchilar topilmadi.
        </Eco3DSurface>
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="md:hidden space-y-2.5">
            {filtered.map((st, idx) => (
              <Eco3DSurface
                key={st.uid}
                tone="card"
                className="p-3.5 space-y-2.5 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-black text-white flex items-center gap-1.5">
                      <span className="font-mono text-emerald-500">#{idx + 1}</span>
                      <span className="truncate">{st.fullName}</span>
                    </div>
                    <div className="text-[11px] text-emerald-100/65 truncate">
                      {st.schoolName} · {st.grade || '—'}
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-lg bg-emerald-500/15 text-[#00F5A0] font-mono font-black tabular-nums shrink-0">
                    {st.ecoCoins.toLocaleString()} ECO
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-emerald-100/70 pt-2 border-t border-emerald-500/15">
                  <div className="flex items-center gap-3 font-mono tabular-nums">
                    <span className="flex items-center gap-1">
                      <FileText className="w-3 h-3 text-sky-300" /> {st.reportsCount}
                    </span>
                    <span className="flex items-center gap-1">
                      <Trees className="w-3 h-3 text-[#00F5A0]" /> {st.treesPlanted}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => openEdit(st)}
                    className="px-3 py-1.5 min-h-[40px] rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-[#00F5A0] font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Edit2 className="w-3 h-3" /> Tahrirlash
                  </button>
                </div>
              </Eco3DSurface>
            ))}
          </div>

          {/* Desktop Table */}
          <Eco3DSurface tone="card" className="hidden md:block overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#042417]/88 backdrop-blur-xl text-[10px] font-black uppercase text-emerald-100/75 border-b border-emerald-500/20">
                  <tr>
                    <th className="px-4 py-3">#</th>
                    <th className="px-4 py-3">O‘quvchi</th>
                    <th className="px-4 py-3">Maktab / Sinf</th>
                    <th className="px-4 py-3 text-right">Hisobot</th>
                    <th className="px-4 py-3 text-right">Daraxt</th>
                    <th className="px-4 py-3 text-right">EcoCoin</th>
                    <th className="px-4 py-3 text-right">Amal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-500/15">
                  {filtered.map((st, idx) => (
                    <tr key={st.uid} className="hover:bg-emerald-500/10">
                      <td className="px-4 py-3 font-mono text-emerald-100/60 tabular-nums">{idx + 1}</td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-white flex items-center gap-1.5">
                          <GraduationCap className="w-3.5 h-3.5 text-[#00F5A0] shrink-0" />
                          <span>{st.fullName}</span>
                        </div>
                        <div className="text-[11px] text-emerald-100/60">
                          {st.telegramUsername ? `@${st.telegramUsername.replace(/^@/, '')}` : st.badge}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-white">{st.schoolName}</div>
                        <div className="text-[11px] text-emerald-100/60">Sinf: {st.grade || '—'}</div>
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums">{st.reportsCount}</td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums">{st.treesPlanted}</td>
                      <td className="px-4 py-3 text-right font-mono font-black text-[#00F5A0] tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Coins className="w-3 h-3 text-amber-300" />
                          {st.ecoCoins.toLocaleString()}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => openEdit(st)}
                          className="px-3 py-1.5 min-h-[34px] rounded-lg bg-emerald-500/15 text-[#00F5A0] hover:bg-[#00F5A0] hover:text-[#04110B] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <Edit2 className="w-3 h-3" />
                          <span>Tahrirlash</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Eco3DSurface>
        </>
      )}

      {/* Edit Student Modal */}
      {editingStudent && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl eco-glass-panel p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-black text-white">{editingStudent.fullName}</h3>
                <p className="text-xs text-emerald-100/70">Maktab va sinf ma&apos;lumotini tahrirlash</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingStudent(null)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl eco-glass-subtle text-emerald-100/75 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-emerald-100/80 mb-1">Maktab</label>
                <select
                  value={editSchoolId}
                  onChange={e => setEditSchoolId(e.target.value)}
                  className="w-full px-3 py-2.5 min-h-[44px] rounded-xl eco-glass-input font-bold outline-none"
                >
                  {schools.map(s => (
                    <option key={s.id} value={s.id} className="bg-[#041B12] text-white">
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-emerald-100/80 mb-1">Sinf</label>
                <input
                  type="text"
                  value={editGrade}
                  onChange={e => setEditGrade(e.target.value)}
                  placeholder="9-A"
                  className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl eco-glass-input outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="w-full py-3 min-h-[44px] eco-btn-neon rounded-xl font-black cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{saving ? 'Saqlanmoqda...' : 'Saqlash'}</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
