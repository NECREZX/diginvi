'use client';

import { InvitationTemplate } from '@/types';
import { SafeImage } from './SafeImage';

interface TemplatePreviewVisualProps {
  template: InvitationTemplate;
  compact?: boolean;
}

/**
 * Renders 12 genuinely distinct architectural invitation layouts—
 * not one recycled layout with swapped colors.
 */
export function TemplatePreviewVisual({
  template,
  compact = false,
}: TemplatePreviewVisualProps) {
  const { defaultDesign: d, visualPattern } = template;
  const heightClass = compact ? 'h-[300px]' : 'h-[380px]';

  switch (visualPattern) {
    case 'split-editorial':
      return (
        <div
          className={`w-full ${heightClass} grid grid-cols-12 overflow-hidden border border-[#E7E5E4]`}
          style={{ backgroundColor: d.backgroundColor, color: d.primaryColor }}
        >
          <div className="col-span-5 p-5 flex flex-col justify-between border-r border-[#E7E5E4]">
            <div className="text-[11px] font-medium text-[#8B6D52]">
              {template.category}
            </div>
            <div>
              <div className="text-xl font-bold leading-tight tracking-tight">
                {template.sampleHeadline}
              </div>
              <div className="mt-3 text-[11px] text-[#7A7067]">
                {template.sampleDate}
              </div>
            </div>
            <div className="text-[10px] font-medium text-[#1C1917] border-t border-[#E7E5E4] pt-2">
              {template.sampleLocation}
            </div>
          </div>
          <div className="col-span-7 relative">
            <SafeImage
              src={template.previewImage}
              alt={template.name}
              fallbackTitle={template.name}
            />
          </div>
        </div>
      );

    case 'arch-frame':
      return (
        <div
          className={`w-full ${heightClass} p-5 flex flex-col items-center justify-between text-center overflow-hidden border border-[#E7E5E4]`}
          style={{ backgroundColor: d.backgroundColor, color: d.primaryColor }}
        >
          <div className="text-[11px] font-medium" style={{ color: d.secondaryColor }}>
            {template.sampleDate}
          </div>
          <div className="w-[72%] h-[58%] overflow-hidden rounded-t-full border border-[#8B6D52]/30">
            <SafeImage
              src={template.previewImage}
              alt={template.name}
              fallbackTitle={template.name}
            />
          </div>
          <div>
            <div className="text-lg font-semibold tracking-tight">
              {template.sampleHeadline}
            </div>
            <div className="text-[11px] mt-0.5" style={{ color: d.secondaryColor }}>
              {template.sampleLocation}
            </div>
          </div>
        </div>
      );

    case 'botanical-grid':
      return (
        <div
          className={`w-full ${heightClass} p-4 flex flex-col gap-3 overflow-hidden border border-[#E7E5E4]`}
          style={{ backgroundColor: d.backgroundColor, color: d.primaryColor }}
        >
          <div className="flex items-center justify-between text-[11px]" style={{ color: d.secondaryColor }}>
            <span>{template.category}</span>
            <span>{template.sampleDate}</span>
          </div>
          <div className="grid grid-cols-12 gap-2 flex-1 min-h-0">
            <div className="col-span-7 overflow-hidden">
              <SafeImage src={template.previewImage} alt={template.name} />
            </div>
            <div className="col-span-5 flex flex-col justify-between bg-[#F2F0EE] p-3">
              <div className="w-8 h-px bg-[#8B6D52]" />
              <div className="text-base font-semibold leading-snug tracking-tight">
                {template.sampleHeadline}
              </div>
              <div className="text-[10px] text-[#7A7067]">
                {template.sampleLocation}
              </div>
            </div>
          </div>
        </div>
      );

    case 'monolith-dark':
      return (
        <div
          className={`w-full ${heightClass} relative overflow-hidden border border-[#292524]`}
          style={{ backgroundColor: '#1C1917', color: '#F5F5F4' }}
        >
          <div className="absolute inset-0">
            <SafeImage src={template.previewImage} alt={template.name} />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1C1917] via-[#1C1917]/55 to-[#1C1917]/20" />
          </div>
          <div className="relative h-full p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[11px] text-[#A6866A]">
              <span>{template.category}</span>
              <span>{template.sampleDate}</span>
            </div>
            <div>
              <div className="w-10 h-px bg-[#A6866A] mb-3" />
              <div className="text-2xl font-semibold tracking-tight text-[#FFFFFF]">
                {template.sampleHeadline}
              </div>
              <div className="text-xs text-[#D6D3D1] mt-1">
                {template.sampleLocation}
              </div>
            </div>
          </div>
        </div>
      );

    case 'heritage-border':
      return (
        <div
          className={`w-full ${heightClass} p-4 overflow-hidden border border-[#E7E5E4]`}
          style={{ backgroundColor: d.backgroundColor, color: d.primaryColor }}
        >
          <div className="w-full h-full border border-[#5C4B3E]/40 p-2">
            <div className="w-full h-full border border-[#5C4B3E]/20 p-4 flex flex-col justify-between text-center">
              <div className="text-[11px] font-medium text-[#5C4B3E]">
                {template.category}
              </div>
              <div className="h-[46%] overflow-hidden">
                <SafeImage src={template.previewImage} alt={template.name} />
              </div>
              <div>
                <div className="text-lg font-semibold tracking-tight">
                  {template.sampleHeadline}
                </div>
                <div className="text-[11px] text-[#7E6E61] mt-1">
                  {template.sampleDate} · {template.sampleLocation}
                </div>
              </div>
            </div>
          </div>
        </div>
      );

    case 'clean-line':
      return (
        <div
          className={`w-full ${heightClass} p-6 flex flex-col justify-between overflow-hidden border border-[#E7E5E4]`}
          style={{ backgroundColor: d.backgroundColor, color: d.primaryColor }}
        >
          <div className="flex items-center justify-between border-b border-[#E7E5E4] pb-3">
            <span className="text-xs font-medium text-[#1C1917]">
              {template.sampleHeadline}
            </span>
            <span className="text-[11px] text-[#7A7067]">{template.sampleDate}</span>
          </div>
          <div className="my-4 flex-1 min-h-0 overflow-hidden">
            <SafeImage src={template.previewImage} alt={template.name} />
          </div>
          <div className="flex items-center justify-between text-[11px] text-[#7A7067]">
            <span>{template.category}</span>
            <span>{template.sampleLocation}</span>
          </div>
        </div>
      );

    case 'modern-blocks':
      return (
        <div
          className={`w-full ${heightClass} grid grid-rows-12 overflow-hidden border border-[#E7E5E4]`}
          style={{ backgroundColor: d.backgroundColor, color: d.primaryColor }}
        >
          <div className="row-span-7 relative overflow-hidden">
            <SafeImage src={template.previewImage} alt={template.name} />
          </div>
          <div className="row-span-5 p-5 flex flex-col justify-between bg-[#FFFFFF]">
            <div className="flex items-center justify-between">
              <span className="text-lg font-bold tracking-tight">
                {template.sampleHeadline}
              </span>
              <span className="w-2.5 h-2.5 bg-[#B45F46]" />
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#736A63] border-t border-[#E7E5E4] pt-2">
              <span>{template.sampleDate}</span>
              <span className="truncate ml-2">{template.sampleLocation}</span>
            </div>
          </div>
        </div>
      );

    case 'minimal-card':
      return (
        <div
          className={`w-full ${heightClass} p-6 flex flex-col justify-between overflow-hidden border border-[#E7E5E4] bg-[#FFFFFF]`}
        >
          <div>
            <div className="text-[11px] font-medium text-[#8B6D52]">
              {template.category}
            </div>
            <div className="mt-2 text-2xl font-bold tracking-tight text-[#1C1917] leading-none">
              {template.sampleHeadline}
            </div>
          </div>
          <div className="h-[48%] overflow-hidden my-3">
            <SafeImage src={template.previewImage} alt={template.name} />
          </div>
          <div className="flex items-center justify-between text-[11px] font-medium text-[#5C4B3E]">
            <span>{template.sampleDate}</span>
            <span className="truncate ml-2">{template.sampleLocation}</span>
          </div>
        </div>
      );

    case 'terracotta-bands':
      return (
        <div
          className={`w-full ${heightClass} flex flex-col overflow-hidden border border-[#E7E5E4] bg-[#FFFFFF]`}
        >
          <div className="bg-[#B45F46] text-[#FFFFFF] px-5 py-4 flex items-center justify-between">
            <span className="text-sm font-bold tracking-tight">
              {template.sampleHeadline}
            </span>
            <span className="text-[11px] opacity-90">{template.category}</span>
          </div>
          <div className="flex-1 min-h-0 overflow-hidden">
            <SafeImage src={template.previewImage} alt={template.name} />
          </div>
          <div className="bg-[#F3EEEA] px-5 py-3 flex items-center justify-between text-[11px] font-medium text-[#262321]">
            <span>{template.sampleDate}</span>
            <span className="truncate ml-2">{template.sampleLocation}</span>
          </div>
        </div>
      );

    case 'stone-arch':
      return (
        <div
          className={`w-full ${heightClass} p-5 flex flex-col items-center justify-between bg-[#F5F5F4] border border-[#E7E5E4] text-center`}
        >
          <div className="w-full flex items-center justify-between text-[11px] text-[#8A7F75]">
            <span>{template.category}</span>
            <span>{template.sampleDate}</span>
          </div>
          <div className="w-36 h-44 rounded-t-full overflow-hidden border-2 border-[#FFFFFF] shadow-sm">
            <SafeImage src={template.previewImage} alt={template.name} />
          </div>
          <div>
            <div className="text-base font-semibold text-[#1C1917]">
              {template.sampleHeadline}
            </div>
            <div className="text-[11px] text-[#7A7067] mt-0.5">
              {template.sampleLocation}
            </div>
          </div>
        </div>
      );

    case 'column-grid':
      return (
        <div
          className={`w-full ${heightClass} grid grid-cols-12 overflow-hidden border border-[#E7E5E4] bg-[#FFFFFF]`}
        >
          <div className="col-span-7 relative overflow-hidden">
            <SafeImage src={template.previewImage} alt={template.name} />
          </div>
          <div className="col-span-5 p-4 flex flex-col justify-between bg-[#F4F4F3]">
            <div className="text-[11px] font-semibold text-[#5C4B3E]">
              {template.category}
            </div>
            <div>
              <div className="text-lg font-bold tracking-tight text-[#1C1917] leading-tight">
                {template.sampleHeadline}
              </div>
              <div className="mt-2 w-6 h-0.5 bg-[#1C1917]" />
            </div>
            <div className="text-[10px] text-[#7A7067] space-y-0.5">
              <div className="font-medium text-[#1C1917]">{template.sampleDate}</div>
              <div>{template.sampleLocation}</div>
            </div>
          </div>
        </div>
      );

    case 'classic-crest':
    default:
      return (
        <div
          className={`w-full ${heightClass} p-5 flex flex-col justify-between bg-[#F5F5F4] border border-[#E7E5E4]`}
        >
          <div className="border-b border-[#8B6D52]/30 pb-3 flex items-center justify-between">
            <span className="text-xs font-semibold text-[#8B6D52]">
              {template.category}
            </span>
            <span className="text-[11px] text-[#7A7067]">{template.sampleDate}</span>
          </div>
          <div className="my-3 flex-1 min-h-0 overflow-hidden border border-[#E7E5E4]">
            <SafeImage src={template.previewImage} alt={template.name} />
          </div>
          <div className="text-center">
            <div className="text-base font-semibold tracking-tight text-[#1C1917]">
              {template.sampleHeadline}
            </div>
            <div className="text-[11px] text-[#7A7067] mt-0.5">
              {template.sampleLocation}
            </div>
          </div>
        </div>
      );
  }
}
