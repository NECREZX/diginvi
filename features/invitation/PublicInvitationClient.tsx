'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { photoStorageAdapter, storageAdapter } from '@/adapters/indexedDbAdapter';
import { decodeInvitationFromHash } from '@/services/publishService';
import { GuestPhoto, GuestbookEntry, Invitation, RsvpStatus } from '@/types';
import { InvitationRenderer } from './InvitationRenderer';

interface PublicInvitationClientProps {
  slug: string;
}

export function PublicInvitationClient({ slug }: PublicInvitationClientProps) {
  const searchParams = useSearchParams();
  const guestName = searchParams.get('to') || '';

  const [loading, setLoading] = useState(true);
  const [invitation, setInvitation] = useState<Invitation | null>(null);
  const [wishes, setWishes] = useState<GuestbookEntry[]>([]);
  const [photos, setPhotos] = useState<GuestPhoto[]>([]);
  const [shareUrl, setShareUrl] = useState('');
  const [removeBranding, setRemoveBranding] = useState(false);

  useEffect(() => {
    let active = true;
    const run = async () => {
      try {
        let found: Invitation | null = null;
        if (typeof window !== 'undefined' && window.location.hash) {
          found = decodeInvitationFromHash(window.location.hash);
        }

        if (!found) {
          found =
            (await storageAdapter.getInvitationBySlug(slug)) ||
            (await storageAdapter.getInvitationById(slug));
        }

        if (!active) return;

        if (found) {
          setInvitation(found);
          await storageAdapter.incrementViews(found.id).catch(() => {});
          const [wishList, photoList] = await Promise.all([
            storageAdapter.listGuestbook(found.id),
            photoStorageAdapter.listPhotos(found.id),
          ]);
          if (!active) return;
          setWishes(wishList);
          setPhotos(photoList.filter((p) => p.status === 'approved'));
          const settings = storageAdapter.getSettings();
          setRemoveBranding(
            settings.account.plan === 'premium' && settings.account.removeBranding
          );
        }
        if (typeof window !== 'undefined') {
          setShareUrl(window.location.href);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    run();
    return () => {
      active = false;
    };
  }, [slug]);

  const handleSubmitRsvp = async (payload: {
    guestName: string;
    whatsappNumber: string;
    guestCount: number;
    status: RsvpStatus;
    message: string;
  }) => {
    if (!invitation) return;
    await storageAdapter.addRsvp({
      id: `rsvp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      invitationId: invitation.id,
      guestName: payload.guestName,
      whatsappNumber: payload.whatsappNumber,
      guestCount: payload.guestCount,
      status: payload.status,
      message: payload.message,
      createdAt: new Date().toISOString(),
      isDemo: false,
    });
    await storageAdapter.addActivity({
      id: `act-${Date.now()}`,
      type: 'rsvp',
      title: `RSVP ${payload.status.replace('_', ' ')} (${payload.guestCount})`,
      actor: payload.guestName,
      invitationName: invitation.eventName,
      invitationId: invitation.id,
      createdAt: new Date().toISOString(),
    });
  };

  const handleSubmitWish = async (payload: { guestName: string; wishes: string }) => {
    if (!invitation) return;
    await storageAdapter.addGuestbookEntry({
      id: `wish-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      invitationId: invitation.id,
      guestName: payload.guestName,
      wishes: payload.wishes,
      status: 'approved',
      createdAt: new Date().toISOString(),
      isDemo: false,
    });
    await storageAdapter.addActivity({
      id: `act-${Date.now()}`,
      type: 'wish',
      title: 'Guestbook Wish Submitted',
      actor: payload.guestName,
      invitationName: invitation.eventName,
      invitationId: invitation.id,
      createdAt: new Date().toISOString(),
    });
    const refreshedWishes = await storageAdapter.listGuestbook(invitation.id);
    setWishes(refreshedWishes);
  };

  const handlePhotosSubmitted = async () => {
    if (!invitation) return;
    const photoList = await photoStorageAdapter.listPhotos(invitation.id);
    setPhotos(photoList.filter((p) => p.status === 'approved'));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFFFFF] flex items-center justify-center text-sm text-[#7A7067]">
        Loading Invitation
      </div>
    );
  }

  if (!invitation) {
    return (
      <div className="min-h-screen bg-[#FFFFFF] flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-2xl font-bold text-[#1C1917]">Invitation Not Found</h1>
        <Link
          href="/dashboard"
          className="mt-6 h-11 px-6 inline-flex items-center gap-2 text-sm font-medium bg-[#1C1917] text-[#FFFFFF]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <InvitationRenderer
      invitation={invitation}
      guestName={guestName}
      shareUrl={shareUrl}
      wishes={wishes}
      approvedPhotos={photos}
      removeBranding={removeBranding}
      onSubmitRsvp={handleSubmitRsvp}
      onSubmitWish={handleSubmitWish}
      onPhotosSubmitted={handlePhotosSubmitted}
    />
  );
}
