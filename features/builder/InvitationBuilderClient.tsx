'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Calendar,
  Camera,
  Check,
  ExternalLink,
  Heart,
  Layers,
  Monitor,
  Music,
  Palette,
  Redo2,
  Share2,
  Smartphone,
  Tablet,
  Undo2,
} from 'lucide-react';
import { photoStorageAdapter, storageAdapter } from '@/adapters/indexedDbAdapter';
import { InvitationRenderer } from '@/features/invitation/InvitationRenderer';
import { PublishShareModal } from '@/features/publishing/PublishShareModal';
import { GuestPhoto, GuestbookEntry, Invitation } from '@/types';
import {
  DesignPanel,
  EventInfoPanel,
  GalleryAndGuestPhotosPanel,
  MusicPanel,
  SectionsManagerPanel,
  WeddingInfoPanel,
} from './BuilderPanels';

type EditorTab = 'event' | 'wedding' | 'design' | 'sections' | 'gallery' | 'music';
type DeviceMode = 'mobile' | 'tablet' | 'desktop';
type AutosaveState = 'saved' | 'saving' | 'failed';

interface InvitationBuilderClientProps {
  invitationId: string;
}

export function InvitationBuilderClient({
  invitationId,
}: InvitationBuilderClientProps) {
  const [loading, setLoading] = useState(true);
  const [invitation, setInvitation] = useState<Invitation | null>(null);
  const [wishes, setWishes] = useState<GuestbookEntry[]>([]);
  const [approvedPhotos, setApprovedPhotos] = useState<GuestPhoto[]>([]);
  const [editorTab, setEditorTab] = useState<EditorTab>('event');
  const [device, setDevice] = useState<DeviceMode>('mobile');
  const [mobilePane, setMobilePane] = useState<'editor' | 'preview'>('editor');
  const [autosaveStatus, setAutosaveStatus] = useState<AutosaveState>('saved');
  const [publishOpen, setPublishOpen] = useState(false);

  // Undo / Redo stacks
  const [past, setPast] = useState<Invitation[]>([]);
  const [future, setFuture] = useState<Invitation[]>([]);
  const saveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const inv = await storageAdapter.getInvitationById(invitationId);
        if (!active) return;
        if (inv) {
          setInvitation(inv);
          const settings = storageAdapter.getSettings();
          setDevice(settings.appearance.defaultPreviewDevice || 'mobile');
          const [wishList, photoList] = await Promise.all([
            storageAdapter.listGuestbook(inv.id),
            photoStorageAdapter.listPhotos(inv.id),
          ]);
          if (active) {
            setWishes(wishList);
            setApprovedPhotos(photoList.filter((p) => p.status === 'approved'));
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, [invitationId]);

  const scheduleAutosave = useCallback((nextInv: Invitation) => {
    setAutosaveStatus('saving');
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(async () => {
      try {
        await storageAdapter.saveInvitation(nextInv);
        setAutosaveStatus('saved');
      } catch {
        setAutosaveStatus('failed');
      }
    }, 450);
  }, []);

  const handleChange = useCallback(
    (nextInv: Invitation) => {
      setInvitation((prev) => {
        if (prev) {
          setPast((stack) => [...stack.slice(-19), prev]);
          setFuture([]);
        }
        return nextInv;
      });
      scheduleAutosave(nextInv);
    },
    [scheduleAutosave]
  );

  const handleUndo = () => {
    if (past.length === 0 || !invitation) return;
    const previous = past[past.length - 1];
    setPast((stack) => stack.slice(0, -1));
    setFuture((stack) => [invitation, ...stack.slice(0, 19)]);
    setInvitation(previous);
    scheduleAutosave(previous);
  };

  const handleRedo = () => {
    if (future.length === 0 || !invitation) return;
    const next = future[0];
    setFuture((stack) => stack.slice(1));
    setPast((stack) => [...stack.slice(-19), invitation]);
    setInvitation(next);
    scheduleAutosave(next);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFFFFF] flex items-center justify-center text-sm text-[#7A7067]">
        Loading Builder
      </div>
    );
  }

  if (!invitation) {
    return (
      <div className="min-h-screen bg-[#FFFFFF] flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-2xl font-bold text-[#1C1917]">Invitation Not Found</h1>
        <Link
          href="/dashboard"
          className="mt-6 h-10 px-5 inline-flex items-center gap-2 text-xs font-medium bg-[#1C1917] text-[#FFFFFF]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const tabs: {
    id: EditorTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'event', label: 'Event', icon: Calendar },
    { id: 'wedding', label: 'Couple', icon: Heart },
    { id: 'design', label: 'Design', icon: Palette },
    { id: 'sections', label: 'Sections', icon: Layers },
    { id: 'gallery', label: 'Photos', icon: Camera },
    { id: 'music', label: 'Music', icon: Music },
  ];

  const previewWidthClass =
    device === 'mobile'
      ? 'max-w-[390px]'
      : device === 'tablet'
      ? 'max-w-[768px]'
      : 'max-w-full';

  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/i/${invitation.slug}`
      : `/i/${invitation.slug}`;

  return (
    <div className="h-screen flex flex-col bg-[#F5F5F4] text-[#1C1917] overflow-hidden">
      {/* Top Toolbar */}
      <header className="h-14 px-4 bg-[#FFFFFF] border-b border-[#E7E5E4] flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/dashboard"
            className="w-9 h-9 inline-flex items-center justify-center border border-[#E7E5E4] text-[#1C1917] hover:bg-[#F5F5F4] shrink-0"
            aria-label="Back to Dashboard"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-[#1C1917] truncate">
              {invitation.eventName}
            </div>
            <div className="text-[11px] text-[#7A7067] flex items-center gap-1.5">
              {autosaveStatus === 'saved' && (
                <>
                  <Check className="w-3 h-3 text-[#8B6D52]" />
                  <span>Saved</span>
                </>
              )}
              {autosaveStatus === 'saving' && <span>Saving...</span>}
              {autosaveStatus === 'failed' && (
                <span className="text-[#B45F46]">Save Failed</span>
              )}
            </div>
          </div>
        </div>

        {/* Center: Device Preview Switch (Desktop) */}
        <div className="hidden lg:flex items-center gap-1 p-1 bg-[#F5F5F4] border border-[#E7E5E4]">
          {(
            [
              { id: 'mobile', icon: Smartphone, label: 'Mobile' },
              { id: 'tablet', icon: Tablet, label: 'Tablet' },
              { id: 'desktop', icon: Monitor, label: 'Desktop' },
            ] as const
          ).map((d) => {
            const Icon = d.icon;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => setDevice(d.id)}
                className={`h-7 px-3 inline-flex items-center gap-1.5 text-xs font-medium ${
                  device === d.id
                    ? 'bg-[#FFFFFF] text-[#1C1917]'
                    : 'text-[#7A7067] hover:text-[#1C1917]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{d.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right: Undo/Redo & Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:flex items-center gap-1 mr-1">
            <button
              type="button"
              disabled={past.length === 0}
              onClick={handleUndo}
              className="w-8 h-8 inline-flex items-center justify-center border border-[#E7E5E4] text-[#1C1917] hover:bg-[#F5F5F4] disabled:opacity-35"
              title="Undo"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              disabled={future.length === 0}
              onClick={handleRedo}
              className="w-8 h-8 inline-flex items-center justify-center border border-[#E7E5E4] text-[#1C1917] hover:bg-[#F5F5F4] disabled:opacity-35"
              title="Redo"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>
          </div>

          <Link
            href={`/i/${invitation.slug}?to=Rifqi`}
            target="_blank"
            className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 text-xs font-medium border border-[#E7E5E4] text-[#1C1917] hover:bg-[#F5F5F4]"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Public Page
          </Link>

          <button
            type="button"
            onClick={() => setPublishOpen(true)}
            className="h-9 px-4 inline-flex items-center gap-1.5 text-xs font-medium bg-[#1C1917] text-[#FFFFFF] hover:bg-[#5C4B3E] whitespace-nowrap"
          >
            <Share2 className="w-3.5 h-3.5" />
            Publish &amp; Share
          </button>
        </div>
      </header>

      {/* Mobile Pane Toggle */}
      <div className="lg:hidden grid grid-cols-2 bg-[#FFFFFF] border-b border-[#E7E5E4] shrink-0">
        <button
          type="button"
          onClick={() => setMobilePane('editor')}
          className={`h-10 text-xs font-semibold ${
            mobilePane === 'editor'
              ? 'text-[#1C1917] border-b-2 border-[#1C1917]'
              : 'text-[#7A7067]'
          }`}
        >
          Editor
        </button>
        <button
          type="button"
          onClick={() => setMobilePane('preview')}
          className={`h-10 text-xs font-semibold ${
            mobilePane === 'preview'
              ? 'text-[#1C1917] border-b-2 border-[#1C1917]'
              : 'text-[#7A7067]'
          }`}
        >
          Live Preview
        </button>
      </div>

      {/* Main Split Workspace */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Left Panel: Editor */}
        <aside
          className={`${
            mobilePane === 'editor' ? 'flex' : 'hidden'
          } lg:flex w-full lg:w-[440px] shrink-0 flex-col bg-[#FFFFFF] border-r border-[#E7E5E4] min-h-0`}
        >
          {/* Editor Tabs */}
          <div className="grid grid-cols-6 border-b border-[#E7E5E4] bg-[#F5F5F4] shrink-0">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = editorTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setEditorTab(tab.id)}
                  className={`py-2.5 flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                    active
                      ? 'bg-[#FFFFFF] text-[#1C1917] border-b-2 border-[#1C1917]'
                      : 'text-[#7A7067] hover:text-[#1C1917]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Scrollable Editor Controls */}
          <div className="flex-1 overflow-y-auto p-5">
            {editorTab === 'event' && (
              <EventInfoPanel invitation={invitation} onChange={handleChange} />
            )}
            {editorTab === 'wedding' && (
              <WeddingInfoPanel invitation={invitation} onChange={handleChange} />
            )}
            {editorTab === 'design' && (
              <DesignPanel invitation={invitation} onChange={handleChange} />
            )}
            {editorTab === 'sections' && (
              <SectionsManagerPanel invitation={invitation} onChange={handleChange} />
            )}
            {editorTab === 'gallery' && (
              <GalleryAndGuestPhotosPanel
                invitation={invitation}
                onChange={handleChange}
              />
            )}
            {editorTab === 'music' && (
              <MusicPanel invitation={invitation} onChange={handleChange} />
            )}
          </div>
        </aside>

        {/* Right Panel: Live Preview */}
        <section
          className={`${
            mobilePane === 'preview' ? 'flex' : 'hidden'
          } lg:flex flex-1 min-w-0 flex-col items-center overflow-y-auto p-4 sm:p-8 bg-[#E7E5E4]/60`}
        >
          <div
            className={`w-full ${previewWidthClass} bg-[#FFFFFF] border border-[#D6D3D1] shadow-md transition-all duration-200 overflow-hidden shrink-0`}
          >
            <InvitationRenderer
              invitation={invitation}
              guestName="Rifqi"
              shareUrl={shareUrl}
              wishes={wishes}
              approvedPhotos={approvedPhotos}
              isPreviewMode
            />
          </div>
        </section>
      </div>

      <PublishShareModal
        open={publishOpen}
        onClose={() => setPublishOpen(false)}
        invitation={invitation}
        onUpdated={(updated) => setInvitation(updated)}
      />
    </div>
  );
}
