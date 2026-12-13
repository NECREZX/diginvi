import { PricingTier } from '@/types';

export interface PricingPlanConfig {
  id: PricingTier;
  name: string;
  priceMonthly: number;
  priceLabel: string;
  billingCycle: string;
  recommended?: boolean;
  limits: {
    maxInvitations: number;
    maxGalleryPhotos: number;
    maxGuestPhotosPerSubmission: number;
    customAudioUpload: boolean;
    removeBranding: boolean;
    premiumTemplates: boolean;
    advancedCustomization: boolean;
  };
  features: string[];
}

export const PRICING_CONFIG: Record<PricingTier, PricingPlanConfig> = {
  free: {
    id: 'free',
    name: 'Free',
    priceMonthly: 0,
    priceLabel: '$0',
    billingCycle: 'Per event',
    limits: {
      maxInvitations: 3,
      maxGalleryPhotos: 8,
      maxGuestPhotosPerSubmission: 10,
      customAudioUpload: false,
      removeBranding: false,
      premiumTemplates: false,
      advancedCustomization: false,
    },
    features: [
      'Free Templates',
      'Basic Editor',
      'RSVP',
      'Event Information',
      'Invitation Link',
      'Basic Customization',
    ],
  },
  premium: {
    id: 'premium',
    name: 'Premium',
    priceMonthly: 19,
    priceLabel: '$19',
    billingCycle: 'Per event',
    recommended: true,
    limits: {
      maxInvitations: 50,
      maxGalleryPhotos: 40,
      maxGuestPhotosPerSubmission: 10,
      customAudioUpload: true,
      removeBranding: true,
      premiumTemplates: true,
      advancedCustomization: true,
    },
    features: [
      'Premium Templates',
      'Advanced Customization',
      'Background Music',
      'Photo Gallery',
      'Additional Design Options',
      'Advanced Features',
      'Remove Diginvi Branding',
    ],
  },
};

export const UPLOAD_RULES = {
  maxPhotosPerSubmission: 10,
  minPhotosPerSubmission: 1,
  maxFileSizeBytes: 8 * 1024 * 1024, // 8 MB per photo
  allowedMimeTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
  allowedExtensions: ['.jpg', '.jpeg', '.png', '.webp'],
} as const;

export const SHARE_PAYLOAD_LIMIT_CHARS = 32000;
