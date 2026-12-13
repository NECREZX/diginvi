'use client';

import { useEffect, useState } from 'react';
import { Check, Copy, Download, Share2 } from 'lucide-react';
import { downloadQrPng, generateQrDataUrl } from '@/services/exportService';
import { buildShareQrWhatsappUrl } from '@/services/whatsappService';
import { Invitation } from '@/types';

interface QrCodePanelProps {
  invitation: Invitation;
  url: string;
  shareLink?: string;
}

export function QrCodePanel({ invitation, url, shareLink }: QrCodePanelProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [qrError, setQrError] = useState(false);
  const [copied, setCopied] = useState(false);

  const effectiveShareLink = shareLink || url;

  useEffect(() => {
    let active = true;
    generateQrDataUrl(url)
      .then((data) => {
        if (active) {
          setQrDataUrl(data);
          setQrError(false);
        }
      })
      .catch(() => {
        if (active) setQrError(true);
      });
    return () => {
      active = false;
    };
  }, [url]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(effectiveShareLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="w-52 h-52 bg-[#FFFFFF] border border-[#E7E5E4] p-3 flex items-center justify-center">
        {qrDataUrl ? (
          <img
            src={qrDataUrl}
            alt={`QR Code for ${invitation.eventName}`}
            className="w-full h-full object-contain"
          />
        ) : qrError ? (
          <div className="text-xs text-[#B45F46] text-center px-3">
            QR Unavailable
          </div>
        ) : (
          <div className="w-full h-full bg-[#F5F5F4] animate-pulse" />
        )}
      </div>

      <div className="w-full text-center text-xs text-[#7A7067] truncate px-2">
        {invitation.eventName}
      </div>

      <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => downloadQrPng(url, invitation.slug)}
          className="inline-flex items-center justify-center gap-2 h-10 px-3 text-xs font-medium bg-[#1C1917] text-[#FFFFFF] hover:bg-[#5C4B3E] transition-colors whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5" />
          Download QR
        </button>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center justify-center gap-2 h-10 px-3 text-xs font-medium border border-[#E7E5E4] text-[#1C1917] hover:bg-[#F5F5F4] transition-colors whitespace-nowrap"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-[#8B6D52]" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'Copied' : 'Copy Link'}
        </button>

        <a
          href={buildShareQrWhatsappUrl(invitation, effectiveShareLink)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 h-10 px-3 text-xs font-medium border border-[#E7E5E4] text-[#1C1917] hover:bg-[#F5F5F4] transition-colors whitespace-nowrap"
        >
          <Share2 className="w-3.5 h-3.5" />
          Share QR
        </a>
      </div>
    </div>
  );
}
