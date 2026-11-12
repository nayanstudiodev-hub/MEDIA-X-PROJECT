import React from 'react';
import { Shield, Sparkles, Terminal, Cpu, Lock, FastForward } from 'lucide-react';

export const AboutSection: React.FC = () => {
  return (
    <section id="about" className="py-16 sm:py-24 border-t border-white/10 bg-[#070B16]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#FF1744]">
              ABOUT MEDIA X
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl text-balance">
              The Next-Generation Audio &amp; Video Conversion Platform
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              MEDIA X was founded with a singular mission: replace bloated, ad-ridden web converters with a sleek, uncompromising, studio-grade media utility built for creators, engineers, and digital artists.
            </p>
            <p className="text-sm text-slate-400 leading-relaxed">
              Traditional online converters are plagued with invasive popups, data collection trackers, and arbitrarily downsampled 128kbps audio. MEDIA X flips this paradigm with high-fidelity 320kbps MP3s, pristine FLAC mastering, 4K video transcoding, and strict zero-retention privacy.
            </p>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#111A2D] text-[#FF1744] border border-white/10 shrink-0">
                  <Lock className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Zero Retention</h4>
                  <p className="text-xs text-slate-400 mt-0.5">Files never persist on remote databases.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#111A2D] text-[#1769FF] border border-white/10 shrink-0">
                  <Cpu className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Direct Streams</h4>
                  <p className="text-xs text-slate-400 mt-0.5">Compliant direct media protocols.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-white/10 bg-[#111A2D] p-6 sm:p-8 shadow-2xl relative overflow-hidden">
              <div className="pointer-events-none absolute -right-20 -bottom-20 h-48 w-48 rounded-full bg-[#1769FF]/10 blur-3xl" />

              <div className="flex items-center gap-3 pb-4 border-b border-white/10 mb-6">
                <Terminal className="h-5 w-5 text-[#FF1744]" />
                <span className="font-mono text-xs font-semibold text-white tracking-wider">MEDIA X ENGINE ARCHITECTURE</span>
              </div>

              <div className="space-y-4 font-mono text-xs">
                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <span className="text-slate-400">Audio Codec Engines:</span>
                  <span className="text-white font-medium">LAME MP3, libopus, FFmpeg AAC, FLAC</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <span className="text-slate-400">Video Matrix:</span>
                  <span className="text-white font-medium">x264, x265 (HEVC), libvpx-vp9, SVT-AV1</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <span className="text-slate-400">Audio Bitrate Limits:</span>
                  <span className="text-emerald-400 font-medium">320 kbps CBR / 24-bit 96kHz Lossless</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <span className="text-slate-400">Video Canvas Max:</span>
                  <span className="text-[#1769FF] font-medium">3840 &times; 2160 (4K UHD) @ 60 FPS</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-slate-400">Stream Security:</span>
                  <span className="text-[#A855F7] font-medium">In-Memory Ephemeral Sandbox</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
