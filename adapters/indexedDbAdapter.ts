import { DEFAULT_USER_SETTINGS } from '@/config/app';
import {
  DEMO_ACTIVITIES,
  DEMO_FAVORITE_TEMPLATE_IDS,
  DEMO_GUEST_PHOTOS,
  DEMO_GUESTBOOK,
  DEMO_INVITATIONS,
  DEMO_RSVPS,
} from '@/data/demoData';
import {
  ActivityItem,
  GuestPhoto,
  GuestbookEntry,
  Invitation,
  PhotoModerationStatus,
  RsvpEntry,
  StorageStats,
  UserSettings,
} from '@/types';
import { DiginviStorageAdapter, PhotoStorageAdapter } from './storageAdapter';

const DB_NAME = 'diginvi_local_db_v1';
const DB_VERSION = 1;

const STORES = {
  invitations: 'invitations',
  rsvps: 'rsvps',
  guestbook: 'guestbook',
  guestPhotos: 'guestPhotos',
  activities: 'activities',
} as const;

const LS_KEYS = {
  seeded: 'diginvi_demo_seeded_v1',
  favorites: 'diginvi_favorite_templates_v1',
  settings: 'diginvi_user_settings_v1',
} as const;

let dbPromise: Promise<IDBDatabase> | null = null;

function openDatabase(): Promise<IDBDatabase> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.reject(new Error('IndexedDB unavailable'));
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORES.invitations)) {
        const invStore = db.createObjectStore(STORES.invitations, { keyPath: 'id' });
        invStore.createIndex('slug', 'slug', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORES.rsvps)) {
        const rsvpStore = db.createObjectStore(STORES.rsvps, { keyPath: 'id' });
        rsvpStore.createIndex('invitationId', 'invitationId', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORES.guestbook)) {
        const gbStore = db.createObjectStore(STORES.guestbook, { keyPath: 'id' });
        gbStore.createIndex('invitationId', 'invitationId', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORES.guestPhotos)) {
        const photoStore = db.createObjectStore(STORES.guestPhotos, { keyPath: 'id' });
        photoStore.createIndex('invitationId', 'invitationId', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORES.activities)) {
        db.createObjectStore(STORES.activities, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      dbPromise = null;
      reject(request.error);
    };
  });

  return dbPromise;
}

async function idbGetAll<T>(storeName: string): Promise<T[]> {
  if (typeof window === 'undefined') return [];
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.getAll();
    req.onsuccess = () => resolve((req.result as T[]) || []);
    req.onerror = () => reject(req.error);
  });
}

async function idbGet<T>(storeName: string, key: string): Promise<T | null> {
  if (typeof window === 'undefined') return null;
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.get(key);
    req.onsuccess = () => resolve((req.result as T) ?? null);
    req.onerror = () => reject(req.error);
  });
}

async function idbPut<T>(storeName: string, value: T): Promise<void> {
  if (typeof window === 'undefined') return;
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).put(value);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function idbDelete(storeName: string, key: string): Promise<void> {
  if (typeof window === 'undefined') return;
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function idbClear(storeName: string): Promise<void> {
  if (typeof window === 'undefined') return;
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

class LocalIndexedDbAdapter implements DiginviStorageAdapter, PhotoStorageAdapter {
  readonly modeLabel = 'Local Demo Mode (IndexedDB + LocalStorage)';
  readonly isCloudSynced = false;
  readonly storageMode = 'local-indexeddb' as const;
  readonly isCrossDeviceShared = false;

  async ensureSeeded(): Promise<void> {
    if (typeof window === 'undefined') return;
    const seeded = window.localStorage.getItem(LS_KEYS.seeded);
    const existing = await idbGetAll<Invitation>(STORES.invitations);
    if (seeded === 'true' && existing.length > 0) return;

    await this.seedAll();
  }

  private async seedAll(): Promise<void> {
    for (const inv of DEMO_INVITATIONS) {
      await idbPut(STORES.invitations, inv);
    }
    for (const rsvp of DEMO_RSVPS) {
      await idbPut(STORES.rsvps, rsvp);
    }
    for (const wish of DEMO_GUESTBOOK) {
      await idbPut(STORES.guestbook, wish);
    }
    for (const photo of DEMO_GUEST_PHOTOS) {
      await idbPut(STORES.guestPhotos, photo);
    }
    for (const act of DEMO_ACTIVITIES) {
      await idbPut(STORES.activities, act);
    }
    if (!window.localStorage.getItem(LS_KEYS.favorites)) {
      window.localStorage.setItem(
        LS_KEYS.favorites,
        JSON.stringify(DEMO_FAVORITE_TEMPLATE_IDS)
      );
    }
    if (!window.localStorage.getItem(LS_KEYS.settings)) {
      window.localStorage.setItem(
        LS_KEYS.settings,
        JSON.stringify(DEFAULT_USER_SETTINGS)
      );
    }
    window.localStorage.setItem(LS_KEYS.seeded, 'true');
  }

  async resetDemoData(): Promise<void> {
    if (typeof window === 'undefined') return;
    await idbClear(STORES.invitations);
    await idbClear(STORES.rsvps);
    await idbClear(STORES.guestbook);
    await idbClear(STORES.guestPhotos);
    await idbClear(STORES.activities);
    window.localStorage.setItem(
      LS_KEYS.favorites,
      JSON.stringify(DEMO_FAVORITE_TEMPLATE_IDS)
    );
    window.localStorage.setItem(
      LS_KEYS.settings,
      JSON.stringify(DEFAULT_USER_SETTINGS)
    );
    await this.seedAll();
  }

  // Invitations
  async listInvitations(): Promise<Invitation[]> {
    await this.ensureSeeded();
    const list = await idbGetAll<Invitation>(STORES.invitations);
    return list.sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }

  async getInvitationById(id: string): Promise<Invitation | null> {
    await this.ensureSeeded();
    return idbGet<Invitation>(STORES.invitations, id);
  }

  async getInvitationBySlug(slug: string): Promise<Invitation | null> {
    await this.ensureSeeded();
    const list = await idbGetAll<Invitation>(STORES.invitations);
    return list.find((item) => item.slug === slug) ?? null;
  }

  async saveInvitation(invitation: Invitation): Promise<Invitation> {
    const updated: Invitation = {
      ...invitation,
      updatedAt: new Date().toISOString(),
    };
    await idbPut(STORES.invitations, updated);
    return updated;
  }

  async deleteInvitation(id: string): Promise<void> {
    await idbDelete(STORES.invitations, id);
    const rsvps = await this.listRsvps(id);
    for (const r of rsvps) await idbDelete(STORES.rsvps, r.id);
    const wishes = await this.listGuestbook(id);
    for (const w of wishes) await idbDelete(STORES.guestbook, w.id);
    const photos = await this.listPhotos(id);
    for (const p of photos) await idbDelete(STORES.guestPhotos, p.id);
  }

  async incrementViews(id: string): Promise<void> {
    const inv = await this.getInvitationById(id);
    if (!inv) return;
    await idbPut(STORES.invitations, { ...inv, views: (inv.views || 0) + 1 });
  }

  // RSVP
  async listRsvps(invitationId?: string): Promise<RsvpEntry[]> {
    await this.ensureSeeded();
    const list = await idbGetAll<RsvpEntry>(STORES.rsvps);
    const filtered = invitationId
      ? list.filter((r) => r.invitationId === invitationId)
      : list;
    return filtered.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async addRsvp(entry: RsvpEntry): Promise<RsvpEntry> {
    await idbPut(STORES.rsvps, entry);
    return entry;
  }

  async deleteRsvp(id: string): Promise<void> {
    await idbDelete(STORES.rsvps, id);
  }

  // Guestbook
  async listGuestbook(invitationId?: string): Promise<GuestbookEntry[]> {
    await this.ensureSeeded();
    const list = await idbGetAll<GuestbookEntry>(STORES.guestbook);
    const filtered = invitationId
      ? list.filter((w) => w.invitationId === invitationId)
      : list;
    return filtered.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async addGuestbookEntry(entry: GuestbookEntry): Promise<GuestbookEntry> {
    await idbPut(STORES.guestbook, entry);
    return entry;
  }

  async updateGuestbookStatus(
    id: string,
    status: 'approved' | 'hidden'
  ): Promise<void> {
    const item = await idbGet<GuestbookEntry>(STORES.guestbook, id);
    if (!item) return;
    await idbPut(STORES.guestbook, { ...item, status });
  }

  async deleteGuestbookEntry(id: string): Promise<void> {
    await idbDelete(STORES.guestbook, id);
  }

  // Guest Photos (PhotoStorageAdapter)
  async listPhotos(invitationId?: string): Promise<GuestPhoto[]> {
    await this.ensureSeeded();
    const list = await idbGetAll<GuestPhoto>(STORES.guestPhotos);
    const filtered = invitationId
      ? list.filter((p) => p.invitationId === invitationId)
      : list;
    return filtered.sort(
      (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
    );
  }

  async uploadPhoto(photo: GuestPhoto): Promise<GuestPhoto> {
    await idbPut(STORES.guestPhotos, photo);
    return photo;
  }

  async updatePhotoStatus(
    id: string,
    status: PhotoModerationStatus
  ): Promise<void> {
    const item = await idbGet<GuestPhoto>(STORES.guestPhotos, id);
    if (!item) return;
    await idbPut(STORES.guestPhotos, { ...item, status });
  }

  async deletePhoto(id: string): Promise<void> {
    await idbDelete(STORES.guestPhotos, id);
  }

  async deletePhotos(ids: string[]): Promise<void> {
    for (const id of ids) {
      await idbDelete(STORES.guestPhotos, id);
    }
  }

  // Activities
  async listActivities(limit = 20): Promise<ActivityItem[]> {
    await this.ensureSeeded();
    const list = await idbGetAll<ActivityItem>(STORES.activities);
    return list
      .sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, limit);
  }

  async addActivity(activity: ActivityItem): Promise<void> {
    await idbPut(STORES.activities, activity);
  }

  // LocalStorage Favorites & Settings
  getFavoriteTemplateIds(): string[] {
    if (typeof window === 'undefined') return DEMO_FAVORITE_TEMPLATE_IDS;
    try {
      const raw = window.localStorage.getItem(LS_KEYS.favorites);
      if (!raw) return DEMO_FAVORITE_TEMPLATE_IDS;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : DEMO_FAVORITE_TEMPLATE_IDS;
    } catch {
      return DEMO_FAVORITE_TEMPLATE_IDS;
    }
  }

  toggleFavoriteTemplate(templateId: string): string[] {
    const current = this.getFavoriteTemplateIds();
    const exists = current.includes(templateId);
    const next = exists
      ? current.filter((id) => id !== templateId)
      : [...current, templateId];
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LS_KEYS.favorites, JSON.stringify(next));
    }
    return next;
  }

  getSettings(): UserSettings {
    if (typeof window === 'undefined') return DEFAULT_USER_SETTINGS;
    try {
      const raw = window.localStorage.getItem(LS_KEYS.settings);
      if (!raw) return DEFAULT_USER_SETTINGS;
      const parsed = JSON.parse(raw) as Partial<UserSettings>;
      return {
        profile: { ...DEFAULT_USER_SETTINGS.profile, ...parsed.profile },
        account: { ...DEFAULT_USER_SETTINGS.account, ...parsed.account },
        appearance: { ...DEFAULT_USER_SETTINGS.appearance, ...parsed.appearance },
        notifications: {
          ...DEFAULT_USER_SETTINGS.notifications,
          ...parsed.notifications,
        },
        whatsapp: { ...DEFAULT_USER_SETTINGS.whatsapp, ...parsed.whatsapp },
      };
    } catch {
      return DEFAULT_USER_SETTINGS;
    }
  }

  saveSettings(settings: UserSettings): UserSettings {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LS_KEYS.settings, JSON.stringify(settings));
    }
    return settings;
  }

  async getStorageStats(): Promise<StorageStats> {
    const [invitations, rsvps, wishes, photos] = await Promise.all([
      this.listInvitations(),
      this.listRsvps(),
      this.listGuestbook(),
      this.listPhotos(),
    ]);
    const estimatedBytes =
      JSON.stringify(invitations).length +
      JSON.stringify(rsvps).length +
      JSON.stringify(wishes).length +
      photos.reduce((acc, p) => acc + (p.dataUrl?.length || 0), 0);

    return {
      mode: 'Local Demo Mode (IndexedDB + LocalStorage)',
      invitationsCount: invitations.length,
      rsvpCount: rsvps.length,
      wishesCount: wishes.length,
      guestPhotosCount: photos.length,
      estimatedBytes,
    };
  }
}

export const storageAdapter = new LocalIndexedDbAdapter();
export const photoStorageAdapter: PhotoStorageAdapter = storageAdapter;
