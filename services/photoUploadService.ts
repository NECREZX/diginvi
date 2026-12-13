import { UPLOAD_RULES } from '@/config/pricing';
import { photoStorageAdapter, storageAdapter } from '@/adapters/indexedDbAdapter';
import { GuestPhoto, Invitation } from '@/types';

export interface StagedGuestPhoto {
  tempId: string;
  file: File;
  previewUrl: string;
  fileName: string;
  sizeBytes: number;
  mimeType: string;
}

export interface PhotoValidationResult {
  validFiles: File[];
  errors: string[];
  exceededLimit: boolean;
}

export function validateSelectedPhotos(
  incomingFiles: File[],
  existingCount: number
): PhotoValidationResult {
  const errors: string[] = [];
  const validFiles: File[] = [];
  let exceededLimit = false;

  const totalCount = existingCount + incomingFiles.length;
  if (totalCount > UPLOAD_RULES.maxPhotosPerSubmission) {
    exceededLimit = true;
    errors.push(
      `Maximum ${UPLOAD_RULES.maxPhotosPerSubmission} photos per submission. Selected ${totalCount}.`
    );
    return { validFiles: [], errors, exceededLimit };
  }

  for (const file of incomingFiles) {
    const lowerName = file.name.toLowerCase();
    const extAllowed = UPLOAD_RULES.allowedExtensions.some((ext) =>
      lowerName.endsWith(ext)
    );
    const mimeAllowed = (UPLOAD_RULES.allowedMimeTypes as readonly string[]).includes(
      file.type.toLowerCase()
    );

    if (!mimeAllowed && !extAllowed) {
      errors.push(`${file.name}: Unsupported format (JPG, JPEG, PNG, WebP only).`);
      continue;
    }

    if (file.size > UPLOAD_RULES.maxFileSizeBytes) {
      errors.push(`${file.name}: File exceeds 8 MB limit.`);
      continue;
    }

    validFiles.push(file);
  }

  return { validFiles, errors, exceededLimit };
}

function readFileAsCompressedDataUrl(file: File, maxDimension = 1600): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
    reader.onload = () => {
      const rawUrl = reader.result as string;
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const outputMime =
          file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        resolve(canvas.toDataURL(outputMime, 0.85));
      };
      img.onerror = () => resolve(rawUrl);
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

export interface SubmitGuestPhotosParams {
  invitation: Invitation;
  senderName: string;
  stagedPhotos: StagedGuestPhoto[];
  onProgress?: (percent: number, currentIndex: number, total: number) => void;
}

let submissionLock = false;

export async function submitGuestPhotos({
  invitation,
  senderName,
  stagedPhotos,
  onProgress,
}: SubmitGuestPhotosParams): Promise<{
  uploaded: GuestPhoto[];
  requiresApproval: boolean;
}> {
  if (submissionLock) {
    throw new Error('Upload already in progress.');
  }
  const trimmedName = senderName.trim();
  if (!trimmedName) {
    throw new Error('Guest Name is required.');
  }
  if (
    stagedPhotos.length < UPLOAD_RULES.minPhotosPerSubmission ||
    stagedPhotos.length > UPLOAD_RULES.maxPhotosPerSubmission
  ) {
    throw new Error(
      `Select between ${UPLOAD_RULES.minPhotosPerSubmission} and ${UPLOAD_RULES.maxPhotosPerSubmission} photos per submission.`
    );
  }

  submissionLock = true;
  const uploaded: GuestPhoto[] = [];

  try {
    const initialStatus = invitation.guestPhotoSettings.requireApproval
      ? 'pending'
      : 'approved';

    for (let i = 0; i < stagedPhotos.length; i++) {
      const item = stagedPhotos[i];
      onProgress?.(
        Math.round(((i + 0.35) / stagedPhotos.length) * 100),
        i + 1,
        stagedPhotos.length
      );

      const dataUrl = await readFileAsCompressedDataUrl(item.file);
      const record: GuestPhoto = {
        id: `gphoto-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        invitationId: invitation.id,
        senderName: trimmedName,
        fileName: item.fileName,
        mimeType: item.mimeType || 'image/jpeg',
        sizeBytes: item.sizeBytes,
        dataUrl,
        status: initialStatus,
        uploadedAt: new Date().toISOString(),
        storageMode: photoStorageAdapter.storageMode,
        isDemo: false,
      };

      const saved = await photoStorageAdapter.uploadPhoto(record);
      uploaded.push(saved);

      onProgress?.(
        Math.round(((i + 1) / stagedPhotos.length) * 100),
        i + 1,
        stagedPhotos.length
      );
    }

    await storageAdapter.addActivity({
      id: `act-${Date.now()}`,
      type: 'photo',
      title: `${uploaded.length} Guest Photo${uploaded.length > 1 ? 's' : ''} Uploaded`,
      actor: trimmedName,
      invitationName: invitation.eventName,
      invitationId: invitation.id,
      createdAt: new Date().toISOString(),
    });

    return {
      uploaded,
      requiresApproval: invitation.guestPhotoSettings.requireApproval,
    };
  } finally {
    submissionLock = false;
  }
}

export function getPhotoStorageModeInfo() {
  return {
    mode: photoStorageAdapter.storageMode,
    isCrossDeviceShared: photoStorageAdapter.isCrossDeviceShared,
    label: photoStorageAdapter.isCrossDeviceShared
      ? 'Cloud Object Storage'
      : 'Local Demo Storage (IndexedDB)',
  };
}
