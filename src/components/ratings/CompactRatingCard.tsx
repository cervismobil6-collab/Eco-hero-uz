import React, { useMemo, useState } from 'react';
import { Crown, Medal, Search, Sparkles, X, ChevronRight, Award } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export interface CompactRatingEntry {
  id: string;
  rank: number;
  name: string;
  subtitle?: string;
  score: number;
  scoreLabel?: string;
  xp?: number;
  activitiesCount?: number;
  avatarUrl?: string;
  isMe?: boolean;
  extraMeta?: string;
}

interface CompactRatingCardProps {
  title: string;
  subtitle?: string;
  badgeLabel?: string;
  entries: CompactRatingEntry[];
  myEntry?: CompactRatingEntry | null;
  totalCount?: number;
  loading?: boolean;
  emptyText?: string;
  maxPreview?: number;
  accentIcon?: React.ReactNode;
  scoreUnit?: string;
  onActionClick?: (entry: CompactRatingEntry) => void;
  actionLabel?: string;
}

export const CompactRatingCard: React.FC<CompactRatingCardProps> = ({
  title,
  subtitle,
  badgeLabel,
  entries,
  myEntry,
  totalCount,
  loading = false,
  emptyText = "Hozircha reyting natijalari shakllanmoqda",
  maxPreview = 5,
  accentIcon,
  scoreUnit = 'ball',
  onActionClick,
  actionLabel = 'Sertifikat',
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const topScore = useMemo(() => {
    const first = entries[0]?.score || 0;
    return Math.max(1, first);
  }, [entries]);

  const previewItems = useMemo(() => entries.slice(0, maxPreview), [entries, maxPreview]);

  const showPinnedMyEntry = useMemo(() => {
    if (!myEntry) return false;
    return !previewItems.some(item => item.id === myEntry.id);
  }, [myEntry, previewItems]);

  const filteredModalItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(
      e =>
        e.name.toLowerCase().includes(q) ||
        (e.subtitle || '').toLowerCase().includes(q) ||
        (e.extraMeta || '').toLowerCase().includes(q)
    );
  }, [entries, searchQuery]);

  const renderRankBadge = (rank: number) => {
    if (rank === 1) {
      return (
        <span className="w-7 h-7 rounded-xl bg-gradient-to-br from-[#F0C860] to-[#D6A83E] text-[#26352A] font-mono font-black text-xs flex items-center justify-center shadow-[0_2px_10px_rgba(214,168,62,0.4)] shrink-0">
          <Crown className="w-3.5 h-3.5" />
        </span>
      );
    }
    if (rank === 2) {
      return (
        <span className="w-7 h-7 rounded-xl bg-gradient-to-br from-[#F1F5F9] to-[#CBD5E1] text-[#26352A] font-mono tabular-nums font-black text-xs flex items-center justify-center border border-[#94A3B8]/50 shadow-sm shrink-0">
          2
        </span>
      );
    }
    if (rank === 3) {
      return (
        <span className="w-7 h-7 rounded-xl bg-gradient-to-br from-[#B58A60] to-[#8B6545] text-[#F5F1E7] font-mono tabular-nums font-black text-xs flex items-center justify-center shadow-sm shrink-0">
          3
        </span>
      );
    }
    return (
      <span className="w-7 h-7 rounded-xl bg-[#E8DCC5]/80 border border-[#8B6545]/20 text-[#26352A] font-mono tabular-nums font-bold text-xs flex items-center justify-center shrink-0">
        {rank}
      </span>
    );
  };

  const renderRow = (entry: CompactRatingEntry, compactMode = true) => {
    const pct = Math.max(6, Math.min(100, Math.round((entry.score / topScore) * 100)));
    return (
      <div
        key={`${entry.id}_${entry.rank}`}
        className={`p-2.5 sm:p-3 rounded-2xl border transition-colors ${
          entry.isMe
            ? 'bg-[#EAF3EC] border-[#3F7950]/55 shadow-[0_4px_14px_rgba(63,121,80,0.12)]'
            : entry.rank === 1
            ? 'bg-[#FAF3E3] border-[#D6A83E]/55'
            : entry.rank <= 3
            ? 'bg-[#F5F1E7]/90 border-[#B58A60]/35'
            : 'bg-[#F5F1E7]/80 border-[#8B6545]/18'
        }`}
      >
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            {renderRankBadge(entry.rank)}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-xs sm:text-sm font-extrabold text-[#26352A] truncate">
                  {entry.name}
                </span>
                {entry.isMe && (
                  <span className="px-1.5 py-0.5 rounded-md bg-[#3F7950]/15 border border-[#3F7950]/35 text-[#3F7950] text-[10px] font-black shrink-0">
                    Siz
                  </span>
                )}
              </div>
              <div className="text-[11px] text-[#73776C] truncate">
                {entry.subtitle || 'EcoHero'}
                {typeof entry.activitiesCount === 'number' && ` · ${entry.activitiesCount} faollik`}
              </div>
            </div>
          </div>

          <div className="text-right shrink-0 flex items-center gap-2">
            <div>
              <div className="text-xs sm:text-sm font-black font-mono tabular-nums text-[#8B6545]">
                {entry.score.toLocaleString()} {scoreUnit}
              </div>
              {typeof entry.xp === 'number' && entry.xp > 0 && (
                <div className="text-[10px] font-mono tabular-nums text-[#3F7950] font-semibold">
                  {entry.xp.toLocaleString()} XP
                </div>
              )}
            </div>
            {onActionClick && !compactMode && (
              <button
                type="button"
                onClick={() => onActionClick(entry)}
                className="min-h-[36px] px-2.5 py-1 rounded-lg bg-[#3F7950]/12 border border-[#3F7950]/35 text-[#3F7950] text-[10px] font-bold hover:bg-[#3F7950] hover:text-[#F5F1E7] cursor-pointer"
              >
                {actionLabel}
              </button>
            )}
          </div>
        </div>

        {/* Compact progress bar */}
        <div className="mt-2 h-1.5 w-full rounded-full bg-[#E8DCC5] overflow-hidden">
          <div
            className={`relative overflow-hidden h-full rounded-full transition-all duration-300 ${
              entry.rank === 1
                ? 'eco-progress-sheen bg-gradient-to-r from-[#D6A83E] via-[#69A96B] to-[#3F7950]'
                : 'bg-gradient-to-r from-[#3F7950] to-[#69A96B]'
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    );
  };

  return (
    <>
      <section className="rounded-3xl eco-glass-vivid p-4 sm:p-5 text-[#26352A] space-y-3.5 relative overflow-hidden">
        <div className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full bg-[#D6A83E]/12 blur-2xl" />

        {/* Header */}
        <div className="flex items-start justify-between gap-2.5 relative z-10">
          <div className="min-w-0 space-y-1">
            {badgeLabel && (
              <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-[#3F7950]">
                {accentIcon || <Sparkles className="w-3 h-3" />}
                <span>{badgeLabel}</span>
              </div>
            )}
            <h3 className="font-display text-sm sm:text-base font-black text-[#26352A] leading-snug">
              {title}
            </h3>
            {subtitle && (
              <p className="text-[11px] text-[#73776C] leading-snug">{subtitle}</p>
            )}
          </div>

          {myEntry ? (
            <div className="px-2.5 py-1.5 rounded-xl bg-[#FAF3E3] border border-[#D6A83E]/45 text-right shrink-0">
              <div className="text-[9px] font-bold uppercase text-[#73776C]">O&apos;rningiz</div>
              <div className="text-sm font-black font-mono tabular-nums text-[#3F7950]">
                #{myEntry.rank}
              </div>
            </div>
          ) : (
            <div className="px-2.5 py-1.5 rounded-xl bg-[#E8DCC5]/70 border border-[#8B6545]/25 text-right shrink-0">
              <div className="text-[9px] font-bold uppercase text-[#73776C]">Jami</div>
              <div className="text-sm font-black font-mono tabular-nums text-[#26352A]">
                {(totalCount ?? entries.length).toLocaleString()}
              </div>
            </div>
          )}
        </div>

        {/* Preview List */}
        <div className="space-y-2 relative z-10">
          {loading && entries.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#73776C] font-semibold">
              Reyting yuklanmoqda...
            </div>
          ) : previewItems.length === 0 ? (
            <div className="py-6 text-center text-xs text-[#73776C] eco-well rounded-2xl">
              {emptyText}
            </div>
          ) : (
            <>
              {previewItems.map(entry => renderRow(entry, true))}
              {showPinnedMyEntry && myEntry && (
                <div className="pt-1 space-y-1.5">
                  <div className="text-center text-[10px] font-mono tracking-[0.35em] text-[#8B6545]">
                    ···
                  </div>
                  {renderRow(myEntry, true)}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer CTA */}
        {entries.length > 0 && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="w-full min-h-[44px] px-4 py-2 rounded-xl eco-btn-cream text-[#3F7950] hover:border-[#3F7950]/55 text-xs font-black flex items-center justify-between transition-colors cursor-pointer relative z-10"
          >
            <span className="inline-flex items-center gap-1.5">
              <Medal className="w-3.5 h-3.5 text-[#D6A83E]" />
              <span>Barcha reytinglar ({(totalCount ?? entries.length).toLocaleString()})</span>
            </span>
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </section>

      {/* Full Leaderboard Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 bg-[#26352A]/55 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              className="w-full max-w-2xl rounded-3xl eco-glass-modal text-[#26352A] overflow-hidden flex flex-col max-h-[88vh]"
            >
              <div className="p-4 sm:p-5 border-b border-[#8B6545]/18 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-[#3F7950]">
                    <Award className="w-3.5 h-3.5 text-[#D6A83E]" />
                    <span>To&apos;liq Reyting Jadvali</span>
                  </div>
                  <h3 className="font-display text-base sm:text-lg font-black text-[#26352A] truncate">
                    {title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="min-w-[44px] min-h-[44px] rounded-xl eco-well text-[#73776C] hover:text-[#26352A] flex items-center justify-center cursor-pointer shrink-0"
                  aria-label="Yopish"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-3 sm:p-4 border-b border-[#8B6545]/15">
                <div className="relative">
                  <Search className="w-4 h-4 text-[#73776C] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Ism, maktab yoki hudud bo'yicha qidirish..."
                    className="w-full pl-9 pr-3 py-2.5 min-h-[44px] rounded-xl eco-glass-input text-xs focus:outline-none focus:border-[#3F7950]"
                  />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2">
                {filteredModalItems.length === 0 ? (
                  <div className="py-10 text-center text-xs text-[#73776C]">
                    Qidiruv bo&apos;yicha natija topilmadi
                  </div>
                ) : (
                  filteredModalItems.map(entry => renderRow(entry, false))
                )}
              </div>

              <div className="p-3 sm:p-4 border-t border-[#8B6545]/18 flex items-center justify-between gap-2 text-xs">
                <span className="text-[#73776C] font-mono tabular-nums">
                  Ko&apos;rsatilmoqda: {filteredModalItems.length} / {entries.length}
                </span>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 min-h-[44px] rounded-xl eco-btn-neon cursor-pointer"
                >
                  Yopish
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
