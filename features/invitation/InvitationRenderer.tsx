'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Calendar,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Gift,
  MapPin,
  MessageCircle,
  Music,
  Pause,
  QrCode,
  Search,
  Send,
  Volume2,
  X,
} from 'lucide-react';
import { SafeImage } from '@/components/SafeImage';
import { Modal } from '@/components/Modal';
import { QrCodePanel } from '@/components/QrCodePanel';
import { useCountdown } from '@/hooks/useCountdown';
import { InvitationAudioPlayer } from '@/services/audioSynthService';
import {
  buildContactOrganizerWhatsappUrl,
  buildRsvpWhatsappUrl,
  buildShareInvitationWhatsappUrl,
} from '@/services/whatsappService';
import { GuestPhoto, GuestbookEntry, Invitation, RsvpStatus } from '@/types';
import { GuestPhotoUploadSection } from './GuestPhotoUploadSection';

interface InvitationRendererProps {
  invitation: Invitation;
  guestName?: string;
  shareUrl: string;
  wishes: GuestbookEntry[];
  approvedPhotos: GuestPhoto[];
  removeBranding?: boolean;
  isPreviewMode?: boolean;
  onSubmitRsvp?: (payload: {
    guestName: string;
    whatsappNumber: string;
    guestCount: number;
    status: RsvpStatus;
    message: string;
  }) => Promise<void>;
  onSubmitWish?: (payload: { guestName: string; wishes: string }) => Promise<void>;
  onPhotosSubmitted?: () => void;
}

const RADIUS_CLASS = {
  none: 'rounded-none',
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-xl',
} as const;

export function InvitationRenderer({
  invitation,
  guestName,
  shareUrl,
  wishes,
  approvedPhotos,
  removeBranding = false,
  isPreviewMode = false,
  onSubmitRsvp,
  onSubmitWish,
  onPhotosSubmitted,
}: InvitationRendererProps) {
  const { design, weddingInfo, sections } = invitation;
  const countdown = useCountdown(invitation.eventDate);
  const audioRef = useRef<InvitationAudioPlayer | null>(null);

  const [coverOpened, setCoverOpened] = useState(isPreviewMode);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [galleryLightbox, setGalleryLightbox] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string>('');

  // RSVP form state
  const [rsvpName, setRsvpName] = useState(guestName || '');
  const [rsvpWa, setRsvpWa] = useState('');
  const [rsvpCount, setRsvpCount] = useState(1);
  const [rsvpStatus, setRsvpStatus] = useState<RsvpStatus>('attending');
  const [rsvpMessage, setRsvpMessage] = useState('');
  const [rsvpError, setRsvpError] = useState('');
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);

  // Guestbook state
  const [wishName, setWishName] = useState(guestName || '');
  const [wishText, setWishText] = useState('');
  const [wishError, setWishError] = useState('');
  const [wishSubmitted, setWishSubmitted] = useState(false);
  const [wishSearch, setWishSearch] = useState('');
  const [wishPage, setWishPage] = useState(1);

  useEffect(() => {
    audioRef.current = new InvitationAudioPlayer();
    return () => {
      audioRef.current?.stop();
    };
  }, []);

  const toggleMusic = async () => {
    if (!audioRef.current || !invitation.music.enabled) return;
    if (musicPlaying) {
      audioRef.current.stop();
      setMusicPlaying(false);
    } else {
      const ok = await audioRef.current.play(invitation.music);
      setMusicPlaying(ok);
    }
  };

  const handleOpenInvitation = async () => {
    setCoverOpened(true);
    if (invitation.music.enabled && invitation.music.autoplayPreference && audioRef.current) {
      const ok = await audioRef.current.play(invitation.music);
      setMusicPlaying(ok);
    }
  };

  const handleCopyText = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const enabledSections = useMemo(
    () =>
      [...sections]
        .filter((s) => s.enabled)
        .sort((a, b) => a.order - b.order),
    [sections]
  );

  const isCoupleEvent =
    invitation.eventCategory === 'Wedding' ||
    invitation.eventCategory === 'Engagement';

  const heroTitle = isCoupleEvent
    ? `${weddingInfo.brideNickname || weddingInfo.brideName} & ${
        weddingInfo.groomNickname || weddingInfo.groomName
      }`
    : invitation.eventName;

  const radius = RADIUS_CLASS[design.borderRadius];
  const fontScaleClass =
    design.fontScale === 'lg'
      ? 'text-[17px]'
      : design.fontScale === 'sm'
      ? 'text-[14px]'
      : 'text-[15px]';

  const buttonStyleObj = (variant: 'primary' | 'outline' = 'primary') => {
    if (variant === 'outline' || design.buttonStyle === 'outline') {
      return {
        borderColor: design.accentColor,
        color: design.primaryColor,
        backgroundColor: 'transparent',
      };
    }
    if (design.buttonStyle === 'soft') {
      return {
        backgroundColor: `${design.accentColor}22`,
        color: design.primaryColor,
        borderColor: 'transparent',
      };
    }
    return {
      backgroundColor: design.accentColor,
      color: '#FFFFFF',
      borderColor: design.accentColor,
    };
  };

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRsvpError('');
    if (!rsvpName.trim()) {
      setRsvpError('Guest Name is required.');
      return;
    }
    if (!rsvpWa.trim()) {
      setRsvpError('WhatsApp Number is required.');
      return;
    }
    if (isPreviewMode) {
      setRsvpSubmitted(true);
      return;
    }
    setRsvpSubmitting(true);
    try {
      await onSubmitRsvp?.({
        guestName: rsvpName.trim(),
        whatsappNumber: rsvpWa.trim(),
        guestCount: Number(rsvpCount) || 1,
        status: rsvpStatus,
        message: rsvpMessage.trim(),
      });
      setRsvpSubmitted(true);
    } finally {
      setRsvpSubmitting(false);
    }
  };

  const handleWishSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setWishError('');
    if (!wishName.trim()) {
      setWishError('Guest Name is required.');
      return;
    }
    if (!wishText.trim()) {
      setWishError('Wishes message is required.');
      return;
    }
    if (isPreviewMode) {
      setWishSubmitted(true);
      setWishText('');
      return;
    }
    await onSubmitWish?.({
      guestName: wishName.trim(),
      wishes: wishText.trim(),
    });
    setWishText('');
    setWishSubmitted(true);
    setTimeout(() => setWishSubmitted(false), 3000);
  };

  const approvedWishes = useMemo(() => {
    const q = wishSearch.trim().toLowerCase();
    return wishes
      .filter((w) => w.status === 'approved')
      .filter(
        (w) =>
          !q ||
          w.guestName.toLowerCase().includes(q) ||
          w.wishes.toLowerCase().includes(q)
      );
  }, [wishes, wishSearch]);

  const wishesPerPage = 4;
  const totalWishPages = Math.max(1, Math.ceil(approvedWishes.length / wishesPerPage));
  const pagedWishes = approvedWishes.slice(
    (wishPage - 1) * wishesPerPage,
    wishPage * wishesPerPage
  );

  const hasCover = enabledSections.some((s) => s.id === 'cover');

  return (
    <div
      className={`relative min-h-screen w-full ${fontScaleClass}`}
      style={{
        backgroundColor: design.backgroundColor,
        color: design.primaryColor,
        backgroundImage: design.backgroundImage
          ? `url(${design.backgroundImage})`
          : undefined,
        backgroundSize: 'cover',
        backgroundAttachment: 'fixed',
      }}
    >
      {/* Interactive Full-Screen Cover Overlay */}
      <AnimatePresence>
        {hasCover && !isPreviewMode && !coverOpened && (
          <motion.section
            key="interactive-cover"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, y: -24 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-40 flex items-center justify-center bg-[#1C1917]"
          >
            <div className="absolute inset-0">
              <SafeImage
                src={design.coverImage}
                alt={invitation.eventName}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1C1917]/90 via-[#1C1917]/55 to-[#1C1917]/35" />
            </div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="relative z-10 max-w-lg w-full mx-auto px-8 py-12 text-center text-[#FFFFFF]"
            >
              <div className="text-xs font-medium tracking-widest uppercase text-[#D6D3D1]">
                {invitation.eventCategory} · {invitation.eventDate}
              </div>

              <h1 className="mt-5 text-4xl sm:text-5xl font-bold tracking-tight text-[#FFFFFF] leading-tight [text-wrap:balance]">
                {heroTitle}
              </h1>

              {guestName && (
                <div className="mt-8 pt-6 border-t border-[#FFFFFF]/20">
                  <div className="text-xs text-[#D6D3D1]">Invited Guest</div>
                  <div className="mt-1 text-xl font-semibold text-[#FFFFFF]">
                    {guestName}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={handleOpenInvitation}
                className={`mt-10 h-12 px-8 text-sm font-medium bg-[#FFFFFF] text-[#1C1917] hover:bg-[#E7E5E4] transition-colors ${radius}`}
              >
                Open Invitation
              </button>
            </motion.div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Main Invitation Body */}
      <main className="max-w-3xl mx-auto px-5 sm:px-8">
        {enabledSections.map((section) => {
          switch (section.id) {
            case 'cover':
              return (
                <section
                  key="cover-hero"
                  className="pt-10 pb-14 border-b border-[#8A7F75]/20"
                >
                  <div
                    className={`overflow-hidden border border-[#8A7F75]/25 ${radius}`}
                    style={{ backgroundColor: design.sectionBackground }}
                  >
                    <div
                      className={
                        design.layoutStyle === 'split'
                          ? 'grid grid-cols-1 sm:grid-cols-2'
                          : 'flex flex-col'
                      }
                    >
                      <div className="relative h-72 sm:h-96 overflow-hidden">
                        <SafeImage
                          src={design.coverImage}
                          alt={invitation.eventName}
                        />
                        {design.layoutStyle === 'monolith' && (
                          <div className="absolute inset-0 bg-gradient-to-t from-[#1C1917]/80 via-transparent to-transparent" />
                        )}
                      </div>
                      <div
                        className={`p-7 sm:p-10 flex flex-col justify-center ${
                          design.layoutStyle === 'centered' ||
                          design.layoutStyle === 'framed'
                            ? 'text-center items-center'
                            : 'text-left'
                        }`}
                      >
                        <div
                          className="text-xs font-medium"
                          style={{ color: design.secondaryColor }}
                        >
                          {invitation.eventCategory} · {invitation.eventDate}
                        </div>
                        <h1
                          className="mt-3 text-3xl sm:text-5xl tracking-tight leading-[1.08] [text-wrap:balance]"
                          style={{ fontWeight: Number(design.headingWeight) }}
                        >
                          {heroTitle}
                        </h1>
                        {guestName && (
                          <div
                            className="mt-5 text-xs font-medium"
                            style={{ color: design.accentColor }}
                          >
                            Dear {guestName}
                          </div>
                        )}
                        <div className="mt-6 flex flex-wrap gap-2">
                          <a
                            href="#section-rsvp"
                            className={`h-10 px-5 inline-flex items-center justify-center text-xs font-medium border ${radius}`}
                            style={buttonStyleObj('primary')}
                          >
                            RSVP
                          </a>
                          <a
                            href="#section-moments"
                            className={`h-10 px-5 inline-flex items-center justify-center text-xs font-medium border ${radius}`}
                            style={buttonStyleObj('outline')}
                          >
                            Share Your Moments
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
              );

            case 'opening':
              return (
                <section
                  key="opening"
                  className="py-12 border-b border-[#8A7F75]/20 text-center"
                >
                  <div
                    className="text-xs font-medium mb-3"
                    style={{ color: design.accentColor }}
                  >
                    Opening
                  </div>
                  <p
                    className="max-w-xl mx-auto text-base sm:text-lg leading-relaxed"
                    style={{ color: design.primaryColor }}
                  >
                    {invitation.openingGreeting}
                  </p>
                </section>
              );

            case 'couple':
              if (!isCoupleEvent && !weddingInfo.brideName) return null;
              return (
                <section
                  key="couple"
                  className="py-14 border-b border-[#8A7F75]/20"
                >
                  <div className="text-center mb-8">
                    <div
                      className="text-xs font-medium"
                      style={{ color: design.secondaryColor }}
                    >
                      Couple Profile
                    </div>
                    <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight">
                      {heroTitle}
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div
                      className={`p-6 border border-[#8A7F75]/20 ${radius}`}
                      style={{ backgroundColor: design.sectionBackground }}
                    >
                      <div
                        className="text-xs font-medium"
                        style={{ color: design.accentColor }}
                      >
                        The Bride
                      </div>
                      <div className="mt-2 text-xl font-bold tracking-tight">
                        {weddingInfo.brideName}
                      </div>
                      {(weddingInfo.brideFather || weddingInfo.brideMother) && (
                        <div
                          className="mt-3 text-xs leading-relaxed"
                          style={{ color: design.secondaryColor }}
                        >
                          Daughter of {weddingInfo.brideFather} &amp;{' '}
                          {weddingInfo.brideMother}
                        </div>
                      )}
                    </div>

                    <div
                      className={`p-6 border border-[#8A7F75]/20 ${radius}`}
                      style={{ backgroundColor: design.sectionBackground }}
                    >
                      <div
                        className="text-xs font-medium"
                        style={{ color: design.accentColor }}
                      >
                        The Groom
                      </div>
                      <div className="mt-2 text-xl font-bold tracking-tight">
                        {weddingInfo.groomName}
                      </div>
                      {(weddingInfo.groomFather || weddingInfo.groomMother) && (
                        <div
                          className="mt-3 text-xs leading-relaxed"
                          style={{ color: design.secondaryColor }}
                        >
                          Son of {weddingInfo.groomFather} &amp;{' '}
                          {weddingInfo.groomMother}
                        </div>
                      )}
                    </div>
                  </div>
                </section>
              );

            case 'eventDetails':
              return (
                <section
                  key="eventDetails"
                  className="py-14 border-b border-[#8A7F75]/20"
                >
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-6">
                    Event Details
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div
                      className={`p-5 border border-[#8A7F75]/20 ${radius}`}
                      style={{ backgroundColor: design.sectionBackground }}
                    >
                      <Calendar className="w-4 h-4 mb-3" style={{ color: design.accentColor }} />
                      <div className="text-xs" style={{ color: design.secondaryColor }}>
                        Date
                      </div>
                      <div className="mt-1 text-sm font-semibold tabular-nums">
                        {invitation.eventDate}
                      </div>
                    </div>
                    <div
                      className={`p-5 border border-[#8A7F75]/20 ${radius}`}
                      style={{ backgroundColor: design.sectionBackground }}
                    >
                      <Clock className="w-4 h-4 mb-3" style={{ color: design.accentColor }} />
                      <div className="text-xs" style={{ color: design.secondaryColor }}>
                        Time
                      </div>
                      <div className="mt-1 text-sm font-semibold tabular-nums">
                        {invitation.eventTime}
                      </div>
                    </div>
                    <div
                      className={`p-5 border border-[#8A7F75]/20 ${radius}`}
                      style={{ backgroundColor: design.sectionBackground }}
                    >
                      <MapPin className="w-4 h-4 mb-3" style={{ color: design.accentColor }} />
                      <div className="text-xs" style={{ color: design.secondaryColor }}>
                        Host
                      </div>
                      <div className="mt-1 text-sm font-semibold">
                        {invitation.organizerName}
                      </div>
                    </div>
                  </div>
                </section>
              );

            case 'countdown':
              return (
                <section
                  key="countdown"
                  className="py-14 border-b border-[#8A7F75]/20"
                >
                  <div className="text-center mb-6">
                    <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                      Countdown
                    </h2>
                  </div>
                  <div className="grid grid-cols-4 gap-3">
                    {[
                      { label: 'Days', value: countdown.days },
                      { label: 'Hours', value: countdown.hours },
                      { label: 'Minutes', value: countdown.minutes },
                      { label: 'Seconds', value: countdown.seconds },
                    ].map((unit) => (
                      <div
                        key={unit.label}
                        className={`p-4 sm:p-6 text-center border border-[#8A7F75]/20 ${radius}`}
                        style={{ backgroundColor: design.sectionBackground }}
                      >
                        <div className="text-2xl sm:text-4xl font-bold tabular-nums tracking-tight">
                          {String(unit.value).padStart(2, '0')}
                        </div>
                        <div
                          className="mt-1 text-xs"
                          style={{ color: design.secondaryColor }}
                        >
                          {unit.label}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              );

            case 'loveStory':
              if (invitation.loveStory.length === 0) return null;
              return (
                <section
                  key="loveStory"
                  className="py-14 border-b border-[#8A7F75]/20"
                >
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-8">
                    Love Story
                  </h2>
                  <div className="space-y-4">
                    {invitation.loveStory.map((item) => (
                      <div
                        key={item.id}
                        className={`p-6 border border-[#8A7F75]/20 grid grid-cols-1 sm:grid-cols-12 gap-3 ${radius}`}
                        style={{ backgroundColor: design.sectionBackground }}
                      >
                        <div
                          className="sm:col-span-3 text-sm font-bold tabular-nums"
                          style={{ color: design.accentColor }}
                        >
                          {item.year}
                        </div>
                        <div className="sm:col-span-9">
                          <div className="text-base font-semibold">{item.title}</div>
                          <p
                            className="mt-1.5 text-sm leading-relaxed"
                            style={{ color: design.secondaryColor }}
                          >
                            {item.story}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              );

            case 'gallery':
              if (invitation.gallery.length === 0) return null;
              return (
                <section
                  key="gallery"
                  className="py-14 border-b border-[#8A7F75]/20"
                >
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-6">
                    Photo Gallery
                  </h2>
                  <div
                    className={
                      design.galleryLayout === 'masonry'
                        ? 'columns-2 gap-3 space-y-3'
                        : design.galleryLayout === 'editorial'
                        ? 'grid grid-cols-12 gap-3'
                        : 'grid grid-cols-2 gap-3'
                    }
                  >
                    {invitation.gallery.map((photo, idx) => (
                      <button
                        key={photo.id}
                        type="button"
                        onClick={() => setGalleryLightbox(photo.url)}
                        className={`block w-full overflow-hidden border border-[#8A7F75]/20 ${radius} ${
                          design.galleryLayout === 'editorial'
                            ? idx % 3 === 0
                              ? 'col-span-12 h-72'
                              : 'col-span-6 h-52'
                            : design.galleryLayout === 'masonry'
                            ? 'break-inside-avoid'
                            : 'aspect-[4/3]'
                        }`}
                      >
                        <SafeImage
                          src={photo.url}
                          alt={photo.caption || `Gallery photo ${idx + 1}`}
                          className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-200"
                        />
                      </button>
                    ))}
                  </div>
                </section>
              );

            case 'schedule':
              if (invitation.schedule.length === 0) return null;
              return (
                <section
                  key="schedule"
                  className="py-14 border-b border-[#8A7F75]/20"
                >
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-6">
                    Schedule
                  </h2>
                  <div className="space-y-3">
                    {invitation.schedule.map((item) => (
                      <div
                        key={item.id}
                        className={`p-6 border border-[#8A7F75]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${radius}`}
                        style={{ backgroundColor: design.sectionBackground }}
                      >
                        <div>
                          <div className="text-base font-semibold">{item.title}</div>
                          <div
                            className="text-xs mt-1"
                            style={{ color: design.secondaryColor }}
                          >
                            {item.venue}
                            {item.dressCode ? ` · ${item.dressCode}` : ''}
                          </div>
                        </div>
                        <div
                          className="text-sm font-semibold tabular-nums shrink-0"
                          style={{ color: design.accentColor }}
                        >
                          {item.time}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              );

            case 'location':
              return (
                <section
                  key="location"
                  className="py-14 border-b border-[#8A7F75]/20"
                >
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-6">
                    Location
                  </h2>
                  <div
                    className={`p-6 sm:p-8 border border-[#8A7F75]/20 space-y-5 ${radius}`}
                    style={{ backgroundColor: design.sectionBackground }}
                  >
                    <div className="flex items-start gap-3">
                      <MapPin
                        className="w-5 h-5 mt-0.5 shrink-0"
                        style={{ color: design.accentColor }}
                      />
                      <div>
                        <div className="text-sm font-semibold">
                          {invitation.eventAddress}
                        </div>
                        <div
                          className="mt-1 text-xs"
                          style={{ color: design.secondaryColor }}
                        >
                          {invitation.eventDate} · {invitation.eventTime}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      {invitation.googleMapsUrl && (
                        <a
                          href={invitation.googleMapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`h-10 px-5 inline-flex items-center gap-2 text-xs font-medium border ${radius}`}
                          style={buttonStyleObj('primary')}
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          Open Maps
                        </a>
                      )}
                      <a
                        href={buildContactOrganizerWhatsappUrl(invitation)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`h-10 px-5 inline-flex items-center gap-2 text-xs font-medium border ${radius}`}
                        style={buttonStyleObj('outline')}
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        Contact Organizer
                      </a>
                    </div>
                  </div>
                </section>
              );

            case 'rsvp':
              return (
                <section
                  key="rsvp"
                  id="section-rsvp"
                  className="py-14 border-b border-[#8A7F75]/20"
                >
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-6">
                    RSVP
                  </h2>
                  <form
                    onSubmit={handleRsvpSubmit}
                    className={`p-6 border border-[#8A7F75]/20 space-y-4 ${radius}`}
                    style={{ backgroundColor: design.sectionBackground }}
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium mb-1.5">
                          Guest Name
                        </label>
                        <input
                          type="text"
                          value={rsvpName}
                          onChange={(e) => setRsvpName(e.target.value)}
                          placeholder="Full name"
                          className="w-full h-11 px-3.5 text-sm bg-[#FFFFFF] text-[#1C1917] border border-[#E7E5E4] focus:outline-none focus:border-[#1C1917]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1.5">
                          WhatsApp Number
                        </label>
                        <input
                          type="tel"
                          value={rsvpWa}
                          onChange={(e) => setRsvpWa(e.target.value)}
                          placeholder="628xxxxxxxxxx"
                          className="w-full h-11 px-3.5 text-sm bg-[#FFFFFF] text-[#1C1917] border border-[#E7E5E4] focus:outline-none focus:border-[#1C1917]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium mb-1.5">
                          Attendance Status
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                          {(
                            [
                              { value: 'attending', label: 'Attending' },
                              { value: 'maybe', label: 'Maybe' },
                              { value: 'not_attending', label: 'Not Attending' },
                            ] as const
                          ).map((opt) => (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => setRsvpStatus(opt.value)}
                              className={`h-11 px-2 text-xs font-medium border transition-colors ${
                                rsvpStatus === opt.value
                                  ? 'bg-[#1C1917] text-[#FFFFFF] border-[#1C1917]'
                                  : 'bg-[#FFFFFF] text-[#1C1917] border-[#E7E5E4]'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium mb-1.5">
                          Guest Count
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={10}
                          value={rsvpCount}
                          onChange={(e) => setRsvpCount(Number(e.target.value))}
                          className="w-full h-11 px-3.5 text-sm bg-[#FFFFFF] text-[#1C1917] border border-[#E7E5E4] tabular-nums focus:outline-none focus:border-[#1C1917]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium mb-1.5">
                        Message
                      </label>
                      <textarea
                        rows={2}
                        value={rsvpMessage}
                        onChange={(e) => setRsvpMessage(e.target.value)}
                        placeholder="Optional note"
                        className="w-full p-3.5 text-sm bg-[#FFFFFF] text-[#1C1917] border border-[#E7E5E4] focus:outline-none focus:border-[#1C1917]"
                      />
                    </div>

                    {rsvpError && (
                      <div className="text-xs font-medium text-[#B45F46]">
                        {rsvpError}
                      </div>
                    )}

                    {rsvpSubmitted && (
                      <div className="p-3.5 bg-[#FFFFFF] border border-[#8B6D52] text-[#1C1917] flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-medium">RSVP Recorded</span>
                        <a
                          href={buildRsvpWhatsappUrl(
                            invitation,
                            rsvpName,
                            rsvpStatus.replace('_', ' '),
                            rsvpCount
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 font-semibold text-[#8B6D52] hover:underline"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          Share RSVP via WhatsApp
                        </a>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={rsvpSubmitting}
                      className={`h-11 px-6 inline-flex items-center gap-2 text-sm font-medium border ${radius}`}
                      style={buttonStyleObj('primary')}
                    >
                      <Send className="w-4 h-4" />
                      {rsvpSubmitting ? 'Submitting...' : 'Confirm RSVP'}
                    </button>
                  </form>
                </section>
              );

            case 'wishes':
              return (
                <section
                  key="wishes"
                  className="py-14 border-b border-[#8A7F75]/20 space-y-6"
                >
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                    Digital Guestbook
                  </h2>

                  <form
                    onSubmit={handleWishSubmit}
                    className={`p-6 border border-[#8A7F75]/20 space-y-4 ${radius}`}
                    style={{ backgroundColor: design.sectionBackground }}
                  >
                    <div>
                      <label className="block text-xs font-medium mb-1.5">
                        Guest Name
                      </label>
                      <input
                        type="text"
                        value={wishName}
                        onChange={(e) => setWishName(e.target.value)}
                        placeholder="Your name"
                        className="w-full h-11 px-3.5 text-sm bg-[#FFFFFF] text-[#1C1917] border border-[#E7E5E4] focus:outline-none focus:border-[#1C1917]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1.5">
                        Wishes
                      </label>
                      <textarea
                        rows={3}
                        value={wishText}
                        onChange={(e) => setWishText(e.target.value)}
                        placeholder="Write your wishes"
                        className="w-full p-3.5 text-sm bg-[#FFFFFF] text-[#1C1917] border border-[#E7E5E4] focus:outline-none focus:border-[#1C1917]"
                      />
                    </div>
                    {wishError && (
                      <div className="text-xs font-medium text-[#B45F46]">
                        {wishError}
                      </div>
                    )}
                    {wishSubmitted && (
                      <div className="text-xs font-medium text-[#8B6D52]">
                        Wish Published
                      </div>
                    )}
                    <button
                      type="submit"
                      className={`h-11 px-6 text-sm font-medium border ${radius}`}
                      style={buttonStyleObj('primary')}
                    >
                      Submit Wishes
                    </button>
                  </form>

                  {/* Search + Wishes List */}
                  <div className="space-y-4">
                    <div className="relative">
                      <Search className="w-4 h-4 text-[#7A7067] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={wishSearch}
                        onChange={(e) => {
                          setWishSearch(e.target.value);
                          setWishPage(1);
                        }}
                        placeholder="Search wishes"
                        className="w-full h-10 pl-10 pr-3 text-sm bg-[#FFFFFF] text-[#1C1917] border border-[#E7E5E4] focus:outline-none focus:border-[#1C1917]"
                      />
                    </div>

                    {pagedWishes.length === 0 ? (
                      <div
                        className="py-8 text-center text-xs border border-[#8A7F75]/20"
                        style={{ color: design.secondaryColor }}
                      >
                        No Wishes Yet
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {pagedWishes.map((w) => (
                          <div
                            key={w.id}
                            className={`p-5 border border-[#8A7F75]/20 ${radius}`}
                            style={{ backgroundColor: design.sectionBackground }}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-semibold">
                                {w.guestName}
                              </span>
                              <span
                                className="text-[11px] tabular-nums"
                                style={{ color: design.secondaryColor }}
                              >
                                {new Date(w.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                            <p
                              className="mt-2 text-sm leading-relaxed"
                              style={{ color: design.secondaryColor }}
                            >
                              {w.wishes}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {totalWishPages > 1 && (
                      <div className="flex items-center justify-between text-xs pt-2">
                        <button
                          type="button"
                          disabled={wishPage <= 1}
                          onClick={() => setWishPage((p) => Math.max(1, p - 1))}
                          className="h-9 px-4 border border-[#E7E5E4] disabled:opacity-40"
                        >
                          Previous
                        </button>
                        <span className="tabular-nums">
                          {wishPage} / {totalWishPages}
                        </span>
                        <button
                          type="button"
                          disabled={wishPage >= totalWishPages}
                          onClick={() =>
                            setWishPage((p) => Math.min(totalWishPages, p + 1))
                          }
                          className="h-9 px-4 border border-[#E7E5E4] disabled:opacity-40"
                        >
                          Next
                        </button>
                      </div>
                    )}
                  </div>
                </section>
              );

            case 'gift':
              if (!invitation.gift.enabled) return null;
              return (
                <section
                  key="gift"
                  className="py-14 border-b border-[#8A7F75]/20"
                >
                  <div className="flex items-center gap-2 mb-6">
                    <Gift className="w-5 h-5" style={{ color: design.accentColor }} />
                    <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                      Digital Gift
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {invitation.gift.accountNumber && (
                      <div
                        className={`p-6 border border-[#8A7F75]/20 flex flex-col justify-between ${radius}`}
                        style={{ backgroundColor: design.sectionBackground }}
                      >
                        <div>
                          <div
                            className="text-xs font-medium"
                            style={{ color: design.secondaryColor }}
                          >
                            {invitation.gift.bankName}
                          </div>
                          <div className="mt-2 text-xl font-bold tabular-nums tracking-tight">
                            {invitation.gift.accountNumber}
                          </div>
                          <div
                            className="mt-1 text-xs"
                            style={{ color: design.secondaryColor }}
                          >
                            {invitation.gift.accountHolder}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            handleCopyText('bank', invitation.gift.accountNumber)
                          }
                          className={`mt-5 h-10 px-4 inline-flex items-center justify-center gap-2 text-xs font-medium border ${radius}`}
                          style={buttonStyleObj('outline')}
                        >
                          {copiedKey === 'bank' ? (
                            <Check className="w-3.5 h-3.5" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          {copiedKey === 'bank' ? 'Copied' : 'Copy Account Number'}
                        </button>
                      </div>
                    )}

                    {invitation.gift.ewalletNumber && (
                      <div
                        className={`p-6 border border-[#8A7F75]/20 flex flex-col justify-between ${radius}`}
                        style={{ backgroundColor: design.sectionBackground }}
                      >
                        <div>
                          <div
                            className="text-xs font-medium"
                            style={{ color: design.secondaryColor }}
                          >
                            {invitation.gift.ewalletName || 'E-Wallet'}
                          </div>
                          <div className="mt-2 text-xl font-bold tabular-nums tracking-tight">
                            {invitation.gift.ewalletNumber}
                          </div>
                          <div
                            className="mt-1 text-xs"
                            style={{ color: design.secondaryColor }}
                          >
                            {invitation.gift.accountHolder}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            handleCopyText('ewallet', invitation.gift.ewalletNumber)
                          }
                          className={`mt-5 h-10 px-4 inline-flex items-center justify-center gap-2 text-xs font-medium border ${radius}`}
                          style={buttonStyleObj('outline')}
                        >
                          {copiedKey === 'ewallet' ? (
                            <Check className="w-3.5 h-3.5" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          {copiedKey === 'ewallet' ? 'Copied' : 'Copy E-Wallet'}
                        </button>
                      </div>
                    )}
                  </div>

                  {invitation.gift.qrisImage && (
                    <div
                      className={`mt-4 p-6 border border-[#8A7F75]/20 flex flex-col items-center ${radius}`}
                      style={{ backgroundColor: design.sectionBackground }}
                    >
                      <div className="text-xs font-semibold mb-3">QRIS</div>
                      <img
                        src={invitation.gift.qrisImage}
                        alt="QRIS Code"
                        className="w-48 h-48 object-contain bg-[#FFFFFF] p-2 border border-[#E7E5E4]"
                      />
                    </div>
                  )}
                </section>
              );

            case 'guestPhotoUpload':
              return (
                <section
                  key="guestPhotoUpload"
                  id="section-moments"
                  className="py-14 border-b border-[#8A7F75]/20"
                >
                  <GuestPhotoUploadSection
                    invitation={invitation}
                    approvedPhotos={approvedPhotos}
                    defaultGuestName={guestName}
                    onPhotosSubmitted={onPhotosSubmitted}
                    isPreviewMode={isPreviewMode}
                  />
                </section>
              );

            case 'closing':
              return (
                <section key="closing" className="py-16 text-center">
                  <p
                    className="max-w-lg mx-auto text-sm sm:text-base leading-relaxed"
                    style={{ color: design.secondaryColor }}
                  >
                    {invitation.closingNote}
                  </p>
                  <div className="mt-4 text-xl font-bold tracking-tight">
                    {invitation.organizerName}
                  </div>

                  <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setQrOpen(true)}
                      className={`h-10 px-5 inline-flex items-center gap-2 text-xs font-medium border ${radius}`}
                      style={buttonStyleObj('outline')}
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      QR Code
                    </button>
                    <a
                      href={buildShareInvitationWhatsappUrl(invitation, shareUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`h-10 px-5 inline-flex items-center gap-2 text-xs font-medium border ${radius}`}
                      style={buttonStyleObj('primary')}
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      Share WhatsApp
                    </a>
                  </div>

                  {!removeBranding && (
                    <div
                      className="mt-12 pt-6 border-t border-[#8A7F75]/20 text-xs"
                      style={{ color: design.secondaryColor }}
                    >
                      Diginvi · Digital Invitation Platform
                    </div>
                  )}
                </section>
              );

            default:
              return null;
          }
        })}
      </main>

      {/* Floating Background Music Indicator */}
      {invitation.music.enabled && (
        <button
          type="button"
          onClick={toggleMusic}
          className="fixed bottom-5 right-5 z-30 h-11 px-4 inline-flex items-center gap-2 bg-[#1C1917] text-[#FFFFFF] border border-[#5C4B3E] shadow-lg text-xs font-medium"
          aria-label={musicPlaying ? 'Pause Background Music' : 'Play Background Music'}
        >
          {musicPlaying ? (
            <>
              <Pause className="w-3.5 h-3.5 text-[#A6866A]" />
              <Volume2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline max-w-[120px] truncate">
                {invitation.music.title}
              </span>
            </>
          ) : (
            <>
              <Music className="w-3.5 h-3.5 text-[#A6866A]" />
              <span>Music</span>
            </>
          )}
        </button>
      )}

      {/* Gallery Lightbox */}
      {galleryLightbox && (
        <div
          className="fixed inset-0 z-50 bg-[#1C1917]/90 flex items-center justify-center p-4"
          onClick={() => setGalleryLightbox(null)}
        >
          <button
            type="button"
            onClick={() => setGalleryLightbox(null)}
            className="absolute top-4 right-4 w-10 h-10 bg-[#FFFFFF] text-[#1C1917] inline-flex items-center justify-center"
            aria-label="Close Image"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={galleryLightbox}
            alt="Gallery Preview"
            className="max-h-[85vh] max-w-full object-contain"
          />
        </div>
      )}

      {/* QR Code Modal */}
      <Modal
        open={qrOpen}
        onClose={() => setQrOpen(false)}
        title="Invitation QR Code"
        maxWidthClass="max-w-md"
      >
        <QrCodePanel invitation={invitation} url={shareUrl} />
      </Modal>
    </div>
  );
}
