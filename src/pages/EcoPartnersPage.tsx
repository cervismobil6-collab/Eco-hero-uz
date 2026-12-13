import React, { useState } from 'react';
import {
  Globe,
  ShieldCheck,
  Building2,
  HeartHandshake,
  CheckCircle2,
  ExternalLink,
  Send,
  Sparkles,
  TreePine,
  Coins,
  Package,
  Clock,
  Check,
  AlertCircle,
  Phone,
  Mail,
  User,
  MapPin,
  Search,
  Filter,
  ArrowRight,
  TrendingUp,
  Zap,
  X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useEco } from '../context/EcoContext';
import { EcoPartner } from '../types/eco';
import { AnimatedMetricNumber, Eco3DSurface, EcoMetaLine } from '../components/common/Eco3DPrimitives';
import { ECO_PHOTOS } from '../utils/ecoPhotos';

export const EcoPartnersPage: React.FC = () => {
  const {
    user,
    partners,
    sponsorshipProjects,
    sponsorshipProposals,
    submitSponsorshipProposal,
    triggerConfetti,
    triggerHaptic,
  } = useEco();

  const [activeTab, setActiveTab] = useState<'partners' | 'projects' | 'apply' | 'my_proposals'>('partners');
  const [partnerCategory, setPartnerCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPartnerDetail, setSelectedPartnerDetail] = useState<EcoPartner | null>(null);

  // Proposal form state
  const [companyName, setCompanyName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [sponsorshipType, setSponsorshipType] = useState<'funds' | 'products' | 'events' | 'mixed'>('products');
  const [fundingAmountUZS, setFundingAmountUZS] = useState('');
  const [productDescription, setProductDescription] = useState('');
  const [targetSchoolsOrRegions, setTargetSchoolsOrRegions] = useState('Barcha hududlar');
  const [proposalDetails, setProposalDetails] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const categories = [
    { id: 'all', label: 'Barcha' },
    { id: 'Davlat organi', label: 'Davlat' },
    { id: 'Ta\'lim', label: 'Ta\'lim' },
    { id: 'Yoshlar tashkiloti', label: 'Yoshlar' },
    { id: 'Xususiy sektor', label: 'Biznes' },
    { id: 'Yashil texnologiyalar', label: 'Eko-Tech' },
  ];

  const filteredPartners = partners.filter(p => {
    const matchesCategory = partnerCategory === 'all' || p.category === partnerCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         p.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleSubmitProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    triggerHaptic('medium');
    
    const success = await submitSponsorshipProposal({
      companyName,
      contactPerson: contactPerson || user.fullName,
      contactEmail: contactEmail || user.email,
      contactPhone,
      sponsorshipType,
      fundingAmountUZS: fundingAmountUZS ? Number(fundingAmountUZS) : undefined,
      productDescription,
      targetSchoolsOrRegions,
      proposalDetails,
    });

    setIsSubmitting(false);
    if (success) {
      setSubmitSuccess(true);
      triggerConfetti();
      triggerHaptic('success');
    }
  };

  return (
    <div className="pb-24 text-white">
      <div className="max-w-7xl mx-auto px-3 sm:px-5 pt-3 sm:pt-4 space-y-3.5">
        {/* 3D Partners Hero */}
        <Eco3DSurface variant="vivid" className="relative overflow-hidden rounded-2xl p-3 sm:p-4">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-start gap-3 max-w-2xl">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl eco-photo-frame shrink-0">
                <img
                  src={ECO_PHOTOS.samarkandSchool}
                  alt="Eco Hamkorlar"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-0.5 min-w-0">
                <EcoMetaLine items={["Hamkorlik Tarmog'i", `${partners.length} tasdiqlangan hamkor`, 'Homiylik ekotizimi']} className="text-[#00F5A0]" />
                <h1 className="font-display text-lg sm:text-2xl font-black tracking-tight leading-tight text-white">
                  Eco <span className="text-[#00F5A0]">Hamkorlar</span> va Homiylar
                </h1>
                <p className="text-[11px] sm:text-xs text-emerald-100/75 font-medium leading-snug">
                  O&apos;zbekiston yoshlarining ekologik tashabbuslarini qo&apos;llab-quvvatlovchi davlat idoralari va korporativ homiylar ekotizimi.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <div className="flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] eco-well rounded-xl">
                <Building2 className="w-3.5 h-3.5 text-[#00F5A0]" />
                <span className="text-xs font-black text-white tabular-nums">
                  <AnimatedMetricNumber value={partners.length} /> Tasdiqlangan Hamkor
                </span>
              </div>
              <button
                onClick={() => setActiveTab('apply')}
                className="px-4 py-2 eco-btn-neon rounded-xl text-xs uppercase tracking-wider min-h-[38px] cursor-pointer"
              >
                Homiy Bo&apos;lish
              </button>
            </div>
          </div>
        </Eco3DSurface>

        {/* Compact Navigation & Search Bar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5 p-2.5 eco-glass-card rounded-xl">
          <div className="flex items-center gap-1 p-1 eco-glass-subtle rounded-lg overflow-x-auto scrollbar-hide">
            {[
              { id: 'partners', label: 'Hamkorlar' },
              { id: 'projects', label: 'Loyihalar' },
              { id: 'apply', label: 'Ariza Berish' },
              { id: 'my_proposals', label: 'Mening Arizalarim' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-black uppercase tracking-wider transition-all whitespace-nowrap min-h-[34px] cursor-pointer ${
                  activeTab === tab.id
                    ? 'eco-btn-neon'
                    : 'text-emerald-100/75 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="md:w-64 relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-emerald-300/70 group-focus-within:text-[#00F5A0] transition-colors" />
            <input
              type="text"
              placeholder="Hamkorlarni qidirish..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 eco-glass-input rounded-xl text-xs font-bold outline-none min-h-[38px]"
            />
          </div>
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'partners' && (
            <motion.div
              key="partners"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="space-y-3"
            >
              {/* Category Filter */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
                {categories.map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => setPartnerCategory(cat.id)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-black uppercase tracking-wider whitespace-nowrap transition-all min-h-[34px] cursor-pointer ${
                      partnerCategory === cat.id
                        ? 'eco-btn-neon'
                        : 'eco-glass-subtle text-emerald-100/80 hover:border-emerald-400/35 hover:text-white'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredPartners.map((partner, idx) => (
                  <motion.div
                    key={partner.id}
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.04 }}
                  >
                    <Eco3DSurface
                      variant="card"
                      interactiveTilt
                      className="group rounded-2xl p-3.5 hover:border-emerald-400/35 transition-all flex flex-col justify-between h-full"
                    >
                      <div className="space-y-2.5">
                        <div className="flex justify-between items-start gap-2">
                          <div className="w-10 h-10 rounded-xl eco-well flex items-center justify-center text-[#00F5A0] font-black text-sm shrink-0">
                            {partner.logoText}
                          </div>
                          <span className="text-[10px] font-bold text-[#00F5A0] uppercase tracking-wider">
                            {partner.category}
                          </span>
                        </div>
                        <div className="space-y-1">
                          <h3 className="text-sm sm:text-base font-black text-white tracking-tight leading-snug">{partner.name}</h3>
                          <p className="text-xs text-emerald-100/75 font-medium leading-snug line-clamp-3">
                            {partner.description}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-emerald-500/15 flex justify-between items-center gap-2.5">
                        <div className="px-2.5 py-1 rounded-lg eco-well">
                          <span className="text-[9.5px] font-black text-emerald-100/65 uppercase tracking-wider block">Grant Fondi</span>
                          <div className="text-xs sm:text-sm font-black text-[#00F5A0] tabular-nums">
                            <AnimatedMetricNumber value={partner.totalDonationUZS || 0} suffix=" UZS" />
                          </div>
                        </div>
                        <button
                          onClick={() => setSelectedPartnerDetail(partner)}
                          className="min-h-[38px] min-w-[38px] flex items-center justify-center eco-glass-subtle text-white rounded-xl hover:bg-[#00F5A0] hover:text-[#03150D] hover:border-[#00F5A0] transition-all cursor-pointer"
                          aria-label="Hamkor tafsilotlari"
                        >
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </Eco3DSurface>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'apply' && (
            <motion.div
              key="apply"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-w-3xl mx-auto"
            >
              <div className="p-4 sm:p-5 rounded-2xl eco-glass-panel space-y-4">
                <div className="text-center space-y-1.5">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/25 text-[#00F5A0] flex items-center justify-center mx-auto">
                    <HeartHandshake className="w-5 h-5" />
                  </div>
                  <h2 className="text-lg sm:text-xl font-black tracking-tight text-white">Homiylik Taklifi</h2>
                  <p className="text-xs text-emerald-100/75 font-medium max-w-lg mx-auto">
                    ECO HERO platformasi orqali maktablardagi yashil loyihalarni moliyalashtiring va ijtimoiy mas'uliyatli hamkorga aylaning.
                  </p>
                </div>

                {submitSuccess ? (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-5 text-center eco-glass-subtle border-emerald-500/25 rounded-2xl space-y-2.5">
                    <CheckCircle2 className="w-10 h-10 text-[#00F5A0] mx-auto" />
                    <h3 className="text-base font-black text-white">Arizangiz yuborildi!</h3>
                    <p className="text-xs text-emerald-100/80 font-medium">Boshqaruv jamoasi taklifingizni ko'rib chiqib, 24 soat ichida aloqaga chiqadi.</p>
                    <button
                      onClick={() => setSubmitSuccess(false)}
                      className="px-4 py-2 eco-btn-neon rounded-xl text-xs uppercase tracking-wider min-h-[38px] cursor-pointer"
                    >
                      Yangi Ariza Yuborish
                    </button>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmitProposal} className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <label className="text-[11px] font-black text-emerald-100/75 uppercase tracking-wider">Tashkilot Nomi</label>
                        <input required type="text" value={companyName} onChange={e => setCompanyName(e.target.value)} placeholder="Kompaniya nomi..." className="w-full px-3 py-2 eco-glass-input rounded-xl text-xs font-bold outline-none min-h-[40px]" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-black text-emerald-100/75 uppercase tracking-wider">Homiylik Turi</label>
                        <select value={sponsorshipType} onChange={e => setSponsorshipType(e.target.value as any)} className="w-full px-3 py-2 eco-glass-input rounded-xl text-xs font-bold outline-none min-h-[40px]">
                          <option value="products" className="bg-[#041B12] text-white">Mahsulotlar (Shop)</option>
                          <option value="funds" className="bg-[#041B12] text-white">Pul mablag'lari</option>
                          <option value="events" className="bg-[#041B12] text-white">Hasharlar homiyligi</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-black text-emerald-100/75 uppercase tracking-wider">Email</label>
                        <input required type="email" value={contactEmail} onChange={e => setContactEmail(e.target.value)} placeholder="Email manzili..." className="w-full px-3 py-2 eco-glass-input rounded-xl text-xs font-bold outline-none min-h-[40px]" />
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <label className="text-[11px] font-black text-emerald-100/75 uppercase tracking-wider">Mas'ul Shaxs</label>
                        <input required type="text" value={contactPerson} onChange={e => setContactPerson(e.target.value)} placeholder="Ism va sharif..." className="w-full px-3 py-2 eco-glass-input rounded-xl text-xs font-bold outline-none min-h-[40px]" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-black text-emerald-100/75 uppercase tracking-wider">Mablag' miqdori (UZS)</label>
                        <input type="number" value={fundingAmountUZS} onChange={e => setFundingAmountUZS(e.target.value)} placeholder="Masalan: 50,000,000" className="w-full px-3 py-2 eco-glass-input rounded-xl text-xs font-bold outline-none min-h-[40px] tabular-nums" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-black text-emerald-100/75 uppercase tracking-wider">Telefon</label>
                        <input type="tel" value={contactPhone} onChange={e => setContactPhone(e.target.value)} placeholder="+998..." className="w-full px-3 py-2 eco-glass-input rounded-xl text-xs font-bold outline-none min-h-[40px]" />
                      </div>
                    </div>
                    <div className="md:col-span-2 space-y-1">
                      <label className="text-[11px] font-black text-emerald-100/75 uppercase tracking-wider">Loyiha Tafsilotlari</label>
                      <textarea rows={3} value={proposalDetails} onChange={e => setProposalDetails(e.target.value)} placeholder="Qanday yordam bermoqchisiz? (Velosipedlar, IT vaucherlar, Ko'chatlar...)" className="w-full p-3 eco-glass-input rounded-xl text-xs font-bold outline-none resize-none" />
                    </div>
                    <div className="md:col-span-2 pt-1">
                      <button
                        disabled={isSubmitting}
                        type="submit"
                        className="w-full py-2.5 eco-btn-neon rounded-xl text-xs uppercase tracking-wider min-h-[40px] cursor-pointer"
                      >
                        {isSubmitting ? 'Yuborilmoqda...' : 'Homiylik Taklifini Tasdiqlash'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'projects' && (
            <motion.div
              key="projects"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-3.5"
            >
              {sponsorshipProjects.map(project => (
                <Eco3DSurface key={project.id} variant="card" interactiveTilt className="group rounded-2xl overflow-hidden flex flex-col">
                  <div className="relative h-40 overflow-hidden bg-[#041B12]">
                    <img
                      src={project.imageUrl}
                      onError={(e) => { e.currentTarget.src = ECO_PHOTOS.greenPark; }}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      alt={project.title}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#03150D]/90 via-[#03150D]/35 to-transparent" />
                    <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                      <div className="px-2 py-0.5 rounded-lg bg-emerald-600 text-white text-[10px] font-black uppercase tracking-wider">{project.category}</div>
                      <div className="px-2 py-0.5 rounded-lg bg-black/55 backdrop-blur-md border border-white/15 text-white text-[10px] font-bold">{project.partnerName}</div>
                    </div>
                    <div className="absolute bottom-2.5 left-3 right-3 space-y-1.5">
                      <h3 className="text-sm sm:text-base font-black text-white tracking-tight leading-snug">{project.title}</h3>
                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px] font-black text-emerald-200/80 uppercase tracking-wider tabular-nums">
                          <span>Yig&apos;ilgan mablag&apos;</span>
                          <span>{Math.round((project.raisedAmountUZS / project.targetAmountUZS) * 100)}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-emerald-950/55 border border-emerald-400/20 rounded-full overflow-hidden">
                          <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(100, (project.raisedAmountUZS / project.targetAmountUZS) * 100)}%` }} className="h-full bg-[#00F5A0]" />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="p-3 sm:p-4 space-y-3 flex-1 flex flex-col">
                    <p className="text-xs text-emerald-100/80 font-medium leading-snug flex-1">
                      {project.description}
                    </p>
                    <div className="grid grid-cols-2 gap-2.5 p-2.5 rounded-xl eco-well">
                      <div>
                        <div className="text-[10px] font-black text-emerald-100/65 uppercase tracking-wider">Maktablar</div>
                        <div className="text-xs sm:text-sm font-black text-white tabular-nums">{project.schoolsBenefited}</div>
                      </div>
                      <div>
                        <div className="text-[10px] font-black text-emerald-100/65 uppercase tracking-wider">Natija</div>
                        <div className="text-xs sm:text-sm font-black text-[#00F5A0]">{project.treesPlantedOrImpact}</div>
                      </div>
                    </div>
                    <button
                      onClick={() => setActiveTab('apply')}
                      className="w-full py-2 eco-btn-neon rounded-xl text-xs uppercase tracking-wider min-h-[38px] cursor-pointer"
                    >
                      Loyihani Qo&apos;llab-quvvatlash
                    </button>
                  </div>
                </Eco3DSurface>
              ))}
            </motion.div>
          )}

          {activeTab === 'my_proposals' && (
            <motion.div key="my_proposals" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-black tracking-tight text-white">Arizalar Tarixi</h2>
                <div className="flex items-center gap-1.5 text-emerald-100/75 text-xs font-bold tabular-nums">
                  <Clock className="w-4 h-4" /> {sponsorshipProposals.length} ta yozuv
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {sponsorshipProposals.map(prop => (
                  <div key={prop.id} className="eco-glass-card rounded-2xl p-4 sm:p-5 space-y-3">
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <h4 className="text-sm font-black tracking-tight text-white">{prop.companyName}</h4>
                        <div className="flex items-center gap-2 text-[11px] font-semibold text-emerald-100/70">
                          <span>{prop.contactPerson}</span>
                          <span>•</span>
                          <span>{new Date(prop.submittedAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <div className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${
                        prop.status === 'approved' ? 'bg-emerald-500 text-white' :
                        prop.status === 'rejected' ? 'bg-rose-500 text-white' : 'bg-amber-500 text-[#03150D]'
                      }`}>
                        {prop.status}
                      </div>
                    </div>
                    <div className="p-3 eco-glass-subtle rounded-xl text-xs font-medium text-emerald-100/85 leading-relaxed">
                      "{prop.proposalDetails}"
                    </div>
                    {prop.adminNotes && (
                      <div className="p-3 bg-emerald-500/15 rounded-xl border border-emerald-500/25 space-y-1">
                        <div className="text-[10px] font-black text-[#00F5A0] uppercase tracking-wider">Administrator Izohi</div>
                        <p className="text-xs font-semibold text-emerald-100">{prop.adminNotes}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              {sponsorshipProposals.length === 0 && (
                <div className="p-10 text-center eco-glass-card rounded-3xl text-emerald-100/65 space-y-3">
                  <Package className="w-12 h-12 mx-auto opacity-40" />
                  <p className="text-xs font-black uppercase tracking-wider">Hali hech qanday ariza yuborilmagan</p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Partner Detail Modal */}
      <AnimatePresence>
        {selectedPartnerDetail && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedPartnerDetail(null)} className="absolute inset-0 bg-black/80 backdrop-blur-md" />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative w-full max-w-xl eco-glass-panel rounded-3xl p-5 sm:p-6 space-y-5">
              <div className="flex justify-between items-start gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 text-[#00F5A0] border border-emerald-500/25 flex items-center justify-center font-black text-xl uppercase shrink-0">
                    {selectedPartnerDetail.logoText}
                  </div>
                  <div>
                    <h3 className="text-lg font-black tracking-tight text-white">{selectedPartnerDetail.name}</h3>
                    <p className="text-[11px] font-black text-[#00F5A0] uppercase tracking-wider">{selectedPartnerDetail.category}</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedPartnerDetail(null)}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center eco-glass-subtle rounded-xl text-emerald-100/75 hover:text-white transition-all cursor-pointer"
                  aria-label="Yopish"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <p className="text-xs sm:text-sm font-medium text-emerald-100/80 leading-relaxed">
                  {selectedPartnerDetail.description}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 eco-glass-subtle rounded-2xl space-y-2.5">
                    <h4 className="text-[10px] font-black text-emerald-100/65 uppercase tracking-wider">Bog'lanish</h4>
                    <div className="space-y-2 text-white">
                      <div className="flex items-center gap-2 text-xs font-bold"><Mail className="w-3.5 h-3.5 text-[#00F5A0] shrink-0" /> <span className="truncate">{selectedPartnerDetail.contactEmail}</span></div>
                      <div className="flex items-center gap-2 text-xs font-bold"><Phone className="w-3.5 h-3.5 text-[#00F5A0] shrink-0" /> {selectedPartnerDetail.contactPhone}</div>
                      <div className="flex items-center gap-2 text-xs font-bold"><User className="w-3.5 h-3.5 text-[#00F5A0] shrink-0" /> {selectedPartnerDetail.contactPerson}</div>
                    </div>
                  </div>
                  <div className="p-3.5 eco-glass-subtle rounded-2xl space-y-2.5">
                    <h4 className="text-[10px] font-black text-emerald-100/65 uppercase tracking-wider">Statistika</h4>
                    <div className="space-y-2 text-white">
                      <div className="flex justify-between items-center text-xs font-bold"><span>Tasdiqlangan Homiy</span> <CheckCircle2 className="w-4 h-4 text-[#00F5A0]" /></div>
                      <div className="flex justify-between items-center text-xs font-bold"><span>Mahsulotlar</span> <span className="text-[#00F5A0] tabular-nums">{selectedPartnerDetail.sponsoredProductsCount} ta</span></div>
                      <div className="flex justify-between items-center text-xs font-bold"><span>Ta'siri</span> <span className="text-[#00F5A0] tabular-nums">{selectedPartnerDetail.projectsSupported}</span></div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <a
                  href={selectedPartnerDetail.website}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 py-3 eco-btn-neon rounded-xl text-xs uppercase tracking-wider text-center flex items-center justify-center gap-1.5 min-h-[44px]"
                >
                  <span>Veb-saytga O'tish</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  onClick={() => setSelectedPartnerDetail(null)}
                  className="px-5 py-3 eco-glass-subtle text-white rounded-xl font-black text-xs uppercase tracking-wider min-h-[44px] cursor-pointer"
                >
                  Yopish
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
