'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Check,
  Copy,
  ExternalLink,
  FileCode2,
  FileText,
  Globe,
  HardDrive,
  Image as ImageIcon,
  MessageCircle,
} from 'lucide-react';
import { Modal } from '@/components/Modal';
import { QrCodePanel } from '@/components/QrCodePanel';
import { storageAdapter } from '@/adapters/indexedDbAdapter';
import { buildShareableInvitationUrl } from '@/services/publishService';
import {
  exportInvitationHtml,
  exportInvitationPdf,
  exportNodeToPng,
} from '@/services/exportService';
import { buildShareInvitationWhatsappUrl } from '@/services/whatsappService';
import { Invitation } from '@/types';

interface PublishShareModalProps {
  open: boolean;
  onClose: () => void;
  invitation: Invitation | null;
  onUpdated: (inv: Invitation) => void;
}

export function PublishShareModal({
  open,
  onClose,
  invitation,
  onUpdated,
}: PublishShareModalProps) {
  const [guestName, setGuestName] = useState('Rifqi');
  const [copied, setCopied] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [exportingPng, setExportingPng] = useState(false);
  const qrCardRef = useRef<HTMLDivElement | null>(null);

  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://diginvi.app';

  const shareInfo = useMemo(() => {
    if (!invitation) return null;
    return buildShareableInvitationUrl(invitation, origin, guestName);
  }, [invitation, origin, guestName]);

  if (!invitation || !shareInfo) return null;

  const isPublished = invitation.status === 'published';

  const handleTogglePublish = async () => {
    const nextStatus = isPublished ? 'draft' : 'published';
    const updated = await storageAdapter.saveInvitation({
      ...invitation,
      status: nextStatus,
      publishedAt: nextStatus === 'published' ? new Date().toISOString() : invitation.publishedAt,
    });
    if (nextStatus === 'published') {
      const settings = storageAdapter.getSettings();
      await storageAdapter.addActivity({
        id: `act-${Date.now()}`,
        type: 'publish',
        title: 'Invitation Published',
        actor: settings.profile.fullName,
        invitationName: updated.eventName,
        invitationId: updated.id,
        createdAt: new Date().toISOString(),
      });
    }
    onUpdated(updated);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareInfo.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleExportPdf = async () => {
    setExportingPdf(true);
    try {
      await exportInvitationPdf(invitation, shareInfo.url);
    } finally {
      setExportingPdf(false);
    }
  };

  const handleExportCardPng = async () => {
    if (!qrCardRef.current) return;
    setExportingPng(true);
    try {
      await exportNodeToPng(qrCardRef.current, `${invitation.slug || 'diginvi'}-card.png`);
    } finally {
      setExportingPng(false);
    }
  };

  const settings = storageAdapter.getSettings();
  const whatsappUrl = buildShareInvitationWhatsappUrl(
    invitation,
    shareInfo.url,
    guestName,
    settings.whatsapp.defaultSharePrefix
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Publish & Export"
      maxWidthClass="max-w-3xl"
    >
      <div className="space-y-6">
        {/* Status Row */}
        <div className="p-4 bg-[#F5F5F4] border border-[#E7E5E4] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-sm font-semibold text-[#1C1917]">
              {invitation.eventName}
            </div>
            <div className="text-xs text-[#7A7067] mt-0.5 flex items-center gap-2">
              <span className="capitalize font-medium text-[#1C1917]">
                {invitation.status}
              </span>
              <span>·</span>
              <span>Payload {shareInfo.encodedLength.toLocaleString()} chars</span>
              <span>·</span>
              <span>{shareInfo.withinLimit ? 'Fragment Ready' : 'Local Link Only'}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href={`/i/${invitation.slug}${guestName ? `?to=${encodeURIComponent(guestName)}` : ''}`}
              target="_blank"
              className="h-9 px-3 inline-flex items-center gap-1.5 text-xs font-medium border border-[#E7E5E4] bg-[#FFFFFF] text-[#1C1917] hover:bg-[#F5F5F4]"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Preview
            </Link>
            <button
              type="button"
              onClick={handleTogglePublish}
              className={`h-9 px-4 inline-flex items-center gap-1.5 text-xs font-medium transition-colors ${
                isPublished
                  ? 'border border-[#E7E5E4] bg-[#FFFFFF] text-[#1C1917] hover:bg-[#F5F5F4]'
                  : 'bg-[#1C1917] text-[#FFFFFF] hover:bg-[#5C4B3E]'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              {isPublished ? 'Unpublish' : 'Publish'}
            </button>
          </div>
        </div>

        {/* Personalized Share Link */}
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#1C1917] mb-1.5">
                Guest Parameter (?to=)
              </label>
              <input
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Guest name"
                className="w-full h-10 px-3 text-sm bg-[#FFFFFF] border border-[#E7E5E4] focus:outline-none focus:border-[#1C1917]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#1C1917] mb-1.5">
                Encoded Shareable Link
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={shareInfo.url}
                  className="flex-1 h-10 px-3 text-xs bg-[#F5F5F4] border border-[#E7E5E4] text-[#5C4B3E] truncate"
                />
                <button
                  type="button"
                  onClick={handleCopy}
                  className="h-10 px-4 inline-flex items-center gap-1.5 text-xs font-medium bg-[#1C1917] text-[#FFFFFF] hover:bg-[#5C4B3E] shrink-0"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-[#7A7067]">
            <HardDrive className="w-3.5 h-3.5 shrink-0" />
            <span>
              Local Demo Mode · Encoded fragment link carries invitation data across devices. Permanent cloud slug requires backend storage.
            </span>
          </div>
        </div>

        {/* QR & Export Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[#E7E5E4]">
          <div ref={qrCardRef} className="bg-[#FFFFFF] p-3">
            <div className="text-xs font-semibold text-[#1C1917] mb-4">
              QR Code
            </div>
            <QrCodePanel
              invitation={invitation}
              url={`${origin.replace(/\/$/, '')}/i/${encodeURIComponent(invitation.slug)}${
                guestName.trim() ? `?to=${encodeURIComponent(guestName.trim())}` : ''
              }`}
              shareLink={shareInfo.url}
            />
          </div>

          <div className="flex flex-col justify-between space-y-4">
            <div>
              <div className="text-xs font-semibold text-[#1C1917] mb-4">
                Export &amp; Distribution
              </div>
              <div className="space-y-2.5">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full h-11 px-4 inline-flex items-center justify-between text-sm font-medium bg-[#1C1917] text-[#FFFFFF] hover:bg-[#5C4B3E] transition-colors"
                >
                  <span className="inline-flex items-center gap-2">
                    <MessageCircle className="w-4 h-4" />
                    Share via WhatsApp
                  </span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <button
                  type="button"
                  onClick={() => exportInvitationHtml(invitation)}
                  className="w-full h-11 px-4 inline-flex items-center justify-between text-sm font-medium border border-[#E7E5E4] text-[#1C1917] hover:bg-[#F5F5F4] transition-colors"
                >
                  <span className="inline-flex items-center gap-2">
                    <FileCode2 className="w-4 h-4 text-[#8B6D52]" />
                    Export Standalone HTML
                  </span>
                  <span className="text-xs text-[#7A7067]">.html</span>
                </button>

                <button
                  type="button"
                  disabled={exportingPdf}
                  onClick={handleExportPdf}
                  className="w-full h-11 px-4 inline-flex items-center justify-between text-sm font-medium border border-[#E7E5E4] text-[#1C1917] hover:bg-[#F5F5F4] transition-colors disabled:opacity-60"
                >
                  <span className="inline-flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#8B6D52]" />
                    {exportingPdf ? 'Generating PDF...' : 'Export Invitation PDF'}
                  </span>
                  <span className="text-xs text-[#7A7067]">.pdf</span>
                </button>

                <button
                  type="button"
                  disabled={exportingPng}
                  onClick={handleExportCardPng}
                  className="w-full h-11 px-4 inline-flex items-center justify-between text-sm font-medium border border-[#E7E5E4] text-[#1C1917] hover:bg-[#F5F5F4] transition-colors disabled:opacity-60"
                >
                  <span className="inline-flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-[#8B6D52]" />
                    {exportingPng ? 'Rendering PNG...' : 'Export QR Card PNG'}
                  </span>
                  <span className="text-xs text-[#7A7067]">.png</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
