import { equipped,saveJam } from '../modes/rewards.ts';
import build from 'virtual:build-info';
import catalog from '../../data/stages.json' with { type: 'json' };
import { goals, medals, newProfile, type Profile } from '../modes/progress.ts';

interface Save {
  version: 1;
  revision: number;
  profile: Profile;
}

function object(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

function natural(value: unknown) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : 0;
}

/** Upgrade the unversioned prototype or a partial v1 save without copying unknown fields. */
export function migrate(value: unknown): Save | undefined {
  const source = object(value);
  if (source.version !== undefined && source.version !== 0 && source.version !== 1) return;
  const data = object(source.profile ?? source);
  const records = object(data.stages);
  if (!Object.keys(records).length) return;
  let profile = newProfile();
  profile.school = data.school === true;
  for (const { id } of catalog.stages) {
    const record = profile.stages[id]!;
    const saved = object(records[id]);
    for (const key of ['single','singleAssist','career','careerAssist','best','bestAssist'] as const) {
      record[key] = natural(saved[key]);
    }
    const completed = Array.isArray(saved.goals) ? saved.goals : [];
    record.goals = goals.filter(g => completed.includes(g));
    if (Array.isArray(saved.gaps)) {
      record.gaps = [...new Set(saved.gaps.filter(v => typeof v === 'string' && /^[a-z0-9-]+$/.test(v)))];
    }
    record.gag = saved.gag === true;
    const medal = medals.find(m => m === saved.medal);
    if (medal) record.medal = medal;
  }
  profile.unlocked = Math.max(1, Math.min(natural(data.unlocked), catalog.stages.length - 1));
  profile.equipped = equipped(profile,data.equipped);
  profile = saveJam(profile,natural(data.fireflyBest),false);
  profile = saveJam(profile,natural(data.fireflyAssist),true);
  return { version:1, revision:natural(source.revision), profile };
}

// Resolve only when the transaction commits. A successful put can still abort at quota.
function indexed(key: string, write?: Save) {
  return new Promise<unknown>((resolve, reject) => {
    const open = indexedDB.open(key,1);
    let blocked = false;
    open.onblocked = () => { blocked = true; reject(); };
    open.onerror = () => reject(open.error);
    open.onupgradeneeded = () => open.result.createObjectStore('profiles');
    open.onsuccess = () => {
      const db = open.result;
      try {
        if (blocked) return;
        const transaction = db.transaction('profiles',write ? 'readwrite' : 'readonly');
        const store = transaction.objectStore('profiles');
        const request = write ? store.put(write,'player') : store.get('player');
        transaction.oncomplete = () => resolve(request.result);
        transaction.onabort = () => reject(transaction.error);
      } catch (error) {
        reject(error);
      } finally {
        db.close();
      }
    };
  });
}

export function profileStore(channel: string) {
  const key = 'skatercapys-' + channel;
  // Separate from preferences, which continue to use the bare channel key.
  const fallback = key + ':profile';
  let revision = 0;
  async function loadProfile() {
    let primary: Save | undefined, backup: Save | undefined;
    try { primary = migrate(await indexed(key)); } catch { /* Private browsing. */ }
    try { backup = migrate(JSON.parse(localStorage.getItem(fallback) ?? 'null')); } catch { /* Blocked or damaged. */ }
    const latest = !primary || (backup && backup.revision > primary.revision) ? backup : primary;
    revision = latest?.revision ?? 0;
    return latest?.profile ?? newProfile();
  }
  async function saveProfile(profile: Profile) {
    const save: Save = { version:1, revision:++revision, profile:structuredClone(profile) };
    // Keep a synchronous backup for immediate page exits and temporary IDB outages.
    let stored = false;
    try {
      localStorage.setItem(fallback,JSON.stringify(save));
      stored = true;
    } catch { /* IndexedDB can still work when localStorage is full. */ }
    try { await indexed(key,save); return true; } catch { return stored; }
  }
  return { loadProfile, saveProfile };
}

export const { loadProfile, saveProfile } = profileStore(build.channel);
