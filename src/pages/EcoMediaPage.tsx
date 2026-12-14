import React, { useState, useMemo } from 'react';
import {
  Radio,
  BookOpen,
  Eye,
  ArrowRight,
  Share2,
  Play,
  X,
  Sparkles,
  Search,
  Clock,
  Youtube,
  GraduationCap,
  ChevronRight,
  Lightbulb,
  Upload,
  Camera,
  FileVideo,
  Coins,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { INITIAL_ARTICLES } from '../data/mockData';
import { EcoArticle, MediaCategory } from '../types/eco';
import { useEco } from '../context/EcoContext';
import { isInsideTelegramWebApp, openAdTargetUrl, parseApiJson, resolveMediaUrl } from '../utils/api';
import { resolveNewsTelegramPostUrl } from '../utils/telegramNews';
import { EcoAdBanner } from '../components/EcoAdBanner';
import { Eco3DSurface, EcoMetaLine, EcoSectionHeader } from '../components/common/Eco3DPrimitives';
import { ECO_PHOTOS } from '../utils/ecoPhotos';

export const EcoMediaPage: React.FC = () => {
  const {
    user,
    mediaSubmissions,
    uploadMediaFile,
    submitEcoMedia,
    rewardSettings,
    triggerHaptic,
    showNotification,
    apiFetch,
    openAuthModal,
    resolveSiteImage,
  } = useEco();

  const [articles] = useState<EcoArticle[]>(INITIAL_ARTICLES);
  const [selectedArticle, setSelectedArticle] = useState<EcoArticle | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copied, setCopied] = useState(false);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [aiSummary, setAiSummary] = useState<string | null>(null);

  // Eco Activity Upload State
  const [showUploadPanel, setShowUploadPanel] = useState(false);
  const [uploadCat, setUploadCat] = useState<MediaCategory>('tree_planting');
  const [uploadDesc, setUploadDesc] = useState('');
  const [uploadedUrl, setUploadedUrl] = useState('');
  const [uploadedType, setUploadedType] = useState<'image' | 'video'>('image');
  const [uploadedHash, setUploadedHash] = useState<string | undefined>(undefined);
  const [isUploadingFile, setIsUploadingFile] = useState(false);
  const [isSubmittingMedia, setIsSubmittingMedia] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [mediaFilterCat, setMediaFilterCat] = useState<'all' | MediaCategory>('all');

  const activityCategoryOptions = useMemo(
    () => [
      { id: 'tree_planting' as MediaCategory, label: 'Daraxt ekish videosi / fotolari', coins: rewardSettings.treePlanting },
      { id: 'tree_care' as MediaCategory, label: 'Daraxtni parvarishlash va sug‘orish', coins: rewardSettings.treeCareWatering },
      { id: 'school_garden' as MediaCategory, label: 'Maktab bog‘i loyihasi', coins: rewardSettings.gardenProject },
      { id: 'awareness_video' as MediaCategory, label: 'Ekologik targ‘ibot videosi', coins: rewardSettings.awarenessPost },
      { id: 'waste_sorting' as MediaCategory, label: 'Chiqindilarni saralash faoliyati', coins: rewardSettings.wasteSorting },
      { id: 'school_improvement' as MediaCategory, label: 'Maktab hududini obodonlashtirish', coins: rewardSettings.schoolImprovement },
      { id: 'environmental_campaign' as MediaCategory, label: 'Ekologik aksiya / kampaniya', coins: rewardSettings.environmentalCampaign },
    ],
    [rewardSettings]
  );

  const categories = ['all', 'Yangiliklar', "Qo'llanma", 'Yashil Makon', 'Texnologiya'];

  const filteredArticles = articles.filter(art => {
    const matchesCategory = activeCategory === 'all' || art.category === activeCategory;
    const matchesSearch =
      art.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      art.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const visibleSubmissions = useMemo(() => {
    return mediaSubmissions.filter(m => {
      if (mediaFilterCat !== 'all' && m.activityCategory !== mediaFilterCat) return false;
      if (m.status === 'APPROVED') return true;
      return m.userId === user.uid || user.role === 'super_admin' || user.role === 'moderator';
    });
  }, [mediaSubmissions, mediaFilterCat, user.uid, user.role]);

  const handleMediaFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      setUploadError('Fayl hajmi 15 MB dan oshmasligi kerak.');
      return;
    }
    setUploadError('');
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      setIsUploadingFile(true);
      const res = await uploadMediaFile(base64, file.name);
      setIsUploadingFile(false);
      if (res.success && res.url) {
        setUploadedUrl(res.url);
        setUploadedType(res.mediaType || (file.type.startsWith('video/') ? 'video' : 'image'));
        setUploadedHash(res.fileHash);
        showNotification('Media fayl yuklandi!', 'success');
      } else {
        setUploadError(res.error || 'Fayl yuklashda xatolik');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitActivityMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadedUrl) {
      setUploadError('Avval foto yoki video faylni yuklang.');
      return;
    }
    if (uploadDesc.trim().length < 5) {
      setUploadError('Iltimos, faoliyat tavsifini kiriting (kamida 5 belgi).');
      return;
    }
    setUploadError('');
    setIsSubmittingMedia(true);
    const res = await submitEcoMedia({
      activityCategory: uploadCat,
      mediaType: uploadedType,
      mediaUrl: uploadedUrl,
      fileHash: uploadedHash,
      description: uploadDesc.trim(),
    });
    setIsSubmittingMedia(false);
    if (!res.success) {
      setUploadError(res.error || 'Saqlashda xatolik yuz berdi.');
      return;
    }
    setUploadDesc('');
    setUploadedUrl('');
    setUploadedHash(undefined);
    setShowUploadPanel(false);
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      triggerHaptic('light');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const generateAiSummary = async () => {
    if (!selectedArticle) return;
    setIsSummarizing(true);
    triggerHaptic('medium');
    try {
      const response = await apiFetch('/api/ai/eco-assistant', {
        method: 'POST',
        timeoutMs: 35000,
        body: JSON.stringify({
          message: `Ushbu maqolani o'quvchilar uchun 3 ta muhim nuqtada xulosa qilib ber: "${selectedArticle.title}. ${selectedArticle.content}"`,
          chatHistory: [],
        }),
      });
      const data = await parseApiJson<{ success?: boolean; reply?: string; error?: string }>(response);
      if (response.status === 401) {
        openAuthModal();
      }
      if (response.ok && data.success && data.reply) {
        setAiSummary(data.reply);
      } else {
        setAiSummary(data.error || "Kechirasiz, sun'iy intellekt javob bera olmadi.");
      }
    } catch (err: any) {
      setAiSummary(err?.message || "Kechirasiz, sun'iy intellekt hozirda band.");
    } finally {
      setIsSummarizing(false);
    }
  };

  return (
    <div className="pb-24 text-[#1C1917]">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 pt-3 sm:pt-4 space-y-3.5">
        {/* 3D Eco Media Hero */}
        <Eco3DSurface variant="charcoal" className="relative overflow-hidden rounded-2xl p-3 sm:p-4 text-white">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl border border-[#8B5A3C]/60 overflow-hidden shrink-0">
                <img
                  src={ECO_PHOTOS.mediaCamera}
                  alt="Eco Media"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0 space-y-0.5">
                <EcoMetaLine
                  items={['Eco Media', 'Foto & Video Faoliyat', `${visibleSubmissions.length} ta material`]}
                  className="text-[#E06A59]"
                />
                <h1 className="font-display text-lg sm:text-2xl font-black tracking-tight leading-tight text-white">
                  Eco <span className="text-[#6EE7B7]">Media</span>
                </h1>
                <p className="text-[11px] sm:text-xs text-[#D6CEC5] max-w-xl">
                  Ekologik foto va videolarni yuklang, tasdiqlangach EcoCoin yuting.
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowUploadPanel(prev => !prev)}
              className="min-h-[40px] px-4 py-2 eco-btn-crimson rounded-xl text-xs flex items-center gap-1.5 w-fit cursor-pointer shrink-0"
            >
              <Upload className="w-3.5 h-3.5" />
              {showUploadPanel ? 'Panelni Yopish' : 'Eko-Faoliyat Yuklash'}
            </button>
          </div>
        </Eco3DSurface>

        {/* Upload Activity Media Panel */}
        {showUploadPanel && (
          <Eco3DSurface variant="panel" className="p-3 sm:p-4 rounded-2xl">
            <form
              onSubmit={handleSubmitActivityMedia}
              className="space-y-4"
            >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#3F7950]/15 pb-3">
              <div>
                <h2 className="text-base font-black tracking-tight text-[#26352A]">Eko-Faoliyat Foto / Video Yuborish</h2>
                <p className="text-xs text-[#73776C]">
                  Faqat moderator tasdig‘idan so‘ng EcoCoin beriladi. Takroriy fayllar avtomatik bloklanadi.
                </p>
              </div>
              <div className="px-3 py-1.5 rounded-xl eco-well text-xs font-bold text-[#3F7950] tabular-nums shrink-0">
                Mukofot: +{activityCategoryOptions.find(c => c.id === uploadCat)?.coins || 0} ECO
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div>
                  <label className="text-[11px] font-bold text-[#73776C]">Faoliyat Toifasi</label>
                  <select
                    value={uploadCat}
                    onChange={e => setUploadCat(e.target.value as MediaCategory)}
                    className="mt-1 w-full min-h-[44px] px-3.5 py-2.5 rounded-xl eco-glass-input text-xs font-bold outline-none"
                  >
                    {activityCategoryOptions.map(opt => (
                      <option key={opt.id} value={opt.id} className="bg-[#F5F1E7] text-[#26352A]">
                        {opt.label} (+{opt.coins} ECO)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-[#73776C]">Faoliyat Tavsifi</label>
                  <textarea
                    rows={3}
                    value={uploadDesc}
                    onChange={e => setUploadDesc(e.target.value)}
                    placeholder="Masalan: Maktabimiz bog‘iga 12 tup chinor ko‘chati ekdik..."
                    className="mt-1 w-full px-3.5 py-2.5 rounded-xl eco-glass-input text-xs font-medium outline-none"
                  />
                </div>
              </div>

              <div className="relative border-2 border-dashed border-[#3F7950]/35 rounded-2xl aspect-video flex flex-col items-center justify-center eco-glass-subtle overflow-hidden cursor-pointer">
                <input
                  type="file"
                  accept="image/*,video/*"
                  onChange={handleMediaFilePick}
                  className="absolute inset-0 opacity-0 cursor-pointer z-10"
                />
                {uploadedUrl ? (
                  uploadedType === 'video' ? (
                    <video src={uploadedUrl} controls className="w-full h-full object-cover z-20" />
                  ) : (
                    <img src={uploadedUrl} alt="Preview" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                  )
                ) : (
                  <div className="text-center p-4 space-y-2">
                    <div className="flex items-center justify-center gap-2 text-[#3F7950]">
                      <Camera className="w-6 h-6" />
                      <FileVideo className="w-6 h-6" />
                    </div>
                    <div className="text-xs font-bold text-[#26352A]">
                      {isUploadingFile ? 'Yuklanmoqda...' : 'Foto yoki Video Tanlang (15 MB gacha)'}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {uploadError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}

            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowUploadPanel(false)}
                className="min-h-[44px] px-4 py-2 rounded-xl eco-glass-subtle text-[#73776C] hover:text-[#26352A] text-xs font-bold cursor-pointer"
              >
                Bekor qilish
              </button>
              <button
                type="submit"
                disabled={isUploadingFile || isSubmittingMedia || !uploadedUrl}
                className="min-h-[44px] px-5 py-2 rounded-xl eco-btn-neon disabled:opacity-40 text-xs cursor-pointer"
              >
                {isSubmittingMedia ? 'Yuborilmoqda...' : 'Moderatsiyaga Yuborish'}
              </button>
            </div>
          </form>
          </Eco3DSurface>
        )}

        {/* Community Verified & User Submitted Media Gallery */}
        <section className="space-y-4">
          <EcoSectionHeader
            variant="charcoal"
            eyebrow="Tasdiqlangan ishtirok"
            title="Hamjamiyat Eko-Medialari"
            subtitle="O‘quvchilar va Eko-Elchilarning tasdiqlangan ishlari"
            icon={<Camera className="w-5 h-5" />}
            action={
              <select
                value={mediaFilterCat}
                onChange={e => setMediaFilterCat(e.target.value as any)}
                className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#2C2420] border border-[#8B5A3C]/55 text-white text-xs font-bold outline-none"
              >
                <option value="all" className="bg-[#1E1916] text-white">Barcha faoliyatlar</option>
                {activityCategoryOptions.map(c => (
                  <option key={c.id} value={c.id} className="bg-[#1E1916] text-white">{c.label}</option>
                ))}
              </select>
            }
          />

          {visibleSubmissions.length === 0 ? (
            <Eco3DSurface variant="card" className="p-8 text-center rounded-2xl text-xs text-[#73776C] font-bold">
              Hozircha tasdiqlangan eko-media yuklanmagan — birinchi bo‘lib yuklang!
            </Eco3DSurface>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {visibleSubmissions.slice(0, 12).map(item => (
                <Eco3DSurface
                  key={item.id}
                  variant="card"
                  interactiveTilt
                  className="rounded-2xl overflow-hidden flex flex-col"
                >
                  <div className="aspect-video bg-[#E8DCC5] relative eco-photo-frame rounded-none">
                    {item.mediaType === 'video' ? (
                      <video src={item.mediaUrl} controls className="w-full h-full object-cover" />
                    ) : (
                      <img
                        src={item.mediaUrl || ECO_PHOTOS.youthPlanting}
                        onError={(e) => { e.currentTarget.src = ECO_PHOTOS.youthPlanting; }}
                        alt={item.description}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    )}
                    <span
                      className={`absolute top-2 right-2 px-2 py-0.5 rounded-md text-[10px] font-black uppercase shadow-sm ${
                        item.status === 'APPROVED'
                          ? 'bg-[#3F7950] text-[#F5F1E7]'
                          : item.status === 'REJECTED'
                          ? 'bg-rose-600 text-white'
                          : 'bg-[#D6A83E] text-[#26352A]'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <div className="p-3 space-y-1.5 flex-1 flex flex-col">
                    <div className="text-[11px] font-bold text-[#3F7950]">
                      {activityCategoryOptions.find(c => c.id === item.activityCategory)?.label || item.activityCategory}
                    </div>
                    <p className="text-xs font-medium text-[#26352A] line-clamp-2">{item.description}</p>
                    {item.moderatorNote && (
                      <p className="text-[11px] text-[#8B6545] font-semibold">Izoh: {item.moderatorNote}</p>
                    )}
                    <div className="pt-2 border-t border-[#3F7950]/15 flex items-center justify-between gap-2 text-[11px] text-[#73776C] mt-auto tabular-nums">
                      <EcoMetaLine items={[item.userName, item.schoolName]} className="min-w-0 truncate" />
                      <span className="font-bold text-[#3F7950] shrink-0">
                        {item.awardedCoins > 0 ? `+${item.awardedCoins} ECO` : 'Tekshiruvda'}
                      </span>
                    </div>
                  </div>
                </Eco3DSurface>
              ))}
            </div>
          )}
        </section>

        {/* Navigation & Search Bar for Articles */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-2.5 p-2.5 rounded-xl bg-[#1E1916]/94 border border-[#8B5A3C]/45 shadow-md">
          <div className="flex items-center gap-1 p-1 bg-[#2C2420] rounded-lg overflow-x-auto scrollbar-hide max-w-full">
            {categories.map((cat, idx) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                  activeCategory === cat
                    ? idx % 2 === 0
                      ? 'eco-btn-neon'
                      : 'eco-btn-crimson'
                    : 'text-[#D6CEC5] hover:text-white'
                }`}
              >
                {cat === 'all' ? 'Barchasi' : cat}
              </button>
            ))}
          </div>

          <div className="flex-1 md:max-w-xs relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#D69E2E]" />
            <input
              type="text"
              placeholder="Maqolalarni qidirish..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full min-h-[38px] pl-9 pr-3 py-2 bg-[#2C2420] border border-[#8B5A3C]/50 text-white placeholder:text-[#A89C91] rounded-xl text-xs font-semibold outline-none focus:border-[#6EE7B7]"
            />
          </div>
        </div>

        {/* Featured Big Article Card */}
        {filteredArticles.length > 0 && !searchQuery && activeCategory === 'all' && (
          <Eco3DSurface
            variant="card"
            interactiveTilt
            role="button"
            tabIndex={0}
            onClick={() => setSelectedArticle(filteredArticles[0])}
            onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelectedArticle(filteredArticles[0]); } }}
            className="group rounded-2xl overflow-hidden border-l-4 border-l-[#B84233] hover:border-[#2D6A42]/50 transition-all cursor-pointer grid grid-cols-1 lg:grid-cols-12"
          >
            <div className="lg:col-span-6 aspect-video lg:aspect-auto relative overflow-hidden bg-[#2C2420]">
              <img
                src={filteredArticles[0].imageUrl}
                onError={(e) => { e.currentTarget.src = ECO_PHOTOS.greenPark; }}
                alt={filteredArticles[0].title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-lg bg-[#B84233] text-white text-[10px] font-black uppercase shadow-sm">
                Top Maqola
              </div>
            </div>

            <div className="lg:col-span-6 p-3.5 sm:p-4 flex flex-col justify-center space-y-3">
              <div className="space-y-1.5">
                <EcoMetaLine items={[filteredArticles[0].category, filteredArticles[0].readTime]} className="text-[#6D442B] font-bold" />
                <h2 className="font-display text-lg sm:text-xl font-black text-[#1C1917] leading-tight tracking-tight">
                  {filteredArticles[0].title}
                </h2>
                <p className="text-xs text-[#5C554E] leading-relaxed line-clamp-3">
                  {filteredArticles[0].excerpt}
                </p>
              </div>
              <div className="pt-3 border-t border-[#3F7950]/15 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#73776C] truncate">{filteredArticles[0].author}</span>
                <div className="flex items-center gap-3 shrink-0">
                  {(() => {
                    const tgPostUrl = resolveNewsTelegramPostUrl(filteredArticles[0]);
                    if (!tgPostUrl) return null;
                    return (
                      <a
                        href={tgPostUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={e => {
                          e.stopPropagation();
                          if (isInsideTelegramWebApp()) {
                            e.preventDefault();
                            openAdTargetUrl(tgPostUrl);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl bg-[#3F7950] hover:bg-[#356844] text-[#F5F1E7] text-[11px] font-bold transition-colors"
                      >
                        <span>Batafsil o‘qish</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    );
                  })()}
                  <span className="flex items-center gap-1.5 text-xs font-black text-[#3F7950]">
                    O‘qish <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </div>
            </div>
          </Eco3DSurface>
        )}

        <EcoAdBanner placement="media_sidebar" />

        {/* Grid of Other Articles */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredArticles.slice(activeCategory === 'all' && !searchQuery ? 1 : 0).map(article => (
            <Eco3DSurface
              key={article.id}
              variant="card"
              interactiveTilt
              role="button"
              tabIndex={0}
              onClick={() => setSelectedArticle(article)}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelectedArticle(article); } }}
              className="group rounded-2xl overflow-hidden hover:border-[#3F7950]/35 transition-all cursor-pointer flex flex-col"
            >
              <div className="h-36 w-full relative overflow-hidden bg-[#E8DCC5]">
                <img
                  src={article.imageUrl}
                  onError={(e) => { e.currentTarget.src = ECO_PHOTOS.knowledgeDesk; }}
                  alt={article.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-lg bg-black/75 text-[10px] font-bold text-white">
                  {article.category}
                </div>
              </div>

              <div className="p-3 space-y-1.5 flex-1">
                <div className="flex items-center justify-between text-[10.5px] font-semibold text-[#73776C]">
                  <span>{article.date}</span>
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {article.readTime}</span>
                </div>
                <h3 className="font-black text-xs sm:text-sm text-[#26352A] tracking-tight line-clamp-2">{article.title}</h3>
                <p className="text-[11px] text-[#73776C] line-clamp-2">{article.excerpt}</p>
              </div>

              <div className="px-3 pb-2.5 pt-2 border-t border-[#3F7950]/15 flex items-center justify-between gap-2 text-[11px] font-semibold text-[#73776C] mt-auto">
                <span className="truncate max-w-[140px]">{article.author}</span>
                <div className="flex items-center gap-2 shrink-0">
                  {(() => {
                    const tgPostUrl = resolveNewsTelegramPostUrl(article);
                    if (!tgPostUrl) return null;
                    return (
                      <a
                        href={tgPostUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={e => {
                          e.stopPropagation();
                          if (isInsideTelegramWebApp()) {
                            e.preventDefault();
                            openAdTargetUrl(tgPostUrl);
                          }
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#3F7950] hover:bg-[#356844] text-[#F5F1E7] text-[11px] font-bold transition-colors"
                      >
                        <span>Batafsil o‘qish</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    );
                  })()}
                  <span className="flex items-center gap-1 font-mono text-[#3F7950] tabular-nums">
                    <Eye className="w-3.5 h-3.5" />
                    {article.views.toLocaleString()}
                  </span>
                </div>
              </div>
            </Eco3DSurface>
          ))}
        </div>

        {/* Video Masterclasses */}
        <div className="space-y-3">
          <EcoSectionHeader
            variant="charcoal"
            eyebrow="EcoHero Academy"
            title="Video Kurslar"
            subtitle="Amaliy ekologik ko‘nikmalarni o‘rganing"
            icon={<Youtube className="w-4 h-4 text-[#E06A59]" />}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              { title: 'Plastikni saralash sirlari', author: 'Sanfa Academy', duration: '4:20', image: resolveMediaUrl(resolveSiteImage('mediaCameraUrl', ECO_PHOTOS.recyclingHub)) },
              { title: "Daraxtni to'g'ri sug'orish", author: 'Yashil Makon', duration: '3:45', image: resolveMediaUrl(resolveSiteImage('missionPlantingPhotoUrl', ECO_PHOTOS.youthPlanting)) },
              { title: 'Quyosh panelini tanlash', author: 'Green Tech', duration: '6:12', image: resolveMediaUrl(resolveSiteImage('missionDefaultPhotoUrl', ECO_PHOTOS.tashkentSchool)) },
            ].map((vid, i) => (
              <Eco3DSurface key={i} variant="card" interactiveTilt className="group relative aspect-video rounded-2xl overflow-hidden border border-[#8B5A3C]/40">
                <img
                  src={vid.image}
                  onError={(e) => { e.currentTarget.src = ECO_PHOTOS.recyclingHub; }}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  alt={vid.title}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1E1916]/90 via-black/35 to-black/25" />
                <div className="absolute inset-0 flex flex-col justify-between p-3">
                  <div className="flex justify-between items-start">
                    <span className="px-2 py-0.5 rounded-lg bg-[#1E1916]/85 border border-white/15 text-[10px] font-bold text-white">Video Dars</span>
                    <span className="px-2 py-0.5 rounded-lg bg-[#B84233] text-white text-[10px] font-black tabular-nums">{vid.duration}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-[#2D6A42] border border-white/25 flex items-center justify-center text-white shrink-0">
                      <Play className="w-3.5 h-3.5 fill-current" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-white font-black text-xs sm:text-sm truncate">{vid.title}</h4>
                      <p className="text-[#D6CEC5] text-[10.5px] font-semibold">{vid.author}</p>
                    </div>
                  </div>
                </div>
              </Eco3DSurface>
            ))}
          </div>
        </div>

        {/* Academy Module */}
        <Eco3DSurface variant="brown" className="p-3.5 sm:p-4 rounded-2xl text-white space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center text-[#FCD34D] shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#FCD34D]">Eko-Hero Akademiyasi</div>
              <h3 className="text-sm sm:text-base font-black text-white tracking-tight">Bilim va Amaliyot</h3>
              <p className="text-[11px] text-white/80">Har bir ekologik modulni yakunlab, amaliy topshiriq yuklang va EcoCoin jamg‘aring.</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              { title: "Global Iqlim O'zgarishi", level: "Boshlang'ich", progress: 40 },
              { title: 'Chiqindilarni Boshqarish', level: "O'rta", progress: 15 },
            ].map((mod, i) => (
              <div key={i} className="p-3 rounded-xl bg-[#1E1916]/65 border border-white/15 space-y-2 text-white">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-xs sm:text-sm font-black text-white">{mod.title}</h4>
                    <div className="text-[11px] font-bold text-[#D6CEC5]">{mod.level} · {mod.progress}% bajarildi</div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#6EE7B7]" />
                </div>
                <div className="w-full h-1.5 bg-white/15 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-[#2D6A42] to-[#6EE7B7] rounded-full" style={{ width: `${mod.progress}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Eco3DSurface>
      </div>

      {/* Article Detail Modal */}
      <AnimatePresence>
        {selectedArticle && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div
              onClick={() => { setSelectedArticle(null); setAiSummary(null); }}
              className="absolute inset-0 bg-[#26352A]/45 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-2xl eco-glass-modal rounded-3xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="relative h-56 shrink-0 bg-[#E8DCC5]">
                <img
                  src={selectedArticle.imageUrl}
                  onError={(e) => { e.currentTarget.src = ECO_PHOTOS.greenPark; }}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                  alt={selectedArticle.title}
                />
                <button
                  onClick={() => { setSelectedArticle(null); setAiSummary(null); }}
                  aria-label="Yopish"
                  className="absolute top-3.5 right-3.5 min-h-[44px] min-w-[44px] flex items-center justify-center bg-black/65 hover:bg-black/80 rounded-xl text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 sm:p-6 space-y-4 overflow-y-auto text-[#26352A]">
                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-[#3F7950]">
                    {selectedArticle.category} · {selectedArticle.date}
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[#26352A]">{selectedArticle.title}</h2>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <button
                    onClick={generateAiSummary}
                    disabled={isSummarizing}
                    className="min-h-[44px] flex items-center gap-2 px-4 py-2 bg-[#EAF3EC] border border-[#3F7950]/25 text-[#3F7950] rounded-xl text-xs font-bold cursor-pointer disabled:opacity-50"
                  >
                    <Sparkles className="w-4 h-4" />
                    {isSummarizing ? 'Tahlil qilinmoqda...' : aiSummary ? 'AI Xulosani yangilash' : 'AI Xulosa'}
                  </button>
                  <button
                    onClick={handleShare}
                    className="min-h-[44px] flex items-center gap-2 px-4 py-2 eco-glass-subtle text-[#26352A] rounded-xl text-xs font-bold cursor-pointer"
                  >
                    <Share2 className="w-4 h-4" /> {copied ? 'Nusxalandi!' : 'Ulashish'}
                  </button>
                  {(() => {
                    const tgPostUrl = resolveNewsTelegramPostUrl(selectedArticle);
                    if (!tgPostUrl) return null;
                    return (
                      <a
                        href={tgPostUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={e => {
                          if (isInsideTelegramWebApp()) {
                            e.preventDefault();
                            openAdTargetUrl(tgPostUrl);
                          }
                        }}
                        className="min-h-[44px] flex items-center gap-2 px-4 py-2 eco-btn-neon rounded-xl text-xs transition-colors"
                      >
                        <span>Batafsil o‘qish</span>
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    );
                  })()}
                </div>

                {aiSummary && (
                  <div className="p-4 eco-glass-subtle border-[#3F7950]/25 rounded-2xl space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-black text-[#3F7950]">
                      <Lightbulb className="w-4 h-4" /> AI Xulosasi
                    </div>
                    <p className="text-xs text-[#26352A] leading-relaxed">{aiSummary}</p>
                  </div>
                )}

                <div className="space-y-3 text-sm text-[#73776C] leading-relaxed">
                  <p className="font-bold text-[#26352A]">{selectedArticle.excerpt}</p>
                  <p>{selectedArticle.content}</p>
                </div>

                <div className="pt-3 border-t border-[#3F7950]/15 flex items-center gap-2.5 text-xs font-bold text-[#26352A]">
                  <BookOpen className="w-4 h-4 text-[#3F7950]" /> Muallif: {selectedArticle.author}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
