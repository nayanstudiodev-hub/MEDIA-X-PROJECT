import React, { useState } from 'react';
import { Lock, Sparkles, Check, Info, ShieldAlert, Zap, Film, Sliders, CheckCircle2 } from 'lucide-react';
import { VideoQualityOption, MediaFileInfo } from '../types';

interface VideoQualitySelectorProps {
  sourceMedia: MediaFileInfo;
  selectedQualityId: string;
  onSelectQuality: (quality: VideoQualityOption) => void;
  onOpenUpgradeModal: (qualityTitle?: string) => void;
  onUpdateSourcePreset?: (dimensions: { width: number; height: number }, fps: number, isHdr: boolean) => void;
}

export const ALL_VIDEO_QUALITIES: VideoQualityOption[] = [
  // FREE VIDEO QUALITIES
  {
    id: '144p',
    label: '144p',
    shortLabel: '144p',
    resolution: '256x144',
    width: 256,
    height: 144,
    tier: 'free',
    recommendedBitrate: '150 - 300 kbps',
    badge: 'Mobile Data Saver',
  },
  {
    id: '240p',
    label: '240p',
    shortLabel: '240p',
    resolution: '426x240',
    width: 426,
    height: 240,
    tier: 'free',
    recommendedBitrate: '400 - 600 kbps',
    badge: 'Ultra Compact',
  },
  {
    id: '360p',
    label: '360p',
    shortLabel: '360p',
    resolution: '640x360',
    width: 640,
    height: 360,
    tier: 'free',
    recommendedBitrate: '800 - 1200 kbps',
    badge: 'SD Standard',
  },
  {
    id: '480p',
    label: '480p',
    shortLabel: '480p',
    resolution: '854x480',
    width: 854,
    height: 480,
    tier: 'free',
    recommendedBitrate: '1.5 - 2.5 Mbps',
    badge: 'DVD Quality',
  },

  // PREMIUM VIDEO QUALITIES
  {
    id: '720p',
    label: '720p HD',
    shortLabel: '720p',
    resolution: '1280x720',
    width: 1280,
    height: 720,
    tier: 'premium',
    recommendedBitrate: '3 - 5 Mbps',
    badge: 'HD',
  },
  {
    id: '1080p',
    label: '1080p Full HD',
    shortLabel: '1080p',
    resolution: '1920x1080',
    width: 1920,
    height: 1080,
    tier: 'premium',
    recommendedBitrate: '8 - 12 Mbps',
    badge: 'Full HD',
  },
  {
    id: '1440p',
    label: '1440p 2K',
    shortLabel: '1440p',
    resolution: '2560x1440',
    width: 2560,
    height: 1440,
    tier: 'premium',
    recommendedBitrate: '15 - 25 Mbps',
    badge: '2K QHD',
  },
  {
    id: '2160p',
    label: '2160p 4K',
    shortLabel: '2160p',
    resolution: '3840x2160',
    width: 3840,
    height: 2160,
    tier: 'premium',
    recommendedBitrate: '35 - 50 Mbps',
    badge: '4K UHD',
  },
  {
    id: '4320p',
    label: '4320p 8K',
    shortLabel: '4320p',
    resolution: '7680x4320',
    width: 7680,
    height: 4320,
    tier: 'premium',
    recommendedBitrate: '80 - 120 Mbps',
    badge: '8K Ultra Master',
  },
  {
    id: '4320p_hdr',
    label: '4320p HDR',
    shortLabel: '4320p HDR',
    resolution: '7680x4320 HDR',
    width: 7680,
    height: 4320,
    tier: 'premium',
    isHdr: true,
    recommendedBitrate: '100 - 150 Mbps',
    badge: '8K HDR10 BT.2020',
  },
];

export const VideoQualitySelector: React.FC<VideoQualitySelectorProps> = ({
  sourceMedia,
  selectedQualityId,
  onSelectQuality,
  onOpenUpgradeModal,
  onUpdateSourcePreset,
}) => {
  // Source characteristics
  const sourceWidth = sourceMedia.dimensions?.width || 1920;
  const sourceHeight = sourceMedia.dimensions?.height || 1080;
  const sourceFps = sourceMedia.fps || 60;
  const sourceIsHdr = Boolean(sourceMedia.isHdr);

  // Filter resolutions that can genuinely be generated from the source
  // Rule: Height must be <= sourceHeight, and HDR requires source HDR support
  const availableQualities = ALL_VIDEO_QUALITIES.filter((q) => {
    // Cannot upscale beyond source height (avoids claiming fake 4K or 8K)
    if (q.height > sourceHeight) {
      return false;
    }
    // HDR is only available when the source & encoding pipeline support HDR
    if (q.isHdr && !sourceIsHdr) {
      return false;
    }
    return true;
  });

  // Separate into Free and Premium lists from the eligible pool
  const freeQualities = availableQualities.filter((q) => q.tier === 'free');
  const premiumQualities = availableQualities.filter((q) => q.tier === 'premium');

  // Also calculate higher tiers that were excluded due to source resolution limitation
  const excludedBySource = ALL_VIDEO_QUALITIES.filter((q) => {
    if (q.height > sourceHeight) return true;
    if (q.isHdr && !sourceIsHdr) return true;
    return false;
  });

  const handleQualityClick = (quality: VideoQualityOption) => {
    if (quality.tier === 'premium') {
      // Disabled for free users, trigger upgrade modal
      onOpenUpgradeModal(quality.label);
      return;
    }
    onSelectQuality(quality);
  };

  return (
    <div className="space-y-6 pt-6 border-t border-white/10">
      {/* Header with Title and Upgrade Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1769FF]/10 text-[#1769FF] border border-[#1769FF]/20">
            <Film className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-white tracking-tight">
                YouTube-Style Video Resolution &amp; Quality Selector
              </h3>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded">
                NATIVE DOWNSCALE ONLY
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Only authentic resolutions deliverable from your source container are listed. Upscaling beyond native source is disabled.
            </p>
          </div>
        </div>

        {/* Upgrade to Premium Button */}
        <button
          type="button"
          onClick={() => onOpenUpgradeModal()}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FF1744] via-[#1769FF] to-[#A855F7] px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-[#1769FF]/20 hover:brightness-110 active:scale-95 transition-all self-start sm:self-auto shrink-0"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>UPGRADE TO PREMIUM</span>
        </button>
      </div>

      {/* Source Video Detection Bar */}
      <div className="rounded-xl border border-white/10 bg-[#070B16] p-4 text-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-white/5">
          <div className="flex items-center gap-2">
            <Info className="h-4 w-4 text-[#1769FF]" />
            <span className="font-bold text-slate-200 uppercase tracking-wide text-[11px]">
              DETECTED SOURCE VIDEO CHARACTERISTICS
            </span>
          </div>
          <span className="text-slate-400 text-[11px]">
            Max Source Ceiling: <strong className="text-white font-mono">{sourceWidth} &times; {sourceHeight}</strong>
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <span className="text-slate-500 block text-[11px]">Source Resolution</span>
            <span className="font-mono text-white font-semibold block mt-0.5 tabular-nums">
              {sourceWidth} &times; {sourceHeight} ({sourceHeight}p)
            </span>
          </div>

          <div>
            <span className="text-slate-500 block text-[11px]">Frame Rate</span>
            <span className="font-mono text-white font-semibold block mt-0.5 tabular-nums">
              {sourceFps} FPS
            </span>
          </div>

          <div>
            <span className="text-slate-500 block text-[11px]">Color Space &amp; HDR</span>
            <span className={`font-semibold block mt-0.5 ${sourceIsHdr ? 'text-amber-400' : 'text-slate-300'}`}>
              {sourceIsHdr ? 'HDR10 (BT.2020 Wide Gamut)' : 'SDR (Standard Dynamic Range)'}
            </span>
          </div>

          <div>
            <span className="text-slate-500 block text-[11px]">Available Resolutions</span>
            <span className="font-mono text-emerald-400 font-semibold block mt-0.5">
              {availableQualities.length} of {ALL_VIDEO_QUALITIES.length} Available
            </span>
          </div>
        </div>

        {/* Quick Source Resolution Simulator Buttons for testing */}
        {onUpdateSourcePreset && (
          <div className="pt-2.5 border-t border-white/5 flex flex-wrap items-center gap-2">
            <span className="text-[11px] text-slate-400 font-medium">Test Source Preset:</span>
            {[
              { label: '8K HDR (7680x4320)', width: 7680, height: 4320, fps: 60, hdr: true },
              { label: '4K UHD (3840x2160)', width: 3840, height: 2160, fps: 60, hdr: false },
              { label: '1080p FHD (1920x1080)', width: 1920, height: 1080, fps: 60, hdr: false },
              { label: '720p HD (1280x720)', width: 1280, height: 720, fps: 30, hdr: false },
              { label: '480p SD (854x480)', width: 854, height: 480, fps: 30, hdr: false },
            ].map((preset, idx) => {
              const isActive = sourceWidth === preset.width && sourceHeight === preset.height && sourceIsHdr === preset.hdr;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onUpdateSourcePreset({ width: preset.width, height: preset.height }, preset.fps, preset.hdr)}
                  className={`text-[10px] px-2.5 py-1 rounded-md border transition-colors ${
                    isActive
                      ? 'border-[#1769FF] bg-[#1769FF]/20 text-white font-semibold'
                      : 'border-white/10 bg-white/5 text-slate-400 hover:text-white hover:border-white/20'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 1. FREE VIDEO QUALITIES SECTION */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-white uppercase tracking-wider">
              FREE VIDEO QUALITIES (UNRESTRICTED)
            </span>
            <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">
              FREE FOR ALL USERS
            </span>
          </div>
          <span className="text-xs text-slate-400">Click to Select</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {freeQualities.map((quality) => {
            const isSelected = selectedQualityId === quality.id;
            return (
              <button
                key={quality.id}
                type="button"
                onClick={() => handleQualityClick(quality)}
                className={`relative rounded-xl p-3.5 text-left border transition-all duration-200 group ${
                  isSelected
                    ? 'border-[#1769FF] bg-[#112347] ring-2 ring-[#1769FF]/40 text-white shadow-lg shadow-[#1769FF]/15'
                    : 'border-white/10 bg-[#070B16] text-slate-300 hover:border-white/20 hover:bg-[#0c1322]'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-base font-bold text-white tracking-tight">
                    {quality.label}
                  </span>
                  <span className="text-[10px] font-mono font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded">
                    FREE
                  </span>
                </div>

                <div className="text-xs font-mono text-slate-400 tabular-nums">
                  {quality.resolution}
                </div>

                <div className="mt-2 pt-2 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-400">
                  <span>{quality.recommendedBitrate}</span>
                  {isSelected && (
                    <span className="flex items-center gap-1 text-[#1769FF] font-semibold">
                      <Check className="h-3 w-3" />
                      Active
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. PREMIUM VIDEO QUALITIES SECTION */}
      <div className="space-y-3 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-[#FF1744]" />
              <span>PREMIUM VIDEO QUALITIES (HIGH-DEFINITION &amp; 4K/8K)</span>
            </span>
            <span className="text-[10px] font-bold text-[#FF1744] bg-[#FF1744]/10 border border-[#FF1744]/30 px-2 py-0.5 rounded">
              PRO STUDIO ONLY
            </span>
          </div>
          <span className="text-xs text-slate-400">Locked for Free Users &bull; Click to Upgrade</span>
        </div>

        {premiumQualities.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {premiumQualities.map((quality) => (
              <button
                key={quality.id}
                type="button"
                onClick={() => handleQualityClick(quality)}
                className="relative rounded-xl p-4 text-left border border-white/10 bg-[#070B16]/80 text-slate-300 hover:border-[#FF1744]/40 hover:bg-[#0c1322] transition-all duration-200 group cursor-pointer"
              >
                {/* Header of premium card */}
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-base font-bold text-white tracking-tight">
                      {quality.label}
                    </span>
                    {quality.isHdr && (
                      <span className="text-[9px] font-bold text-amber-300 bg-amber-500/20 border border-amber-500/40 px-1 py-0.5 rounded">
                        HDR10
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold text-white bg-gradient-to-r from-[#FF1744] to-[#1769FF] px-2 py-0.5 rounded shadow-sm">
                      PREMIUM
                    </span>
                    <div className="flex h-6 w-6 items-center justify-center rounded-md bg-[#FF1744]/15 text-[#FF1744]">
                      <Lock className="h-3 w-3" />
                    </div>
                  </div>
                </div>

                {/* Resolution & Bitrate */}
                <div className="text-xs font-mono text-slate-400 tabular-nums">
                  {quality.resolution}
                </div>

                <div className="mt-2 pt-2 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-400">
                  <span>{quality.recommendedBitrate}</span>
                  <span className="text-[#FF1744] font-medium group-hover:underline">
                    Unlock with Pro &rarr;
                  </span>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-white/5 bg-[#070B16] p-4 text-xs text-slate-400">
            No premium qualities available for this source resolution ({sourceHeight}p). Source must be 720p HD or above to generate HD/4K/8K streams.
          </div>
        )}
      </div>

      {/* 3. EXCLUDED RESOLUTIONS ADVISORY (Protects against fake 4K/8K) */}
      {excludedBySource.length > 0 && (
        <div className="rounded-xl border border-white/5 bg-[#070B16]/50 p-4 text-xs text-slate-400 flex items-start gap-3">
          <ShieldAlert className="h-4 w-4 text-[#1769FF] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-semibold text-slate-200">
              Source Integrity Protection ({excludedBySource.length} Higher Resolutions Hidden)
            </div>
            <p className="leading-relaxed">
              MEDIA X strictly prohibits fake upscaling. Higher resolutions ({excludedBySource.map((q) => q.label).join(', ')}) cannot be generated because they exceed your source file&apos;s physical resolution ({sourceWidth}&times;{sourceHeight}) or HDR color metadata.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
