'use client';

import { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Music,
  Pause,
  Play,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { EVENT_CATEGORIES } from '@/config/app';
import { COLOR_SWATCHES, DESIGN_PRESETS, MUSIC_PRESETS } from '@/config/themes';
import { SafeImage } from '@/components/SafeImage';
import { InvitationAudioPlayer } from '@/services/audioSynthService';
import {
  BorderRadiusScale,
  ButtonStyle,
  EventCategory,
  FontScale,
  GalleryLayout,
  Invitation,
  LayoutStyle,
} from '@/types';

const STOCK_IMAGES = [
  { label: 'Gallery Portrait', url: '/images/hero-wedding.jpg' },
  { label: 'Botanical Still Life', url: '/images/wedding-floral.jpg' },
  { label: 'Banquet Hall', url: '/images/luxury-banquet.jpg' },
  { label: 'Engagement Rings', url: '/images/engagement-rings.jpg' },
  { label: 'Celebration Toast', url: '/images/celebration-toast.jpg' },
  { label: 'Architectural Courtyard', url: '/images/graduation-arch.jpg' },
];

function readImageAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.readAsDataURL(file);
  });
}

interface PanelProps {
  invitation: Invitation;
  onChange: (next: Invitation) => void;
}

export function EventInfoPanel({ invitation, onChange }: PanelProps) {
  const coverInputRef = useRef<HTMLInputElement | null>(null);
  const qrisInputRef = useRef<HTMLInputElement | null>(null);

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await readImageAsDataUrl(file);
    onChange({
      ...invitation,
      design: { ...invitation.design, coverImage: dataUrl },
    });
  };

  const handleQrisUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await readImageAsDataUrl(file);
    onChange({
      ...invitation,
      gift: { ...invitation.gift, qrisImage: dataUrl },
    });
  };

  const addSchedule = () => {
    onChange({
      ...invitation,
      schedule: [
        ...invitation.schedule,
        {
          id: `sch-${Date.now()}`,
          title: 'Event Session',
          time: '19:00 — 21:00 WIB',
          venue: invitation.eventAddress,
        },
      ],
    });
  };

  return (
    <div className="space-y-6">
      <div className="space-y-3.5">
        <div className="text-xs font-semibold text-[#1C1917]">Event Details</div>

        <div>
          <label className="block text-xs text-[#5C4B3E] mb-1">Event Name</label>
          <input
            type="text"
            value={invitation.eventName}
            onChange={(e) => onChange({ ...invitation, eventName: e.target.value })}
            className="w-full h-10 px-3 text-sm border border-[#E7E5E4] bg-[#FFFFFF]"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-[#5C4B3E] mb-1">Category</label>
            <select
              value={invitation.eventCategory}
              onChange={(e) =>
                onChange({
                  ...invitation,
                  eventCategory: e.target.value as EventCategory,
                })
              }
              className="w-full h-10 px-3 text-sm border border-[#E7E5E4] bg-[#FFFFFF]"
            >
              {EVENT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-[#5C4B3E] mb-1">Organizer Name</label>
            <input
              type="text"
              value={invitation.organizerName}
              onChange={(e) =>
                onChange({ ...invitation, organizerName: e.target.value })
              }
              className="w-full h-10 px-3 text-sm border border-[#E7E5E4] bg-[#FFFFFF]"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-[#5C4B3E] mb-1">Event Date</label>
            <input
              type="date"
              value={invitation.eventDate}
              onChange={(e) => onChange({ ...invitation, eventDate: e.target.value })}
              className="w-full h-10 px-3 text-sm border border-[#E7E5E4] bg-[#FFFFFF]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#5C4B3E] mb-1">Event Time</label>
            <input
              type="text"
              value={invitation.eventTime}
              onChange={(e) => onChange({ ...invitation, eventTime: e.target.value })}
              className="w-full h-10 px-3 text-sm border border-[#E7E5E4] bg-[#FFFFFF]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs text-[#5C4B3E] mb-1">Event Address</label>
          <textarea
            rows={2}
            value={invitation.eventAddress}
            onChange={(e) => onChange({ ...invitation, eventAddress: e.target.value })}
            className="w-full p-2.5 text-sm border border-[#E7E5E4] bg-[#FFFFFF]"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-[#5C4B3E] mb-1">Google Maps URL</label>
            <input
              type="url"
              value={invitation.googleMapsUrl}
              onChange={(e) =>
                onChange({ ...invitation, googleMapsUrl: e.target.value })
              }
              className="w-full h-10 px-3 text-sm border border-[#E7E5E4] bg-[#FFFFFF]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#5C4B3E] mb-1">WhatsApp Number</label>
            <input
              type="tel"
              value={invitation.whatsappNumber}
              onChange={(e) =>
                onChange({ ...invitation, whatsappNumber: e.target.value })
              }
              className="w-full h-10 px-3 text-sm tabular-nums border border-[#E7E5E4] bg-[#FFFFFF]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs text-[#5C4B3E] mb-1">Cover Image</label>
          <div className="flex items-center gap-2 mb-2">
            <input
              ref={coverInputRef}
              type="file"
              accept="image/*"
              onChange={handleCoverUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => coverInputRef.current?.click()}
              className="h-9 px-3 inline-flex items-center gap-1.5 text-xs font-medium border border-[#E7E5E4] bg-[#FFFFFF] text-[#1C1917] hover:bg-[#F5F5F4]"
            >
              <Upload className="w-3.5 h-3.5" />
              Upload Cover
            </button>
          </div>
          <div className="grid grid-cols-6 gap-1.5">
            {STOCK_IMAGES.map((img) => (
              <button
                key={img.url}
                type="button"
                onClick={() =>
                  onChange({
                    ...invitation,
                    design: { ...invitation.design, coverImage: img.url },
                  })
                }
                className={`aspect-square overflow-hidden border ${
                  invitation.design.coverImage === img.url
                    ? 'border-[#1C1917] ring-1 ring-[#1C1917]'
                    : 'border-[#E7E5E4]'
                }`}
                title={img.label}
              >
                <SafeImage src={img.url} alt={img.label} />
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs text-[#5C4B3E] mb-1">Opening Greeting</label>
          <textarea
            rows={2}
            value={invitation.openingGreeting}
            onChange={(e) =>
              onChange({ ...invitation, openingGreeting: e.target.value })
            }
            className="w-full p-2.5 text-sm border border-[#E7E5E4] bg-[#FFFFFF]"
          />
        </div>

        <div>
          <label className="block text-xs text-[#5C4B3E] mb-1">Closing Note</label>
          <textarea
            rows={2}
            value={invitation.closingNote}
            onChange={(e) => onChange({ ...invitation, closingNote: e.target.value })}
            className="w-full p-2.5 text-sm border border-[#E7E5E4] bg-[#FFFFFF]"
          />
        </div>
      </div>

      {/* Schedule Editor */}
      <div className="pt-5 border-t border-[#E7E5E4] space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-xs font-semibold text-[#1C1917]">Schedule</div>
          <button
            type="button"
            onClick={addSchedule}
            className="h-8 px-2.5 inline-flex items-center gap-1 text-xs font-medium border border-[#E7E5E4] bg-[#FFFFFF] hover:bg-[#F5F5F4]"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Session
          </button>
        </div>

        {invitation.schedule.map((item, idx) => (
          <div key={item.id} className="p-3 bg-[#F5F5F4] border border-[#E7E5E4] space-y-2">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={item.title}
                onChange={(e) => {
                  const next = [...invitation.schedule];
                  next[idx] = { ...item, title: e.target.value };
                  onChange({ ...invitation, schedule: next });
                }}
                placeholder="Session title"
                className="flex-1 h-9 px-2.5 text-xs border border-[#E7E5E4] bg-[#FFFFFF]"
              />
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...invitation,
                    schedule: invitation.schedule.filter((s) => s.id !== item.id),
                  })
                }
                className="w-9 h-9 inline-flex items-center justify-center border border-[#E7E5E4] bg-[#FFFFFF] text-[#7A7067] hover:text-[#B45F46]"
                aria-label="Remove Session"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={item.time}
                onChange={(e) => {
                  const next = [...invitation.schedule];
                  next[idx] = { ...item, time: e.target.value };
                  onChange({ ...invitation, schedule: next });
                }}
                placeholder="Time"
                className="h-9 px-2.5 text-xs border border-[#E7E5E4] bg-[#FFFFFF]"
              />
              <input
                type="text"
                value={item.venue}
                onChange={(e) => {
                  const next = [...invitation.schedule];
                  next[idx] = { ...item, venue: e.target.value };
                  onChange({ ...invitation, schedule: next });
                }}
                placeholder="Venue"
                className="h-9 px-2.5 text-xs border border-[#E7E5E4] bg-[#FFFFFF]"
              />
            </div>
          </div>
        ))}
      </div>

      {/* Digital Gift Editor */}
      <div className="pt-5 border-t border-[#E7E5E4] space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-xs font-semibold text-[#1C1917]">Digital Gift</div>
          <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={invitation.gift.enabled}
              onChange={(e) =>
                onChange({
                  ...invitation,
                  gift: { ...invitation.gift, enabled: e.target.checked },
                })
              }
              className="accent-[#1C1917]"
            />
            <span>Enabled</span>
          </label>
        </div>

        {invitation.gift.enabled && (
          <div className="space-y-2.5">
            <input
              type="text"
              value={invitation.gift.bankName}
              onChange={(e) =>
                onChange({
                  ...invitation,
                  gift: { ...invitation.gift, bankName: e.target.value },
                })
              }
              placeholder="Bank Name"
              className="w-full h-9 px-3 text-xs border border-[#E7E5E4] bg-[#FFFFFF]"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={invitation.gift.accountNumber}
                onChange={(e) =>
                  onChange({
                    ...invitation,
                    gift: { ...invitation.gift, accountNumber: e.target.value },
                  })
                }
                placeholder="Account Number"
                className="h-9 px-3 text-xs tabular-nums border border-[#E7E5E4] bg-[#FFFFFF]"
              />
              <input
                type="text"
                value={invitation.gift.accountHolder}
                onChange={(e) =>
                  onChange({
                    ...invitation,
                    gift: { ...invitation.gift, accountHolder: e.target.value },
                  })
                }
                placeholder="Account Holder"
                className="h-9 px-3 text-xs border border-[#E7E5E4] bg-[#FFFFFF]"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={invitation.gift.ewalletName}
                onChange={(e) =>
                  onChange({
                    ...invitation,
                    gift: { ...invitation.gift, ewalletName: e.target.value },
                  })
                }
                placeholder="E-Wallet"
                className="h-9 px-3 text-xs border border-[#E7E5E4] bg-[#FFFFFF]"
              />
              <input
                type="text"
                value={invitation.gift.ewalletNumber}
                onChange={(e) =>
                  onChange({
                    ...invitation,
                    gift: { ...invitation.gift, ewalletNumber: e.target.value },
                  })
                }
                placeholder="E-Wallet Number"
                className="h-9 px-3 text-xs tabular-nums border border-[#E7E5E4] bg-[#FFFFFF]"
              />
            </div>
            <div>
              <input
                ref={qrisInputRef}
                type="file"
                accept="image/*"
                onChange={handleQrisUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => qrisInputRef.current?.click()}
                className="h-9 px-3 inline-flex items-center gap-1.5 text-xs font-medium border border-[#E7E5E4] bg-[#FFFFFF]"
              >
                <Upload className="w-3.5 h-3.5" />
                {invitation.gift.qrisImage ? 'Replace QRIS Image' : 'Upload QRIS Image'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function WeddingInfoPanel({ invitation, onChange }: PanelProps) {
  const { weddingInfo } = invitation;
  const update = (patch: Partial<typeof weddingInfo>) =>
    onChange({ ...invitation, weddingInfo: { ...weddingInfo, ...patch } });

  const addStory = () => {
    onChange({
      ...invitation,
      loveStory: [
        ...invitation.loveStory,
        {
          id: `ls-${Date.now()}`,
          year: '2026',
          title: 'Milestone',
          story: 'Our chapter together.',
        },
      ],
    });
  };

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="text-xs font-semibold text-[#1C1917]">Groom</div>
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs text-[#5C4B3E] mb-1">Groom Name</label>
            <input
              type="text"
              value={weddingInfo.groomName}
              onChange={(e) => update({ groomName: e.target.value })}
              className="w-full h-9 px-3 text-xs border border-[#E7E5E4] bg-[#FFFFFF]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#5C4B3E] mb-1">Groom Nickname</label>
            <input
              type="text"
              value={weddingInfo.groomNickname}
              onChange={(e) => update({ groomNickname: e.target.value })}
              className="w-full h-9 px-3 text-xs border border-[#E7E5E4] bg-[#FFFFFF]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#5C4B3E] mb-1">Groom Father</label>
            <input
              type="text"
              value={weddingInfo.groomFather}
              onChange={(e) => update({ groomFather: e.target.value })}
              className="w-full h-9 px-3 text-xs border border-[#E7E5E4] bg-[#FFFFFF]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#5C4B3E] mb-1">Groom Mother</label>
            <input
              type="text"
              value={weddingInfo.groomMother}
              onChange={(e) => update({ groomMother: e.target.value })}
              className="w-full h-9 px-3 text-xs border border-[#E7E5E4] bg-[#FFFFFF]"
            />
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-[#E7E5E4] space-y-3">
        <div className="text-xs font-semibold text-[#1C1917]">Bride</div>
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs text-[#5C4B3E] mb-1">Bride Name</label>
            <input
              type="text"
              value={weddingInfo.brideName}
              onChange={(e) => update({ brideName: e.target.value })}
              className="w-full h-9 px-3 text-xs border border-[#E7E5E4] bg-[#FFFFFF]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#5C4B3E] mb-1">Bride Nickname</label>
            <input
              type="text"
              value={weddingInfo.brideNickname}
              onChange={(e) => update({ brideNickname: e.target.value })}
              className="w-full h-9 px-3 text-xs border border-[#E7E5E4] bg-[#FFFFFF]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#5C4B3E] mb-1">Bride Father</label>
            <input
              type="text"
              value={weddingInfo.brideFather}
              onChange={(e) => update({ brideFather: e.target.value })}
              className="w-full h-9 px-3 text-xs border border-[#E7E5E4] bg-[#FFFFFF]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#5C4B3E] mb-1">Bride Mother</label>
            <input
              type="text"
              value={weddingInfo.brideMother}
              onChange={(e) => update({ brideMother: e.target.value })}
              className="w-full h-9 px-3 text-xs border border-[#E7E5E4] bg-[#FFFFFF]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs text-[#5C4B3E] mb-1">Wedding Date</label>
          <input
            type="date"
            value={weddingInfo.weddingDate}
            onChange={(e) => {
              update({ weddingDate: e.target.value });
              onChange({
                ...invitation,
                eventDate: e.target.value,
                weddingInfo: { ...weddingInfo, weddingDate: e.target.value },
              });
            }}
            className="w-full h-9 px-3 text-xs border border-[#E7E5E4] bg-[#FFFFFF]"
          />
        </div>
      </div>

      {/* Love Story */}
      <div className="pt-4 border-t border-[#E7E5E4] space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-xs font-semibold text-[#1C1917]">Love Story</div>
          <button
            type="button"
            onClick={addStory}
            className="h-8 px-2.5 inline-flex items-center gap-1 text-xs font-medium border border-[#E7E5E4] bg-[#FFFFFF]"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Milestone
          </button>
        </div>

        {invitation.loveStory.map((story, idx) => (
          <div key={story.id} className="p-3 bg-[#F5F5F4] border border-[#E7E5E4] space-y-2">
            <div className="flex gap-2">
              <input
                type="text"
                value={story.year}
                onChange={(e) => {
                  const next = [...invitation.loveStory];
                  next[idx] = { ...story, year: e.target.value };
                  onChange({ ...invitation, loveStory: next });
                }}
                placeholder="Year"
                className="w-20 h-9 px-2.5 text-xs tabular-nums border border-[#E7E5E4] bg-[#FFFFFF]"
              />
              <input
                type="text"
                value={story.title}
                onChange={(e) => {
                  const next = [...invitation.loveStory];
                  next[idx] = { ...story, title: e.target.value };
                  onChange({ ...invitation, loveStory: next });
                }}
                placeholder="Title"
                className="flex-1 h-9 px-2.5 text-xs border border-[#E7E5E4] bg-[#FFFFFF]"
              />
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...invitation,
                    loveStory: invitation.loveStory.filter((s) => s.id !== story.id),
                  })
                }
                className="w-9 h-9 inline-flex items-center justify-center border border-[#E7E5E4] bg-[#FFFFFF] text-[#7A7067] hover:text-[#B45F46]"
                aria-label="Delete Story"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <textarea
              rows={2}
              value={story.story}
              onChange={(e) => {
                const next = [...invitation.loveStory];
                next[idx] = { ...story, story: e.target.value };
                onChange({ ...invitation, loveStory: next });
              }}
              className="w-full p-2 text-xs border border-[#E7E5E4] bg-[#FFFFFF]"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export function DesignPanel({ invitation, onChange }: PanelProps) {
  const { design } = invitation;
  const update = (patch: Partial<typeof design>) =>
    onChange({ ...invitation, design: { ...design, ...patch } });

  return (
    <div className="space-y-6">
      {/* Theme Presets */}
      <div>
        <div className="text-xs font-semibold text-[#1C1917] mb-3">
          Design Presets
        </div>
        <div className="grid grid-cols-2 gap-2">
          {DESIGN_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() =>
                update({
                  primaryColor: preset.primaryColor,
                  secondaryColor: preset.secondaryColor,
                  backgroundColor: preset.backgroundColor,
                  sectionBackground: preset.sectionBackground,
                  accentColor: preset.accentColor,
                  buttonStyle: preset.buttonStyle,
                  borderRadius: preset.borderRadius,
                  layoutStyle: preset.layoutStyle,
                })
              }
              className="p-3 border border-[#E7E5E4] bg-[#FFFFFF] hover:border-[#1C1917] text-left transition-colors"
            >
              <div className="flex items-center gap-1.5 mb-2">
                <span
                  className="w-4 h-4 border border-[#E7E5E4]"
                  style={{ backgroundColor: preset.backgroundColor }}
                />
                <span
                  className="w-4 h-4 border border-[#E7E5E4]"
                  style={{ backgroundColor: preset.primaryColor }}
                />
                <span
                  className="w-4 h-4 border border-[#E7E5E4]"
                  style={{ backgroundColor: preset.accentColor }}
                />
              </div>
              <div className="text-xs font-medium text-[#1C1917]">{preset.name}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Color Swatches */}
      <div className="pt-4 border-t border-[#E7E5E4] space-y-3.5">
        <div className="text-xs font-semibold text-[#1C1917]">Color Palette</div>
        {(
          [
            { key: 'backgroundColor', label: 'Background' },
            { key: 'sectionBackground', label: 'Section Surface' },
            { key: 'primaryColor', label: 'Primary Text' },
            { key: 'secondaryColor', label: 'Secondary Text' },
            { key: 'accentColor', label: 'Accent' },
          ] as const
        ).map((item) => (
          <div key={item.key} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[#5C4B3E]">
              <span>{item.label}</span>
              <span className="tabular-nums text-[11px] text-[#7A7067]">
                {design[item.key]}
              </span>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {COLOR_SWATCHES.map((sw) => (
                <button
                  key={`${item.key}-${sw.hex}`}
                  type="button"
                  onClick={() => update({ [item.key]: sw.hex })}
                  className={`w-6 h-6 border ${
                    design[item.key].toLowerCase() === sw.hex.toLowerCase()
                      ? 'border-[#1C1917] ring-1 ring-[#1C1917]'
                      : 'border-[#E7E5E4]'
                  }`}
                  style={{ backgroundColor: sw.hex }}
                  title={sw.name}
                />
              ))}
              <input
                type="color"
                value={design[item.key]}
                onChange={(e) => update({ [item.key]: e.target.value })}
                aria-label={item.label}
                className="w-6 h-6 border border-[#E7E5E4] bg-transparent cursor-pointer"
              />
            </div>
          </div>
        ))}
      </div>

      {/* Typography, Layout & Controls */}
      <div className="pt-4 border-t border-[#E7E5E4] space-y-4">
        <div className="text-xs font-semibold text-[#1C1917]">
          Typography &amp; Layout
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-[#5C4B3E] mb-1">Font Size</label>
            <select
              value={design.fontScale}
              onChange={(e) => update({ fontScale: e.target.value as FontScale })}
              className="w-full h-9 px-2.5 text-xs border border-[#E7E5E4] bg-[#FFFFFF]"
            >
              <option value="sm">Compact</option>
              <option value="md">Standard</option>
              <option value="lg">Editorial Large</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-[#5C4B3E] mb-1">
              DM Sans Weight
            </label>
            <select
              value={design.headingWeight}
              onChange={(e) =>
                update({ headingWeight: e.target.value as '500' | '600' | '700' })
              }
              className="w-full h-9 px-2.5 text-xs border border-[#E7E5E4] bg-[#FFFFFF]"
            >
              <option value="500">Medium (500)</option>
              <option value="600">SemiBold (600)</option>
              <option value="700">Bold (700)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="block text-xs text-[#5C4B3E] mb-1">Button</label>
            <select
              value={design.buttonStyle}
              onChange={(e) => update({ buttonStyle: e.target.value as ButtonStyle })}
              className="w-full h-9 px-2 text-xs border border-[#E7E5E4] bg-[#FFFFFF]"
            >
              <option value="solid">Solid</option>
              <option value="outline">Outline</option>
              <option value="soft">Soft</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-[#5C4B3E] mb-1">Radius</label>
            <select
              value={design.borderRadius}
              onChange={(e) =>
                update({ borderRadius: e.target.value as BorderRadiusScale })
              }
              className="w-full h-9 px-2 text-xs border border-[#E7E5E4] bg-[#FFFFFF]"
            >
              <option value="none">Sharp</option>
              <option value="sm">Subtle</option>
              <option value="md">Medium</option>
              <option value="lg">Rounded</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-[#5C4B3E] mb-1">Layout</label>
            <select
              value={design.layoutStyle}
              onChange={(e) => update({ layoutStyle: e.target.value as LayoutStyle })}
              className="w-full h-9 px-2 text-xs border border-[#E7E5E4] bg-[#FFFFFF]"
            >
              <option value="editorial">Editorial</option>
              <option value="centered">Centered</option>
              <option value="split">Split</option>
              <option value="framed">Framed</option>
              <option value="asymmetric">Asymmetric</option>
              <option value="monolith">Monolith</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SectionsManagerPanel({ invitation, onChange }: PanelProps) {
  const sorted = [...invitation.sections].sort((a, b) => a.order - b.order);

  const toggleSection = (id: string) => {
    onChange({
      ...invitation,
      sections: invitation.sections.map((s) =>
        s.id === id ? { ...s, enabled: !s.enabled } : s
      ),
    });
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= sorted.length) return;
    const reordered = [...sorted];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(target, 0, moved);
    onChange({
      ...invitation,
      sections: reordered.map((sec, idx) => ({ ...sec, order: idx })),
    });
  };

  return (
    <div className="space-y-3">
      <div className="text-xs font-semibold text-[#1C1917]">
        Section Manager ({sorted.filter((s) => s.enabled).length}/{sorted.length})
      </div>
      <div className="divide-y divide-[#E7E5E4] border border-[#E7E5E4]">
        {sorted.map((sec, idx) => (
          <div
            key={sec.id}
            className="px-3.5 py-2.5 bg-[#FFFFFF] flex items-center justify-between gap-2"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="text-[11px] tabular-nums text-[#8A7F75] w-4">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <span
                className={`text-xs font-medium truncate ${
                  sec.enabled ? 'text-[#1C1917]' : 'text-[#A8A29E] line-through'
                }`}
              >
                {sec.label}
              </span>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => moveSection(idx, -1)}
                className="w-7 h-7 inline-flex items-center justify-center border border-[#E7E5E4] text-[#7A7067] hover:text-[#1C1917] disabled:opacity-30"
                aria-label={`Move ${sec.label} up`}
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={idx === sorted.length - 1}
                onClick={() => moveSection(idx, 1)}
                className="w-7 h-7 inline-flex items-center justify-center border border-[#E7E5E4] text-[#7A7067] hover:text-[#1C1917] disabled:opacity-30"
                aria-label={`Move ${sec.label} down`}
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => toggleSection(sec.id)}
                className={`w-7 h-7 inline-flex items-center justify-center border ${
                  sec.enabled
                    ? 'bg-[#1C1917] text-[#FFFFFF] border-[#1C1917]'
                    : 'border-[#E7E5E4] text-[#7A7067]'
                }`}
                aria-label={`Toggle ${sec.label}`}
              >
                {sec.enabled ? (
                  <Eye className="w-3.5 h-3.5" />
                ) : (
                  <EyeOff className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function GalleryAndGuestPhotosPanel({ invitation, onChange }: PanelProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleUploadMultiple = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const nextPhotos = [...invitation.gallery];
    for (const file of files) {
      const dataUrl = await readImageAsDataUrl(file);
      nextPhotos.push({
        id: `gal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        url: dataUrl,
        caption: file.name.replace(/\.[^/.]+$/, ''),
      });
    }
    onChange({ ...invitation, gallery: nextPhotos });
    if (inputRef.current) inputRef.current.value = '';
  };

  const moveGalleryPhoto = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= invitation.gallery.length) return;
    const next = [...invitation.gallery];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    onChange({ ...invitation, gallery: next });
  };

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-xs font-semibold text-[#1C1917]">
            Invitation Gallery ({invitation.gallery.length})
          </div>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleUploadMultiple}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="h-8 px-3 inline-flex items-center gap-1.5 text-xs font-medium bg-[#1C1917] text-[#FFFFFF]"
          >
            <Upload className="w-3.5 h-3.5" />
            Upload Images
          </button>
        </div>

        <div>
          <label className="block text-xs text-[#5C4B3E] mb-1">Gallery Layout</label>
          <select
            value={invitation.design.galleryLayout}
            onChange={(e) =>
              onChange({
                ...invitation,
                design: {
                  ...invitation.design,
                  galleryLayout: e.target.value as GalleryLayout,
                },
              })
            }
            className="w-full h-9 px-3 text-xs border border-[#E7E5E4] bg-[#FFFFFF]"
          >
            <option value="grid">Grid</option>
            <option value="masonry">Masonry</option>
            <option value="editorial">Editorial</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {invitation.gallery.map((photo, idx) => (
            <div key={photo.id} className="border border-[#E7E5E4] bg-[#FFFFFF] p-1.5">
              <div className="aspect-[4/3] overflow-hidden bg-[#F5F5F4]">
                <SafeImage src={photo.url} alt={photo.caption} />
              </div>
              <div className="mt-1.5 flex items-center justify-between gap-1">
                <div className="flex gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveGalleryPhoto(idx, -1)}
                    className="w-6 h-6 inline-flex items-center justify-center border border-[#E7E5E4] disabled:opacity-30"
                    aria-label="Move Left"
                  >
                    <ArrowUp className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === invitation.gallery.length - 1}
                    onClick={() => moveGalleryPhoto(idx, 1)}
                    className="w-6 h-6 inline-flex items-center justify-center border border-[#E7E5E4] disabled:opacity-30"
                    aria-label="Move Right"
                  >
                    <ArrowDown className="w-3 h-3" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...invitation,
                      gallery: invitation.gallery.filter((g) => g.id !== photo.id),
                    })
                  }
                  className="w-6 h-6 inline-flex items-center justify-center text-[#7A7067] hover:text-[#B45F46]"
                  aria-label="Delete Gallery Image"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Share Your Moments — Guest Photo Settings */}
      <div className="pt-5 border-t border-[#E7E5E4] space-y-3">
        <div className="text-xs font-semibold text-[#1C1917]">
          Share Your Moments Settings
        </div>
        {(
          [
            { key: 'enabled', label: 'Enable Guest Photo Upload' },
            { key: 'publicGalleryEnabled', label: 'Enable Public Guest Gallery' },
            { key: 'requireApproval', label: 'Require Moderation Approval' },
            { key: 'allowDownload', label: 'Allow Guest Download' },
          ] as const
        ).map((opt) => (
          <label
            key={opt.key}
            className="flex items-center justify-between py-2 border-b border-[#F5F5F4] text-xs cursor-pointer"
          >
            <span className="text-[#1C1917] font-medium">{opt.label}</span>
            <input
              type="checkbox"
              checked={invitation.guestPhotoSettings[opt.key]}
              onChange={(e) =>
                onChange({
                  ...invitation,
                  guestPhotoSettings: {
                    ...invitation.guestPhotoSettings,
                    [opt.key]: e.target.checked,
                  },
                })
              }
              className="w-4 h-4 accent-[#1C1917]"
            />
          </label>
        ))}
      </div>
    </div>
  );
}

export function MusicPanel({ invitation, onChange }: PanelProps) {
  const audioInputRef = useRef<HTMLInputElement | null>(null);
  const playerRef = useRef<InvitationAudioPlayer | null>(null);
  const [previewPlaying, setPreviewPlaying] = useState(false);

  const togglePreview = async () => {
    if (!playerRef.current) {
      playerRef.current = new InvitationAudioPlayer();
    }
    if (previewPlaying) {
      playerRef.current.stop();
      setPreviewPlaying(false);
    } else {
      const ok = await playerRef.current.play(invitation.music);
      setPreviewPlaying(ok);
    }
  };

  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      onChange({
        ...invitation,
        music: {
          ...invitation.music,
          enabled: true,
          sourceType: 'upload',
          title: file.name,
          customAudioDataUrl: String(reader.result || ''),
        },
      });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="text-xs font-semibold text-[#1C1917]">Background Music</div>
        <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
          <input
            type="checkbox"
            checked={invitation.music.enabled}
            onChange={(e) =>
              onChange({
                ...invitation,
                music: { ...invitation.music, enabled: e.target.checked },
              })
            }
            className="accent-[#1C1917]"
          />
          <span>Enabled</span>
        </label>
      </div>

      <div className="space-y-2">
        <div className="text-xs text-[#5C4B3E]">Select Preset</div>
        {MUSIC_PRESETS.map((preset) => {
          const active =
            invitation.music.sourceType === 'preset' &&
            invitation.music.presetKey === preset.key;
          return (
            <button
              key={preset.key}
              type="button"
              onClick={() =>
                onChange({
                  ...invitation,
                  music: {
                    ...invitation.music,
                    enabled: true,
                    sourceType: 'preset',
                    presetKey: preset.key,
                    title: preset.title,
                  },
                })
              }
              className={`w-full px-3.5 py-2.5 border flex items-center justify-between text-xs ${
                active
                  ? 'border-[#1C1917] bg-[#F5F5F4] font-semibold text-[#1C1917]'
                  : 'border-[#E7E5E4] bg-[#FFFFFF] text-[#5C4B3E]'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <Music className="w-3.5 h-3.5 text-[#8B6D52]" />
                {preset.title}
              </span>
              <span className="tabular-nums text-[#7A7067]">{preset.duration}</span>
            </button>
          );
        })}
      </div>

      <div>
        <input
          ref={audioInputRef}
          type="file"
          accept="audio/*"
          onChange={handleAudioUpload}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => audioInputRef.current?.click()}
          className="w-full h-10 px-3 inline-flex items-center justify-center gap-2 text-xs font-medium border border-[#E7E5E4] bg-[#FFFFFF] hover:bg-[#F5F5F4]"
        >
          <Upload className="w-3.5 h-3.5" />
          Upload Custom Audio
        </button>
      </div>

      <div className="p-4 bg-[#F5F5F4] border border-[#E7E5E4] space-y-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-[#1C1917] truncate">
            {invitation.music.title}
          </span>
          <button
            type="button"
            onClick={togglePreview}
            className="h-8 px-3 inline-flex items-center gap-1.5 text-xs font-medium bg-[#1C1917] text-[#FFFFFF]"
          >
            {previewPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                Pause
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                Preview
              </>
            )}
          </button>
        </div>

        <div>
          <div className="flex justify-between text-xs text-[#5C4B3E] mb-1">
            <span>Volume</span>
            <span className="tabular-nums">
              {Math.round(invitation.music.volume * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={invitation.music.volume}
            onChange={(e) => {
              const vol = Number(e.target.value);
              playerRef.current?.setVolume(vol);
              onChange({
                ...invitation,
                music: { ...invitation.music, volume: vol },
              });
            }}
            className="w-full accent-[#1C1917]"
          />
        </div>

        <label className="flex items-center gap-2 text-xs text-[#1C1917] cursor-pointer">
          <input
            type="checkbox"
            checked={invitation.music.autoplayPreference}
            onChange={(e) =>
              onChange({
                ...invitation,
                music: { ...invitation.music, autoplayPreference: e.target.checked },
              })
            }
            className="accent-[#1C1917]"
          />
          <span>Play on Open Invitation</span>
        </label>
      </div>
    </div>
  );
}
