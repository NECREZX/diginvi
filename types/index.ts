export type EventCategory =
  | 'Wedding'
  | 'Engagement'
  | 'Birthday'
  | 'Aqiqah'
  | 'Graduation'
  | 'Anniversary'
  | 'Corporate Event'
  | 'General Event';

export type TemplateStyle =
  | 'Minimalist'
  | 'Elegant'
  | 'Floral'
  | 'Modern'
  | 'Classic'
  | 'Traditional'
  | 'Luxury'
  | 'Romantic';

export type InvitationStatus = 'draft' | 'published' | 'archived';

export type PricingTier = 'free' | 'premium';

export type SectionType =
  | 'cover'
  | 'opening'
  | 'couple'
  | 'eventDetails'
  | 'countdown'
  | 'loveStory'
  | 'gallery'
  | 'schedule'
  | 'location'
  | 'rsvp'
  | 'wishes'
  | 'gift'
  | 'guestPhotoUpload'
  | 'closing';

export interface InvitationSectionConfig {
  id: SectionType;
  label: string;
  enabled: boolean;
  order: number;
}

export interface LoveStoryItem {
  id: string;
  year: string;
  title: string;
  story: string;
}

export interface ScheduleItem {
  id: string;
  title: string;
  time: string;
  venue: string;
  dressCode?: string;
}

export interface DigitalGiftInfo {
  enabled: boolean;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  ewalletName: string;
  ewalletNumber: string;
  qrisImage?: string;
}

export interface InvitationGalleryPhoto {
  id: string;
  url: string;
  caption: string;
}

export interface InvitationMusicConfig {
  enabled: boolean;
  title: string;
  sourceType: 'preset' | 'upload';
  presetKey: 'minimal-piano' | 'warm-harp' | 'editorial-strings';
  customAudioDataUrl?: string;
  volume: number;
  autoplayPreference: boolean;
}

export type LayoutStyle =
  | 'editorial'
  | 'centered'
  | 'split'
  | 'framed'
  | 'asymmetric'
  | 'monolith';

export type ButtonStyle = 'solid' | 'outline' | 'soft';
export type BorderRadiusScale = 'none' | 'sm' | 'md' | 'lg';
export type GalleryLayout = 'grid' | 'masonry' | 'editorial';
export type FontScale = 'sm' | 'md' | 'lg';

export interface InvitationDesign {
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  sectionBackground: string;
  accentColor: string;
  fontScale: FontScale;
  headingWeight: '500' | '600' | '700';
  buttonStyle: ButtonStyle;
  borderRadius: BorderRadiusScale;
  layoutStyle: LayoutStyle;
  galleryLayout: GalleryLayout;
  coverImage: string;
  backgroundImage?: string;
}

export interface WeddingInfo {
  groomName: string;
  groomNickname: string;
  groomFather: string;
  groomMother: string;
  brideName: string;
  brideNickname: string;
  brideFather: string;
  brideMother: string;
  couplePhoto: string;
  weddingDate: string;
}

export interface GuestPhotoSettings {
  enabled: boolean;
  publicGalleryEnabled: boolean;
  requireApproval: boolean;
  allowDownload: boolean;
}

export interface Invitation {
  id: string;
  slug: string;
  templateId: string;
  status: InvitationStatus;
  eventName: string;
  eventCategory: EventCategory;
  organizerName: string;
  eventDate: string;
  eventTime: string;
  eventAddress: string;
  googleMapsUrl: string;
  whatsappNumber: string;
  openingGreeting: string;
  closingNote: string;
  weddingInfo: WeddingInfo;
  design: InvitationDesign;
  sections: InvitationSectionConfig[];
  loveStory: LoveStoryItem[];
  schedule: ScheduleItem[];
  gallery: InvitationGalleryPhoto[];
  gift: DigitalGiftInfo;
  music: InvitationMusicConfig;
  guestPhotoSettings: GuestPhotoSettings;
  views: number;
  isDemo?: boolean;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
}

export interface InvitationTemplate {
  id: string;
  slug: string;
  name: string;
  category: EventCategory;
  style: TemplateStyle;
  tier: PricingTier;
  price: number;
  popularity: number;
  createdAt: string;
  previewImage: string;
  secondaryImage?: string;
  visualPattern:
    | 'arch-frame'
    | 'split-editorial'
    | 'botanical-grid'
    | 'monolith-dark'
    | 'heritage-border'
    | 'clean-line'
    | 'modern-blocks'
    | 'minimal-card'
    | 'terracotta-bands'
    | 'stone-arch'
    | 'column-grid'
    | 'classic-crest';
  features: string[];
  defaultDesign: InvitationDesign;
  defaultSections: SectionType[];
  sampleHeadline: string;
  sampleDate: string;
  sampleLocation: string;
}

export type RsvpStatus = 'attending' | 'not_attending' | 'maybe';

export interface RsvpEntry {
  id: string;
  invitationId: string;
  guestName: string;
  whatsappNumber: string;
  guestCount: number;
  status: RsvpStatus;
  message: string;
  createdAt: string;
  isDemo?: boolean;
}

export type GuestbookStatus = 'approved' | 'hidden';

export interface GuestbookEntry {
  id: string;
  invitationId: string;
  guestName: string;
  wishes: string;
  status: GuestbookStatus;
  createdAt: string;
  isDemo?: boolean;
}

export type PhotoModerationStatus = 'pending' | 'approved' | 'rejected';

export interface GuestPhoto {
  id: string;
  invitationId: string;
  senderName: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  dataUrl: string;
  status: PhotoModerationStatus;
  uploadedAt: string;
  storageMode: 'local-indexeddb' | 'cloud-object-storage';
  isDemo?: boolean;
}

export interface ActivityItem {
  id: string;
  type: 'invitation' | 'rsvp' | 'wish' | 'photo' | 'publish';
  title: string;
  actor: string;
  invitationName: string;
  invitationId: string;
  createdAt: string;
}

export interface UserSettings {
  profile: {
    fullName: string;
    email: string;
    organization: string;
    role: string;
  };
  account: {
    plan: PricingTier;
    language: 'EN' | 'ID';
    removeBranding: boolean;
  };
  appearance: {
    defaultPreviewDevice: 'mobile' | 'tablet' | 'desktop';
    compactTables: boolean;
  };
  notifications: {
    rsvpUpdates: boolean;
    guestbookEntries: boolean;
    guestPhotoUploads: boolean;
  };
  whatsapp: {
    defaultNumber: string;
    defaultSharePrefix: string;
  };
}

export interface StorageStats {
  mode: 'Local Demo Mode (IndexedDB + LocalStorage)';
  invitationsCount: number;
  rsvpCount: number;
  wishesCount: number;
  guestPhotosCount: number;
  estimatedBytes: number;
}
