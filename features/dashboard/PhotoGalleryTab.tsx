'use client';

import { useMemo, useState } from 'react';
import {
  Check,
  CheckSquare,
  Download,
  EyeOff,
  Grid,
  LayoutGrid,
  Search,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import { photoStorageAdapter } from '@/adapters/indexedDbAdapter';
import { SafeImage } from '@/components/SafeImage';
import {
  downloadPhotosArchive,
  downloadSinglePhoto,
} from '@/services/exportService';
import { GuestPhoto, Invitation, PhotoModerationStatus } from '@/types';

interface PhotoGalleryTabProps {
  invitations: Invitation[];
  photos: GuestPhoto[];
  onChanged: () => void;
}

export function PhotoGalleryTab({
  invitations,
  photos,
  onChanged,
}: PhotoGalleryTabProps) {
  const [selectedInvitationId, setSelectedInvitationId] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | PhotoModerationStatus>('all');
  const [searchContributor, setSearchContributor] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [layoutMode, setLayoutMode] = useState<'grid' | 'masonry'>('grid');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [lightboxPhoto, setLightboxPhoto] = useState<GuestPhoto | null>(null);
  const [downloading, setDownloading] = useState(false);

  const invitationMap = useMemo(() => {
    const map = new Map<string, string>();
    invitations.forEach((inv) => map.set(inv.id, inv.eventName));
    return map;
  }, [invitations]);

  const filteredPhotos = useMemo(() => {
    const q = searchContributor.trim().toLowerCase();
    return photos.filter((p) => {
      if (selectedInvitationId !== 'all' && p.invitationId !== selectedInvitationId) {
        return false;
      }
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (q && !p.senderName.toLowerCase().includes(q) && !p.fileName.toLowerCase().includes(q)) {
        return false;
      }
      if (dateFilter && !p.uploadedAt.startsWith(dateFilter)) return false;
      return true;
    });
  }, [photos, selectedInvitationId, statusFilter, searchContributor, dateFilter]);

  const contributorsCount = useMemo(
    () => new Set(filteredPhotos.map((p) => p.senderName.trim().toLowerCase())).size,
    [filteredPhotos]
  );

  const pendingCount = photos.filter((p) => p.status === 'pending').length;
  const approvedCount = photos.filter((p) => p.status === 'approved').length;

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredPhotos.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredPhotos.map((p) => p.id));
    }
  };

  const handleDownloadSelected = async () => {
    const targets = filteredPhotos.filter((p) => selectedIds.includes(p.id));
    if (targets.length === 0) return;
    setDownloading(true);
    try {
      await downloadPhotosArchive(targets, 'diginvi-selected-photos.zip');
    } finally {
      setDownloading(false);
    }
  };

  const handleDownloadAll = async () => {
    if (filteredPhotos.length === 0) return;
    setDownloading(true);
    try {
      await downloadPhotosArchive(filteredPhotos, 'diginvi-all-guest-photos.zip');
    } finally {
      setDownloading(false);
    }
  };

  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    await photoStorageAdapter.deletePhotos(selectedIds);
    setSelectedIds([]);
    onChanged();
  };

  const handleModerate = async (id: string, status: PhotoModerationStatus) => {
    await photoStorageAdapter.updatePhotoStatus(id, status);
    onChanged();
  };

  const handleDeleteSingle = async (id: string) => {
    await photoStorageAdapter.deletePhoto(id);
    setSelectedIds((prev) => prev.filter((item) => item !== id));
    if (lightboxPhoto?.id === id) setLightboxPhoto(null);
    onChanged();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs text-[#8B6D52] font-medium">
            Guest Photo Management · Local IndexedDB
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#1C1917]">
            Photo Gallery
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={downloading || filteredPhotos.length === 0}
            onClick={handleDownloadAll}
            className="h-10 px-4 inline-flex items-center gap-2 text-xs font-medium bg-[#1C1917] text-[#FFFFFF] hover:bg-[#5C4B3E] disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            Download All ({filteredPhotos.length})
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-l border-[#E7E5E4]">
        {[
          { label: 'Total Photos', value: photos.length },
          { label: 'Total Contributors', value: contributorsCount },
          { label: 'Approved', value: approvedCount },
          { label: 'Pending Review', value: pendingCount },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="p-5 border-r border-b border-[#E7E5E4] bg-[#FFFFFF]"
          >
            <div className="text-2xl font-bold tabular-nums text-[#1C1917]">
              {kpi.value}
            </div>
            <div className="mt-1 text-xs text-[#7A7067]">{kpi.label}</div>
          </div>
        ))}
      </div>

      {/* Filter & Bulk Controls */}
      <div className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-3 relative">
            <Search className="w-4 h-4 text-[#7A7067] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchContributor}
              onChange={(e) => setSearchContributor(e.target.value)}
              placeholder="Search contributor"
              className="w-full h-10 pl-9 pr-3 text-sm bg-[#FFFFFF] border border-[#E7E5E4] focus:outline-none focus:border-[#1C1917]"
            />
          </div>

          <div className="sm:col-span-3">
            <select
              value={selectedInvitationId}
              onChange={(e) => setSelectedInvitationId(e.target.value)}
              className="w-full h-10 px-3 text-sm bg-[#FFFFFF] border border-[#E7E5E4]"
            >
              <option value="all">All Invitations</option>
              {invitations.map((inv) => (
                <option key={inv.id} value={inv.id}>
                  {inv.eventName}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'all' | PhotoModerationStatus)
              }
              className="w-full h-10 px-3 text-sm bg-[#FFFFFF] border border-[#E7E5E4]"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              aria-label="Filter Upload Date"
              className="w-full h-10 px-3 text-sm bg-[#FFFFFF] border border-[#E7E5E4]"
            />
          </div>

          <div className="sm:col-span-2 flex items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={() => setLayoutMode('grid')}
              className={`h-10 w-10 inline-flex items-center justify-center border ${
                layoutMode === 'grid'
                  ? 'bg-[#1C1917] text-[#FFFFFF] border-[#1C1917]'
                  : 'border-[#E7E5E4] text-[#7A7067]'
              }`}
              aria-label="Grid Layout"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode('masonry')}
              className={`h-10 w-10 inline-flex items-center justify-center border ${
                layoutMode === 'masonry'
                  ? 'bg-[#1C1917] text-[#FFFFFF] border-[#1C1917]'
                  : 'border-[#E7E5E4] text-[#7A7067]'
              }`}
              aria-label="Masonry Layout"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Selection Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-3 px-4 bg-[#F5F5F4] border border-[#E7E5E4]">
          <button
            type="button"
            onClick={toggleSelectAll}
            className="inline-flex items-center gap-2 text-xs font-medium text-[#1C1917]"
          >
            {selectedIds.length > 0 && selectedIds.length === filteredPhotos.length ? (
              <CheckSquare className="w-4 h-4 text-[#8B6D52]" />
            ) : (
              <Square className="w-4 h-4 text-[#7A7067]" />
            )}
            <span>
              {selectedIds.length > 0
                ? `${selectedIds.length} Selected`
                : 'Select Photos'}
            </span>
          </button>

          {selectedIds.length > 0 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={downloading}
                onClick={handleDownloadSelected}
                className="h-8 px-3 inline-flex items-center gap-1.5 text-xs font-medium bg-[#1C1917] text-[#FFFFFF]"
              >
                <Download className="w-3.5 h-3.5" />
                Download Selected
              </button>
              <button
                type="button"
                onClick={handleDeleteSelected}
                className="h-8 px-3 inline-flex items-center gap-1.5 text-xs font-medium border border-[#B45F46] text-[#B45F46] bg-[#FFFFFF]"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete Selected
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Photos Grid */}
      {filteredPhotos.length === 0 ? (
        <div className="py-16 text-center border border-[#E7E5E4] text-sm text-[#7A7067]">
          No Guest Photos Match Filter
        </div>
      ) : (
        <div
          className={
            layoutMode === 'masonry'
              ? 'columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5'
              : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5'
          }
        >
          {filteredPhotos.map((photo) => {
            const isSelected = selectedIds.includes(photo.id);
            return (
              <article
                key={photo.id}
                className={`border bg-[#FFFFFF] flex flex-col break-inside-avoid ${
                  isSelected ? 'border-[#1C1917]' : 'border-[#E7E5E4]'
                }`}
              >
                <div className="relative bg-[#F5F5F4] overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setLightboxPhoto(photo)}
                    className={`block w-full ${
                      layoutMode === 'grid' ? 'aspect-[4/3]' : ''
                    }`}
                  >
                    <SafeImage
                      src={photo.dataUrl}
                      alt={`Photo by ${photo.senderName}`}
                      className="w-full h-full object-cover"
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleSelect(photo.id)}
                    className="absolute top-2.5 left-2.5 w-8 h-8 inline-flex items-center justify-center bg-[#FFFFFF]/95 border border-[#E7E5E4] text-[#1C1917]"
                    aria-label="Select Photo"
                  >
                    {isSelected ? (
                      <CheckSquare className="w-4 h-4 text-[#8B6D52]" />
                    ) : (
                      <Square className="w-4 h-4 text-[#7A7067]" />
                    )}
                  </button>
                </div>

                <div className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#1C1917] truncate">
                        {photo.senderName}
                      </div>
                      <div className="text-xs text-[#7A7067] mt-0.5 truncate">
                        {invitationMap.get(photo.invitationId) || 'Invitation'}
                      </div>
                    </div>
                    <span
                      className={`text-xs font-medium capitalize shrink-0 ${
                        photo.status === 'approved'
                          ? 'text-[#5C4B3E]'
                          : photo.status === 'pending'
                          ? 'text-[#8B6D52]'
                          : 'text-[#B45F46]'
                      }`}
                    >
                      {photo.status}
                    </span>
                  </div>

                  <div className="text-[11px] text-[#7A7067] tabular-nums flex items-center justify-between">
                    <span>{new Date(photo.uploadedAt).toLocaleDateString()}</span>
                    <span>{(photo.sizeBytes / 1024).toFixed(0)} KB</span>
                  </div>

                  <div className="pt-3 border-t border-[#F5F5F4] flex items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1.5">
                      {photo.status !== 'approved' && (
                        <button
                          type="button"
                          onClick={() => handleModerate(photo.id, 'approved')}
                          className="h-8 px-2.5 inline-flex items-center gap-1 text-xs font-medium bg-[#1C1917] text-[#FFFFFF]"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Approve
                        </button>
                      )}
                      {photo.status !== 'rejected' && (
                        <button
                          type="button"
                          onClick={() => handleModerate(photo.id, 'rejected')}
                          className="h-8 px-2.5 inline-flex items-center gap-1 text-xs font-medium border border-[#E7E5E4] text-[#1C1917] hover:bg-[#F5F5F4]"
                        >
                          <EyeOff className="w-3.5 h-3.5" />
                          Hide
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => downloadSinglePhoto(photo)}
                        className="w-8 h-8 inline-flex items-center justify-center border border-[#E7E5E4] text-[#1C1917] hover:bg-[#F5F5F4]"
                        aria-label="Download Photo"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteSingle(photo.id)}
                        className="w-8 h-8 inline-flex items-center justify-center border border-[#E7E5E4] text-[#7A7067] hover:text-[#B45F46]"
                        aria-label="Delete Photo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Lightbox */}
      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-50 bg-[#1C1917]/90 flex items-center justify-center p-4"
          onClick={() => setLightboxPhoto(null)}
        >
          <div
            className="max-w-3xl w-full bg-[#FFFFFF] border border-[#E7E5E4]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-[#E7E5E4] flex items-center justify-between gap-3">
              <div className="text-sm font-semibold text-[#1C1917] truncate">
                {lightboxPhoto.senderName} ·{' '}
                <span className="font-normal text-[#7A7067] text-xs">
                  {lightboxPhoto.fileName}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => downloadSinglePhoto(lightboxPhoto)}
                  className="h-8 px-3 inline-flex items-center gap-1.5 text-xs font-medium bg-[#1C1917] text-[#FFFFFF]"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxPhoto(null)}
                  className="w-8 h-8 inline-flex items-center justify-center text-[#7A7067]"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="bg-[#F5F5F4] max-h-[72vh] flex items-center justify-center overflow-hidden">
              <img
                src={lightboxPhoto.dataUrl}
                alt={lightboxPhoto.fileName}
                className="max-h-[72vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
