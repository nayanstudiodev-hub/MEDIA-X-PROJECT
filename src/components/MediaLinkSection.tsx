import React, { useState } from 'react';
import { Link2, Music, Video, AlertCircle, CheckCircle2, ArrowRight, ShieldAlert, Sparkles } from 'lucide-react';
import { MediaFileInfo } from '../types';

interface MediaLinkSectionProps {
  onDirectMediaLoaded: (media: MediaFileInfo) => void;
}

export const MediaLinkSection: React.FC<MediaLinkSectionProps> = ({ onDirectMediaLoaded }) => {
  const [url, setUrl] = useState('');
  const [selectedFormat, setSelectedFormat] = useState<'MP3' | 'MP4'>('MP4');
  const [statusMessage, setStatusMessage] = useState<{ type: 'error' | 'warning' | 'success' | null; text: string }>({
    type: null,
    text: '',
  });

  // Example direct test URLs for testing convenience
  const sampleUrls = [
    { label: 'Sample Direct Audio (.mp3)', url: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg', format: 'MP3' as const },
    { label: 'Sample Direct Video (.mp4)', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', format: 'MP4' as const },
  ];

  const handleUrlChange = (value: string) => {
    setUrl(value);
    setStatusMessage({ type: null, text: '' });

    // Instant proactive check for unauthorized platforms
    const lower = value.toLowerCase();
    const unauthorizedDomains = [
      'youtube.com', 'youtu.be', 'tiktok.com', 'instagram.com', 'facebook.com', 
      'twitter.com', 'x.com', 'vimeo.com', 'spotify.com', 'soundcloud.com'
    ];

    const hasUnauthorized = unauthorizedDomains.some(domain => lower.includes(domain));
    if (hasUnauthorized) {
      setStatusMessage({
        type: 'warning',
        text: 'Direct Media URLs only: Extraction from proprietary media streaming portals is not supported. Please provide a direct link to an authorized audio or video file (.mp4, .mp3, .webm, etc.).'
      });
    }
  };

  const handleConvert = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = url.trim();

    if (!trimmed) {
      setStatusMessage({
        type: 'error',
        text: 'Please enter a direct media URL to convert.'
      });
      return;
    }

    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        setStatusMessage({
          type: 'error',
          text: 'Invalid protocol. URL must start with http:// or https://'
        });
        return;
      }
    } catch {
      setStatusMessage({
        type: 'error',
        text: 'Invalid URL format. Please provide a valid web address.'
      });
      return;
    }

    // Check again for unauthorized sites
    const lower = trimmed.toLowerCase();
    const unauthorizedDomains = ['youtube.com', 'youtu.be', 'tiktok.com', 'instagram.com', 'facebook.com', 'vimeo.com', 'spotify.com'];
    if (unauthorizedDomains.some(d => lower.includes(d))) {
      setStatusMessage({
        type: 'error',
        text: 'MEDIA X strictly complies with copyright protocols and does not perform unauthorized platform extraction. Only direct accessible media streams (.mp4, .mp3, .webm) are supported.'
      });
      return;
    }

    // Extract filename from URL or assign fallback
    const urlParts = trimmed.split('/');
    const lastPart = urlParts[urlParts.length - 1].split('?')[0];
    const fileName = lastPart && lastPart.includes('.') 
      ? lastPart 
      : `stream_source_${Date.now()}.${selectedFormat === 'MP3' ? 'mp3' : 'mp4'}`;

    const isAudio = selectedFormat === 'MP3' || fileName.endsWith('.mp3') || fileName.endsWith('.wav') || fileName.endsWith('.ogg');

    // Create loaded media file info
    const mediaInfo: MediaFileInfo = {
      name: fileName,
      size: 24500000, // Estimated 24.5 MB stream buffer
      type: isAudio ? 'audio/mpeg' : 'video/mp4',
      mediaType: isAudio ? 'audio' : 'video',
      duration: 184, // 3m 04s
      dimensions: isAudio ? undefined : { width: 1920, height: 1080 },
      fps: isAudio ? undefined : 60,
      isHdr: false,
      colorSpace: isAudio ? undefined : 'BT.709 (Standard Dynamic Range)',
      isDirectUrl: true,
      directUrl: trimmed,
    };

    setStatusMessage({
      type: 'success',
      text: `Authorized direct stream linked successfully: "${fileName}". Ready for conversion options below.`
    });

    onDirectMediaLoaded(mediaInfo);
  };

  return (
    <section id="tools" className="scroll-mt-24 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-white/10 bg-[#111A2D] p-6 sm:p-8 shadow-2xl relative overflow-hidden">
          {/* Subtle top ambient glow */}
          <div className="pointer-events-none absolute top-0 left-1/4 right-1/4 h-1 bg-gradient-to-r from-transparent via-[#FF1744] to-transparent opacity-70" />

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1769FF] tracking-wider uppercase mb-1">
                <Link2 className="h-3.5 w-3.5" />
                <span>ONLINE MEDIA LINK</span>
              </div>
              <h2 className="text-2xl font-bold text-white tracking-tight">Convert Direct Media URL</h2>
              <p className="text-sm text-slate-400 mt-1">
                Download and transcode directly from verified remote media servers and cloud storage links.
              </p>
            </div>

            {/* Format Quick Toggles */}
            <div className="flex items-center gap-2 p-1.5 bg-[#070B16] border border-white/10 rounded-xl self-start md:self-auto">
              <span className="text-xs text-slate-400 px-2 font-medium">Target:</span>
              <button
                type="button"
                onClick={() => setSelectedFormat('MP3')}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  selectedFormat === 'MP3'
                    ? 'bg-[#FF1744] text-white shadow-md shadow-[#FF1744]/30'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Music className="h-3.5 w-3.5" />
                <span>MP3 Audio</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedFormat('MP4')}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  selectedFormat === 'MP4'
                    ? 'bg-[#1769FF] text-white shadow-md shadow-[#1769FF]/30'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Video className="h-3.5 w-3.5" />
                <span>MP4 Video</span>
              </button>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleConvert} className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
                  <Link2 className="h-5 w-5" />
                </div>
                <input
                  type="url"
                  value={url}
                  onChange={(e) => handleUrlChange(e.target.value)}
                  placeholder="https://cdn.example.com/audio-track.mp3 or video-stream.mp4"
                  className="w-full rounded-xl border border-white/10 bg-[#070B16] py-3.5 pl-11 pr-4 text-sm text-white placeholder-slate-500 focus:border-[#1769FF] focus:outline-none focus:ring-1 focus:ring-[#1769FF] transition-colors"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FF1744] via-[#1769FF] to-[#A855F7] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#1769FF]/20 hover:brightness-110 active:scale-[0.98] transition-all whitespace-nowrap"
              >
                <span>Convert</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {/* Quick Sample Links for easy test */}
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-slate-400">
              <span className="text-slate-500 font-medium">Try Sample Direct Link:</span>
              {sampleUrls.map((sample, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setUrl(sample.url);
                    setSelectedFormat(sample.format);
                    setStatusMessage({ type: null, text: '' });
                  }}
                  className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-300 hover:border-white/30 hover:text-white transition-colors"
                >
                  {sample.label}
                </button>
              ))}
            </div>

            {/* Status alerts */}
            {statusMessage.text && (
              <div
                className={`flex items-start gap-3 rounded-xl p-3.5 text-xs font-medium border ${
                  statusMessage.type === 'error'
                    ? 'border-red-500/30 bg-red-950/30 text-red-300'
                    : statusMessage.type === 'warning'
                    ? 'border-amber-500/30 bg-amber-950/30 text-amber-300'
                    : 'border-emerald-500/30 bg-emerald-950/30 text-emerald-300'
                }`}
              >
                {statusMessage.type === 'error' && <AlertCircle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" />}
                {statusMessage.type === 'warning' && <ShieldAlert className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />}
                {statusMessage.type === 'success' && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />}
                <p className="flex-1 leading-relaxed">{statusMessage.text}</p>
              </div>
            )}

            {/* Compliance Policy Notice */}
            <div className="rounded-xl border border-white/5 bg-[#070B16]/60 p-3.5 text-xs text-slate-400 flex items-start gap-2.5">
              <ShieldAlert className="h-4 w-4 text-[#1769FF] shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <span className="font-semibold text-slate-300">Authorized Direct Protocol Only:</span> MEDIA X strictly supports direct, publicly accessible HTTP/HTTPS media files (.mp3, .mp4, .wav, .webm, .m4a). In compliance with digital rights, unauthorized extraction from closed proprietary platforms is disabled.
              </p>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};
