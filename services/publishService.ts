import LZString from 'lz-string';
import { SHARE_PAYLOAD_LIMIT_CHARS } from '@/config/pricing';
import { Invitation } from '@/types';

/**
 * Compact invitation snapshot for URL fragment portability across devices
 * without relying on LocalStorage or a backend database.
 */
function stripHeavyInlineMedia(invitation: Invitation): Invitation {
  const safeImage = (src?: string) => {
    if (!src) return '';
    if (src.startsWith('data:') && src.length > 6000) {
      return '/images/hero-wedding.jpg';
    }
    return src;
  };

  return {
    ...invitation,
    weddingInfo: {
      ...invitation.weddingInfo,
      couplePhoto: safeImage(invitation.weddingInfo.couplePhoto) || '/images/hero-wedding.jpg',
    },
    design: {
      ...invitation.design,
      coverImage: safeImage(invitation.design.coverImage) || '/images/hero-wedding.jpg',
      backgroundImage: safeImage(invitation.design.backgroundImage),
    },
    gallery: invitation.gallery
      .slice(0, 6)
      .map((g) => ({ ...g, url: safeImage(g.url) || '/images/luxury-banquet.jpg' })),
    gift: {
      ...invitation.gift,
      qrisImage: safeImage(invitation.gift.qrisImage),
    },
    music: {
      ...invitation.music,
      customAudioDataUrl: undefined,
    },
  };
}

export interface EncodedShareResult {
  url: string;
  encodedLength: number;
  withinLimit: boolean;
  strippedCustomMedia: boolean;
}

export function buildShareableInvitationUrl(
  invitation: Invitation,
  origin: string,
  guestName?: string
): EncodedShareResult {
  const stripped = stripHeavyInlineMedia(invitation);
  const rawJson = JSON.stringify(stripped);
  const compressed = LZString.compressToEncodedURIComponent(rawJson);
  const withinLimit = compressed.length <= SHARE_PAYLOAD_LIMIT_CHARS;

  const query = guestName?.trim()
    ? `?to=${encodeURIComponent(guestName.trim())}`
    : '';
  const base = `${origin.replace(/\/$/, '')}/i/${encodeURIComponent(invitation.slug)}${query}`;
  const url = withinLimit ? `${base}#payload=${compressed}` : base;

  const strippedCustomMedia =
    invitation.design.coverImage.startsWith('data:') ||
    invitation.gallery.some((g) => g.url.startsWith('data:')) ||
    Boolean(invitation.music.customAudioDataUrl);

  return {
    url,
    encodedLength: compressed.length,
    withinLimit,
    strippedCustomMedia,
  };
}

export function decodeInvitationFromHash(hash: string): Invitation | null {
  try {
    if (!hash || !hash.includes('payload=')) return null;
    const match = hash.match(/payload=([^&]+)/);
    if (!match?.[1]) return null;
    if (match[1].length > SHARE_PAYLOAD_LIMIT_CHARS * 1.2) return null;

    const json = LZString.decompressFromEncodedURIComponent(match[1]);
    if (!json) return null;
    const parsed = JSON.parse(json) as Partial<Invitation>;

    // Validate required invitation fields
    if (
      !parsed ||
      typeof parsed.id !== 'string' ||
      typeof parsed.eventName !== 'string' ||
      !parsed.design ||
      !Array.isArray(parsed.sections)
    ) {
      return null;
    }
    return parsed as Invitation;
  } catch {
    return null;
  }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildStandaloneHtml(invitation: Invitation): string {
  const { design, weddingInfo } = invitation;
  const headline =
    invitation.eventCategory === 'Wedding' || invitation.eventCategory === 'Engagement'
      ? `${weddingInfo.brideNickname || weddingInfo.brideName} & ${weddingInfo.groomNickname || weddingInfo.groomName}`
      : invitation.eventName;

  const scheduleHtml = invitation.schedule
    .map(
      (s) => `
      <div style="border:1px solid #E7E5E4;padding:20px;background:${design.sectionBackground};margin-bottom:12px;">
        <div style="font-weight:600;font-size:16px;color:${design.primaryColor};">${escapeHtml(s.title)}</div>
        <div style="font-size:14px;color:${design.secondaryColor};margin-top:6px;">${escapeHtml(s.time)} · ${escapeHtml(s.venue)}</div>
      </div>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(invitation.eventName)} — Diginvi</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'DM Sans', sans-serif;
      background: ${design.backgroundColor};
      color: ${design.primaryColor};
      line-height: 1.6;
    }
    .container { max-width: 680px; margin: 0 auto; padding: 48px 24px; }
    .section { padding: 40px 0; border-bottom: 1px solid rgba(138,127,117,0.2); }
    .kicker { font-size: 13px; color: ${design.secondaryColor}; letter-spacing: 0.04em; margin-bottom: 10px; }
    h1 { font-size: 42px; font-weight: 700; letter-spacing: -0.02em; line-height: 1.1; }
    h2 { font-size: 24px; font-weight: 600; margin-bottom: 16px; letter-spacing: -0.01em; }
    .btn {
      display: inline-block;
      margin-top: 16px;
      padding: 12px 24px;
      background: ${design.accentColor};
      color: #FFFFFF;
      text-decoration: none;
      font-weight: 500;
      font-size: 14px;
    }
    .gift-box { padding: 24px; background: ${design.sectionBackground}; border: 1px solid rgba(138,127,117,0.25); }
    .footer { padding: 32px 0; font-size: 12px; color: ${design.secondaryColor}; text-align: center; }
  </style>
</head>
<body>
  <main class="container">
    <section class="section">
      <div class="kicker">${escapeHtml(invitation.eventCategory)} · ${escapeHtml(invitation.eventDate)}</div>
      <h1>${escapeHtml(headline)}</h1>
      <p style="margin-top:16px;color:${design.secondaryColor};">${escapeHtml(invitation.openingGreeting)}</p>
    </section>

    <section class="section">
      <h2>Event Details</h2>
      <p><strong>Date:</strong> ${escapeHtml(invitation.eventDate)} · ${escapeHtml(invitation.eventTime)}</p>
      <p style="margin-top:8px;"><strong>Venue:</strong> ${escapeHtml(invitation.eventAddress)}</p>
      ${
        invitation.googleMapsUrl
          ? `<a class="btn" href="${escapeHtml(invitation.googleMapsUrl)}" target="_blank" rel="noreferrer">Open Google Maps</a>`
          : ''
      }
    </section>

    ${
      invitation.schedule.length > 0
        ? `<section class="section"><h2>Schedule</h2>${scheduleHtml}</section>`
        : ''
    }

    ${
      invitation.gift.enabled
        ? `<section class="section">
            <h2>Digital Gift</h2>
            <div class="gift-box">
              <div><strong>${escapeHtml(invitation.gift.bankName)}</strong></div>
              <div style="font-size:20px;font-weight:700;margin:8px 0;">${escapeHtml(invitation.gift.accountNumber)}</div>
              <div style="color:${design.secondaryColor};">${escapeHtml(invitation.gift.accountHolder)}</div>
            </div>
          </section>`
        : ''
    }

    <section class="section">
      <h2>Closing</h2>
      <p style="color:${design.secondaryColor};">${escapeHtml(invitation.closingNote)}</p>
      <p style="margin-top:12px;font-weight:600;">${escapeHtml(invitation.organizerName)}</p>
    </section>

    <footer class="footer">Created with Diginvi · Standalone HTML Export</footer>
  </main>
</body>
</html>`;
}
