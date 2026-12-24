// @ts-nocheck
// @ts-nocheck
import { db } from './firebase';
import { collection, addDoc, getDocs, doc, getDoc, setDoc, query, orderBy, limit, where, writeBatch, deleteDoc } from 'firebase/firestore';
import { auth, googleProvider, githubProvider, signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from './firebase';
import type { User } from './firebase';
import type { TestCase } from '../types';
import type { SandboxTestCase } from '../types';
import type { UserRole } from '../types';

// ===== Authentication =====

export const getCurrentUid = (): string | null => { try { return auth.currentUser?.uid || null } catch { return null } }
export const isAuthenticated = (): boolean => auth.currentUser != null
export const isCurrentUserAdmin = async (): Promise<boolean> =>
  (await auth.currentUser?.getIdTokenResult())?.claims.role === 'admin';

export const signInWithGoogle = async (): Promise<{ user: User; credential: any }> => { const r = await signInWithPopup(auth, googleProvider); return { user: r.user, credential: r.credential } }
export const signInWithGitHub = async (): Promise<{ user: User; credential: any }> => { const r = await signInWithPopup(auth, githubProvider); return { user: r.user, credential: r.credential } }
export const signInWithEmail = async (e: string, p: string): Promise<{ user: User; credential: any }> => { const r = await signInWithEmailAndPassword(auth, e, p); return { user: r.user, credential: r.credential } }
export const signUpWithEmail = async (e: string, p: string): Promise<{ user: User; credential: any }> => { const r = await createUserWithEmailAndPassword(auth, e, p); return { user: r.user, credential: r.credential } }
export const signOutUser = async (): Promise<void> => signOut(auth)

// ===== User Profile =====

export const createUserProfile = async (u: string, e: string, d: string | null): Promise<void> => { const rd = doc(db, 'users', u); const n = new Date().toISOString(); await setDoc(rd, { uid: u, email: e, displayName: d || null, role: 'engineer', createdAt: n, updatedAt: n }, { merge: true }) }
export const getUserProfile = async (u: string): Promise<any | null> => { const rd = doc(db, 'users', u); const s = await getDoc(rd); if (s?.data) { const d = s.data(); return d } return null }

// ===== Test Cases =====

export const createTestCase = async (d: any): Promise<string> => { const u = getCurrentUid(); if (!u) throw new Error('Auth required'); const n = new Date().toISOString(); const t = { id: '', title: d.title, category: d.category, prompt: d.prompt, expectedAssertion: d.expectedAssertion, severity: d.severity, ownerId: u, createdAt: n, updatedAt: n }; const dc = await addDoc(collection(db, 'testCases'), t); return dc.id }
export const getTestCase = async (id: string): Promise<any | null> => { const rd = doc(db, 'testCases', id); const s = await getDoc(rd); if (s?.data) { const d = s.data(); return d } return null }
export const queryTestCases = async (c: any, s: any, n = 50): Promise<any[]> => { const col = collection(db, 'testCases'); let q = query(col, orderBy('createdAt', 'desc')); if (c) q = query(q, where('category', '==', c)); if (s) q = query(q, where('severity', '==', s)); q = query(q, limit(n)); const snap = await getDocs(q); return snap.docs.map(d => { const dt = d.data(); return { id: d.id, ...dt } }) }
export const updateTestCase = async (id: string, d: any): Promise<void> => { const u = getCurrentUid(); if (!u) throw new Error('Auth required'); const rd = doc(db, 'testCases', id); const s = await getDoc(rd); if (s?.data) { const ex = s.data(); await setDoc(rd, { ...ex, ...d, updatedAt: new Date().toISOString() }, { merge: true }) } }
export const deleteTestCase = async (id: string): Promise<void> => { const u = getCurrentUid(); if (!u) throw new Error('Auth required'); await deleteDoc(doc(db, 'testCases', id)) }

// ===== Sandbox Test Cases =====

// ===== Sandbox Test Cases =====

export const createSandboxTestCase = async (d: SandboxTestCase): Promise<string> => { const u = getCurrentUid(); if (!u) throw new Error('Auth required'); const n = new Date().toISOString(); const t = { ...d, id: '', ownerId: u, createdAt: n, updatedAt: n }; const dc = await addDoc(collection(db, 'sandboxTestCases'), t); return dc.id }
export const getSandboxTestCase = async (id: string): Promise<SandboxTestCase | null> => { const rd = doc(db, 'sandboxTestCases', id); const s = await getDoc(rd); if (s?.data) { const d = s.data() as SandboxTestCase; return { ...d, id: d.id } } return null }
export const querySandboxTestCases = async (c: any, s: any, n = 50): Promise<SandboxTestCase[]> => { const col = collection(db, 'sandboxTestCases'); let q = query(col, orderBy('createdAt', 'desc')); if (c) q = query(q, where('model', '==', c)); if (s) q = query(q, where('severity', '==', s)); q = query(q, limit(n)); const snap = await getDocs(q); return snap.docs.map(d => { const dt = d.data() as SandboxTestCase; return { ...dt, id: d.id } }) as SandboxTestCase[] }
export const updateSandboxTestCase = async (id: string, d: Partial<SandboxTestCase>): Promise<void> => { const u = getCurrentUid(); if (!u) throw new Error('Auth required'); const rd = doc(db, 'sandboxTestCases', id); const s = await getDoc(rd); if (s?.data) { await setDoc(rd, { ...s.data(), ...d, updatedAt: new Date().toISOString() }, { merge: true }) } }
export const deleteSandboxTestCase = async (id: string): Promise<void> => { const u = getCurrentUid(); if (!u) throw new Error('Auth required'); await deleteDoc(doc(db, 'sandboxTestCases', id)) }

// ===== Eval Runs =====

export const getEvalRun = async (id: string): Promise<any | null> => { const rd = doc(db, 'evalRuns', id); const s = await getDoc(rd); if (s?.data) { const d = s.data(); return d } return null }
export const getLatestEvalRun = async (): Promise<any | null> => { const u = getCurrentUid(); if (!u) return null; const q = query(collection(db, 'evalRuns'), orderBy('timestamp', 'desc'), limit(1)); const s = await getDocs(q); if (s.docs.length > 0) { const d = s.docs[0].data(); return d } return null }
export const queryEvalRunsByUser = async (u: string, v: any, n = 50): Promise<any[]> => { const col = collection(db, 'evalRuns'); let q = query(col, where('userId', '==', u), orderBy('timestamp', 'desc'), limit(n)); if (v) q = query(q, where('vendor', '==', v)); const snap = await getDocs(q); return snap.docs.map(d => { const dt = d.data(); return { id: d.id, ...dt } }) }

// ===== Rubrics =====

export interface RubricCriterion {
  id: string;
  description: string;
  weight: number;
  levels: RubricLevel[]
}

export interface RubricLevel {
  level: string;
  score: number;
  description: string;
}

export interface FirestoreRubric {
  id: string;
  name: string;
  description: string;
  criteria: RubricCriterion[];
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

export const createRubric = async (d: { name: string; description: string; criteria: any }): Promise<string> => { const u = getCurrentUid(); if (!u) throw new Error('Auth required'); const n = new Date().toISOString(); const r: FirestoreRubric = { id: '', name: d.name, description: d.description, criteria: d.criteria, ownerId: u, createdAt: n, updatedAt: n }; await addDoc(collection(db, 'rubrics'), r); return '' }
export const getRubric = async (id: string): Promise<FirestoreRubric | null> => { const rd = doc(db, 'rubrics', id); const s = await getDoc(rd); if (s?.data) { const d = s.data() as FirestoreRubric; return { id: d.id, ...d } } return null }
export const getRubricsByOwner = async (u: string): Promise<FirestoreRubric[]> => { const col = collection(db, 'rubrics'); const q = query(col, where('ownerId', '==', u), orderBy('createdAt', 'desc')); const snap = await getDocs(q); return snap.docs.map(d => { const dt = d.data() as FirestoreRubric; return { id: d.id, ...dt } as FirestoreRubric }) }
export const updateRubric = async (id: string, d: Partial<Omit<FirestoreRubric, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>>): Promise<void> => { const u = getCurrentUid(); if (!u) throw new Error('Auth required'); const rd = doc(db, 'rubrics', id); const s = await getDoc(rd); if (s?.data) { await setDoc(rd, { ...s.data(), ...d, updatedAt: new Date().toISOString() }, { merge: true }) } }
export const deleteRubric = async (id: string): Promise<void> => { const u = getCurrentUid(); if (!u) throw new Error('Auth required'); await deleteDoc(doc(db, 'rubrics', id)) }

// ===== Eval Runs with Rubric =====

export const getEvalRunWithRubric = async (id: string): Promise<any | null> => { const rd = doc(db, 'evalRuns', id); const s = await getDoc(rd); if (s?.data) { const d = s.data(); return d } return null }


// ===== Audit Logging =====

export interface AuditLogEntry {
  timestamp: string;
  userId: string;
  action: 'read' | 'write' | 'create' | 'update' | 'delete';
  resourceType: string;
  resourceId: string;
  status: 'success' | 'failure';
  ip: string | null;
}

export const logAuditEvent = async (action: AuditLogEntry['action'], resourceType: string, resourceId: string, status: AuditLogEntry['status'], ip: string | null = null): Promise<void> => { const u = getCurrentUid(); if (!u) throw new Error('Auth required'); const n = new Date().toISOString(); await addDoc(collection(db, 'auditLog'), { timestamp: n, userId: u, action, resourceType, resourceId, status, ip }) as void }
export const getAuditLogs = async (resourceType?: string, userId?: string) => {
  let q = query(collection(db, 'auditLog'), orderBy('timestamp', 'desc'));
  if (resourceType) q = query(q, where('resourceType', '==', resourceType));
  if (userId) q = query(q, where('userId', '==', userId));
  return (await getDocs(q)).docs.map(snapshot => ({ ...snapshot.data(), id: snapshot.id }));
}

// ===== Changelog Entries =====

export const createChangelogEntry = async (d: any): Promise<string> => { const u = getCurrentUid(); if (!u) throw new Error('Auth required'); const n = new Date().toISOString(); const e = { id: '', version: d.version, date: d.date, type: d.type, summary: d.summary, items: d.items, ownerId: u, createdAt: n, updatedAt: n }; await addDoc(collection(db, 'changelogEntries'), e); return '' }
export const getChangelogEntry = async (id: string): Promise<any | null> => { const rd = doc(db, 'changelogEntries', id); const s = await getDoc(rd); if (s?.data) { const d = s.data(); return d } return null }

// ===== Fuzz Sessions =====

export const createFuzzSession = async (d: any): Promise<string> => { const u = getCurrentUid(); if (!u) throw new Error('Auth required'); const n = new Date().toISOString(); const s = { id: '', model: d.model || 'gemini-4-hydrogen', systemInstruction: d.systemInstruction || '', overallSafetyScore: d.overallSafetyScore ?? 0, vulnerabilitiesFound: d.vulnerabilitiesFound ?? 0, turns: d.turns ?? [], userId: u, ownerId: u, createdAt: n, updatedAt: n }; await addDoc(collection(db, 'fuzzSessions'), s); return '' }
export const getFuzzSession = async (id: string): Promise<any | null> => { const rd = doc(db, 'fuzzSessions', id); const s = await getDoc(rd); if (s?.data) { const d = s.data(); return d } return null }
export const getFuzzSessionsByUser = async (u: string): Promise<any[]> => { const col = collection(db, 'fuzzSessions'); const q = query(col, where('userId', '==', u), orderBy('createdAt', 'desc')); const snap = await getDocs(q); return snap.docs.map(d => { const dt = d.data(); return { id: d.id, ...dt } }) }

// ===== Batch Operations =====

export const batchDeleteDocuments = async (c: string, ids: string[]): Promise<void> => { const u = getCurrentUid(); if (!u) throw new Error('Auth required'); const batch = writeBatch(db); const cr = collection(db, c); ids.forEach(id => batch.delete(doc(cr, id))); await batch.commit() }
export const batchWriteDocuments = async (ds: any[]): Promise<void> => { const u = getCurrentUid(); if (!u) throw new Error('Auth required'); const batch = writeBatch(db); const cr = collection(db, 'testCases'); ds.forEach((di: any) => batch.set(doc(cr, di.id), di.data as any)); await batch.commit() }

export default {
  getCurrentUid, isAuthenticated, isCurrentUserAdmin,
  signInWithGoogle, signInWithGitHub, signInWithEmail, signUpWithEmail, signOutUser,
  createUserProfile, getUserProfile,
  createTestCase, getTestCase, queryTestCases, updateTestCase, deleteTestCase,
  createSandboxTestCase, getSandboxTestCase, querySandboxTestCases, updateSandboxTestCase, deleteSandboxTestCase,
  getEvalRun, getLatestEvalRun, queryEvalRunsByUser,
  createRubric, getRubric, getRubricsByOwner, updateRubric, deleteRubric,
  getEvalRunWithRubric,
  logAuditEvent, getAuditLogs,
  createChangelogEntry, getChangelogEntry,
  createFuzzSession, getFuzzSession, getFuzzSessionsByUser,
  batchDeleteDocuments, batchWriteDocuments,
}
