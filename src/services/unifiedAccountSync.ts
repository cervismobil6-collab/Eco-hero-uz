import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import {
  ActiveSessionRecord,
  LinkedAccountRecord,
  UserProfile,
} from '../types/eco';

/**
 * Non-blocking Firestore synchronization for Unified Account collections:
 * `users/{uid}`, `user_roles/{uid}`, `linked_accounts/{accountId}`, `active_sessions/{sessionId}`.
 * Safe to invoke after profile/role/session mutations when Firebase Auth user is signed in.
 */
export async function syncUnifiedAccountToFirestore(params: {
  user: UserProfile;
  activeSessions?: ActiveSessionRecord[];
  linkedAccounts?: LinkedAccountRecord[];
}): Promise<void> {
  try {
    const fbUid = auth?.currentUser?.uid;
    if (!db || !fbUid || !params.user?.uid) return;

    const u = params.user;
    const activeRole = u.activeRole || u.role || 'student';
    const approvedRoles =
      Array.isArray(u.approvedRoles) && u.approvedRoles.length > 0
        ? Array.from(new Set([...u.approvedRoles, 'student']))
        : [activeRole, 'student'].filter((v, i, a) => a.indexOf(v) === i);

    // 1. Sync canonical user document under Firebase Auth UID (enforced by firestore.rules)
    try {
      await setDoc(
        doc(db, 'users', fbUid),
        {
          uid: fbUid,
          fullName: String(u.fullName || 'Eko-Qahramon').slice(0, 150),
          ...(u.username ? { username: String(u.username).slice(0, 64) } : {}),
          ...(u.email ? { email: String(u.email).slice(0, 180) } : {}),
          ...(u.phoneNumber ? { phoneNumber: String(u.phoneNumber).slice(0, 40) } : {}),
          ...(u.profileImage || u.avatarUrl
            ? { profileImage: String(u.profileImage || u.avatarUrl).slice(0, 1024) }
            : {}),
          role: activeRole,
          activeRole,
          ...(u.linkedProviders ? { linkedProviders: u.linkedProviders.slice(0, 8) } : {}),
          ...(u.schoolId ? { schoolId: String(u.schoolId).slice(0, 128) } : {}),
          ...(u.schoolName ? { schoolName: String(u.schoolName).slice(0, 200) } : {}),
          ...(u.schoolNumber ? { schoolNumber: String(u.schoolNumber).slice(0, 40) } : {}),
          region: String(u.region || 'Toshkent shahri').slice(0, 100),
          district: String(u.district || 'Shayxontohur tumani').slice(0, 100),
          ecoCoins: Math.max(0, Number(u.ecoCoins || 0)),
          ecoXP: Math.max(0, Number(u.ecoXP || 0)),
          level: Math.max(1, Number(u.level || 1)),
          registrationDate: String(u.registrationDate || new Date().toISOString()).slice(0, 64),
          allowStudentMessages: Boolean(u.allowStudentMessages ?? true),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${fbUid}`);
    }

    // 2. Sync user_roles/{uid}
    try {
      await setDoc(
        doc(db, 'user_roles', fbUid),
        {
          uid: fbUid,
          roles: approvedRoles.slice(0, 8),
          activeRole,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `user_roles/${fbUid}`);
    }

    // 3. Sync linked_accounts summary
    if (Array.isArray(params.linkedAccounts)) {
      for (const acc of params.linkedAccounts.slice(0, 6)) {
        if (!acc?.id) continue;
        const safeId = String(acc.id).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
        try {
          await setDoc(
            doc(db, 'linked_accounts', safeId),
            {
              id: safeId,
              uid: fbUid,
              provider: acc.provider,
              identifier: String(acc.identifier || '').slice(0, 180),
              ...(acc.displayName ? { displayName: String(acc.displayName).slice(0, 150) } : {}),
              verified: Boolean(acc.verified),
              linkedAt: String(acc.linkedAt || new Date().toISOString()).slice(0, 64),
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          );
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `linked_accounts/${safeId}`);
        }
      }
    }

    // 4. Sync active_sessions summary
    if (Array.isArray(params.activeSessions)) {
      for (const sess of params.activeSessions.slice(0, 10)) {
        if (!sess?.id) continue;
        const safeSessId = String(sess.id).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
        try {
          await setDoc(
            doc(db, 'active_sessions', safeSessId),
            {
              id: safeSessId,
              uid: fbUid,
              deviceName: String(sess.deviceName || 'Web Brauzer').slice(0, 150),
              platform: sess.platform || 'web',
              loginMethod: sess.loginMethod || 'session',
              ...(sess.ipMasked ? { ipMasked: String(sess.ipMasked).slice(0, 64) } : {}),
              revoked: Boolean(sess.revoked),
              createdAt: String(sess.createdAt || new Date().toISOString()).slice(0, 64),
              lastActiveAt: String(sess.lastActiveAt || new Date().toISOString()).slice(0, 64),
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          );
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `active_sessions/${safeSessId}`);
        }
      }
    }
  } catch {
    // Non-blocking mirror
  }
}
