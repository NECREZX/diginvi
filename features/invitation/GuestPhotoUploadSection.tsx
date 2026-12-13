'use client';

import { useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Download,
  HardDrive,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { UPLOAD_RULES } from '@/config/pricing';
import {
  getPhotoStorageModeInfo,
  StagedGuestPhoto,
  submitGuestPhotos,
  validateSelectedPhotos,
} from '@/services/photoUploadService';
import { downloadSinglePhoto } from '@/services/exportService';
import { SafeImage } from '@/components/SafeImage';
import { GuestPhoto, Invitation } from '@/types';

interface GuestPhotoUploadSectionProps {
  invitation: Invitation;
  approvedPhotos: GuestPhoto[];
  defaultGuestName?: string;
  onPhotosSubmitted?: () => void;
  isPreviewMode?: boolean;
}

export function GuestPhotoUploadSection({
  invitation,
  approvedPhotos,
  defaultGuestName = '',
  onPhotosSubmitted,
  isPreviewMode = false,
}: GuestPhotoUploadSectionProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [senderName, setSenderName] = useState(defaultGuestName);
  const [staged, setStaged] = useState<StagedGuestPhoto[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [lightboxPhoto, setLightboxPhoto] = useState<GuestPhoto | null>(null);

  const storageInfo = getPhotoStorageModeInfo();
  const { design, guestPhotoSettings } = invitation;

  if (!guestPhotoSettings.enabled) {
    return null;
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setSuccessMessage('');
    const result = validateSelectedPhotos(files, staged.length);
    setValidationErrors(result.errors);

    if (result.validFiles.length > 0) {
      const nextItems: StagedGuestPhoto[] = result.validFiles.map((file) => ({
        tempId: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        previewUrl: URL.createObjectURL(file),
        fileName: file.name,
        sizeBytes: file.size,
        mimeType: file.type || 'image/jpeg',
      }));
      setStaged((prev) => [...prev, ...nextItems]);
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeStaged = (tempId: string) => {
    setStaged((prev) => {
      const found = prev.find((p) => p.tempId === tempId);
      if (found) URL.revokeObjectURL(found.previewUrl);
      return prev.filter((p) => p.tempId !== tempId);
    });
    setValidationErrors([]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setValidationErrors([]);
    setSuccessMessage('');

    if (!senderName.trim()) {
      setValidationErrors(['Guest Name is required.']);
      return;
    }

    if (staged.length === 0) {
      setValidationErrors(['Select 1 to 10 photos before submitting.']);
      return;
    }

    if (staged.length > UPLOAD_RULES.maxPhotosPerSubmission) {
      setValidationErrors([
        `Maximum ${UPLOAD_RULES.maxPhotosPerSubmission} photos allowed per submission.`,
      ]);
      return;
    }

    if (isPreviewMode) {
      setSuccessMessage('Preview Mode — Open Public Invitation to test IndexedDB upload.');
      return;
    }

    setSubmitting(true);
    setProgress(5);
    setProgressLabel(`0 / ${staged.length}`);

    try {
      const { uploaded, requiresApproval } = await submitGuestPhotos({
        invitation,
        senderName,
        stagedPhotos: staged,
        onProgress: (pct, idx, total) => {
          setProgress(pct);
          setProgressLabel(`${idx} / ${total}`);
        },
      });

      staged.forEach((item) => URL.revokeObjectURL(item.previewUrl));
      setStaged([]);
      setSuccessMessage(
        requiresApproval
          ? `${uploaded.length} photo${uploaded.length > 1 ? 's' : ''} saved locally — Pending Approval.`
          : `${uploaded.length} photo${uploaded.length > 1 ? 's' : ''} published to gallery.`
      );
      onPhotosSubmitted?.();
    } catch (err) {
      setValidationErrors([
        err instanceof Error ? err.message : 'Upload failed.',
      ]);
    } finally {
      setSubmitting(false);
      setProgress(0);
      setProgressLabel('');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="text-xs font-medium" style={{ color: design.secondaryColor }}>
            Guest Documentation · Max {UPLOAD_RULES.maxPhotosPerSubmission} Photos / Upload
          </div>
          <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight">
            Share Your Moments
          </h2>
        </div>

        <div
          className="inline-flex items-center gap-1.5 text-xs"
          style={{ color: design.secondaryColor }}
        >
          <HardDrive className="w-3.5 h-3.5 shrink-0" />
          <span>{storageInfo.label}</span>
        </div>
      </div>

      {/* Upload Form */}
      <form
        onSubmit={handleSubmit}
        className="border border-[#E7E5E4] p-5 sm:p-6 space-y-5"
        style={{ backgroundColor: design.sectionBackground }}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: design.primaryColor }}>
              Guest Name
            </label>
            <input
              type="text"
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              placeholder="Your name"
              disabled={submitting}
              className="w-full h-11 px-3.5 text-sm bg-[#FFFFFF] text-[#1C1917] border border-[#E7E5E4] focus:outline-none focus:border-[#1C1917]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: design.primaryColor }}>
              Photo Files ({staged.length}/{UPLOAD_RULES.maxPhotosPerSubmission})
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              multiple
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={submitting || staged.length >= UPLOAD_RULES.maxPhotosPerSubmission}
              onClick={() => fileInputRef.current?.click()}
              className="w-full h-11 px-4 inline-flex items-center justify-center gap-2 text-sm font-medium border border-[#E7E5E4] bg-[#FFFFFF] text-[#1C1917] hover:bg-[#F5F5F4] transition-colors disabled:opacity-50"
            >
              <Camera className="w-4 h-4" />
              Choose Photos
            </button>
          </div>
        </div>

        <div className="text-[11px] flex flex-wrap items-center justify-between gap-2" style={{ color: design.secondaryColor }}>
          <span>JPG · JPEG · PNG · WebP · Max 8 MB / file · 1–10 photos / submission</span>
          <span>Local device storage only (Demo Mode)</span>
        </div>

        {/* Staged Previews */}
        {staged.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
            {staged.map((item) => (
              <div
                key={item.tempId}
                className="relative aspect-square bg-[#E7E5E4] overflow-hidden border border-[#E7E5E4] group"
              >
                <img
                  src={item.previewUrl}
                  alt={item.fileName}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => removeStaged(item.tempId)}
                  className="absolute top-1.5 right-1.5 w-7 h-7 inline-flex items-center justify-center bg-[#1C1917]/85 text-[#FFFFFF] hover:bg-[#B45F46] transition-colors"
                  aria-label={`Remove ${item.fileName}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <div className="absolute bottom-0 inset-x-0 bg-[#1C1917]/75 text-[#FFFFFF] text-[10px] px-2 py-1 truncate">
                  {item.fileName}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Validation Messages */}
        {validationErrors.length > 0 && (
          <div className="border border-[#B45F46] bg-[#FFFFFF] px-4 py-3 text-xs text-[#B45F46] space-y-1">
            {validationErrors.map((err) => (
              <div key={err} className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{err}</span>
              </div>
            ))}
          </div>
        )}

        {/* Progress */}
        {submitting && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-medium">
              <span>Uploading Photos</span>
              <span className="tabular-nums">{progressLabel} ({progress}%)</span>
            </div>
            <div className="w-full h-1.5 bg-[#E7E5E4] overflow-hidden">
              <div
                className="h-full transition-all duration-150"
                style={{
                  width: `${progress}%`,
                  backgroundColor: design.accentColor,
                }}
              />
            </div>
          </div>
        )}

        {/* Success */}
        {successMessage && (
          <div className="border border-[#8B6D52] bg-[#FFFFFF] px-4 py-3 text-xs text-[#1C1917] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#8B6D52] shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        <div className="flex items-center justify-end gap-3">
          {staged.length > 0 && (
            <button
              type="button"
              disabled={submitting}
              onClick={() => {
                staged.forEach((s) => URL.revokeObjectURL(s.previewUrl));
                setStaged([]);
              }}
              className="h-11 px-4 text-xs font-medium border border-[#E7E5E4] bg-[#FFFFFF] text-[#1C1917] hover:bg-[#F5F5F4]"
            >
              Remove All
            </button>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="h-11 px-6 inline-flex items-center justify-center gap-2 text-sm font-medium text-[#FFFFFF] transition-opacity disabled:opacity-60"
            style={{ backgroundColor: design.accentColor }}
          >
            <Upload className="w-4 h-4" />
            {submitting ? 'Submitting...' : 'Submit Photos'}
          </button>
        </div>
      </form>

      {/* Public Guest Photo Gallery */}
      {guestPhotoSettings.publicGalleryEnabled && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold tracking-tight">
              Guest Gallery ({approvedPhotos.length})
            </h3>
          </div>

          {approvedPhotos.length === 0 ? (
            <div
              className="border border-[#E7E5E4] py-10 text-center text-xs"
              style={{ color: design.secondaryColor }}
            >
              No Approved Photos Yet
            </div>
          ) : (
            <div className="columns-2 sm:columns-3 gap-3 space-y-3">
              {approvedPhotos.map((photo) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxPhoto(photo)}
                  className="block w-full break-inside-avoid overflow-hidden border border-[#E7E5E4] bg-[#F5F5F4] text-left group"
                >
                  <SafeImage
                    src={photo.dataUrl}
                    alt={`Photo by ${photo.senderName}`}
                    className="w-full h-auto object-cover group-hover:scale-[1.02] transition-transform duration-200"
                  />
                  <div className="px-2.5 py-2 bg-[#FFFFFF] text-[#1C1917] flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-medium truncate">{photo.senderName}</span>
                    <span className="text-[#7A7067] shrink-0 tabular-nums">
                      {new Date(photo.uploadedAt).toLocaleDateString()}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Lightbox */}
      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-50 bg-[#1C1917]/90 flex items-center justify-center p-4"
          onClick={() => setLightboxPhoto(null)}
        >
          <div
            className="max-w-3xl w-full bg-[#FFFFFF] text-[#1C1917] border border-[#E7E5E4]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3 border-b border-[#E7E5E4]">
              <div className="text-sm font-semibold truncate">
                {lightboxPhoto.senderName} ·{' '}
                <span className="text-xs font-normal text-[#7A7067]">
                  {new Date(lightboxPhoto.uploadedAt).toLocaleDateString()}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {guestPhotoSettings.allowDownload && (
                  <button
                    type="button"
                    onClick={() => downloadSinglePhoto(lightboxPhoto)}
                    className="h-8 px-3 inline-flex items-center gap-1.5 text-xs font-medium bg-[#1C1917] text-[#FFFFFF]"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setLightboxPhoto(null)}
                  className="w-8 h-8 inline-flex items-center justify-center text-[#7A7067] hover:text-[#1C1917]"
                  aria-label="Close Lightbox"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="max-h-[75vh] overflow-hidden bg-[#F5F5F4] flex items-center justify-center">
              <img
                src={lightboxPhoto.dataUrl}
                alt={`Photo by ${lightboxPhoto.senderName}`}
                className="max-h-[75vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
