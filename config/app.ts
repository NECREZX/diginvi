import { EventCategory, TemplateStyle, UserSettings } from '@/types';

export const APP_CONFIG = {
  brandName: 'Diginvi',
  tagline: 'Create. Personalize. Celebrate.',
  storageModeLabel: 'Local Demo Storage',
  defaultWhatsappNumber: '6281234567890',
  defaultSharePrefix: 'You are cordially invited to',
} as const;

export const EVENT_CATEGORIES: EventCategory[] = [
  'Wedding',
  'Engagement',
  'Birthday',
  'Aqiqah',
  'Graduation',
  'Anniversary',
  'Corporate Event',
  'General Event',
];

export const TEMPLATE_STYLES: TemplateStyle[] = [
  'Minimalist',
  'Elegant',
  'Floral',
  'Modern',
  'Classic',
  'Traditional',
  'Luxury',
  'Romantic',
];

export const DEFAULT_USER_SETTINGS: UserSettings = {
  profile: {
    fullName: 'Nadia Pratama',
    email: 'nadia@diginvi.studio',
    organization: 'Atelier Events Jakarta',
    role: 'Event Creator',
  },
  account: {
    plan: 'premium',
    language: 'EN',
    removeBranding: false,
  },
  appearance: {
    defaultPreviewDevice: 'mobile',
    compactTables: false,
  },
  notifications: {
    rsvpUpdates: true,
    guestbookEntries: true,
    guestPhotoUploads: true,
  },
  whatsapp: {
    defaultNumber: APP_CONFIG.defaultWhatsappNumber,
    defaultSharePrefix: APP_CONFIG.defaultSharePrefix,
  },
};

export const HOW_IT_WORKS_STEPS = [
  { number: '01', title: 'Choose Template' },
  { number: '02', title: 'Customize Invitation' },
  { number: '03', title: 'Add Event Details' },
  { number: '04', title: 'Preview Invitation' },
  { number: '05', title: 'Publish Invitation' },
  { number: '06', title: 'Share Invitation' },
] as const;

export const FAQ_ITEMS = [
  {
    id: 'faq-1',
    question: 'How does Guest Photo Upload work?',
    answer:
      'Guests open your invitation, select Share Your Moments, pick 1 to 10 photos per submission (JPG, PNG, WebP), preview, and submit. Approved photos appear in your Photo Gallery dashboard.',
  },
  {
    id: 'faq-2',
    question: 'Can guests see their personalized name on the cover?',
    answer:
      'Yes. Append ?to=GuestName to any invitation URL to personalize the cover screen automatically.',
  },
  {
    id: 'faq-3',
    question: 'How are invitations shared in Local Demo Mode?',
    answer:
      'Diginvi generates compressed shareable links carrying your invitation payload in the URL fragment, standalone HTML exports, PDF exports, and downloadable QR PNG files.',
  },
  {
    id: 'faq-4',
    question: 'Are photos synced across devices in this prototype?',
    answer:
      'This prototype runs locally with IndexedDB and LocalStorage. Cloud sync and cross-device guest photo storage are prepared via modular storage adapters for backend integration.',
  },
  {
    id: 'faq-5',
    question: 'Can I moderate guest photos and wishes before publishing?',
    answer:
      'Yes. Enable Require Approval in settings to review, approve, hide, download, or delete guest photos and guestbook wishes from your dashboard.',
  },
  {
    id: 'faq-6',
    question: 'What export formats are supported?',
    answer:
      'Download QR PNG, export standalone HTML invitations, print-ready PDF, RSVP CSV tables, and individual or batched guest photo archives.',
  },
] as const;

export const TESTIMONIALS = [
  {
    id: 'test-1',
    name: 'Raka & Alisha Wijaya',
    role: 'Wedding Hosts · Jakarta',
    metric: '184 RSVP · 92 Guest Photos',
    quote:
      'Guests uploaded candid reception photos directly from the invitation link without installing any app.',
  },
  {
    id: 'test-2',
    name: 'Dina Kusuma',
    role: 'Lead Planner · Studio Ruang',
    metric: '14 Events Managed',
    quote:
      'Editorial templates, instant live preview, and CSV RSVP export reduced our client setup time to 20 minutes.',
  },
  {
    id: 'test-3',
    name: 'Fajar Santoso',
    role: 'Corporate Events · Karsa Group',
    metric: '320 Attendees Confirmed',
    quote:
      'Clean typography, QR check-in export, and WhatsApp sharing delivered 96% attendance clarity.',
  },
] as const;
