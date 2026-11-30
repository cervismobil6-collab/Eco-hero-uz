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
        <span className="w-7 h-7 rounded-xl bg-gradient-to-br from-amber-300 to-amber-500 text-[#040D0A] font-mono font-black text-xs flex items-center justify-center shadow-[0_0_12px_rgba(251,191,36,0.45)] shrink-0">
          <Crown className="w-3.5 h-3.5" />
        </span>
      );
    }
    if (rank === 2) {
      return (
        <span className="w-7 h-7 rounded-xl bg-gradient-to-br from-slate-100 to-slate-300 text-[#040D0A] font-mono font-black text-xs flex items-center justify-center shadow-sm shrink-0">
          2
        </span>
      );
    }
    if (rank === 3) {
      return (
        <span className="w-7 h-7 rounded-xl bg-gradient-to-br from-amber-600 to-orange-700 text-white font-mono font-black text-xs flex items-center justify-center shadow-sm shrink-0">
          3
        </span>
      );
    }
    return (
      <span className="w-7 h-7 rounded-xl bg-[#0B261C] border border-emerald-500/25 text-emerald-300 font-mono font-bold text-xs flex items-center justify-center shrink-0">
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
            ? 'bg-[#0A2E20] border-[#00F5A0]/70 shadow-[0_0_18px_rgba(0,245,160,0.12)]'
            : entry.rank <= 3
            ? 'bg-[#040D0A]/90 border-emerald-500/25'
            : 'bg-[#040D0A]/65 border-emerald-500/15'
        }`}
      >
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            {renderRankBadge(entry.rank)}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-xs sm:text-sm font-extrabold text-white truncate">
                  {entry.name}
                </span>
                {entry.isMe && (
                  <span className="px-1.5 py-0.5 rounded-md bg-[#00F5A0]/20 border border-[#00F5A0]/45 text-[#00F5A0] text-[10px] font-black shrink-0">
                    Siz
                  </span>
                )}
              </div>
              <div className="text-[11px] text-emerald-100/60 truncate">
                {entry.subtitle || 'EcoHero'}
                {typeof entry.activitiesCount === 'number' && ` · ${entry.activitiesCount} faollik`}
              </div>
            </div>
          </div>

          <div className="text-right shrink-0 flex items-center gap-2">
            <div>
              <div className="text-xs sm:text-sm font-black font-mono tabular-nums text-[#00F5A0]">
                {entry.score.toLocaleString()} {scoreUnit}
              </div>
              {typeof entry.xp === 'number' && entry.xp > 0 && (
                <div className="text-[10px] font-mono tabular-nums text-amber-300">
                  {entry.xp.toLocaleString()} XP
                </div>
              )}
            </div>
            {onActionClick && !compactMode && (
              <button
                type="button"
                onClick={() => onActionClick(entry)}
                className="px-2 py-1 rounded-lg bg-emerald-500/15 border border-emerald-400/35 text-[#00F5A0] text-[10px] font-bold hover:bg-[#00F5A0] hover:text-[#040D0A] cursor-pointer"
              >
                {actionLabel}
              </button>
            )}
          </div>
        </div>

        {/* Neon compact progress bar */}
        <div className="mt-2 h-1.5 w-full rounded-full bg-[#092118] overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              entry.rank === 1
                ? 'bg-gradient-to-r from-amber-300 via-[#00F5A0] to-emerald-400'
                : 'bg-gradient-to-r from-[#00F5A0] to-emerald-500'
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    );
  };

  return (
    <>
      <section className="rounded-3xl bg-[#061812] border border-emerald-500/30 p-4 sm:p-5 text-white shadow-xl space-y-3.5 relative overflow-hidden">
        <div className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full bg-[#00F5A0]/10 blur-2xl" />

        {/* Header */}
        <div className="flex items-start justify-between gap-2.5 relative z-10">
          <div className="min-w-0 space-y-1">
            {badgeLabel && (
              <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-[#00F5A0]">
                {accentIcon || <Sparkles className="w-3 h-3" />}
                <span>{badgeLabel}</span>
              </div>
            )}
            <h3 className="font-display text-sm sm:text-base font-black text-white leading-snug">
              {title}
            </h3>
            {subtitle && (
              <p className="text-[11px] text-emerald-100/65 leading-snug">{subtitle}</p>
            )}
          </div>

          {myEntry ? (
            <div className="px-2.5 py-1.5 rounded-xl bg-[#040D0A] border border-[#00F5A0]/45 text-right shrink-0">
              <div className="text-[9px] font-bold uppercase text-emerald-200/70">O&apos;rningiz</div>
              <div className="text-sm font-black font-mono tabular-nums text-[#00F5A0]">
                #{myEntry.rank}
              </div>
            </div>
          ) : (
            <div className="px-2.5 py-1.5 rounded-xl bg-[#040D0A] border border-emerald-500/20 text-right shrink-0">
              <div className="text-[9px] font-bold uppercase text-emerald-200/70">Jami</div>
              <div className="text-sm font-black font-mono tabular-nums text-white">
                {(totalCount ?? entries.length).toLocaleString()}
              </div>
            </div>
          )}
        </div>

        {/* Preview List */}
        <div className="space-y-2 relative z-10">
          {loading && entries.length === 0 ? (
            <div className="py-8 text-center text-xs text-emerald-100/60 font-semibold">
              Reyting yuklanmoqda...
            </div>
          ) : previewItems.length === 0 ? (
            <div className="py-6 text-center text-xs text-emerald-100/60 bg-[#040D0A]/60 rounded-2xl border border-emerald-500/15">
              {emptyText}
            </div>
          ) : (
            <>
              {previewItems.map(entry => renderRow(entry, true))}
              {showPinnedMyEntry && myEntry && (
                <div className="pt-1 space-y-1.5">
                  <div className="text-center text-[10px] font-mono tracking-[0.35em] text-emerald-400/70">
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
            className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-[#040D0A] hover:bg-[#0A2B1F] border border-[#00F5A0]/35 hover:border-[#00F5A0] text-[#00F5A0] text-xs font-black flex items-center justify-between transition-colors cursor-pointer relative z-10"
          >
            <span className="inline-flex items-center gap-1.5">
              <Medal className="w-3.5 h-3.5" />
              <span>Barcha reytinglar ({(totalCount ?? entries.length).toLocaleString()})</span>
            </span>
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </section>

      {/* Full Leaderboard Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              className="w-full max-w-2xl rounded-3xl bg-[#061812] border border-[#00F5A0]/35 text-white shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
            >
              <div className="p-4 sm:p-5 border-b border-emerald-500/20 flex items-center justify-between gap-3 bg-[#040D0A]">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-[#00F5A0]">
                    <Award className="w-3.5 h-3.5" />
                    <span>To&apos;liq Reyting Jadvali</span>
                  </div>
                  <h3 className="font-display text-base sm:text-lg font-black text-white truncate">
                    {title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="w-9 h-9 rounded-xl bg-[#09241B] border border-emerald-500/25 text-emerald-200 hover:text-white flex items-center justify-center cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-3 sm:p-4 border-b border-emerald-500/15 bg-[#05140E]">
                <div className="relative">
                  <Search className="w-4 h-4 text-emerald-400/70 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Ism, maktab yoki hudud bo'yicha qidirish..."
                    className="w-full pl-9 pr-3 py-2.5 min-h-[42px] rounded-xl bg-[#040D0A] border border-emerald-500/25 text-xs text-white placeholder:text-emerald-100/40 focus:outline-none focus:border-[#00F5A0]"
                  />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2">
                {filteredModalItems.length === 0 ? (
                  <div className="py-10 text-center text-xs text-emerald-100/60">
                    Qidiruv bo&apos;yicha natija topilmadi
                  </div>
                ) : (
                  filteredModalItems.map(entry => renderRow(entry, false))
                )}
              </div>

              <div className="p-3 sm:p-4 border-t border-emerald-500/20 bg-[#040D0A] flex items-center justify-between gap-2 text-xs">
                <span className="text-emerald-100/70 font-mono tabular-nums">
                  Ko&apos;rsatilmoqda: {filteredModalItems.length} / {entries.length}
                </span>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 min-h-[38px] rounded-xl bg-gradient-to-r from-[#00F5A0] to-[#10B981] text-[#040D0A] font-black cursor-pointer"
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
