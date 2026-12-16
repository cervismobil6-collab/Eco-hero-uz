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
    <div className="pb-24 md:pb-8 text-white eco-perf-section">
      <div className="tv-container mx-auto px-3 sm:px-5 pt-3 sm:pt-4 space-y-3.5">
        {/* Premium Nature Partners Hero */}
        <Eco3DSurface variant="charcoal" className="relative overflow-hidden rounded-2xl p-3 sm:p-4 text-white">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-start gap-3 max-w-2xl">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl border border-[#8B5A3C]/60 overflow-hidden shrink-0">
                <img
                  src={ECO_PHOTOS.samarkandSchool}
                  alt="Eco Hamkorlar"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-0.5 min-w-0">
                <EcoMetaLine items={["Hamkorlik Tarmog'i", `${partners.length} tasdiqlangan hamkor`, 'Homiylik ekotizimi']} className="text-[#E06A59]" />
                <h1 className="font-display text-lg sm:text-2xl font-black tracking-tight leading-tight text-white">
                  Eco <span className="text-[#6EE7B7]">Hamkorlar</span> va Homiylar
                </h1>
                <p className="text-[11px] sm:text-xs text-[#D6CEC5] font-medium leading-snug">
                  O&apos;zbekiston yoshlarining ekologik tashabbuslarini qo&apos;llab-quvvatlovchi davlat idoralari va korporativ homiylar ekotizimi.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <div className="flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] bg-[#6D442B] border border-white/15 rounded-xl text-white">
                <Building2 className="w-3.5 h-3.5 text-[#FCD34D]" />
                <span className="text-xs font-black text-white tabular-nums">
                  <AnimatedMetricNumber value={partners.length} /> Tasdiqlangan Hamkor
                </span>
              </div>
              <button
                onClick={() => setActiveTab('apply')}
                className="px-4 py-2 eco-btn-crimson rounded-xl text-xs uppercase tracking-wider min-h-[38px] cursor-pointer"
              >
                Homiy Bo&apos;lish
              </button>
            </div>
          </div>
        </Eco3DSurface>

        {/* Compact Navigation & Search Bar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5 p-2.5 eco-glass-card rounded-xl">
          <div className="flex items-center gap-1 p-1 bg-black/40 border border-white/15 rounded-lg overflow-x-auto scrollbar-hide">
            {[
              { id: 'partners', label: 'Hamkorlar', activeCls: 'eco-btn-neon' },
              { id: 'projects', label: 'Loyihalar', activeCls: 'eco-btn-crimson' },
              { id: 'apply', label: 'Ariza Berish', activeCls: 'eco-btn-brown' },
              { id: 'my_proposals', label: 'Mening Arizalarim', activeCls: 'eco-btn-neon' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-black uppercase tracking-wider transition-all whitespace-nowrap min-h-[34px] cursor-pointer ${
                  activeTab === tab.id
                    ? tab.activeCls
                    : 'text-[#CBD5CE] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="md:w-64 relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#FFD166]" />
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
                {categories.map((cat, idx) => {
                  const activePalette =
                    idx % 3 === 0 ? 'eco-btn-neon' : idx % 3 === 1 ? 'eco-btn-crimson' : 'eco-btn-brown';
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setPartnerCategory(cat.id)}
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-black uppercase tracking-wider whitespace-nowrap transition-all min-h-[34px] cursor-pointer ${
                        partnerCategory === cat.id
                          ? activePalette
                          : 'bg-black/40 backdrop-blur-md border border-white/15 text-[#CBD5CE] hover:text-white hover:border-white/30'
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredPartners.map((partner, idx) => {
                  const topBorders = ['border-t-[#6EE7B7]', 'border-t-[#FFD166]', 'border-t-[#E06A59]', 'border-t-[#38BDF8]'];
                  const iconBadges = [
                    'bg-[#2D6A42]/85 text-white border border-[#6EE7B7]/35',
                    'bg-[#6D442B]/85 text-[#FFD166] border border-[#FFD166]/35',
                    'bg-[#B84233]/85 text-white border border-[#E06A59]/35',
                    'bg-[#1D6FA5]/85 text-white border border-[#38BDF8]/35',
                  ];
                  return (
                    <motion.div
                      key={partner.id}
                      initial={{ opacity: 0, scale: 0.97 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: idx * 0.04 }}
                    >
                      <Eco3DSurface
                        variant="card"
                        interactiveTilt
                        className={`group rounded-2xl p-3.5 border-t-4 ${topBorders[idx % 4]} hover:border-[#6EE7B7]/50 transition-all flex flex-col justify-between h-full`}
                      >
                        <div className="space-y-2.5">
                          <div className="flex justify-between items-start gap-2">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm shrink-0 shadow-sm ${iconBadges[idx % 4]}`}>
                              {partner.logoText}
                            </div>
                            <span className="px-2 py-0.5 rounded-md bg-[#6D442B]/45 border border-[#FFD166]/30 text-[10px] font-black text-[#F5D08A] uppercase tracking-wider">
                              {partner.category}
                            </span>
                          </div>
                          <div className="space-y-1">
                            <h3 className="text-sm sm:text-base font-black text-white tracking-tight leading-snug">{partner.name}</h3>
                            <p className="text-xs text-[#CBD5CE] font-medium leading-snug line-clamp-3">
                              {partner.description}
                            </p>
                          </div>
                        </div>

                        <div className="mt-3 pt-2.5 border-t border-white/15 flex justify-between items-center gap-2.5">
                          <div className="px-2.5 py-1 rounded-lg eco-well">
                            <span className="text-[9.5px] font-black text-[#F5D08A] uppercase tracking-wider block">Grant Fondi</span>
                            <div className="text-xs sm:text-sm font-black text-[#6EE7B7] tabular-nums">
                              <AnimatedMetricNumber value={partner.totalDonationUZS || 0} suffix=" UZS" />
                            </div>
                          </div>
                          <button
                            onClick={() => setSelectedPartnerDetail(partner)}
                            className="min-h-[38px] min-w-[38px] flex items-center justify-center eco-btn-charcoal rounded-xl transition-all cursor-pointer"
                            aria-label="Hamkor tafsilotlari"
                          >
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        </div>
                      </Eco3DSurface>
                    </motion.div>
                  );
                })}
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
              <div className="p-4 sm:p-5 rounded-2xl eco-glass-panel border-t-4 border-t-[#B84233] shadow-lg space-y-4 text-white">
                <div className="text-center space-y-1.5">
                  <div className="w-10 h-10 rounded-xl bg-[#B84233]/85 border border-[#E06A59]/40 text-white flex items-center justify-center mx-auto shadow-sm">
                    <HeartHandshake className="w-5 h-5" />
                  </div>
                  <h2 className="text-lg sm:text-xl font-black tracking-tight text-white">Homiylik Taklifi</h2>
                  <p className="text-xs text-[#CBD5CE] font-medium max-w-lg mx-auto">
                    ECO HERO platformasi orqali maktablardagi yashil loyihalarni moliyalashtiring va ijtimoiy mas&apos;uliyatli hamkorga aylaning.
                  </p>
                </div>

                {submitSuccess ? (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-5 text-center bg-[#2D6A42]/25 border border-[#6EE7B7]/35 rounded-2xl space-y-2.5">
                    <CheckCircle2 className="w-10 h-10 text-[#6EE7B7] mx-auto" />
                    <h3 className="text-base font-black text-white">Arizangiz yuborildi!</h3>
                    <p className="text-xs text-[#CBD5CE] font-medium">Boshqaruv jamoasi taklifingizni ko&apos;rib chiqib, 24 soat ichida aloqaga chiqadi.</p>
                    <button
                      onClick={() => setSubmitSuccess(false)}
                      className="px-4 py-2 eco-btn-crimson rounded-xl text-xs uppercase tracking-wider min-h-[38px] cursor-pointer"
                    >
                      Yangi Ariza Yuborish
                    </button>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmitProposal} className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <label className="text-[11px] font-black text-[#CBD5CE] uppercase tracking-wider">Tashkilot Nomi</label>
                        <input required type="text" value={companyName} onChange={e => setCompanyName(e.target.value)} placeholder="Kompaniya nomi..." className="w-full px-3 py-2 eco-glass-input rounded-xl text-xs font-bold outline-none min-h-[40px]" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-black text-[#CBD5CE] uppercase tracking-wider">Homiylik Turi</label>
                        <select value={sponsorshipType} onChange={e => setSponsorshipType(e.target.value as any)} className="w-full px-3 py-2 eco-glass-input rounded-xl text-xs font-bold outline-none min-h-[40px]">
                          <option value="products" className="bg-[#141B17] text-white">Mahsulotlar (Shop)</option>
                          <option value="funds" className="bg-[#141B17] text-white">Pul mablag&apos;lari</option>
                          <option value="events" className="bg-[#141B17] text-white">Hasharlar homiyligi</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-black text-[#CBD5CE] uppercase tracking-wider">Email</label>
                        <input required type="email" value={contactEmail} onChange={e => setContactEmail(e.target.value)} placeholder="Email manzili..." className="w-full px-3 py-2 eco-glass-input rounded-xl text-xs font-bold outline-none min-h-[40px]" />
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <label className="text-[11px] font-black text-[#CBD5CE] uppercase tracking-wider">Mas&apos;ul Shaxs</label>
                        <input required type="text" value={contactPerson} onChange={e => setContactPerson(e.target.value)} placeholder="Ism va sharif..." className="w-full px-3 py-2 eco-glass-input rounded-xl text-xs font-bold outline-none min-h-[40px]" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-black text-[#CBD5CE] uppercase tracking-wider">Mablag&apos; miqdori (UZS)</label>
                        <input type="number" value={fundingAmountUZS} onChange={e => setFundingAmountUZS(e.target.value)} placeholder="Masalan: 50,000,000" className="w-full px-3 py-2 eco-glass-input rounded-xl text-xs font-bold outline-none min-h-[40px] tabular-nums" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-black text-[#CBD5CE] uppercase tracking-wider">Telefon</label>
                        <input type="tel" value={contactPhone} onChange={e => setContactPhone(e.target.value)} placeholder="+998..." className="w-full px-3 py-2 eco-glass-input rounded-xl text-xs font-bold outline-none min-h-[40px]" />
                      </div>
                    </div>
                    <div className="md:col-span-2 space-y-1">
                      <label className="text-[11px] font-black text-[#CBD5CE] uppercase tracking-wider">Loyiha Tafsilotlari</label>
                      <textarea rows={3} value={proposalDetails} onChange={e => setProposalDetails(e.target.value)} placeholder="Qanday yordam bermoqchisiz? (Velosipedlar, IT vaucherlar, Ko'chatlar...)" className="w-full p-3 eco-glass-input rounded-xl text-xs font-bold outline-none resize-none" />
                    </div>
                    <div className="md:col-span-2 pt-1">
                      <button
                        disabled={isSubmitting}
                        type="submit"
                        className="w-full py-2.5 eco-btn-crimson rounded-xl text-xs uppercase tracking-wider min-h-[40px] cursor-pointer"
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
              {sponsorshipProjects.map((project, idx) => (
                <Eco3DSurface key={project.id} variant="card" interactiveTilt className={`group rounded-2xl overflow-hidden flex flex-col border-t-4 ${idx % 2 === 0 ? 'border-t-[#2D6A42]' : 'border-t-[#B84233]'}`}>
                  <div className="relative h-40 overflow-hidden bg-[#1E1916]">
                    <img
                      src={project.imageUrl}
                      onError={(e) => { e.currentTarget.src = ECO_PHOTOS.greenPark; }}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      alt={project.title}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1E1916]/90 via-[#1E1916]/35 to-transparent" />
                    <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                      <div className={`px-2 py-0.5 rounded-lg text-white text-[10px] font-black uppercase tracking-wider ${idx % 2 === 0 ? 'bg-[#2D6A42]' : 'bg-[#B84233]'}`}>{project.category}</div>
                      <div className="px-2 py-0.5 rounded-lg bg-[#6D442B] border border-white/15 text-white text-[10px] font-bold">{project.partnerName}</div>
                    </div>
                    <div className="absolute bottom-2.5 left-3 right-3 space-y-1.5">
                      <h3 className="text-sm sm:text-base font-black text-white tracking-tight leading-snug">{project.title}</h3>
                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px] font-black text-white/90 uppercase tracking-wider tabular-nums">
                          <span>Yig&apos;ilgan mablag&apos;</span>
                          <span className="text-[#FCD34D]">{Math.round((project.raisedAmountUZS / project.targetAmountUZS) * 100)}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-white/25 border border-white/20 rounded-full overflow-hidden">
                          <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(100, (project.raisedAmountUZS / project.targetAmountUZS) * 100)}%` }} className="h-full bg-gradient-to-r from-[#2D6A42] to-[#6EE7B7]" />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="p-3 sm:p-4 space-y-3 flex-1 flex flex-col">
                    <p className="text-xs text-[#CBD5CE] font-medium leading-snug flex-1">
                      {project.description}
                    </p>
                    <div className="grid grid-cols-2 gap-2.5 p-2.5 rounded-xl eco-well">
                      <div>
                        <div className="text-[10px] font-black text-[#F5D08A] uppercase tracking-wider">Maktablar</div>
                        <div className="text-xs sm:text-sm font-black text-white tabular-nums">{project.schoolsBenefited}</div>
                      </div>
                      <div>
                        <div className="text-[10px] font-black text-[#6EE7B7] uppercase tracking-wider">Natija</div>
                        <div className="text-xs sm:text-sm font-black text-[#6EE7B7]">{project.treesPlantedOrImpact}</div>
                      </div>
                    </div>
                    <button
                      onClick={() => setActiveTab('apply')}
                      className={`w-full py-2 rounded-xl text-xs uppercase tracking-wider min-h-[38px] cursor-pointer ${idx % 2 === 0 ? 'eco-btn-neon' : 'eco-btn-crimson'}`}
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
                <div className="flex items-center gap-1.5 text-[#CBD5CE] text-xs font-bold tabular-nums">
                  <Clock className="w-4 h-4" /> {sponsorshipProposals.length} ta yozuv
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {sponsorshipProposals.map(prop => (
                  <div key={prop.id} className="eco-glass-card rounded-2xl p-4 sm:p-5 space-y-3">
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <h4 className="text-sm font-black tracking-tight text-white">{prop.companyName}</h4>
                        <div className="flex items-center gap-2 text-[11px] font-semibold text-[#CBD5CE]">
                          <span>{prop.contactPerson}</span>
                          <span>•</span>
                          <span>{new Date(prop.submittedAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <div className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${
                        prop.status === 'approved' ? 'bg-[#2D6A42]/85 text-white border border-[#6EE7B7]/35' :
                        prop.status === 'rejected' ? 'bg-[#B84233]/85 text-white border border-[#E06A59]/35' : 'bg-[#FFD166] text-[#141B17]'
                      }`}>
                        {prop.status}
                      </div>
                    </div>
                    <div className="p-3 eco-well rounded-xl text-xs font-medium text-white/90 leading-relaxed">
                      "{prop.proposalDetails}"
                    </div>
                    {prop.adminNotes && (
                      <div className="p-3 bg-[#2D6A42]/25 rounded-xl border border-[#6EE7B7]/30 space-y-1">
                        <div className="text-[10px] font-black text-[#6EE7B7] uppercase tracking-wider">Administrator Izohi</div>
                        <p className="text-xs font-semibold text-white">{prop.adminNotes}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              {sponsorshipProposals.length === 0 && (
                <div className="p-10 text-center eco-glass-card rounded-3xl text-[#CBD5CE] space-y-3">
                  <Package className="w-12 h-12 mx-auto opacity-45" />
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
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedPartnerDetail(null)} className="absolute inset-0 bg-black/65 backdrop-blur-md" />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative w-full max-w-xl eco-glass-modal rounded-3xl p-5 sm:p-6 space-y-5 text-white">
              <div className="flex justify-between items-start gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="w-14 h-14 rounded-2xl bg-[#2D6A42]/45 text-[#6EE7B7] border border-[#6EE7B7]/35 flex items-center justify-center font-black text-xl uppercase shrink-0">
                    {selectedPartnerDetail.logoText}
                  </div>
                  <div>
                    <h3 className="text-lg font-black tracking-tight text-white">{selectedPartnerDetail.name}</h3>
                    <p className="text-[11px] font-black text-[#6EE7B7] uppercase tracking-wider">{selectedPartnerDetail.category}</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedPartnerDetail(null)}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center eco-glass-subtle rounded-xl text-[#CBD5CE] hover:text-white transition-all cursor-pointer"
                  aria-label="Yopish"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <p className="text-xs sm:text-sm font-medium text-[#CBD5CE] leading-relaxed">
                  {selectedPartnerDetail.description}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 eco-well rounded-2xl space-y-2.5">
                    <h4 className="text-[10px] font-black text-[#F5D08A] uppercase tracking-wider">Bog'lanish</h4>
                    <div className="space-y-2 text-white">
                      <div className="flex items-center gap-2 text-xs font-bold"><Mail className="w-3.5 h-3.5 text-[#6EE7B7] shrink-0" /> <span className="truncate">{selectedPartnerDetail.contactEmail}</span></div>
                      <div className="flex items-center gap-2 text-xs font-bold"><Phone className="w-3.5 h-3.5 text-[#6EE7B7] shrink-0" /> {selectedPartnerDetail.contactPhone}</div>
                      <div className="flex items-center gap-2 text-xs font-bold"><User className="w-3.5 h-3.5 text-[#6EE7B7] shrink-0" /> {selectedPartnerDetail.contactPerson}</div>
                    </div>
                  </div>
                  <div className="p-3.5 eco-well rounded-2xl space-y-2.5">
                    <h4 className="text-[10px] font-black text-[#F5D08A] uppercase tracking-wider">Statistika</h4>
                    <div className="space-y-2 text-white">
                      <div className="flex justify-between items-center text-xs font-bold"><span>Tasdiqlangan Homiy</span> <CheckCircle2 className="w-4 h-4 text-[#6EE7B7]" /></div>
                      <div className="flex justify-between items-center text-xs font-bold"><span>Mahsulotlar</span> <span className="text-[#6EE7B7] tabular-nums">{selectedPartnerDetail.sponsoredProductsCount} ta</span></div>
                      <div className="flex justify-between items-center text-xs font-bold"><span>Ta'siri</span> <span className="text-[#FFD166] tabular-nums">{selectedPartnerDetail.projectsSupported}</span></div>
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
                  className="px-5 py-3 eco-glass-subtle rounded-xl font-black text-xs text-white uppercase tracking-wider min-h-[44px] cursor-pointer"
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
