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

/**
 * Storage adapter interface designed for seamless migration from
 * local IndexedDB/LocalStorage demo mode to a shared cloud backend.
 */
export interface DiginviStorageAdapter {
  readonly modeLabel: string;
  readonly isCloudSynced: boolean;

  ensureSeeded(): Promise<void>;
  resetDemoData(): Promise<void>;

  // Invitations
  listInvitations(): Promise<Invitation[]>;
  getInvitationById(id: string): Promise<Invitation | null>;
  getInvitationBySlug(slug: string): Promise<Invitation | null>;
  saveInvitation(invitation: Invitation): Promise<Invitation>;
  deleteInvitation(id: string): Promise<void>;
  incrementViews(id: string): Promise<void>;

  // RSVP
  listRsvps(invitationId?: string): Promise<RsvpEntry[]>;
  addRsvp(entry: RsvpEntry): Promise<RsvpEntry>;
  deleteRsvp(id: string): Promise<void>;

  // Guestbook
  listGuestbook(invitationId?: string): Promise<GuestbookEntry[]>;
  addGuestbookEntry(entry: GuestbookEntry): Promise<GuestbookEntry>;
  updateGuestbookStatus(id: string, status: 'approved' | 'hidden'): Promise<void>;
  deleteGuestbookEntry(id: string): Promise<void>;

  // Activities
  listActivities(limit?: number): Promise<ActivityItem[]>;
  addActivity(activity: ActivityItem): Promise<void>;

  // Favorites & Settings (LocalStorage)
  getFavoriteTemplateIds(): string[];
  toggleFavoriteTemplate(templateId: string): string[];
  getSettings(): UserSettings;
  saveSettings(settings: UserSettings): UserSettings;

  // Diagnostics
  getStorageStats(): Promise<StorageStats>;
}

/**
 * Dedicated photo storage adapter abstraction.
 * In production, implement this interface using signed upload URLs
 * + object storage (GCS/S3) + shared metadata database without changing UI code.
 */
export interface PhotoStorageAdapter {
  readonly storageMode: 'local-indexeddb' | 'cloud-object-storage';
  readonly isCrossDeviceShared: boolean;

  listPhotos(invitationId?: string): Promise<GuestPhoto[]>;
  uploadPhoto(photo: GuestPhoto): Promise<GuestPhoto>;
  updatePhotoStatus(id: string, status: PhotoModerationStatus): Promise<void>;
  deletePhoto(id: string): Promise<void>;
  deletePhotos(ids: string[]): Promise<void>;
}
