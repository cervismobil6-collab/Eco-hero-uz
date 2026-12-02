import type {
  UnifiedDatabase,
  UserAdStateRecord,
  UserAdSubscriptionEntry,
} from './server-db';

export const SMART_AD_INTERVAL_HOURS = 2;
export const SMART_AD_INTERVAL_MS = SMART_AD_INTERVAL_HOURS * 60 * 60 * 1000;
const SUBSCRIPTION_RECHECK_MIN_GAP_MS = 15 * 1000; // avoid duplicate rapid StrictMode double-mount calls

const userAdLocks = new Map<string, Promise<void>>();

export async function withUserAdLock<T>(userId: string, fn: () => Promise<T>): Promise<T> {
  const key = String(userId || '__anon__');
  const prev = userAdLocks.get(key) || Promise.resolve();
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  const chained = prev.then(() => gate);
  userAdLocks.set(key, chained);

  await prev;
  try {
    return await fn();
  } finally {
    release();
    if (userAdLocks.get(key) === chained) {
      userAdLocks.delete(key);
    }
  }
}

export function resolveTelegramChannelHandle(rawHandle?: string, rawUrl?: string): string {
  const cleanHandle = String(rawHandle || '').trim();
  if (cleanHandle) {
    if (/^-?\d+$/.test(cleanHandle)) return cleanHandle;
    const urlMatch = cleanHandle.match(/(?:https?:\/\/)?(?:t\.me|telegram\.me)\/([A-Za-z0-9_]+)/i);
    if (urlMatch && !urlMatch[1].startsWith('+')) {
      return `@${urlMatch[1]}`;
    }
    return cleanHandle.startsWith('@') ? cleanHandle : `@${cleanHandle}`;
  }
  const cleanUrl = String(rawUrl || '').trim();
  if (cleanUrl) {
    const m = cleanUrl.match(/(?:https?:\/\/)?(?:t\.me|telegram\.me)\/([A-Za-z0-9_]+)/i);
    if (m && m[1] && !m[1].startsWith('+') && m[1].toLowerCase() !== 'joinchat') {
      return `@${m[1]}`;
    }
  }
  return '';
}

export function extractAdTelegramChannel(ad: any): string {
  if (!ad || typeof ad !== 'object') return '';
  const explicit = resolveTelegramChannelHandle(ad.channelUsername);
  if (explicit && !(explicit.toLowerCase().endsWith('bot') && !/^-?\d+$/.test(explicit))) {
    return explicit;
  }
  const ctaUrl = String(ad.ctaUrl || '').trim();
  const inferred = resolveTelegramChannelHandle(undefined, ctaUrl);
  if (!inferred) return '';
  if (ad.ctaType === 'telegram_bot') return '';
  if (inferred.toLowerCase().endsWith('bot') && !/^-?\d+$/.test(inferred)) return '';
  if (ad.ctaType === 'telegram_channel' || /t\.me\/|telegram\.me\//i.test(ctaUrl)) {
    return inferred;
  }
  return '';
}

export function getOrCreateUserAdState(db: UnifiedDatabase, userId: string): UserAdStateRecord {
  if (!db.userAdStates || typeof db.userAdStates !== 'object') {
    db.userAdStates = {};
  }
  const existing = db.userAdStates[userId];
  if (existing && typeof existing === 'object') {
    return {
      userId,
      lastShownAdId: existing.lastShownAdId ? String(existing.lastShownAdId) : null,
      lastShownAt: existing.lastShownAt ? String(existing.lastShownAt) : null,
      nextAdId: existing.nextAdId ? String(existing.nextAdId) : null,
      totalShownCount: Math.max(0, Number(existing.totalShownCount) || 0),
      impressionHistory: Array.isArray(existing.impressionHistory) ? existing.impressionHistory : [],
      perAdStats: existing.perAdStats && typeof existing.perAdStats === 'object' ? existing.perAdStats : {},
      subscriptions:
        existing.subscriptions && typeof existing.subscriptions === 'object' ? existing.subscriptions : {},
      updatedAt: existing.updatedAt ? String(existing.updatedAt) : new Date().toISOString(),
    };
  }
  const created: UserAdStateRecord = {
    userId,
    lastShownAdId: null,
    lastShownAt: null,
    nextAdId: null,
    totalShownCount: 0,
    impressionHistory: [],
    perAdStats: {},
    subscriptions: {},
    updatedAt: new Date().toISOString(),
  };
  db.userAdStates[userId] = created;
  return created;
}

/**
 * Unified active ad queue ordered deterministically:
 * - Active status only
 * - Post-purchase-only ads stay out unless they are general/shop/home/earn ads,
 *   or if ALL active ads are post_purchase? Wait: all active ads form a single unified queue
 *   (excluding expired/paused/deleted), ordered chronologically oldest->newest so new ads
 *   append at the end (`1 -> 2 -> 3 -> 1 -> 2 -> 3`) without scrambling existing sequence.
 */
export function getOrderedActiveAdQueue(ads: any[]): any[] {
  const indexed = (Array.isArray(ads) ? ads : [])
    .filter((ad) => ad && ad.status === 'active' && ad.id)
    .map((ad, idx) => ({
      ad,
      idx,
      ts: ad.createdAt ? Date.parse(String(ad.createdAt)) || 0 : 0,
    }));

  indexed.sort((a, b) => {
    if (a.ts > 0 && b.ts > 0 && a.ts !== b.ts) {
      return a.ts - b.ts;
    }
    if (a.ts === 0 && b.ts > 0) return -1;
    if (a.ts > 0 && b.ts === 0) return 1;
    return String(a.ad.id).localeCompare(String(b.ad.id));
  });

  return indexed.map((entry) => entry.ad);
}

export function selectSequentialNextAd(
  orderedQueue: any[],
  state: UserAdStateRecord
): { selectedAd: any | null; nextAdId: string | null; reason?: string } {
  if (!Array.isArray(orderedQueue) || orderedQueue.length === 0) {
    return { selectedAd: null, nextAdId: null, reason: 'no_active_ads' };
  }

  const subscribedIds = new Set<string>();
  for (const [adId, sub] of Object.entries(state.subscriptions || {})) {
    if (sub && sub.isSubscribed) {
      subscribedIds.add(adId);
    }
  }

  const eligibleQueue = orderedQueue.filter((ad) => !subscribedIds.has(ad.id));
  if (eligibleQueue.length === 0) {
    return { selectedAd: null, nextAdId: null, reason: 'all_subscribed' };
  }

  let selectedAd: any | null = null;
  if (!state.lastShownAdId) {
    selectedAd = eligibleQueue[0];
  } else {
    const lastIdxFull = orderedQueue.findIndex((a) => a.id === state.lastShownAdId);
    if (lastIdxFull !== -1) {
      // Advance clockwise through unified queue so adding/pausing/subscribing ads preserves sequence
      for (let offset = 1; offset <= orderedQueue.length; offset++) {
        const candidate = orderedQueue[(lastIdxFull + offset) % orderedQueue.length];
        if (!subscribedIds.has(candidate.id) && candidate.id !== state.lastShownAdId) {
          selectedAd = candidate;
          break;
        }
      }
    } else {
      // Last shown ad was deleted or deactivated; start cleanly from first eligible
      selectedAd = eligibleQueue.find((a) => a.id !== state.lastShownAdId) || null;
    }
  }

  // Strict non-repeat rule: never show the exact same ad twice in a row to a user
  if (!selectedAd || selectedAd.id === state.lastShownAdId) {
    return {
      selectedAd: null,
      nextAdId: null,
      reason: 'no_alternate_ad',
    };
  }

  // Predict nextAdId after selectedAd in current eligible rotation
  let nextAdId: string | null = null;
  if (eligibleQueue.length > 1) {
    const selIdx = eligibleQueue.findIndex((a) => a.id === selectedAd.id);
    if (selIdx !== -1) {
      nextAdId = eligibleQueue[(selIdx + 1) % eligibleQueue.length].id;
    }
  }

  return { selectedAd, nextAdId };
}

export interface TelegramMembershipCheckerResult {
  ok: boolean;
  definiteNonMember?: boolean;
  transientFailure?: boolean;
  chatHandle?: string;
  memberStatus?: string;
  error?: string;
}

export async function checkTelegramChannelViaBotApi(params: {
  botToken: string;
  channelHandle: string;
  userTelegramId?: string | number | null;
}): Promise<TelegramMembershipCheckerResult> {
  const { botToken, channelHandle, userTelegramId } = params;
  if (!channelHandle) {
    return { ok: false, transientFailure: true, error: "Kanal manzili ko'rsatilmagan" };
  }
  if (!botToken) {
    return { ok: false, transientFailure: true, chatHandle: channelHandle, error: 'Telegram bot tokeni mavjud emas' };
  }
  const tgUserId = String(userTelegramId || '').trim();
  if (!tgUserId) {
    return { ok: false, definiteNonMember: false, transientFailure: true, chatHandle: channelHandle, error: 'Telegram ID ulanmagan' };
  }

  try {
    const res = await fetch(
      `https://api.telegram.org/bot${botToken}/getChatMember?chat_id=${encodeURIComponent(channelHandle)}&user_id=${encodeURIComponent(tgUserId)}`,
      { signal: AbortSignal.timeout(6500) }
    );
    const json: any = await res.json().catch(() => null);
    if (!json?.ok || !json?.result) {
      const desc = String(json?.description || '').toLowerCase();
      if (
        desc.includes('user not found') ||
        desc.includes('participant_id_invalid')
      ) {
        return {
          ok: false,
          definiteNonMember: true,
          chatHandle: channelHandle,
          memberStatus: 'not_member',
          error: `Siz hali ${channelHandle} kanaliga obuna bo'lmagansiz.`,
        };
      }
      return {
        ok: false,
        transientFailure: true,
        chatHandle: channelHandle,
        error: json?.description || 'Telegram API xatoligi',
      };
    }

    const st = String(json.result.status || '');
    const isSubscribed =
      st === 'member' ||
      st === 'administrator' ||
      st === 'creator' ||
      (st === 'restricted' && json.result.is_member === true);

    if (isSubscribed) {
      return { ok: true, chatHandle: channelHandle, memberStatus: st };
    }

    return {
      ok: false,
      definiteNonMember: true,
      chatHandle: channelHandle,
      memberStatus: st || 'left',
      error: `Siz hali ${channelHandle} kanaliga obuna bo'lmagansiz.`,
    };
  } catch (err: any) {
    return {
      ok: false,
      transientFailure: true,
      chatHandle: channelHandle,
      error: err?.message || "Telegram serveri bilan bog'lanishda xatolik",
    };
  }
}

export async function refreshUserAdSubscriptionsViaTelegram(params: {
  db: UnifiedDatabase;
  userId: string;
  userTelegramId?: string | number | null;
  botToken: string;
  nowMs?: number;
  forceAll?: boolean;
}): Promise<boolean> {
  const { db, userId, userTelegramId, botToken, nowMs = Date.now(), forceAll = false } = params;
  const state = getOrCreateUserAdState(db, userId);
  const subs = state.subscriptions || {};
  const entries = Object.values(subs).filter((s) => s && s.isSubscribed);
  if (entries.length === 0) return false;
  if (!botToken || !String(userTelegramId || '').trim()) return false;

  let changed = false;
  for (const sub of entries) {
    const ad = (db.ecoAds || []).find((a: any) => a && a.id === sub.adId && a.status === 'active');
    if (!ad) continue;
    const channelHandle = extractAdTelegramChannel(ad) || sub.channelHandle;
    if (!channelHandle) continue;

    const lastCheckedMs = Date.parse(String(sub.lastCheckedAt || '')) || 0;
    if (!forceAll && lastCheckedMs > 0 && nowMs - lastCheckedMs < SUBSCRIPTION_RECHECK_MIN_GAP_MS) {
      continue;
    }

    const checkRes = await checkTelegramChannelViaBotApi({
      botToken,
      channelHandle,
      userTelegramId,
    });
    const nowIso = new Date(nowMs).toISOString();

    if (checkRes.ok) {
      state.subscriptions[sub.adId] = {
        ...sub,
        channelHandle,
        isSubscribed: true,
        memberStatus: checkRes.memberStatus || sub.memberStatus || 'member',
        lastCheckedAt: nowIso,
      };
      changed = true;
    } else if (checkRes.definiteNonMember) {
      // User left/unsubscribed -> restore ad back into queue for this user
      state.subscriptions[sub.adId] = {
        ...sub,
        channelHandle,
        isSubscribed: false,
        memberStatus: checkRes.memberStatus || 'left',
        unsubscribedAt: nowIso,
        lastCheckedAt: nowIso,
      };
      changed = true;
    }
    // Note: transient Telegram API failure leaves existing subscription intact
  }

  if (changed) {
    state.updatedAt = new Date(nowMs).toISOString();
    db.userAdStates[userId] = state;
  }
  return changed;
}

export function sanitizePublicUserAdState(state: UserAdStateRecord) {
  return {
    userId: state.userId,
    lastShownAdId: state.lastShownAdId,
    nextAdId: state.nextAdId,
    totalShownCount: state.totalShownCount,
    subscribedAdIds: Object.values(state.subscriptions || {})
      .filter((s) => s && s.isSubscribed)
      .map((s) => s.adId),
  };
}

export async function evaluateSmartShopAdForUser(params: {
  db: UnifiedDatabase;
  userId: string;
  userTelegramId?: string | number | null;
  botToken: string;
  nowMs?: number;
  forceSubscriptionRecheck?: boolean;
}): Promise<{
  shouldShow: boolean;
  ad: any | null;
  reason?: string;
  state: UserAdStateRecord;
  mutated: boolean;
}> {
  const { db, userId, userTelegramId, botToken, nowMs = Date.now(), forceSubscriptionRecheck = false } = params;
  const state = getOrCreateUserAdState(db, userId);

  // 1. Re-check any existing channel subscriptions via real Telegram getChatMember
  const subsChanged = await refreshUserAdSubscriptionsViaTelegram({
    db,
    userId,
    userTelegramId,
    botToken,
    nowMs,
    forceAll: forceSubscriptionRecheck,
  });

  const orderedQueue = getOrderedActiveAdQueue(db.ecoAds || []);

  // 2. Enforce strict 2-hour per-user cooldown in backend
  const lastShownMs = state.lastShownAt ? Date.parse(String(state.lastShownAt)) || 0 : 0;
  if (lastShownMs > 0 && nowMs - lastShownMs < SMART_AD_INTERVAL_MS) {
    return {
      shouldShow: false,
      ad: null,
      reason: 'cooldown_active',
      state,
      mutated: subsChanged,
    };
  }

  // 3. Pick next sequential unsubscribed ad without repeating same ad consecutively
  const { selectedAd, nextAdId, reason } = selectSequentialNextAd(orderedQueue, state);
  if (!selectedAd) {
    return {
      shouldShow: false,
      ad: null,
      reason: reason || 'no_eligible_ads',
      state,
      mutated: subsChanged,
    };
  }

  // 4. Atomically persist impression history & queue pointer
  const nowIso = new Date(nowMs).toISOString();
  state.lastShownAdId = selectedAd.id;
  state.lastShownAt = nowIso;
  state.nextAdId = nextAdId;
  state.totalShownCount = Math.max(0, Number(state.totalShownCount) || 0) + 1;
  state.perAdStats = state.perAdStats || {};
  const prevStat = state.perAdStats[selectedAd.id] || { shownCount: 0, lastShownAt: nowIso };
  state.perAdStats[selectedAd.id] = {
    shownCount: Math.max(0, Number(prevStat.shownCount) || 0) + 1,
    lastShownAt: nowIso,
  };
  state.impressionHistory = [
    { adId: selectedAd.id, shownAt: nowIso },
    ...(Array.isArray(state.impressionHistory) ? state.impressionHistory : []),
  ].slice(0, 50);
  state.updatedAt = nowIso;
  db.userAdStates[userId] = state;

  selectedAd.impressionsCount = (Number(selectedAd.impressionsCount) || 0) + 1;

  return {
    shouldShow: true,
    ad: selectedAd,
    state,
    mutated: true,
  };
}

export async function verifyAdChannelSubscriptionForUser(params: {
  db: UnifiedDatabase;
  userId: string;
  adId: string;
  userTelegramId?: string | number | null;
  botToken: string;
  nowMs?: number;
}): Promise<{
  success: boolean;
  subscribed: boolean;
  channelHandle?: string;
  memberStatus?: string;
  error?: string;
  state: UserAdStateRecord;
  mutated: boolean;
}> {
  const { db, userId, adId, userTelegramId, botToken, nowMs = Date.now() } = params;
  const state = getOrCreateUserAdState(db, userId);
  const ad = (db.ecoAds || []).find((a: any) => a && a.id === adId);
  if (!ad) {
    return {
      success: false,
      subscribed: false,
      error: 'Reklama topilmadi',
      state,
      mutated: false,
    };
  }

  const channelHandle = extractAdTelegramChannel(ad);
  if (!channelHandle) {
    return {
      success: false,
      subscribed: false,
      error: "Bu reklama Telegram kanalga bog'lanmagan",
      state,
      mutated: false,
    };
  }

  const checkRes = await checkTelegramChannelViaBotApi({
    botToken,
    channelHandle,
    userTelegramId,
  });
  const nowIso = new Date(nowMs).toISOString();

  if (checkRes.ok) {
    const prev = state.subscriptions[adId];
    const nextEntry: UserAdSubscriptionEntry = {
      adId,
      channelHandle,
      isSubscribed: true,
      memberStatus: checkRes.memberStatus || 'member',
      subscribedAt: prev?.subscribedAt || nowIso,
      lastCheckedAt: nowIso,
    };
    state.subscriptions[adId] = nextEntry;
    state.updatedAt = nowIso;
    db.userAdStates[userId] = state;
    return {
      success: true,
      subscribed: true,
      channelHandle,
      memberStatus: nextEntry.memberStatus,
      state,
      mutated: true,
    };
  }

  if (checkRes.definiteNonMember) {
    state.subscriptions[adId] = {
      adId,
      channelHandle,
      isSubscribed: false,
      memberStatus: checkRes.memberStatus || 'left',
      unsubscribedAt: nowIso,
      lastCheckedAt: nowIso,
    };
    state.updatedAt = nowIso;
    db.userAdStates[userId] = state;
    return {
      success: true,
      subscribed: false,
      channelHandle,
      memberStatus: checkRes.memberStatus || 'left',
      error: checkRes.error,
      state,
      mutated: true,
    };
  }

  return {
    success: false,
    subscribed: Boolean(state.subscriptions[adId]?.isSubscribed),
    channelHandle,
    error: checkRes.error,
    state,
    mutated: false,
  };
}
