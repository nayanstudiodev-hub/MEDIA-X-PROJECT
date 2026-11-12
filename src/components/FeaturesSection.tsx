import React from 'react';
import { Cpu, Music, Video, ShieldCheck, Zap, Globe, Gauge, CheckCircle2 } from 'lucide-react';

export const FeaturesSection: React.FC = () => {
  const features = [
    {
      icon: <Music className="h-6 w-6 text-[#FF1744]" />,
      title: 'Studio-Grade Audio Mastering',
      description: 'Convert between MP3, FLAC, WAV, AAC, and OPUS with precise bitrate selection from 128kbps compact up to 320kbps and 24-bit studio fidelity.',
      highlight: 'Lossless 96kHz Sample Rates',
    },
    {
      icon: <Video className="h-6 w-6 text-[#1769FF]" />,
      title: 'Cinematic 4K Video Encoding',
      description: 'Transcode high-resolution footage into web-ready MP4, MKV, and WEBM using next-gen codecs like AV1, H.265 (HEVC), and standard H.264.',
      highlight: 'Hardware-Accelerated Streams',
    },
    {
      icon: <ShieldCheck className="h-6 w-6 text-emerald-400" />,
      title: 'Zero-Retention Privacy Pipeline',
      description: 'Your files are your property. Media buffers operate ephemerally with zero permanent storage, zero analytics harvesting, and zero ad profiling.',
      highlight: '100% Client-Centric Security',
    },
    {
      icon: <Zap className="h-6 w-6 text-[#A855F7]" />,
      title: 'Authorized Direct Stream Engine',
      description: 'Provide any authorized direct HTTP/HTTPS media URL for instantaneous remote fetching and transcoding without cumbersome local downloads.',
      highlight: 'RFC Standard Protocol',
    },
    {
      icon: <Gauge className="h-6 w-6 text-[#FF1744]" />,
      title: 'Audio Demuxing & Channel Splitting',
      description: 'Extract crystal-clear audio stems from complex video containers, downmix 5.1 surround to stereo, or normalize volume across speech and music.',
      highlight: 'Smart Bitrate Quantization',
    },
    {
      icon: <Globe className="h-6 w-6 text-[#1769FF]" />,
      title: 'Universal Device Profile Presets',
      description: 'Export media pre-configured with the exact moov-atom positioning and video codecs recommended for Apple QuickTime, Android, and Chromium.',
      highlight: 'Zero Transcode Stutters',
    },
  ];

  return (
    <section id="features" className="py-16 sm:py-24 border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#FF1744] mb-2">
            ENGINEERING CAPABILITIES
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Engineered for Media Precision
          </h2>
          <p className="mt-4 text-base text-slate-300">
            A comprehensive media conversion suite built with modern web technologies, uncompromising security standards, and high-performance encoding matrices.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feat, idx) => (
            <div
              key={idx}
              className="group relative rounded-2xl border border-white/10 bg-[#111A2D] p-7 transition-all duration-300 hover:border-white/20 hover:bg-[#152037] hover:-translate-y-1"
            >
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#070B16] border border-white/10 group-hover:scale-105 transition-transform">
                {feat.icon}
              </div>

              <h3 className="text-lg font-bold text-white tracking-tight mb-2">
                {feat.title}
              </h3>

              <p className="text-sm text-slate-400 leading-relaxed mb-4">
                {feat.description}
              </p>

              <div className="pt-4 border-t border-white/5 flex items-center gap-2 text-xs font-medium text-slate-300">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#1769FF]" />
                <span>{feat.highlight}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
