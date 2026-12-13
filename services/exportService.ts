import QRCode from 'qrcode';
import { jsPDF } from 'jspdf';
import JSZip from 'jszip';
import { toPng } from 'html-to-image';
import { GuestPhoto, Invitation, RsvpEntry } from '@/types';
import { buildStandaloneHtml } from './publishService';

export async function exportNodeToPng(
  element: HTMLElement,
  fileName = 'diginvi-card.png'
) {
  const dataUrl = await toPng(element, {
    cacheBust: true,
    pixelRatio: 2,
    backgroundColor: '#FFFFFF',
  });
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  triggerDownload(blob, fileName);
}

export function getQrSafeUrl(rawUrl: string): string {
  if (rawUrl.length > 1200 && rawUrl.includes('#')) {
    return rawUrl.split('#')[0];
  }
  return rawUrl;
}

export async function generateQrDataUrl(text: string): Promise<string> {
  const safeText = getQrSafeUrl(text || 'https://diginvi.app');
  const options = {
    width: 512,
    margin: 2,
    errorCorrectionLevel: (safeText.length > 400 ? 'L' : 'M') as 'L' | 'M',
    color: {
      dark: '#1C1917',
      light: '#FFFFFF',
    },
  };
  try {
    return await QRCode.toDataURL(safeText, options);
  } catch {
    const fallback = safeText.split('#')[0].slice(0, 500) || 'https://diginvi.app';
    return QRCode.toDataURL(fallback, { ...options, errorCorrectionLevel: 'L' });
  }
}

function triggerDownload(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function downloadQrPng(url: string, fileNameSlug: string) {
  const dataUrl = await generateQrDataUrl(url);
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  triggerDownload(blob, `${fileNameSlug}-qr.png`);
}

export function exportInvitationHtml(invitation: Invitation) {
  const html = buildStandaloneHtml(invitation);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  triggerDownload(blob, `${invitation.slug || 'diginvi-invitation'}.html`);
}

export async function exportInvitationPdf(
  invitation: Invitation,
  shareUrl: string
) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  // Neutral pure white editorial layout
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, 210, 297, 'F');

  // Hairline architectural border
  doc.setDrawColor(231, 229, 228);
  doc.setLineWidth(0.4);
  doc.rect(14, 14, 182, 269);

  // Header brand
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(139, 109, 82);
  doc.text('DIGINVI · DIGITAL INVITATION', 24, 28);

  // Category & Date
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(122, 112, 103);
  doc.text(
    `${invitation.eventCategory}  |  ${invitation.eventDate}  |  ${invitation.eventTime}`,
    24,
    38
  );

  // Main Headline
  const headline =
    invitation.eventCategory === 'Wedding' ||
    invitation.eventCategory === 'Engagement'
      ? `${invitation.weddingInfo.brideNickname || invitation.weddingInfo.brideName} & ${invitation.weddingInfo.groomNickname || invitation.weddingInfo.groomName}`
      : invitation.eventName;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(28);
  doc.setTextColor(28, 25, 23);
  const splitTitle = doc.splitTextToSize(headline, 160);
  doc.text(splitTitle, 24, 56);

  let y = 56 + splitTitle.length * 12 + 8;

  // Opening greeting
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(92, 75, 62);
  const openingLines = doc.splitTextToSize(invitation.openingGreeting, 160);
  doc.text(openingLines, 24, y);
  y += openingLines.length * 6 + 12;

  // Divider
  doc.setDrawColor(231, 229, 228);
  doc.line(24, y, 186, y);
  y += 12;

  // Event Details
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(28, 25, 23);
  doc.text('Event Details', 24, y);
  y += 8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(68, 64, 60);
  doc.text(`Event: ${invitation.eventName}`, 24, y);
  y += 6;
  doc.text(`Organizer: ${invitation.organizerName}`, 24, y);
  y += 6;
  doc.text(`Date & Time: ${invitation.eventDate} · ${invitation.eventTime}`, 24, y);
  y += 6;
  const addressLines = doc.splitTextToSize(`Location: ${invitation.eventAddress}`, 160);
  doc.text(addressLines, 24, y);
  y += addressLines.length * 5.5 + 10;

  // Schedule
  if (invitation.schedule.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(28, 25, 23);
    doc.text('Schedule', 24, y);
    y += 8;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    for (const item of invitation.schedule.slice(0, 4)) {
      doc.setTextColor(28, 25, 23);
      doc.text(`${item.title} — ${item.time}`, 24, y);
      y += 5;
      doc.setTextColor(122, 112, 103);
      doc.text(`${item.venue}`, 24, y);
      y += 8;
    }
  }

  // Digital Gift
  if (invitation.gift.enabled && invitation.gift.accountNumber) {
    y += 4;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(28, 25, 23);
    doc.text('Digital Gift', 24, y);
    y += 7;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(68, 64, 60);
    doc.text(
      `${invitation.gift.bankName} · ${invitation.gift.accountNumber} (${invitation.gift.accountHolder})`,
      24,
      y
    );
    y += 12;
  }

  // QR Code block at bottom
  try {
    const qrUrl = await generateQrDataUrl(shareUrl);
    doc.setDrawColor(231, 229, 228);
    doc.line(24, 222, 186, 222);
    doc.addImage(qrUrl, 'PNG', 24, 230, 38, 38);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(28, 25, 23);
    doc.text('Scan Digital Invitation', 68, 244);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(122, 112, 103);
    const shortUrl = shareUrl.length > 90 ? `${shareUrl.slice(0, 87)}...` : shareUrl;
    doc.text(doc.splitTextToSize(shortUrl, 115), 68, 252);
  } catch {
    // Continue even if QR generation fails
  }

  doc.save(`${invitation.slug || 'diginvi-invitation'}.pdf`);
}

export function exportRsvpCsv(rsvps: RsvpEntry[], fileName = 'diginvi-rsvp.csv') {
  const headers = [
    'Guest Name',
    'WhatsApp',
    'Guest Count',
    'Status',
    'Message',
    'Submitted At',
  ];
  const escapeCsv = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = rsvps.map((r) => [
    escapeCsv(r.guestName),
    escapeCsv(r.whatsappNumber),
    escapeCsv(r.guestCount),
    escapeCsv(r.status),
    escapeCsv(r.message),
    escapeCsv(new Date(r.createdAt).toLocaleString()),
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, fileName);
}

async function resolvePhotoBlob(photo: GuestPhoto): Promise<Blob> {
  const res = await fetch(photo.dataUrl);
  return res.blob();
}

export async function downloadSinglePhoto(photo: GuestPhoto) {
  const blob = await resolvePhotoBlob(photo);
  const safeSender = photo.senderName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
  triggerDownload(blob, `${safeSender}-${photo.fileName}`);
}

export async function downloadPhotosArchive(
  photos: GuestPhoto[],
  zipName = 'diginvi-guest-photos.zip'
) {
  if (photos.length === 0) return;
  if (photos.length === 1) {
    await downloadSinglePhoto(photos[0]);
    return;
  }

  const zip = new JSZip();
  for (let i = 0; i < photos.length; i++) {
    const p = photos[i];
    try {
      const blob = await resolvePhotoBlob(p);
      const safeSender = p.senderName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
      zip.file(`${String(i + 1).padStart(2, '0')}_${safeSender}_${p.fileName}`, blob);
    } catch {
      // Skip unreadable file
    }
  }

  const archive = await zip.generateAsync({ type: 'blob' });
  triggerDownload(archive, zipName);
}
