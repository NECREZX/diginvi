import { storageAdapter } from '@/adapters/indexedDbAdapter';
import { buildSectionsFromList, getTemplateById, TEMPLATES } from '@/data/templates';
import { Invitation } from '@/types';

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

export async function createInvitationFromTemplate(
  templateId?: string
): Promise<Invitation> {
  const template = getTemplateById(templateId || '') || TEMPLATES[0];
  const settings = storageAdapter.getSettings();
  const id = `inv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const now = new Date().toISOString();
  const eventDate = new Date(Date.now() + 1000 * 60 * 60 * 24 * 60)
    .toISOString()
    .slice(0, 10);

  const isCoupleEvent =
    template.category === 'Wedding' || template.category === 'Engagement';

  const newInvitation: Invitation = {
    id,
    slug: `${slugify(template.sampleHeadline)}-${Math.random().toString(36).slice(2, 5)}`,
    templateId: template.id,
    status: 'draft',
    eventName: isCoupleEvent
      ? `${template.category} of ${template.sampleHeadline}`
      : template.sampleHeadline,
    eventCategory: template.category,
    organizerName: settings.profile.fullName || 'Event Host',
    eventDate,
    eventTime: '18:00 WIB',
    eventAddress: template.sampleLocation,
    googleMapsUrl: `https://maps.google.com/?q=${encodeURIComponent(template.sampleLocation)}`,
    whatsappNumber: settings.whatsapp.defaultNumber,
    openingGreeting:
      'We cordially invite you to join us in celebrating this memorable occasion.',
    closingNote:
      'Thank you for your warm wishes and presence on our special day.',
    weddingInfo: {
      groomName: 'Raka Mahendra',
      groomNickname: 'Raka',
      groomFather: 'Bapak Hendrawan',
      groomMother: 'Ibu Kartika',
      brideName: 'Alisha Putri',
      brideNickname: 'Alisha',
      brideFather: 'Bapak Budi',
      brideMother: 'Ibu Ratna',
      couplePhoto: template.previewImage,
      weddingDate: eventDate,
    },
    design: { ...template.defaultDesign },
    sections: buildSectionsFromList(template.defaultSections),
    loveStory: isCoupleEvent
      ? [
          {
            id: `ls-${Date.now()}-1`,
            year: '2022',
            title: 'First Chapter',
            story: 'Where our story first began over coffee and shared dreams.',
          },
          {
            id: `ls-${Date.now()}-2`,
            year: '2026',
            title: 'The Milestone',
            story: 'Stepping forward together surrounded by family and friends.',
          },
        ]
      : [],
    schedule: [
      {
        id: `sch-${Date.now()}-1`,
        title: 'Main Ceremony',
        time: '16:00 — 18:00 WIB',
        venue: template.sampleLocation,
      },
      {
        id: `sch-${Date.now()}-2`,
        title: 'Evening Reception',
        time: '19:00 — 21:30 WIB',
        venue: template.sampleLocation,
      },
    ],
    gallery: [
      { id: `gal-${Date.now()}-1`, url: template.previewImage, caption: 'Featured Moment' },
      {
        id: `gal-${Date.now()}-2`,
        url: template.secondaryImage || '/images/luxury-banquet.jpg',
        caption: 'Venue Detail',
      },
    ],
    gift: {
      enabled: true,
      bankName: 'Bank Central Asia (BCA)',
      accountNumber: '5280914421',
      accountHolder: settings.profile.fullName || 'Event Host',
      ewalletName: 'GoPay / OVO',
      ewalletNumber: settings.whatsapp.defaultNumber,
    },
    music: {
      enabled: true,
      title: 'Nocturne in Stone (Piano)',
      sourceType: 'preset',
      presetKey: 'minimal-piano',
      volume: 0.45,
      autoplayPreference: false,
    },
    guestPhotoSettings: {
      enabled: true,
      publicGalleryEnabled: true,
      requireApproval: true,
      allowDownload: true,
    },
    views: 0,
    isDemo: false,
    createdAt: now,
    updatedAt: now,
  };

  await storageAdapter.saveInvitation(newInvitation);
  await storageAdapter.addActivity({
    id: `act-${Date.now()}`,
    type: 'invitation',
    title: 'Invitation Created',
    actor: settings.profile.fullName,
    invitationName: newInvitation.eventName,
    invitationId: newInvitation.id,
    createdAt: now,
  });

  return newInvitation;
}

export async function duplicateInvitation(source: Invitation): Promise<Invitation> {
  const now = new Date().toISOString();
  const copy: Invitation = {
    ...structuredClone(source),
    id: `inv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    slug: `${source.slug}-copy-${Math.random().toString(36).slice(2, 5)}`,
    eventName: `${source.eventName} (Copy)`,
    status: 'draft',
    views: 0,
    isDemo: false,
    createdAt: now,
    updatedAt: now,
    publishedAt: undefined,
  };
  await storageAdapter.saveInvitation(copy);
  return copy;
}
