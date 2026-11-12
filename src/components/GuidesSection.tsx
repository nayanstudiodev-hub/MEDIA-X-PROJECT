import React, { useState } from 'react';
import { BookOpen, HelpCircle, Check, ArrowRight, Music, Film, Link2, Smartphone } from 'lucide-react';

export const GuidesSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'audio' | 'video' | 'direct' | 'mobile'>('audio');

  return (
    <section id="guides" className="py-16 sm:py-24 border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#A855F7] mb-2">
            PRACTICAL KNOWLEDGE BASE
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Transcoding &amp; Codec Guides
          </h2>
          <p className="mt-4 text-base text-slate-300">
            Expert recommendations on choosing bitrates, container formats, and encoding profiles for your target media workflow.
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
          <button
            onClick={() => setActiveTab('audio')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'audio'
                ? 'bg-[#FF1744] text-white shadow-lg shadow-[#FF1744]/25'
                : 'bg-[#111A2D] text-slate-300 border border-white/10 hover:border-white/20 hover:text-white'
            }`}
          >
            <Music className="h-4 w-4" />
            <span>Audio Bitrate Guide</span>
          </button>

          <button
            onClick={() => setActiveTab('video')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'video'
                ? 'bg-[#1769FF] text-white shadow-lg shadow-[#1769FF]/25'
                : 'bg-[#111A2D] text-slate-300 border border-white/10 hover:border-white/20 hover:text-white'
            }`}
          >
            <Film className="h-4 w-4" />
            <span>Video Codecs (H.264 vs HEVC vs AV1)</span>
          </button>

          <button
            onClick={() => setActiveTab('direct')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'direct'
                ? 'bg-[#A855F7] text-white shadow-lg shadow-[#A855F7]/25'
                : 'bg-[#111A2D] text-slate-300 border border-white/10 hover:border-white/20 hover:text-white'
            }`}
          >
            <Link2 className="h-4 w-4" />
            <span>Direct Media Stream Protocol</span>
          </button>

          <button
            onClick={() => setActiveTab('mobile')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'mobile'
                ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/25'
                : 'bg-[#111A2D] text-slate-300 border border-white/10 hover:border-white/20 hover:text-white'
            }`}
          >
            <Smartphone className="h-4 w-4" />
            <span>Mobile Device Optimization</span>
          </button>
        </div>

        {/* Tab Content Panels */}
        <div className="rounded-2xl border border-white/10 bg-[#111A2D] p-6 sm:p-8 shadow-xl">
          {activeTab === 'audio' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-4">
                <h3 className="text-xl font-bold text-white">Audio Bitrate &amp; Format Decision Matrix</h3>
                <span className="text-xs text-[#FF1744] font-medium">MP3 vs AAC vs FLAC</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
                <div className="rounded-xl bg-[#070B16] border border-white/5 p-4 space-y-2">
                  <div className="font-mono text-sm font-bold text-white">128 kbps (MP3)</div>
                  <div className="text-slate-400">Best for podcasts, audiobooks, and bandwidth-limited mobile web streams.</div>
                  <div className="pt-2 text-slate-500 border-t border-white/5">Typical size: ~1MB / minute</div>
                </div>

                <div className="rounded-xl bg-[#070B16] border border-white/5 p-4 space-y-2">
                  <div className="font-mono text-sm font-bold text-[#1769FF]">256 kbps (AAC/MP3)</div>
                  <div className="text-slate-400">Apple Music standard. Imperceptible difference from original studio master for 95% of listeners.</div>
                  <div className="pt-2 text-slate-500 border-t border-white/5">Typical size: ~1.9MB / minute</div>
                </div>

                <div className="rounded-xl bg-[#070B16] border border-[#FF1744]/30 p-4 space-y-2 ring-1 ring-[#FF1744]/20">
                  <div className="font-mono text-sm font-bold text-[#FF1744]">320 kbps (Studio MP3)</div>
                  <div className="text-slate-400">Maximum possible CBR bitrate for MP3 container. Recommended for DJs, mixing reference, and high-end audio setups.</div>
                  <div className="pt-2 text-slate-500 border-t border-white/5">Typical size: ~2.4MB / minute</div>
                </div>

                <div className="rounded-xl bg-[#070B16] border border-white/5 p-4 space-y-2">
                  <div className="font-mono text-sm font-bold text-emerald-400">FLAC / WAV (Lossless)</div>
                  <div className="text-slate-400">Zero compression artifacts. Full 24-bit 96kHz spectrum preserved for archival and audio post-production.</div>
                  <div className="pt-2 text-slate-500 border-t border-white/5">Typical size: ~10MB+ / minute</div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'video' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-4">
                <h3 className="text-xl font-bold text-white">Video Codec Comparison: H.264 vs HEVC vs AV1</h3>
                <span className="text-xs text-[#1769FF] font-medium">Efficiency &amp; Browser Compatibility</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
                <div className="rounded-xl bg-[#070B16] border border-white/5 p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-bold text-white">H.264 (AVC)</span>
                    <span className="text-emerald-400 font-semibold">99.8% Hardware Support</span>
                  </div>
                  <p className="text-slate-400 leading-relaxed">
                    The undisputed universal standard. Plays on every smartphone, television, game console, and web browser dating back to 2008 without requiring specialized decoding chips.
                  </p>
                  <div className="pt-2 text-slate-500 border-t border-white/5">
                    <strong>Ideal for:</strong> Universal web delivery and maximum social compatibility.
                  </div>
                </div>

                <div className="rounded-xl bg-[#070B16] border border-white/5 p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-bold text-[#1769FF]">H.265 (HEVC)</span>
                    <span className="text-[#1769FF] font-semibold">~50% Higher Efficiency</span>
                  </div>
                  <p className="text-slate-400 leading-relaxed">
                    Cuts file size by roughly half compared to H.264 at identical perceptual quality. Standard for 4K UHD and HDR color spaces on Apple and modern Android ecosystems.
                  </p>
                  <div className="pt-2 text-slate-500 border-t border-white/5">
                    <strong>Ideal for:</strong> 4K master storage and native iOS/macOS applications.
                  </div>
                </div>

                <div className="rounded-xl bg-[#070B16] border border-[#A855F7]/30 p-5 space-y-3 ring-1 ring-[#A855F7]/20">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-bold text-[#A855F7]">AV1 (Next-Gen Open)</span>
                    <span className="text-[#A855F7] font-semibold">Royalty-Free Open Standard</span>
                  </div>
                  <p className="text-slate-400 leading-relaxed">
                    The future of streaming video. Outperforms both H.264 and HEVC, delivering stunning 4K and 8K video at ultra-low bitrates. Supported natively in Chrome, Edge, and Firefox.
                  </p>
                  <div className="pt-2 text-slate-500 border-t border-white/5">
                    <strong>Ideal for:</strong> Cutting-edge high efficiency web distribution.
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'direct' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-4">
                <h3 className="text-xl font-bold text-white">Direct Media Stream Protocol &amp; Legal Compliance</h3>
                <span className="text-xs text-[#A855F7] font-medium">Authorized URLs Only</span>
              </div>

              <div className="space-y-4 text-xs text-slate-300 leading-relaxed">
                <p>
                  MEDIA X utilizes verified direct HTTP/HTTPS streaming connections. To convert remote files, input direct URIs pointing to raw media containers.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="rounded-xl bg-[#070B16] border border-emerald-500/30 p-4">
                    <span className="font-bold text-emerald-400 block mb-2">&#10003; Supported Direct Links</span>
                    <ul className="space-y-1.5 text-slate-400">
                      <li>&bull; Direct file URLs ending in .mp4, .mp3, .wav, .webm, .m4a</li>
                      <li>&bull; Cloud storage raw download links (S3, Google Cloud Storage, Dropbox direct)</li>
                      <li>&bull; Public podcast RSS enclosure audio links</li>
                      <li>&bull; Open-access audio/video CDN streams</li>
                    </ul>
                  </div>

                  <div className="rounded-xl bg-[#070B16] border border-red-500/30 p-4">
                    <span className="font-bold text-red-400 block mb-2">&#10007; Prohibited &amp; Unsupported</span>
                    <ul className="space-y-1.5 text-slate-400">
                      <li>&bull; Proprietary social video portals (YouTube, TikTok, Instagram Reels)</li>
                      <li>&bull; DRM-encrypted streaming services (Spotify, Netflix, Apple TV)</li>
                      <li>&bull; Private authenticated web pages requiring login sessions</li>
                      <li>&bull; URLs violating digital copyright or distribution rights</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'mobile' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-4">
                <h3 className="text-xl font-bold text-white">Mobile Device Compatibility Presets</h3>
                <span className="text-xs text-emerald-400 font-medium">iOS &amp; Android Ready</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
                <div className="rounded-xl bg-[#070B16] border border-white/5 p-5 space-y-3">
                  <span className="font-bold text-white text-sm block">Apple iPhone &amp; iPad (iOS)</span>
                  <p className="text-slate-400 leading-relaxed">
                    For guaranteed playback in Apple Safari, Photos, and Messages, always choose <strong>MP4 container</strong> with <strong>H.264 or HEVC video</strong> and <strong>AAC audio (Stereo 48kHz)</strong>. Ensure faststart moov-atom flags are set.
                  </p>
                </div>

                <div className="rounded-xl bg-[#070B16] border border-white/5 p-5 space-y-3">
                  <span className="font-bold text-white text-sm block">Google Android &amp; Chrome</span>
                  <p className="text-slate-400 leading-relaxed">
                    Android handles both <strong>MP4 (H.264/HEVC)</strong> and <strong>WEBM (VP9/AV1)</strong> natively. For audio, MP3 and OPUS achieve the lowest latency and best battery life on mobile chipsets.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
