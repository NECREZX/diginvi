'use client';

import { useCallback, useEffect, useState } from 'react';
import { photoStorageAdapter, storageAdapter } from '@/adapters/indexedDbAdapter';
import { DEFAULT_USER_SETTINGS } from '@/config/app';
import {
  ActivityItem,
  GuestPhoto,
  GuestbookEntry,
  Invitation,
  RsvpEntry,
  StorageStats,
  UserSettings,
} from '@/types';

export function useDiginviData() {
  const [loading, setLoading] = useState(true);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [rsvps, setRsvps] = useState<RsvpEntry[]>([]);
  const [wishes, setWishes] = useState<GuestbookEntry[]>([]);
  const [photos, setPhotos] = useState<GuestPhoto[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_USER_SETTINGS);
  const [stats, setStats] = useState<StorageStats | null>(null);

  const refresh = useCallback(async () => {
    try {
      await storageAdapter.ensureSeeded();
      const [invList, rsvpList, wishList, photoList, actList, storageStats] =
        await Promise.all([
          storageAdapter.listInvitations(),
          storageAdapter.listRsvps(),
          storageAdapter.listGuestbook(),
          photoStorageAdapter.listPhotos(),
          storageAdapter.listActivities(15),
          storageAdapter.getStorageStats(),
        ]);

      setInvitations(invList);
      setRsvps(rsvpList);
      setWishes(wishList);
      setPhotos(photoList);
      setActivities(actList);
      setStats(storageStats);
      setFavoriteIds(storageAdapter.getFavoriteTemplateIds());
      setSettings(storageAdapter.getSettings());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const toggleFavorite = useCallback((templateId: string) => {
    const next = storageAdapter.toggleFavoriteTemplate(templateId);
    setFavoriteIds(next);
  }, []);

  const updateSettings = useCallback((nextSettings: UserSettings) => {
    const saved = storageAdapter.saveSettings(nextSettings);
    setSettings(saved);
  }, []);

  const resetDemoData = useCallback(async () => {
    setLoading(true);
    await storageAdapter.resetDemoData();
    await refresh();
  }, [refresh]);

  return {
    loading,
    invitations,
    rsvps,
    wishes,
    photos,
    activities,
    favoriteIds,
    settings,
    stats,
    refresh,
    toggleFavorite,
    updateSettings,
    resetDemoData,
  };
}
