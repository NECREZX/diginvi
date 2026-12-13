import { APP_CONFIG } from '@/config/app';
import { Invitation } from '@/types';

export function normalizeWhatsappNumber(raw?: string): string {
  const cleaned = (raw || APP_CONFIG.defaultWhatsappNumber).replace(/[^\d]/g, '');
  if (!cleaned) return APP_CONFIG.defaultWhatsappNumber;
  if (cleaned.startsWith('0')) {
    return `62${cleaned.slice(1)}`;
  }
  return cleaned;
}

export function buildWhatsappUrl(phone: string | undefined, message: string): string {
  const target = normalizeWhatsappNumber(phone);
  return `https://wa.me/${target}?text=${encodeURIComponent(message)}`;
}

export function buildShareInvitationWhatsappUrl(
  invitation: Invitation,
  shareUrl: string,
  guestName?: string,
  prefix: string = APP_CONFIG.defaultSharePrefix
): string {
  const greeting = guestName?.trim() ? `Dear ${guestName.trim()},\n\n` : '';
  const message = `${greeting}${prefix} ${invitation.eventName}.\nDate: ${invitation.eventDate} · ${invitation.eventTime}\nVenue: ${invitation.eventAddress}\n\nOpen Invitation:\n${shareUrl}`;
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function buildRsvpWhatsappUrl(
  invitation: Invitation,
  guestName: string,
  statusLabel: string,
  guestCount: number
): string {
  const message = `RSVP Confirmation — ${invitation.eventName}\nGuest: ${guestName}\nStatus: ${statusLabel}\nGuests: ${guestCount}`;
  return buildWhatsappUrl(invitation.whatsappNumber, message);
}

export function buildContactOrganizerWhatsappUrl(
  invitation: Invitation,
  fallbackNumber?: string
): string {
  const message = `Hello ${invitation.organizerName}, regarding ${invitation.eventName}.`;
  return buildWhatsappUrl(invitation.whatsappNumber || fallbackNumber, message);
}

export function buildShareQrWhatsappUrl(
  invitation: Invitation,
  shareUrl: string
): string {
  const message = `Digital Invitation & QR Check-In — ${invitation.eventName}\nLink: ${shareUrl}`;
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}
