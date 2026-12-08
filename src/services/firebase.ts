import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  linkWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as fbSignOut,
  onAuthStateChanged,
  Auth,
  User as FbUser,
} from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  Firestore,
  collection,
  getDocs,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  addDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  getDocFromServer,
  serverTimestamp,
} from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import {
  UserProfile,
  School,
  EcoReport,
  AuditLog,
  Notification,
  UserRole,
  SiteSettingsConfig,
} from '../types/eco';
import { mergeSiteSettings } from '../config/siteSettingsDefaults';

// Fallback configuration if cloud provisioning has not completed yet
import firebaseConfig from '../../firebase-applet-config.json';

let app: FirebaseApp;
let auth: Auth;
let db: Firestore;

try {
  if (!getApps().length) {
    app = initializeApp(firebaseConfig);
  } else {
    app = getApps()[0];
  }
  auth = getAuth(app);
  const dbId = (firebaseConfig as any).firestoreDatabaseId;

  // Initialize with persistent multi-tab IndexedDB cache for true offline independence
  try {
    db = initializeFirestore(app, {
      localCache: persistentLocalCache({
        tabManager: persistentMultipleTabManager(),
      }),
    }, dbId);
  } catch (cacheErr) {
    // If already initialized, get Firestore instance
    db = dbId ? getFirestore(app, dbId) : getFirestore(app);
  }
} catch (error) {
  console.warn('Firebase init error:', error);
  app = initializeApp(firebaseConfig, 'eco-hero-primary');
  auth = getAuth(app);
  const dbId = (firebaseConfig as any).firestoreDatabaseId;
  db = dbId ? getFirestore(app, dbId) : getFirestore(app);
}

export { app, auth, db };

// Mandatory Error Handling conforming to FirestoreErrorInfo
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const currentAuth = auth?.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentAuth?.uid,
      email: currentAuth?.email,
      emailVerified: currentAuth?.emailVerified,
      isAnonymous: currentAuth?.isAnonymous,
      tenantId: currentAuth?.tenantId,
      providerInfo: currentAuth?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  return errInfo;
}

// Connection test primitive required by Firebase skill
export async function testFirestoreConnection() {
  try {
    if (db && auth?.currentUser) {
      await getDocFromServer(doc(db, 'test', 'connection'));
    }
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn("Firebase client offline or using local state cache.");
    }
    return false;
  }
}

// Auth operations
export async function registerWithEmail(
  email: string,
  pass: string,
  profileData: Partial<UserProfile>
): Promise<UserProfile> {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
    const fbUser = userCredential.user;

    const newProfile: UserProfile = {
      uid: fbUser.uid,
      fullName: profileData.fullName || 'Eko Qahramon',
      email: fbUser.email || email,
      profileImage: profileData.profileImage || '/assets/eco/avatar_default.jpg',
      avatarUrl: profileData.profileImage || '/assets/eco/avatar_default.jpg',
      schoolId: profileData.schoolId || 'school_tashkent_17',
      schoolName: profileData.schoolName || 'Toshkent sh. 17-maktab',
      schoolNumber: profileData.schoolNumber || '17',
      region: profileData.region || 'Toshkent shahri',
      district: profileData.district || 'Shayxontohur tumani',
      role: profileData.role || 'student',
      ecoCoins: 0,
      registrationDate: new Date().toISOString(),
      isVerified: false,
      badge: profileData.role === 'ambassador' ? 'Eko-Elchi Nomzodi' : 'Yangi Eko-Lochin',
      telegramUsername: profileData.telegramUsername,
      reportsCount: 0,
      cleanupsCount: 0,
      treesPlanted: 0,
      streakDays: 0,
      totalCoinsEarned: 0,
      activityStats: {
        reportsCount: 0,
        cleanupsCount: 0,
        treesPlanted: 0,
        streakDays: 0,
        totalCoinsEarned: 0,
      },
    };

    // Save to Firestore users collection
    try {
      await setDoc(doc(db, 'users', fbUser.uid), newProfile);
    } catch (dbErr) {
      handleFirestoreError(dbErr, OperationType.WRITE, `users/${fbUser.uid}`);
    }

    return newProfile;
  } catch (err: any) {
    console.error('Email registration error:', err);
    throw err;
  }
}

export async function loginWithEmail(email: string, pass: string): Promise<FbUser> {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, pass);
    return userCredential.user;
  } catch (err: any) {
    console.error('Email login error:', err);
    throw err;
  }
}

export async function signInWithGoogle() {
  if (!auth) throw new Error('Firebase Auth mavjud emas');
  const provider = new GoogleAuthProvider();
  try {
    const result = await signInWithPopup(auth, provider);
    return result.user;
  } catch (err: any) {
    console.error('Google Sign In error:', err);
    throw err;
  }
}

export async function linkWithGooglePopup(): Promise<{ fbUser: FbUser; idToken: string }> {
  if (!auth) throw new Error('Firebase Auth mavjud emas');
  const provider = new GoogleAuthProvider();
  try {
    if (auth.currentUser) {
      const linked = await linkWithPopup(auth.currentUser, provider);
      const idToken = await linked.user.getIdToken(true);
      return { fbUser: linked.user, idToken };
    }
    const result = await signInWithPopup(auth, provider);
    const idToken = await result.user.getIdToken(true);
    return { fbUser: result.user, idToken };
  } catch (err: any) {
    if (err?.code === 'auth/credential-already-in-use' || err?.code === 'auth/provider-already-linked') {
      const result = await signInWithPopup(auth, provider);
      const idToken = await result.user.getIdToken(true);
      return { fbUser: result.user, idToken };
    }
    console.error('Google Link error:', err);
    throw err;
  }
}

export async function logOutFirebase() {
  if (auth) {
    await fbSignOut(auth);
  }
}

// Audit Logger
export async function recordAuditLog(
  actor: { uid: string; fullName: string; role: UserRole },
  action: string,
  targetCollection: string,
  targetId: string,
  details?: Record<string, any>
): Promise<AuditLog> {
  const log: AuditLog = {
    id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    actorUid: actor.uid,
    actorName: actor.fullName,
    actorRole: actor.role,
    action,
    targetCollection,
    targetId,
    details,
    timestamp: new Date().toISOString(),
  };

  try {
    if (db) {
      await setDoc(doc(db, 'audit_logs', log.id), log);
    }
  } catch (e) {
    handleFirestoreError(e, OperationType.CREATE, 'audit_logs');
  }

  return log;
}

// Upload BEFORE/AFTER photo or video to Firebase Storage when Firebase Auth session is active
export async function uploadEvidenceToFirebaseStorage(
  file: Blob | File,
  folder: 'before' | 'after' | 'reports' = 'reports',
  fileName?: string
): Promise<string | null> {
  try {
    if (!app || !auth?.currentUser) return null;
    const storage = getStorage(app);
    const safeName = (fileName || (file instanceof File ? file.name : 'evidence.jpg')).replace(/[^a-zA-Z0-9._-]/g, '_');
    const storagePath = `eco_reports/${folder}/${auth.currentUser.uid}/${Date.now()}_${safeName}`;
    const storageRef = ref(storage, storagePath);
    const snap = await uploadBytes(storageRef, file);
    return await getDownloadURL(snap.ref);
  } catch (err) {
    console.warn('Firebase Storage upload fallback to server disk:', err);
    return null;
  }
}

// Mirror report record to Firestore `reports` collection when Firebase Auth is signed in
export async function syncEcoReportToFirestore(report: EcoReport): Promise<void> {
  try {
    if (!db || !auth?.currentUser || !report?.id) return;
    const sanitized: Record<string, any> = {
      id: report.id,
      title: String(report.title || 'Ekologik muammo').slice(0, 200),
      description: String(report.description || '').slice(0, 2000),
      category: report.category,
      severity: report.severity || 'medium',
      status: report.status,
      region: String(report.region || 'Toshkent shahri').slice(0, 100),
      district: String(report.district || 'Yunusobod tumani').slice(0, 100),
      address: String(report.address || '').slice(0, 300),
      lat: Number(report.lat) || 41.2995,
      lng: Number(report.lng) || 69.2401,
      imageUrl: String(report.imageUrl || '').slice(0, 1024),
      beforeImageUrl: String(report.beforeImageUrl || report.imageUrl || '').slice(0, 1024),
      reporterUid: report.reporterUid || auth.currentUser.uid,
      reporterName: String(report.reporterName || '').slice(0, 150),
      schoolId: String(report.schoolId || '').slice(0, 128),
      schoolName: String(report.schoolName || '').slice(0, 200),
      createdAt: report.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await setDoc(doc(db, 'reports', report.id), sanitized, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `reports/${report?.id || 'unknown'}`);
  }
}

export async function syncSchoolActivityStatsToFirestore(stats: {
  schoolId: string;
  schoolName: string;
  region: string;
  district: string;
  loggedInStudentsCount?: number;
  activeUsersCount?: number;
  completedTestsCount?: number;
  totalXp?: number;
  completedMissionsCount?: number;
  verifiedReportsCount?: number;
  ecoEventsCount?: number;
  realScore: number;
  captainUid?: string;
  captainName?: string;
  periodKey?: string;
}): Promise<void> {
  try {
    if (!db || !auth?.currentUser || !stats?.schoolId) return;
    const safeId = String(stats.schoolId).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
    if (!safeId) return;
    await setDoc(
      doc(db, 'school_activity_stats', safeId),
      {
        schoolId: safeId,
        schoolName: String(stats.schoolName || 'Maktab').slice(0, 200),
        region: String(stats.region || 'Toshkent shahri').slice(0, 100),
        district: String(stats.district || 'Tuman').slice(0, 100),
        loggedInStudentsCount: Math.max(0, Number(stats.loggedInStudentsCount || 0)),
        activeUsersCount: Math.max(0, Number(stats.activeUsersCount || 0)),
        completedTestsCount: Math.max(0, Number(stats.completedTestsCount || 0)),
        totalXp: Math.max(0, Number(stats.totalXp || 0)),
        completedMissionsCount: Math.max(0, Number(stats.completedMissionsCount || 0)),
        verifiedReportsCount: Math.max(0, Number(stats.verifiedReportsCount || 0)),
        ecoEventsCount: Math.max(0, Number(stats.ecoEventsCount || 0)),
        realScore: Math.max(0, Number(stats.realScore || 0)),
        ...(stats.captainUid ? { captainUid: String(stats.captainUid).slice(0, 128) } : {}),
        ...(stats.captainName ? { captainName: String(stats.captainName).slice(0, 150) } : {}),
        ...(stats.periodKey ? { periodKey: String(stats.periodKey).slice(0, 32) } : {}),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `school_activity_stats/${stats?.schoolId || 'unknown'}`);
  }
}

export async function syncSchoolCaptainAwardToFirestore(award: {
  id: string;
  stage: 'school' | 'district' | 'regional' | 'national';
  periodKey: string;
  periodLabel?: string;
  region: string;
  district: string;
  schoolId: string;
  schoolName: string;
  rank: number;
  realScore?: number;
  captainUid?: string;
  captainName: string;
  prizeTitle: string;
  bonusCoins: number;
  bonusXp?: number;
  badgeTitle?: string;
  promoCode?: string;
  note?: string;
  status: 'pending_super_admin' | 'approved' | 'rejected';
  proposedByUid: string;
  proposedByName?: string;
  proposedByRole?: string;
  reviewedByUid?: string;
  reviewedByName?: string;
  reviewedAt?: string;
  reviewNote?: string;
  credited?: boolean;
  lastNotifiedAt?: string;
}): Promise<void> {
  try {
    if (!db || !auth?.currentUser || !award?.id) return;
    const safeId = String(award.id).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
    if (!safeId) return;
    const payload: Record<string, any> = {
      id: safeId,
      stage: award.stage,
      periodKey: String(award.periodKey || 'current').slice(0, 40),
      ...(award.periodLabel ? { periodLabel: String(award.periodLabel).slice(0, 80) } : {}),
      region: String(award.region || 'Toshkent shahri').slice(0, 100),
      district: String(award.district || 'Tuman').slice(0, 100),
      schoolId: String(award.schoolId || 'school').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128),
      schoolName: String(award.schoolName || 'Maktab').slice(0, 200),
      rank: Math.max(1, Math.min(10, Number(award.rank || 1))),
      realScore: Math.max(0, Number(award.realScore || 0)),
      ...(award.captainUid ? { captainUid: String(award.captainUid).slice(0, 128) } : {}),
      captainName: String(award.captainName || 'Maktab Sardori').slice(0, 150),
      prizeTitle: String(award.prizeTitle || 'Mukofot').slice(0, 160),
      bonusCoins: Math.max(0, Math.min(50000, Number(award.bonusCoins || 0))),
      bonusXp: Math.max(0, Math.min(50000, Number(award.bonusXp || 0))),
      ...(award.badgeTitle ? { badgeTitle: String(award.badgeTitle).slice(0, 120) } : {}),
      ...(award.promoCode ? { promoCode: String(award.promoCode).slice(0, 64) } : {}),
      ...(award.note ? { note: String(award.note).slice(0, 500) } : {}),
      status: award.status,
      proposedByUid: String(award.proposedByUid || auth.currentUser.uid).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128),
      ...(award.proposedByName ? { proposedByName: String(award.proposedByName).slice(0, 150) } : {}),
      ...(award.proposedByRole ? { proposedByRole: String(award.proposedByRole).slice(0, 64) } : {}),
      ...(award.reviewedByUid ? { reviewedByUid: String(award.reviewedByUid).slice(0, 128) } : {}),
      ...(award.reviewedByName ? { reviewedByName: String(award.reviewedByName).slice(0, 150) } : {}),
      ...(award.reviewedAt ? { reviewedAt: String(award.reviewedAt).slice(0, 64) } : {}),
      ...(award.reviewNote ? { reviewNote: String(award.reviewNote).slice(0, 500) } : {}),
      credited: Boolean(award.credited),
      ...(award.lastNotifiedAt ? { lastNotifiedAt: String(award.lastNotifiedAt).slice(0, 64) } : {}),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'school_captain_awards', safeId), payload, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `school_captain_awards/${award?.id || 'unknown'}`);
  }
}

export async function fetchSiteSettingsFromFirestore(): Promise<SiteSettingsConfig | null> {
  try {
    if (!db) return null;
    const snap = await getDoc(doc(db, 'site_settings', 'global'));
    if (!snap.exists()) return null;
    return mergeSiteSettings(snap.data() as Partial<SiteSettingsConfig>);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, 'site_settings/global');
    return null;
  }
}

export async function saveSiteSettingsToFirestore(settings: SiteSettingsConfig): Promise<void> {
  try {
    if (!db || !auth?.currentUser) return;
    const payload = {
      ...settings,
      id: 'global',
      updatedAt: settings.updatedAt || new Date().toISOString(),
    };
    await setDoc(doc(db, 'site_settings', 'global'), payload, { merge: false });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'site_settings/global');
  }
}

export function subscribeSiteSettingsFromFirestore(
  onUpdate: (settings: SiteSettingsConfig) => void
): () => void {
  if (!db) return () => {};
  try {
    return onSnapshot(
      doc(db, 'site_settings', 'global'),
      (snap) => {
        if (snap.exists()) {
          onUpdate(mergeSiteSettings(snap.data() as Partial<SiteSettingsConfig>));
        }
      },
      (err) => {
        handleFirestoreError(err, OperationType.GET, 'site_settings/global');
      }
    );
  } catch {
    return () => {};
  }
}

