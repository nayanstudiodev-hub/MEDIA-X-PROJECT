import React from 'react';
import { ArrowDown, Link2, Upload, Sparkles, ShieldCheck, Cpu } from 'lucide-react';

interface HeroProps {
  onScrollToConverter: () => void;
  onScrollToDirectLink: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  onScrollToConverter,
  onScrollToDirectLink,
}) => {
  return (
    <section id="hero" className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28">
      {/* Background ambient neon glow gradients */}
      <div className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-gradient-to-tr from-[#FF1744]/15 via-[#1769FF]/15 to-[#A855F7]/10 blur-[130px]" />
      <div className="pointer-events-none absolute top-1/3 -left-48 -z-10 h-[380px] w-[380px] rounded-full bg-[#1769FF]/10 blur-[100px]" />
      <div className="pointer-events-none absolute top-1/2 -right-48 -z-10 h-[380px] w-[380px] rounded-full bg-[#FF1744]/10 blur-[100px]" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Column: Typography & CTAs */}
          <div className="lg:col-span-7 space-y-6">
            {/* Kicker */}
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#FF1744]">
              <Sparkles className="h-4 w-4" />
              <span>YOUR MEDIA TOOLKIT</span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl md:text-6xl text-balance">
              Download &amp; Convert{' '}
              <span className="bg-gradient-to-r from-[#FF1744] via-[#1769FF] to-[#A855F7] bg-clip-text text-transparent">
                Media
              </span>
            </h1>

            {/* Subtitle */}
            <p className="max-w-2xl text-lg text-slate-300 sm:text-xl font-normal leading-relaxed">
              Convert your media files easily. A studio-grade transcoding workstation engineered for high-fidelity audio streams and cinematic 4K video encoding right in your browser.
            </p>

            {/* Action buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
              <button
                onClick={onScrollToConverter}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FF1744] to-[#1769FF] px-6 py-3.5 text-sm font-semibold text-white shadow-xl shadow-[#FF1744]/20 transition-all duration-200 hover:brightness-110 active:scale-[0.98]"
              >
                <Upload className="h-4 w-4" />
                <span>Upload Media Files</span>
              </button>

              <button
                onClick={onScrollToDirectLink}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#111A2D]/80 px-6 py-3.5 text-sm font-semibold text-slate-200 backdrop-blur-sm transition-all duration-200 hover:border-white/30 hover:bg-[#111A2D] hover:text-white active:scale-[0.98]"
              >
                <Link2 className="h-4 w-4 text-[#1769FF]" />
                <span>Direct Media Link</span>
              </button>
            </div>

            {/* Unboxed Metadata proof points */}
            <div className="pt-6 border-t border-white/10 flex flex-wrap items-center gap-y-2 gap-x-4 text-xs text-slate-400 font-medium">
              <div className="flex items-center gap-1.5">
                <Cpu className="h-4 w-4 text-[#1769FF]" />
                <span>Lossless Bitrate Engine</span>
              </div>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                <span>Direct Authorized Protocol</span>
              </div>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span>MP4, MP3, FLAC, MKV &amp; 30+ Formats</span>
            </div>
          </div>

          {/* Right Column: Hero Artwork */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              {/* Outer decorative glow frame */}
              <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-[#FF1744]/40 via-[#1769FF]/40 to-[#A855F7]/30 opacity-70 blur-xl" />

              <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-[#111A2D] shadow-2xl">
                <img
                  src="/src/assets/images/media_x_hero_artwork_1794302760406.jpg"
                  alt="MEDIA X Audio & Video Converter Holographic Dashboard"
                  referrerPolicy="no-referrer"
                  className="w-full object-cover aspect-video transition-transform duration-500 hover:scale-105"
                />

                {/* Scrim overlay with studio status indicator */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#070B16] via-transparent to-transparent opacity-80" />

                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-slate-300">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-white tracking-wide">AV MATRIX v2.4</span>
                    <span aria-hidden="true" className="text-slate-500">·</span>
                    <span className="text-slate-400">48kHz / 320kbps</span>
                  </div>
                  <span className="font-mono text-emerald-400 font-medium">STUDIO READY</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
