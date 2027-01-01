import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import type {
  AdvisoryRecord,
  AdvisoryStatus,
  FarmProfile,
  FeedbackReport,
  SavedItemRecord,
  UserRole,
} from './types.ts';
import { DEMO_ACCOUNTS } from './data/seedData.ts';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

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

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export async function signInWithGoogle() {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutFirebase() {
  await signOut(auth);
}

export async function ensureUserDocument(user: User, role: UserRole = 'farmer'): Promise<boolean> {
  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        displayName: (user.displayName || 'AgriSage Grower').slice(0, 100),
        email: (user.email || '').slice(0, 200),
        role,
        demoSeeded: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return false;
    }
    return Boolean(snap.data().demoSeeded);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export async function loadUserFarm(uid: string): Promise<FarmProfile | null> {
  const path = `users/${uid}/farm/profile`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'farm', 'profile'));
    if (!snap.exists()) return null;
    const d = snap.data();
    const crops: string[] = Array.isArray(d.crops) ? d.crops.slice(0, 20) : [];
    return {
      name: String(d.name || 'My Farm'),
      region: String(d.region || 'Central Zone'),
      size: String(d.size || '10'),
      sizeUnit: d.sizeUnit === 'hectares' ? 'hectares' : 'acres',
      soilType: String(d.soilType || 'Loamy Silt'),
      language: String(d.language || 'English'),
      notificationsEnabled: Boolean(d.notificationsEnabled),
      crops,
      cropEntries: crops.map((c) => ({ name: c, stage: 'Vegetative Growth' })),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveUserFarm(uid: string, farm: FarmProfile): Promise<void> {
  const path = `users/${uid}/farm/profile`;
  const ref = doc(db, 'users', uid, 'farm', 'profile');
  const payload = {
    ownerId: uid,
    name: farm.name.trim().slice(0, 120) || 'My Farm',
    region: farm.region.trim().slice(0, 120) || 'Central Zone',
    size: farm.size.trim().slice(0, 32) || '1',
    sizeUnit: farm.sizeUnit === 'hectares' ? 'hectares' : 'acres',
    soilType: farm.soilType.trim().slice(0, 80) || 'Loamy Silt',
    language: farm.language.trim().slice(0, 40) || 'English',
    notificationsEnabled: Boolean(farm.notificationsEnabled),
    crops: farm.crops.slice(0, 20),
    updatedAt: serverTimestamp(),
  };
  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, {
        name: payload.name,
        region: payload.region,
        size: payload.size,
        sizeUnit: payload.sizeUnit,
        soilType: payload.soilType,
        language: payload.language,
        notificationsEnabled: payload.notificationsEnabled,
        crops: payload.crops,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadUserAdvisories(uid: string): Promise<AdvisoryRecord[]> {
  const path = 'advisories';
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      let pesticideRecs: AdvisoryRecord['analysis']['pesticideRecommendations'] = [];
      if (typeof d.pesticideSummary === 'string' && d.pesticideSummary.trim()) {
        pesticideRecs = [
          {
            name: d.pesticideSummary.slice(0, 120),
            type: 'Label-First Reference',
            labelStatus: 'Verify local registration and follow printed label.',
            ppe: ['Gloves', 'Eye protection'],
            phiDays: 'See label',
            reEntryHours: 12,
          },
        ];
      }
      const createdAt =
        d.createdAt && typeof d.createdAt.toDate === 'function'
          ? d.createdAt.toDate().toISOString()
          : new Date().toISOString();
      return {
        id: docSnap.id,
        ownerId: String(d.ownerId),
        crop: String(d.crop || 'Crop'),
        stage: d.stage ? String(d.stage) : '',
        symptoms: String(d.symptoms || ''),
        region: d.region ? String(d.region) : '',
        notes: d.notes ? String(d.notes) : '',
        status: (d.status as AdvisoryStatus) || 'open',
        createdAt,
        analysis: {
          summary: String(d.summary || ''),
          possibleCauses: Array.isArray(d.possibleCauses) ? d.possibleCauses : [],
          nonChemicalSteps: Array.isArray(d.nonChemicalSteps) ? d.nonChemicalSteps : [],
          pesticideRecommendations: pesticideRecs,
          safetyReminder: String(d.safetyReminder || ''),
          sourceMetadata: String(d.sourceMetadata || ''),
        },
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createUserAdvisory(uid: string, adv: AdvisoryRecord): Promise<void> {
  const path = `advisories/${adv.id}`;
  const firstPesticide = adv.analysis.pesticideRecommendations?.[0]?.name || '';
  try {
    await setDoc(doc(db, 'advisories', adv.id), {
      ownerId: uid,
      crop: adv.crop.slice(0, 80),
      stage: (adv.stage || '').slice(0, 80),
      symptoms: adv.symptoms.slice(0, 1500),
      region: (adv.region || '').slice(0, 120),
      notes: (adv.notes || '').slice(0, 1000),
      summary: adv.analysis.summary.slice(0, 1000),
      possibleCauses: adv.analysis.possibleCauses.slice(0, 10),
      nonChemicalSteps: adv.analysis.nonChemicalSteps.slice(0, 10),
      pesticideSummary: firstPesticide.slice(0, 2000),
      safetyReminder: adv.analysis.safetyReminder.slice(0, 600),
      sourceMetadata: adv.analysis.sourceMetadata.slice(0, 300),
      status: 'open',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateAdvisoryStatus(advisoryId: string, status: AdvisoryStatus): Promise<void> {
  const path = `advisories/${advisoryId}`;
  try {
    await updateDoc(doc(db, 'advisories', advisoryId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteUserAdvisory(advisoryId: string): Promise<void> {
  const path = `advisories/${advisoryId}`;
  try {
    await deleteDoc(doc(db, 'advisories', advisoryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function loadSavedItems(uid: string): Promise<SavedItemRecord[]> {
  const path = `users/${uid}/savedItems`;
  try {
    const q = query(collection(db, 'users', uid, 'savedItems'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      itemType: d.data().itemType,
      itemId: String(d.data().itemId),
      title: String(d.data().title),
      createdAt:
        d.data().createdAt && typeof d.data().createdAt.toDate === 'function'
          ? d.data().createdAt.toDate().toISOString()
          : new Date().toISOString(),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveBookmark(
  uid: string,
  itemType: SavedItemRecord['itemType'],
  itemId: string,
  title: string
): Promise<void> {
  const docId = `${itemType}-${itemId}`.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 128);
  const path = `users/${uid}/savedItems/${docId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'savedItems', docId), {
      ownerId: uid,
      itemType,
      itemId,
      title: title.slice(0, 200),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeBookmark(uid: string, itemType: SavedItemRecord['itemType'], itemId: string): Promise<void> {
  const docId = `${itemType}-${itemId}`.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 128);
  const path = `users/${uid}/savedItems/${docId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'savedItems', docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function loadCompletedIds(uid: string): Promise<string[]> {
  const path = `users/${uid}/progress`;
  try {
    const q = query(collection(db, 'users', uid, 'progress'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => String(d.data().itemId));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function markLearningComplete(
  uid: string,
  itemType: 'organic' | 'article',
  itemId: string
): Promise<void> {
  const docId = `${itemType}-${itemId}`;
  const path = `users/${uid}/progress/${docId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'progress', docId), {
      ownerId: uid,
      itemType,
      itemId,
      completedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function submitFeedbackToFirestore(
  uid: string,
  targetType: FeedbackReport['targetType'],
  targetId: string,
  message: string
): Promise<FeedbackReport> {
  const id = `fb-${Date.now()}`;
  const path = `feedbackReports/${id}`;
  try {
    await setDoc(doc(db, 'feedbackReports', id), {
      ownerId: uid,
      targetType,
      targetId,
      message: message.trim().slice(0, 1000),
      status: 'submitted',
      createdAt: serverTimestamp(),
    });
    return {
      id,
      ownerId: uid,
      targetType,
      targetId,
      message: message.trim().slice(0, 1000),
      status: 'submitted',
      createdAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function loadFeedbackReports(uid: string): Promise<FeedbackReport[]> {
  const path = 'feedbackReports';
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid), limit(25));
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => ({
      id: docSnap.id,
      ownerId: String(docSnap.data().ownerId),
      targetType: docSnap.data().targetType,
      targetId: String(docSnap.data().targetId),
      message: String(docSnap.data().message),
      status: docSnap.data().status,
      createdAt:
        docSnap.data().createdAt && typeof docSnap.data().createdAt.toDate === 'function'
          ? docSnap.data().createdAt.toDate().toISOString()
          : new Date().toISOString(),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/** One-time guarded demo seed (<= 8 docs) invoked only by explicit user action. */
export async function seedDemoDataForUser(uid: string): Promise<void> {
  const sample = DEMO_ACCOUNTS[0];
  const userRef = doc(db, 'users', uid);
  const path = `users/${uid}`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'users', uid, 'farm', 'profile'), {
      ownerId: uid,
      name: sample.farm.name,
      region: sample.farm.region,
      size: sample.farm.size,
      sizeUnit: sample.farm.sizeUnit,
      soilType: sample.farm.soilType,
      language: sample.farm.language,
      notificationsEnabled: true,
      crops: sample.farm.crops.slice(0, 20),
      updatedAt: serverTimestamp(),
    });

    for (const adv of sample.advisories.slice(0, 2)) {
      const advId = `seed-${uid.slice(0, 8)}-${adv.id}`.slice(0, 120);
      batch.set(doc(db, 'advisories', advId), {
        ownerId: uid,
        crop: adv.crop,
        stage: adv.stage || '',
        symptoms: adv.symptoms,
        region: adv.region || '',
        notes: adv.notes || '',
        summary: adv.analysis.summary,
        possibleCauses: adv.analysis.possibleCauses,
        nonChemicalSteps: adv.analysis.nonChemicalSteps,
        pesticideSummary: adv.analysis.pesticideRecommendations[0]?.name || '',
        safetyReminder: adv.analysis.safetyReminder,
        sourceMetadata: adv.analysis.sourceMetadata,
        status: 'open',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const item of sample.savedItems.slice(0, 2)) {
      const docId = `${item.itemType}-${item.itemId}`;
      batch.set(doc(db, 'users', uid, 'savedItems', docId), {
        ownerId: uid,
        itemType: item.itemType,
        itemId: item.itemId,
        title: item.title,
        createdAt: serverTimestamp(),
      });
    }

    batch.set(doc(db, 'users', uid, 'progress', 'organic-org-1'), {
      ownerId: uid,
      itemType: 'organic',
      itemId: 'org-1',
      completedAt: serverTimestamp(),
    });

    batch.update(userRef, {
      demoSeeded: true,
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
