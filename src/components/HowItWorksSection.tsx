import React from 'react';
import { UploadCloud, SlidersHorizontal, Cpu, DownloadCloud, ArrowRight } from 'lucide-react';

export const HowItWorksSection: React.FC = () => {
  const steps = [
    {
      num: '01',
      title: 'Select or Link Media',
      description: 'Upload audio or video files directly from your workstation (up to 4GB) or provide an authorized direct HTTP/HTTPS media stream URL.',
      icon: <UploadCloud className="h-6 w-6 text-[#FF1744]" />,
    },
    {
      num: '02',
      title: 'Configure Output & Bitrates',
      description: 'Customize target containers (MP3, MP4, FLAC, MKV, etc.), select sample rates up to 96kHz, and configure 4K video resolution options.',
      icon: <SlidersHorizontal className="h-6 w-6 text-[#1769FF]" />,
    },
    {
      num: '03',
      title: 'Process Elementary Streams',
      description: 'The transcoding engine analyzes codec headers, re-encodes quantization matrices, and packages streams into web-optimized containers.',
      icon: <Cpu className="h-6 w-6 text-[#A855F7]" />,
    },
    {
      num: '04',
      title: 'Instant Verified Download',
      description: 'Download your finalized production file immediately. All temporary buffers are cleared with zero data retention on servers.',
      icon: <DownloadCloud className="h-6 w-6 text-emerald-400" />,
    },
  ];

  return (
    <section id="how-it-works" className="py-16 sm:py-24 border-t border-white/10 bg-[#070B16]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#1769FF] mb-2">
            STEP-BY-STEP WORKFLOW
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            How MEDIA X Works
          </h2>
          <p className="mt-4 text-base text-slate-300">
            A streamlined 4-step pipeline engineered for rapid transcoding, minimal latency, and studio fidelity.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, idx) => (
            <div
              key={idx}
              className="relative rounded-2xl border border-white/10 bg-[#111A2D] p-6 transition-all duration-300 hover:border-white/20"
            >
              {/* Step number badge */}
              <div className="flex items-center justify-between mb-5">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#070B16] border border-white/10">
                  {step.icon}
                </div>
                <span className="font-mono text-2xl font-black text-slate-600">
                  {step.num}
                </span>
              </div>

              <h3 className="text-lg font-bold text-white mb-2 tracking-tight">
                {step.title}
              </h3>

              <p className="text-xs text-slate-400 leading-relaxed">
                {step.description}
              </p>

              {idx < steps.length - 1 && (
                <div className="hidden lg:block absolute -right-3 top-1/2 -translate-y-1/2 z-10">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#111A2D] border border-white/20 text-slate-400">
                    <ArrowRight className="h-3 w-3" />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
