import React from 'react';
import { X, Sparkles, Check, Lock, Zap, ShieldCheck, Film, Cpu, HardDrive } from 'lucide-react';

interface PremiumModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedQualityTitle?: string;
}

export const PremiumModal: React.FC<PremiumModalProps> = ({
  isOpen,
  onClose,
  selectedQualityTitle,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl rounded-2xl border border-white/20 bg-[#111A2D] p-6 sm:p-8 shadow-2xl text-white space-y-6">
        {/* Glow behind modal */}
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-48 w-72 rounded-full bg-gradient-to-r from-[#FF1744]/30 via-[#1769FF]/30 to-[#A855F7]/30 blur-3xl" />

        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-white/10">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FF1744]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>MEDIA X STUDIO PASS</span>
            </div>
            <h2 className="text-2xl font-black tracking-tight text-white">
              Upgrade to Premium
            </h2>
            <p className="text-xs text-slate-300">
              Unlock cinema-grade 720p HD, 1080p FHD, 2K, 4K UHD, 8K &amp; HDR transcoding.
            </p>
          </div>

          <button
            onClick={onClose}
            aria-label="Close dialog"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 transition-colors shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Selected quality locked callout */}
        {selectedQualityTitle && (
          <div className="flex items-center justify-between rounded-xl border border-[#FF1744]/30 bg-[#FF1744]/10 p-3.5 text-xs">
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-[#FF1744]" />
              <span>
                Locked Quality: <strong className="text-white font-mono">{selectedQualityTitle}</strong>
              </span>
            </div>
            <span className="text-[10px] uppercase font-bold text-[#FF1744] bg-[#FF1744]/20 px-2 py-0.5 rounded">
              Requires Pro Tier
            </span>
          </div>
        )}

        {/* Free vs Premium comparison matrix */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          {/* Free Tier */}
          <div className="rounded-xl border border-white/10 bg-[#070B16] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-400">FREE TIER</span>
              <span className="text-slate-500 font-mono">$0</span>
            </div>
            <div className="text-[11px] text-slate-400 leading-relaxed">
              Standard resolution web delivery for basic workflows.
            </div>
            <ul className="space-y-2 pt-2 border-t border-white/5 text-slate-400">
              <li className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 text-slate-500" />
                <span>144p, 240p, 360p &amp; 480p</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 text-slate-500" />
                <span>Standard Bitrate Audio</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 text-slate-500" />
                <span>Standard Encoding Queue</span>
              </li>
            </ul>
          </div>

          {/* Premium Tier */}
          <div className="rounded-xl border border-[#1769FF]/50 bg-[#16223b] p-4 space-y-3 ring-1 ring-[#1769FF]/30">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white flex items-center gap-1.5">
                <Zap className="h-3.5 w-3.5 text-[#1769FF]" />
                <span>PREMIUM</span>
              </span>
              <span className="text-[#1769FF] font-bold font-mono">$12/mo</span>
            </div>
            <div className="text-[11px] text-slate-300 leading-relaxed">
              Full uncompressed bitrates &amp; native master resolution.
            </div>
            <ul className="space-y-2 pt-2 border-t border-white/10 text-slate-200">
              <li className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span>720p, 1080p, 2K, 4K, 8K</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span>8K HDR10 / BT.2020 Support</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span>60fps &amp; 120fps Cinema High-FPS</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span>Dedicated GPU Worker Threads</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Transparent Prototype Notice (No fake payments) */}
        <div className="rounded-xl border border-white/10 bg-[#070B16] p-4 text-xs text-slate-400 space-y-1.5">
          <div className="font-semibold text-slate-200 flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#1769FF]" />
            <span>Prototype Mode &bull; No Billing Configured</span>
          </div>
          <p className="leading-relaxed">
            Payment processing is intentionally disabled in this preview build. All Free video resolutions (144p, 240p, 360p, 480p) are completely open with zero registration.
          </p>
        </div>

        {/* Action Button */}
        <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-white/10 bg-white/5 text-xs font-semibold text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
          >
            Continue with Free Tier
          </button>
          <button
            onClick={() => {
              alert('Thank you for your interest! In this frontend preview, payment gateways are disabled. You can test all Free video resolutions (144p to 480p) and explore the full suite.');
              onClose();
            }}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FF1744] via-[#1769FF] to-[#A855F7] px-6 py-2.5 text-xs font-bold text-white shadow-lg shadow-[#1769FF]/20 hover:brightness-110 active:scale-95 transition-all"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Join Pro Waitlist</span>
          </button>
        </div>
      </div>
    </div>
  );
};
