import React, { useMemo, useState } from 'react';
import {
  Building2,
  ShieldCheck,
  Users,
  GraduationCap,
  Search,
  Download,
  Plus,
  Edit3,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import {
  RegionalDistrictSummary,
  RosterAmbassadorEntry,
  RosterCaptainEntry,
  RosterStudentEntry,
  School,
} from '../../../types/eco';
import { UZBEKISTAN_DISTRICTS } from '../../../data/mockData';
import { ECO_PHOTOS } from '../../../utils/ecoPhotos';
import { Eco3DSurface } from '../../common/Eco3DPrimitives';

interface RegionalSchoolsStudentsSectionProps {
  region: string;
  districts: RegionalDistrictSummary[];
  schools: School[];
  captains: RosterCaptainEntry[];
  ambassadors: RosterAmbassadorEntry[];
  students: RosterStudentEntry[];
  globalSearchQuery: string;
  initialDistrictFilter?: string;
  onRegisterSchool: (data: {
    name: string;
    number: string;
    region: string;
    district: string;
    address?: string;
    ambassadorName: string;
    registeredStudentsCount: number;
  }) => void;
  onUpdateSchool: (
    schoolId: string,
    updates: {
      name?: string;
      number?: string;
      address?: string;
      status?: 'verified' | 'pending';
      ambassadorName?: string;
    }
  ) => Promise<{ success: boolean }>;
}

export const RegionalSchoolsStudentsSection: React.FC<RegionalSchoolsStudentsSectionProps> = ({
  region,
  districts,
  schools,
  captains,
  ambassadors,
  students,
  globalSearchQuery,
  initialDistrictFilter = 'all',
  onRegisterSchool,
  onUpdateSchool,
}) => {
  const [subTab, setSubTab] = useState<'schools' | 'leaders' | 'students'>('schools');
  const [search, setSearch] = useState('');
  const [districtFilter, setDistrictFilter] = useState<string>(initialDistrictFilter || 'all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'verified' | 'pending'>('all');
  const [sortBy, setSortBy] = useState<'coins' | 'trees' | 'students'>('coins');

  // Create/Edit school modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newNumber, setNewNumber] = useState('');
  const [newDistrict, setNewDistrict] = useState(
    districts[0]?.district || (UZBEKISTAN_DISTRICTS[region] || [])[0] || ''
  );
  const [newAddress, setNewAddress] = useState('');
  const [newAmbName, setNewAmbName] = useState('');
  const [editingSchool, setEditingSchool] = useState<School | null>(null);
  const [editStatus, setEditStatus] = useState<'verified' | 'pending'>('verified');
  const [editSaving, setEditSaving] = useState(false);

  const q = (search || globalSearchQuery).trim().toLowerCase();

  const districtNames = useMemo(() => {
    const set = new Set<string>(districts.map(d => d.district));
    for (const s of schools) if (s.district) set.add(s.district);
    return Array.from(set).sort();
  }, [districts, schools]);

  const filteredSchools = useMemo(() => {
    return schools
      .filter(s => {
        if (districtFilter !== 'all' && s.district?.toLowerCase() !== districtFilter.toLowerCase()) return false;
        if (statusFilter !== 'all') {
          const isVer = s.status === 'verified' || s.status === 'active';
          if (statusFilter === 'verified' && !isVer) return false;
          if (statusFilter === 'pending' && isVer) return false;
        }
        if (!q) return true;
        return (
          s.name.toLowerCase().includes(q) ||
          (s.number || '').toLowerCase().includes(q) ||
          (s.district || '').toLowerCase().includes(q) ||
          (s.ambassadorName || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'trees') return (b.treesPlanted || 0) - (a.treesPlanted || 0);
        if (sortBy === 'students') {
          return (b.registeredStudentsCount || b.studentsCount || 0) - (a.registeredStudentsCount || a.studentsCount || 0);
        }
        return (b.totalCoins || 0) - (a.totalCoins || 0);
      });
  }, [schools, districtFilter, statusFilter, sortBy, q]);

  const filteredCaptains = useMemo(() => {
    return captains.filter(c => {
      if (districtFilter !== 'all' && c.district?.toLowerCase() !== districtFilter.toLowerCase()) return false;
      if (!q) return true;
      return (
        c.fullName.toLowerCase().includes(q) ||
        (c.schoolName || '').toLowerCase().includes(q) ||
        (c.district || '').toLowerCase().includes(q)
      );
    });
  }, [captains, districtFilter, q]);

  const filteredAmbassadors = useMemo(() => {
    return ambassadors.filter(a => {
      if (districtFilter !== 'all' && a.district?.toLowerCase() !== districtFilter.toLowerCase()) return false;
      if (!q) return true;
      return (
        a.fullName.toLowerCase().includes(q) ||
        (a.schoolName || '').toLowerCase().includes(q) ||
        (a.district || '').toLowerCase().includes(q)
      );
    });
  }, [ambassadors, districtFilter, q]);

  const filteredStudents = useMemo(() => {
    return students.filter(st => {
      if (districtFilter !== 'all' && st.district?.toLowerCase() !== districtFilter.toLowerCase()) return false;
      if (!q) return true;
      return (
        st.fullName.toLowerCase().includes(q) ||
        (st.schoolName || '').toLowerCase().includes(q) ||
        (st.district || '').toLowerCase().includes(q)
      );
    });
  }, [students, districtFilter, q]);

  const exportCsv = () => {
    const rows =
      subTab === 'schools'
        ? [
            ['Maktab', 'Tuman', "O'quvchilar", 'Daraxtlar', 'EcoCoin', 'Holat'],
            ...filteredSchools.map(s => [
              s.name,
              s.district,
              String(s.registeredStudentsCount || s.studentsCount || 0),
              String(s.treesPlanted || 0),
              String(s.totalCoins || 0),
              s.status,
            ]),
          ]
        : [
            ["F.I.Sh.", 'Tuman', 'Maktab', 'Sinf', 'EcoCoin', 'Daraxtlar'],
            ...filteredStudents.map(st => [
              st.fullName,
              st.district,
              st.schoolName,
              st.grade || '',
              String(st.ecoCoins || 0),
              String(st.treesPlanted || 0),
            ]),
          ];
    const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ecohero-${region}-${subTab}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCreateSchool = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newDistrict) return;
    onRegisterSchool({
      name: newName.trim(),
      number: newNumber.trim() || '1',
      region,
      district: newDistrict,
      address: newAddress.trim(),
      ambassadorName: newAmbName.trim() || 'Tayinlanmagan',
      registeredStudentsCount: 0,
    });
    setNewName('');
    setNewNumber('');
    setNewAddress('');
    setNewAmbName('');
    setShowCreateModal(false);
  };

  const handleSaveSchoolEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSchool) return;
    setEditSaving(true);
    try {
      const res = await onUpdateSchool(editingSchool.id, {
        name: editingSchool.name,
        number: editingSchool.number,
        address: editingSchool.address,
        ambassadorName: editingSchool.ambassadorName,
        status: editStatus,
      });
      if (res.success) setEditingSchool(null);
    } finally {
      setEditSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Sub-tabs */}
      <Eco3DSurface tone="panel" className="flex flex-wrap items-center justify-between gap-2 p-1.5">
        <div className="flex flex-wrap gap-1.5 flex-1">
          {[
            { id: 'schools' as const, label: `Maktablar (${schools.length})`, icon: Building2 },
            {
              id: 'leaders' as const,
              label: `Sardorlar & Elchilar (${captains.length + ambassadors.length})`,
              icon: ShieldCheck,
            },
            { id: 'students' as const, label: `O‘quvchilar (${students.length})`, icon: GraduationCap },
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                subTab === tab.id
                  ? 'eco-btn-neon'
                  : 'text-emerald-100/80 hover:text-white hover:bg-emerald-500/10'
              }`}
            >
              <tab.icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={exportCsv}
            className="min-h-[44px] px-3 py-1.5 rounded-xl eco-glass-subtle text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#00F5A0]" />
            <span>CSV</span>
          </button>
          {subTab === 'schools' && (
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="min-h-[44px] px-3.5 py-1.5 rounded-xl eco-btn-neon text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Maktab qo‘shish</span>
            </button>
          )}
        </div>
      </Eco3DSurface>

      {/* Filter Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        <div className="relative sm:col-span-2 lg:col-span-2">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-200/60" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Maktab, o‘quvchi, sardor yoki tuman nomi..."
            className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl eco-glass-input text-xs outline-none"
          />
        </div>
        <select
          value={districtFilter}
          onChange={e => setDistrictFilter(e.target.value)}
          className="min-h-[44px] px-3.5 py-2 rounded-xl eco-glass-input text-xs font-semibold outline-none"
        >
          <option value="all" className="bg-[#041B12] text-white">Barcha tumanlar</option>
          {districtNames.map(d => (
            <option key={d} value={d} className="bg-[#041B12] text-white">
              {d}
            </option>
          ))}
        </select>
        {subTab === 'schools' ? (
          <div className="flex gap-2">
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value as any)}
              className="flex-1 min-h-[44px] px-3 py-2 rounded-xl eco-glass-input text-xs font-semibold outline-none"
            >
              <option value="all" className="bg-[#041B12] text-white">Barcha holatlar</option>
              <option value="verified" className="bg-[#041B12] text-white">Tasdiqlangan</option>
              <option value="pending" className="bg-[#041B12] text-white">Kutilmoqda</option>
            </select>
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as any)}
              className="flex-1 min-h-[44px] px-3 py-2 rounded-xl eco-glass-input text-xs font-semibold outline-none"
            >
              <option value="coins" className="bg-[#041B12] text-white">EcoCoin</option>
              <option value="trees" className="bg-[#041B12] text-white">Daraxtlar</option>
              <option value="students" className="bg-[#041B12] text-white">O‘quvchilar</option>
            </select>
          </div>
        ) : null}
      </div>

      {/* Schools Tab */}
      {subTab === 'schools' && (
        <Eco3DSurface tone="card" className="p-4 sm:p-5">
          {filteredSchools.length === 0 ? (
            <p className="py-10 text-center text-xs text-emerald-100/60">Tanlangan filtr bo‘yicha maktablar topilmadi.</p>
          ) : (
            <>
              <div className="md:hidden space-y-2.5">
                {filteredSchools.map((s, idx) => (
                  <div
                    key={s.id}
                    className="p-3.5 rounded-2xl eco-well space-y-2 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-bold text-white truncate">
                          <span className="font-mono text-emerald-100/55 mr-1.5 tabular-nums">#{idx + 1}</span>
                          {s.name}
                        </div>
                        <div className="text-[11px] text-emerald-100/65 truncate">
                          {s.district} · Elchi: {s.ambassadorName || 'Tayinlanmagan'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingSchool({ ...s });
                          setEditStatus(s.status === 'pending' ? 'pending' : 'verified');
                        }}
                        className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-emerald-100/70 hover:text-[#00F5A0] cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-mono tabular-nums pt-1 border-t border-emerald-500/15 text-emerald-100/80">
                      <span>{s.registeredStudentsCount || s.studentsCount || 0} o‘quvchi</span>
                      <span className="text-[#00F5A0]">{s.treesPlanted || 0} daraxt</span>
                      <span className="font-black text-amber-400">{(s.totalCoins || 0).toLocaleString()} ECO</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-xs text-emerald-100/85">
                  <thead className="sticky top-0 bg-[#042417]/88 backdrop-blur-xl border-b border-emerald-500/20 text-emerald-100/75 text-[10px] font-black uppercase">
                    <tr>
                      <th className="py-3 px-3">#</th>
                      <th className="py-3 px-3">Maktab</th>
                      <th className="py-3 px-3">Tuman</th>
                      <th className="py-3 px-3">Mas&apos;ul / Elchi</th>
                      <th className="py-3 px-3 text-right">O‘quvchilar</th>
                      <th className="py-3 px-3 text-right">Daraxt</th>
                      <th className="py-3 px-3 text-right">EcoCoin</th>
                      <th className="py-3 px-3 text-right">Amal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-emerald-500/15">
                    {filteredSchools.map((s, idx) => (
                      <tr key={s.id} className="hover:bg-emerald-500/5">
                        <td className="py-3 px-3 font-mono tabular-nums text-emerald-100/60">#{idx + 1}</td>
                        <td className="py-3 px-3 font-bold text-white">
                          {s.name}
                          <div className="text-[11px] font-normal text-emerald-100/60">
                            {s.status === 'verified' || s.status === 'active' ? 'Tasdiqlangan' : 'Kutilmoqda'}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-emerald-100/70">{s.district}</td>
                        <td className="py-3 px-3 text-emerald-100/70">{s.ambassadorName || 'Tayinlanmagan'}</td>
                        <td className="py-3 px-3 text-right font-mono tabular-nums">
                          {s.registeredStudentsCount || s.studentsCount || 0}
                        </td>
                        <td className="py-3 px-3 text-right font-mono tabular-nums text-[#00F5A0]">
                          {s.treesPlanted || 0}
                        </td>
                        <td className="py-3 px-3 text-right font-mono tabular-nums font-bold text-amber-400">
                          {(s.totalCoins || 0).toLocaleString()} ECO
                        </td>
                        <td className="py-3 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingSchool({ ...s });
                              setEditStatus(s.status === 'pending' ? 'pending' : 'verified');
                            }}
                            className="px-3 py-1.5 min-h-[36px] rounded-lg eco-glass-subtle hover:text-[#00F5A0] font-bold text-[11px] cursor-pointer"
                          >
                            Tahrirlash
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </Eco3DSurface>
      )}

      {/* Captains & Ambassadors Tab */}
      {subTab === 'leaders' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Eco3DSurface tone="card" className="p-4 sm:p-5 space-y-3">
            <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#00F5A0]" />
              <span>Maktab Sardorlari ({filteredCaptains.length})</span>
            </h3>
            {filteredCaptains.length === 0 ? (
              <p className="py-8 text-center text-xs text-emerald-100/60">Maktab sardorlari topilmadi.</p>
            ) : (
              <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                {filteredCaptains.map(c => (
                  <div
                    key={c.uid}
                    className="p-3 rounded-xl eco-well flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={c.avatarUrl || ECO_PHOTOS.defaultAvatar}
                        alt={c.fullName}
                        referrerPolicy="no-referrer"
                        className="w-9 h-9 rounded-full object-cover border border-emerald-500/30 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="font-bold text-white truncate">{c.fullName}</div>
                        <div className="text-[11px] text-emerald-100/65 truncate">
                          {c.district} · {c.schoolName}
                        </div>
                      </div>
                    </div>
                    <div className="text-right font-mono tabular-nums shrink-0">
                      <div className="font-black text-amber-400">{c.ecoCoins.toLocaleString()} ECO</div>
                      <div className="text-[10px] text-emerald-100/60">{c.studentsCount} o‘quvchi</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Eco3DSurface>

          <Eco3DSurface tone="card" className="p-4 sm:p-5 space-y-3">
            <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-sky-400" />
              <span>Eco Elchilar ({filteredAmbassadors.length})</span>
            </h3>
            {filteredAmbassadors.length === 0 ? (
              <p className="py-8 text-center text-xs text-emerald-100/60">Eco Elchilar topilmadi.</p>
            ) : (
              <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                {filteredAmbassadors.map(a => (
                  <div
                    key={a.id}
                    className="p-3 rounded-xl eco-well flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={a.avatarUrl || ECO_PHOTOS.defaultAvatar}
                        alt={a.fullName}
                        referrerPolicy="no-referrer"
                        className="w-9 h-9 rounded-full object-cover border border-sky-500/30 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="font-bold text-white truncate">{a.fullName}</div>
                        <div className="text-[11px] text-emerald-100/65 truncate">
                          {a.district} · {a.schoolName}
                        </div>
                      </div>
                    </div>
                    <div className="text-right font-mono tabular-nums shrink-0">
                      <div className="font-black text-[#00F5A0]">{a.ecoCoins.toLocaleString()} ECO</div>
                      <div className="text-[10px] text-emerald-100/60">
                        {a.verifiedActivitiesCount} faoliyat · {a.tasksCompletedCount} vazifa
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Eco3DSurface>
        </div>
      )}

      {/* Students Activity Tab */}
      {subTab === 'students' && (
        <Eco3DSurface tone="card" className="p-4 sm:p-5 space-y-3">
          <h3 className="text-sm font-extrabold text-white">
            Viloyatdagi faol o‘quvchilar ({filteredStudents.length})
          </h3>
          {filteredStudents.length === 0 ? (
            <p className="py-10 text-center text-xs text-emerald-100/60">O‘quvchilar ma’lumoti topilmadi.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5">
              {filteredStudents.slice(0, 60).map((st, idx) => (
                <div
                  key={st.uid}
                  className="p-3 rounded-xl eco-well flex items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-mono text-[11px] text-emerald-100/55 tabular-nums">#{idx + 1}</span>
                    <img
                      src={st.avatarUrl || ECO_PHOTOS.defaultAvatar}
                      alt={st.fullName}
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 rounded-full object-cover border border-emerald-500/30 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="font-bold text-white truncate">{st.fullName}</div>
                      <div className="text-[11px] text-emerald-100/65 truncate">
                        {st.district} · {st.schoolName} {st.grade ? `(${st.grade})` : ''}
                      </div>
                    </div>
                  </div>
                  <div className="text-right font-mono tabular-nums shrink-0">
                    <div className="font-black text-amber-400">{st.ecoCoins.toLocaleString()} ECO</div>
                    <div className="text-[10px] text-[#00F5A0]">
                      {st.treesPlanted} daraxt · {st.reportsCount} xabar
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Eco3DSurface>
      )}

      {/* Create School Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateSchool}
            className="w-full max-w-md p-5 rounded-3xl eco-glass-panel space-y-3.5 text-xs shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-white">Viloyatga Maktab Qo‘shish</h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-emerald-100/70 hover:bg-emerald-500/15 cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label className="font-semibold text-emerald-100/75">Tuman / Shahar *</label>
              <select
                value={newDistrict}
                onChange={e => setNewDistrict(e.target.value)}
                className="w-full mt-1 min-h-[44px] px-3 py-2 rounded-xl eco-glass-input outline-none"
              >
                {districtNames.map(d => (
                  <option key={d} value={d} className="bg-[#041B12] text-white">
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <label className="font-semibold text-emerald-100/75">Maktab nomi *</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  placeholder="Masalan: 17-sonli umumta'lim maktabi"
                  className="w-full mt-1 min-h-[44px] px-3 py-2 rounded-xl eco-glass-input outline-none"
                />
              </div>
              <div>
                <label className="font-semibold text-emerald-100/75">Raqami</label>
                <input
                  type="text"
                  value={newNumber}
                  onChange={e => setNewNumber(e.target.value)}
                  placeholder="17"
                  className="w-full mt-1 min-h-[44px] px-3 py-2 rounded-xl eco-glass-input outline-none"
                />
              </div>
            </div>
            <div>
              <label className="font-semibold text-emerald-100/75">Manzil</label>
              <input
                type="text"
                value={newAddress}
                onChange={e => setNewAddress(e.target.value)}
                placeholder="Ko‘cha, mahalla nomi"
                className="w-full mt-1 min-h-[44px] px-3 py-2 rounded-xl eco-glass-input outline-none"
              />
            </div>
            <div>
              <label className="font-semibold text-emerald-100/75">Mas&apos;ul Eco Elchi (ixtiyoriy)</label>
              <input
                type="text"
                value={newAmbName}
                onChange={e => setNewAmbName(e.target.value)}
                placeholder="F.I.Sh."
                className="w-full mt-1 min-h-[44px] px-3 py-2 rounded-xl eco-glass-input outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full min-h-[44px] rounded-xl eco-btn-neon cursor-pointer"
            >
              Maktabni ro‘yxatdan o‘tkazish
            </button>
          </form>
        </div>
      )}

      {/* Edit School Modal */}
      {editingSchool && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveSchoolEdit}
            className="w-full max-w-md p-5 rounded-3xl eco-glass-panel space-y-3.5 text-xs shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-white">Maktab Ma&apos;lumotini Tahrirlash</h3>
              <button
                type="button"
                onClick={() => setEditingSchool(null)}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-emerald-100/70 hover:bg-emerald-500/15 cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label className="font-semibold text-emerald-100/75">Maktab nomi</label>
              <input
                type="text"
                required
                value={editingSchool.name}
                onChange={e => setEditingSchool({ ...editingSchool, name: e.target.value })}
                className="w-full mt-1 min-h-[44px] px-3 py-2 rounded-xl eco-glass-input outline-none"
              />
            </div>
            <div>
              <label className="font-semibold text-emerald-100/75">Mas&apos;ul Eco Elchi</label>
              <input
                type="text"
                value={editingSchool.ambassadorName || ''}
                onChange={e => setEditingSchool({ ...editingSchool, ambassadorName: e.target.value })}
                className="w-full mt-1 min-h-[44px] px-3 py-2 rounded-xl eco-glass-input outline-none"
              />
            </div>
            <div>
              <label className="font-semibold text-emerald-100/75">Holati</label>
              <select
                value={editStatus}
                onChange={e => setEditStatus(e.target.value as 'verified' | 'pending')}
                className="w-full mt-1 min-h-[44px] px-3 py-2 rounded-xl eco-glass-input outline-none"
              >
                <option value="verified" className="bg-[#041B12] text-white">Tasdiqlangan (Faol)</option>
                <option value="pending" className="bg-[#041B12] text-white">Tekshiruvda</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={editSaving}
              className="w-full min-h-[44px] rounded-xl eco-btn-neon cursor-pointer disabled:opacity-60 inline-flex items-center justify-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{editSaving ? 'Saqlanmoqda...' : 'O‘zgarishlarni saqlash'}</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
