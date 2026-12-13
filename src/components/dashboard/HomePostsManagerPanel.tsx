import React, { useEffect, useState } from 'react';
import {
  Megaphone,
  Plus,
  Pin,
  Trash2,
  Edit3,
  Pause,
  Play,
  ExternalLink,
  Upload,
  Check,
  X,
  Send,
  Video,
} from 'lucide-react';
import { useEco } from '../../context/EcoContext';
import { HomePost, HomePostCategory } from '../../types/eco';
import {
  ECOHERO_NEWS_CHANNEL_URL,
  ECOHERO_NEWS_CHANNEL_USERNAME,
  isGenericEcoHerouzChannelUrl,
  resolveNewsTelegramPostUrl,
  validateEcoHerouzPostInput,
} from '../../utils/telegramNews';
import { ECO_PHOTOS } from '../../utils/ecoPhotos';
import {
  AnimatedMetricNumber,
  Eco3DSurface,
  EcoMetaLine,
  EcoSectionHeader,
} from '../common/Eco3DPrimitives';

const CATEGORY_LABELS: Record<HomePostCategory, string> = {
  bot_news: 'Bot yangiligi',
  channel_ad: 'Telegram kanal reklamasi',
  website: 'Sayt / Foydali havola',
  school_event: 'Maktab tadbiri',
  news: 'Eko-yangilik',
};

export const HomePostsManagerPanel: React.FC = () => {
  const {
    user,
    apiFetch,
    homePosts,
    createHomePost,
    updateHomePost,
    deleteHomePost,
    uploadMediaFile,
    showNotification,
  } = useEco();

  const isSuperAdmin = user.role === 'super_admin';
  const [managedPosts, setManagedPosts] = useState<HomePost[]>(homePosts);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<HomePostCategory>('bot_news');
  const [ctaText, setCtaText] = useState('');
  const [ctaUrl, setCtaUrl] = useState('');
  const [telegramPostInput, setTelegramPostInput] = useState('');
  const [imageUrl, setImageUrl] = useState<string>(ECO_PHOTOS.schoolCourtyard);
  const [videoUrl, setVideoUrl] = useState('');
  const [isPinned, setIsPinned] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editCtaText, setEditCtaText] = useState('');
  const [editCtaUrl, setEditCtaUrl] = useState('');
  const [editTelegramPostInput, setEditTelegramPostInput] = useState('');
  const [editImageUrl, setEditImageUrl] = useState('');
  const [editVideoUrl, setEditVideoUrl] = useState('');

  const refreshManaged = async () => {
    if (!isSuperAdmin) return;
    try {
      const res = await apiFetch('/api/home-posts?scope=manage');
      const data = await res.json();
      if (res.ok && data.success && Array.isArray(data.posts)) {
        setManagedPosts(data.posts);
      }
    } catch {
      setManagedPosts(homePosts);
    }
  };

  useEffect(() => {
    if (isSuperAdmin) {
      refreshManaged();
    }
  }, [homePosts.length, isSuperAdmin]);

  if (!isSuperAdmin) {
    return null;
  }

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    mode: 'create' | 'edit' = 'create'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const uploaded = await uploadMediaFile(file, file.name);
      if (uploaded.success && uploaded.url) {
        if (mode === 'edit') setEditImageUrl(uploaded.url);
        else setImageUrl(uploaded.url);
        showNotification('Post rasmi yuklandi', 'success');
      } else {
        showNotification(uploaded.error || 'Rasm yuklanmadi', 'warning');
      }
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const handleVideoUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    mode: 'create' | 'edit' = 'create'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 80 * 1024 * 1024) {
      showNotification('Video hajmi 80 MB dan oshmasligi kerak', 'warning');
      e.target.value = '';
      return;
    }
    setIsUploadingVideo(true);
    try {
      const uploaded = await uploadMediaFile(file, file.name);
      if (uploaded.success && uploaded.url) {
        if (mode === 'edit') setEditVideoUrl(uploaded.url);
        else setVideoUrl(uploaded.url);
        showNotification('Post videosi yuklandi', 'success');
      } else {
        showNotification(uploaded.error || 'Video yuklanmadi', 'warning');
      }
    } finally {
      setIsUploadingVideo(false);
      e.target.value = '';
    }
  };

  const createTgPreview = validateEcoHerouzPostInput(telegramPostInput);
  const editTgPreview = validateEcoHerouzPostInput(editTelegramPostInput);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      showNotification('Post sarlavhasi va matnini kiriting', 'warning');
      return;
    }
    if (!createTgPreview.valid) {
      showNotification(createTgPreview.error || 'Telegram post havolasi noto‘g‘ri', 'warning');
      return;
    }
    if (isGenericEcoHerouzChannelUrl(ctaUrl)) {
      showNotification(
        `Umumiy kanal havolasi emas, aniq post ID yoki ${ECOHERO_NEWS_CHANNEL_URL}/POST_ID kiriting`,
        'warning'
      );
      return;
    }
    setIsSaving(true);
    const res = await createHomePost({
      title: title.trim(),
      content: content.trim(),
      category,
      imageUrl: imageUrl.trim() || ECO_PHOTOS.schoolCourtyard,
      videoUrl: videoUrl.trim() || undefined,
      ctaText: ctaText.trim() || undefined,
      ctaUrl: ctaUrl.trim() || undefined,
      telegramPostId: createTgPreview.normalized?.postId || '',
      telegramPostUrl: createTgPreview.normalized?.postUrl || '',
      telegramPostInput: telegramPostInput.trim(),
      isPinned,
    });
    setIsSaving(false);
    if (res.success) {
      setTitle('');
      setContent('');
      setVideoUrl('');
      setCtaText('');
      setCtaUrl('');
      setTelegramPostInput('');
      setIsPinned(false);
      await refreshManaged();
    }
  };

  const startEdit = (post: HomePost) => {
    setEditingId(post.id);
    setEditTitle(post.title);
    setEditContent(post.content);
    setEditCtaText(post.ctaText || '');
    setEditCtaUrl(post.ctaUrl || '');
    setEditTelegramPostInput(post.telegramPostUrl || post.telegramPostId || '');
    setEditImageUrl(post.imageUrl || '');
    setEditVideoUrl(post.videoUrl || '');
  };

  const handleSaveEdit = async (id: string) => {
    if (!editTitle.trim() || !editContent.trim()) return;
    if (!editTgPreview.valid) {
      showNotification(editTgPreview.error || 'Telegram post havolasi noto‘g‘ri', 'warning');
      return;
    }
    if (isGenericEcoHerouzChannelUrl(editCtaUrl)) {
      showNotification(
        `Umumiy kanal havolasi emas, aniq post ID yoki ${ECOHERO_NEWS_CHANNEL_URL}/POST_ID kiriting`,
        'warning'
      );
      return;
    }
    const res = await updateHomePost(id, {
      title: editTitle.trim(),
      content: editContent.trim(),
      ctaText: editCtaText.trim(),
      ctaUrl: editCtaUrl.trim(),
      telegramPostId: editTgPreview.normalized?.postId || '',
      telegramPostUrl: editTgPreview.normalized?.postUrl || '',
      telegramPostInput: editTelegramPostInput.trim(),
      imageUrl: editImageUrl.trim() || undefined,
      videoUrl: editVideoUrl.trim(),
    });
    if (res.success) {
      setEditingId(null);
      await refreshManaged();
    }
  };

  return (
    <Eco3DSurface variant="panel" className="p-4 sm:p-5 rounded-3xl space-y-4">
      <EcoSectionHeader
        eyebrow="Nashriyot va Yangiliklar"
        title="Asosiy Sahifa Postlari Boshqaruvi"
        subtitle="Botdagi yangiliklar, sayt havolalari, Telegram kanal reklamalari va maktab e’lonlarini bosh sahifaga joylashtiring."
        icon={<Megaphone className="w-5 h-5" />}
        action={
          <span className="px-3 py-1.5 rounded-xl eco-well text-xs font-black text-[#00F5A0]">
            <AnimatedMetricNumber value={managedPosts.length} suffix=" ta post" />
          </span>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Create Post Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-5 space-y-3 p-4 rounded-2xl eco-well">
          <div className="text-xs font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5 text-[#00F5A0]" />
            <span>Yangi post qo‘shish</span>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-emerald-100/80 mb-1">Post turi</label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value as HomePostCategory)}
              className="w-full min-h-[42px] px-3 py-2 rounded-xl eco-glass-input text-xs outline-none"
            >
              <option value="bot_news" className="bg-[#041B12] text-white">Bot yangiligi</option>
              <option value="channel_ad" className="bg-[#041B12] text-white">Telegram kanal reklamasi</option>
              <option value="website" className="bg-[#041B12] text-white">Sayt / Foydali havola</option>
              <option value="school_event" className="bg-[#041B12] text-white">Maktab tadbiri</option>
              <option value="news" className="bg-[#041B12] text-white">Eko-yangilik</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-emerald-100/80 mb-1">Sarlavha</label>
            <input
              type="text"
              required
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Masalan: @Ecoheros_bot yangi eko-tanlovi!"
              className="w-full min-h-[42px] px-3 py-2 rounded-xl eco-glass-input text-xs outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-emerald-100/80 mb-1">Post matni</label>
            <textarea
              rows={3}
              required
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder="Batafsil ma'lumot, e'lon yoki hamkor kanal haqida yozing..."
              className="w-full px-3 py-2 rounded-xl eco-glass-input text-xs resize-none outline-none"
            />
          </div>

          <div className="space-y-1.5 p-3 rounded-xl eco-well border border-emerald-500/20">
            <label className="flex items-center justify-between gap-2 text-[11px] font-semibold text-emerald-300">
              <span className="flex items-center gap-1.5">
                <Send className="w-3.5 h-3.5 text-[#00F5A0]" />
                <span>Telegram post ID yoki havolasi ({ECOHERO_NEWS_CHANNEL_USERNAME})</span>
              </span>
              <span className="text-[10px] font-mono text-emerald-100/60">ixtiyoriy</span>
            </label>
            <input
              type="text"
              value={telegramPostInput}
              onChange={e => setTelegramPostInput(e.target.value)}
              placeholder={`Masalan: 125 yoki ${ECOHERO_NEWS_CHANNEL_URL}/125`}
              className="w-full min-h-[40px] px-3 py-1.5 rounded-lg eco-glass-input text-xs font-mono outline-none"
            />
            {telegramPostInput.trim() ? (
              createTgPreview.valid && createTgPreview.normalized ? (
                <p className="text-[11px] text-[#00F5A0] font-mono truncate">
                  «Batafsil o‘qish» → {createTgPreview.normalized.postUrl}
                </p>
              ) : (
                <p className="text-[11px] text-rose-400 font-medium">{createTgPreview.error}</p>
              )
            ) : (
              <p className="text-[10px] text-emerald-100/60">
                Bo‘sh qoldirilsa, yangilikda «Batafsil o‘qish» tugmasi chiqmaydi.
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-semibold text-emerald-100/80 mb-1">Tugma matni (ixtiyoriy)</label>
              <input
                type="text"
                value={ctaText}
                onChange={e => setCtaText(e.target.value)}
                placeholder="Batafsil o‘qish"
                className="w-full min-h-[42px] px-3 py-2 rounded-xl eco-glass-input text-xs outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-emerald-100/80 mb-1">Qo‘shimcha havola (ixtiyoriy)</label>
              <input
                type="text"
                value={ctaUrl}
                onChange={e => setCtaUrl(e.target.value)}
                placeholder="https://..."
                className="w-full min-h-[42px] px-3 py-2 rounded-xl eco-glass-input text-xs font-mono outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[11px] font-semibold text-emerald-100/80">Rasm manzili yoki yuklash</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={imageUrl}
                onChange={e => setImageUrl(e.target.value)}
                placeholder="https://... yoki rasm yuklang"
                className="flex-1 min-w-0 min-h-[42px] px-3 py-2 rounded-xl eco-glass-input text-xs font-mono outline-none"
              />
              <label className="min-h-[42px] px-3 py-2 rounded-xl eco-glass-subtle hover:border-[#00F5A0]/45 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shrink-0">
                <Upload className="w-3.5 h-3.5 text-[#00F5A0]" />
                <span>{isUploading ? '...' : 'Yuklash'}</span>
                <input type="file" accept="image/*" onChange={e => handleImageUpload(e, 'create')} className="hidden" />
              </label>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[11px] font-semibold text-emerald-100/80">
              Video manzili yoki yuklash (ixtiyoriy, 80 MB gacha)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={videoUrl}
                onChange={e => setVideoUrl(e.target.value)}
                placeholder="https://... yoki video yuklang"
                className="flex-1 min-w-0 min-h-[42px] px-3 py-2 rounded-xl eco-glass-input text-xs font-mono outline-none"
              />
              <label className="min-h-[42px] px-3 py-2 rounded-xl border border-purple-400/35 bg-purple-500/15 text-purple-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer shrink-0 hover:border-purple-400">
                <Video className="w-3.5 h-3.5" />
                <span>{isUploadingVideo ? '...' : 'Video'}</span>
                <input type="file" accept="video/*" onChange={e => handleVideoUpload(e, 'create')} className="hidden" />
              </label>
              {videoUrl && (
                <button
                  type="button"
                  onClick={() => setVideoUrl('')}
                  title="Videoni olib tashlash"
                  className="min-h-[42px] px-2.5 rounded-xl border border-rose-500/30 text-rose-300 hover:bg-rose-500/15 cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-emerald-100/85 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={isPinned}
              onChange={e => setIsPinned(e.target.checked)}
              className="rounded border-emerald-500/30 bg-[#041B12] text-[#00F5A0] focus:ring-[#00F5A0]"
            />
            <span>Asosiy sahifada eng yuqorida (qadab) ko‘rsatish</span>
          </label>

          <button
            type="submit"
            disabled={isSaving}
            className="w-full min-h-[44px] py-2.5 rounded-xl eco-btn-neon eco-pressable disabled:opacity-50 text-xs cursor-pointer transition-all"
          >
            {isSaving ? 'Joylashtirilmoqda...' : 'Asosiy sahifaga chiqarish'}
          </button>
        </form>

        {/* Managed Posts List */}
        <div className="lg:col-span-7 space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
          {managedPosts.length === 0 ? (
            <div className="py-12 text-center text-xs text-emerald-100/65 eco-well rounded-2xl border border-dashed border-emerald-500/25">
              Hozircha siz boshqarayotgan postlar yo‘q. Chap tarafdan yangi post qo‘shing.
            </div>
          ) : (
            managedPosts.map(post => (
              <div key={post.id} className="p-3.5 rounded-2xl eco-well space-y-2.5">
                {editingId === post.id ? (
                  <div className="p-3 rounded-xl eco-glass-subtle space-y-2.5">
                    <input
                      type="text"
                      value={editTitle}
                      onChange={e => setEditTitle(e.target.value)}
                      className="w-full min-h-[40px] px-3 py-1.5 rounded-lg eco-glass-input text-xs font-bold outline-none"
                    />
                    <textarea
                      rows={2}
                      value={editContent}
                      onChange={e => setEditContent(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg eco-glass-input text-xs resize-none outline-none"
                    />
                    <div className="space-y-1">
                      <input
                        type="text"
                        value={editTelegramPostInput}
                        onChange={e => setEditTelegramPostInput(e.target.value)}
                        placeholder={`Post ID (125) yoki ${ECOHERO_NEWS_CHANNEL_URL}/125`}
                        className="w-full min-h-[40px] px-3 py-1.5 rounded-lg eco-glass-input text-xs font-mono outline-none"
                      />
                      {editTelegramPostInput.trim() && (
                        editTgPreview.valid && editTgPreview.normalized ? (
                          <p className="text-[10px] text-[#00F5A0] font-mono truncate">
                            {editTgPreview.normalized.postUrl}
                          </p>
                        ) : (
                          <p className="text-[10px] text-rose-400">{editTgPreview.error}</p>
                        )
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={editCtaText}
                        onChange={e => setEditCtaText(e.target.value)}
                        placeholder="Tugma matni"
                        className="min-h-[40px] px-3 py-1.5 rounded-lg eco-glass-input text-xs outline-none"
                      />
                      <input
                        type="text"
                        value={editCtaUrl}
                        onChange={e => setEditCtaUrl(e.target.value)}
                        placeholder="Qo‘shimcha havola (https://...)"
                        className="min-h-[40px] px-3 py-1.5 rounded-lg eco-glass-input text-xs font-mono outline-none"
                      />
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={editImageUrl}
                        onChange={e => setEditImageUrl(e.target.value)}
                        placeholder="Rasm havolasi"
                        className="flex-1 min-w-0 min-h-[40px] px-3 py-1.5 rounded-lg eco-glass-input text-xs font-mono outline-none"
                      />
                      <label className="min-h-[40px] px-3 py-1.5 rounded-lg eco-glass-subtle text-white text-xs font-semibold flex items-center gap-1 cursor-pointer shrink-0">
                        <Upload className="w-3.5 h-3.5 text-[#00F5A0]" />
                        <span>Rasm</span>
                        <input type="file" accept="image/*" onChange={e => handleImageUpload(e, 'edit')} className="hidden" />
                      </label>
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={editVideoUrl}
                        onChange={e => setEditVideoUrl(e.target.value)}
                        placeholder="Video havolasi (ixtiyoriy)"
                        className="flex-1 min-w-0 min-h-[40px] px-3 py-1.5 rounded-lg eco-glass-input text-xs font-mono outline-none"
                      />
                      <label className="min-h-[40px] px-3 py-1.5 rounded-lg border border-purple-400/35 bg-purple-500/15 text-purple-200 text-xs font-semibold flex items-center gap-1 cursor-pointer shrink-0">
                        <Video className="w-3.5 h-3.5" />
                        <span>{isUploadingVideo ? '...' : 'Video'}</span>
                        <input type="file" accept="video/*" onChange={e => handleVideoUpload(e, 'edit')} className="hidden" />
                      </label>
                      {editVideoUrl && (
                        <button
                          type="button"
                          onClick={() => setEditVideoUrl('')}
                          className="min-h-[40px] px-2 py-1.5 rounded-lg border border-rose-500/30 text-rose-300 cursor-pointer shrink-0"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="min-h-[40px] px-3 py-1.5 rounded-lg text-xs text-emerald-100/75 hover:bg-emerald-500/15 flex items-center gap-1 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" /> Bekor
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(post.id)}
                        className="min-h-[40px] px-3 py-1.5 rounded-lg eco-btn-neon text-xs flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" /> Saqlash
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                        <span className="font-bold text-[#00F5A0]">
                          {CATEGORY_LABELS[post.category] || post.category}
                        </span>
                        <span className="text-emerald-100/40">·</span>
                        <span className={post.status === 'active' ? 'text-emerald-300 font-semibold' : 'text-amber-300 font-semibold'}>
                          {post.status === 'active' ? 'Faol' : 'To‘xtatilgan'}
                        </span>
                        {post.isPinned && (
                          <>
                            <span className="text-emerald-100/40">·</span>
                            <span className="text-sky-300 font-semibold">Qadalgan</span>
                          </>
                        )}
                        {post.videoUrl && (
                          <>
                            <span className="text-emerald-100/40">·</span>
                            <span className="inline-flex items-center gap-1 text-purple-300 font-semibold">
                              <Video className="w-3 h-3" /> Video
                            </span>
                          </>
                        )}
                      </div>
                      <h4 className="text-sm font-bold text-white leading-snug">{post.title}</h4>
                      <p className="text-xs text-emerald-100/70 line-clamp-2">{post.content}</p>
                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-emerald-100/60 pt-0.5">
                        <EcoMetaLine items={[post.authorName, post.schoolName]} />
                        {(() => {
                          const tgUrl = resolveNewsTelegramPostUrl(post);
                          const displayUrl =
                            tgUrl ||
                            (post.category !== 'news' && post.ctaUrl && !isGenericEcoHerouzChannelUrl(post.ctaUrl)
                              ? post.ctaUrl
                              : '');
                          if (!displayUrl) return null;
                          return (
                            <a
                              href={displayUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[#00F5A0] hover:underline font-medium"
                            >
                              <ExternalLink className="w-3 h-3" />
                              <span>{tgUrl ? `Batafsil o‘qish (${displayUrl})` : post.ctaText || 'Havola'}</span>
                            </a>
                          );
                        })()}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        title={post.isPinned ? 'Qadashdan olish' : 'Yuqoriga qadash'}
                        onClick={async () => {
                          await updateHomePost(post.id, { isPinned: !post.isPinned });
                          await refreshManaged();
                        }}
                        className={`min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                          post.isPinned
                            ? 'border-sky-400/40 bg-sky-500/15 text-sky-300'
                            : 'border-emerald-500/20 text-emerald-100/65 hover:text-sky-300'
                        }`}
                      >
                        <Pin className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        title={post.status === 'active' ? "To'xtatish" : 'Faollashtirish'}
                        onClick={async () => {
                          await updateHomePost(post.id, { status: post.status === 'active' ? 'paused' : 'active' });
                          await refreshManaged();
                        }}
                        className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg border border-emerald-500/20 text-emerald-100/65 hover:text-amber-300 transition-colors cursor-pointer"
                      >
                        {post.status === 'active' ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        type="button"
                        title="Tahrirlash"
                        onClick={() => startEdit(post)}
                        className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg border border-emerald-500/20 text-emerald-100/65 hover:text-[#00F5A0] transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        title="O'chirish"
                        onClick={async () => {
                          await deleteHomePost(post.id);
                          await refreshManaged();
                        }}
                        className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg border border-emerald-500/20 text-emerald-100/65 hover:text-rose-400 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </Eco3DSurface>
  );
};
