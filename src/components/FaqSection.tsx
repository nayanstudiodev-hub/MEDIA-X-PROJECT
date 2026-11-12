import React, { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';

export const FaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: 'What audio and video formats does MEDIA X support?',
      a: 'MEDIA X supports all industry-standard containers and elementary stream codecs. For audio: MP3, WAV, FLAC, AAC, OGG, M4A, OPUS, and AIFF. For video: MP4, MKV, WEBM, MOV, AVI, and animated GIF. We support resolutions up to 4K UHD and audio bitrates up to 320 kbps (plus 24-bit 96kHz lossless masters).',
    },
    {
      q: 'Why does MEDIA X only support authorized direct media URLs?',
      a: 'In strict compliance with international copyright treaties and web standards, MEDIA X processes direct HTTP/HTTPS media stream endpoints (such as public podcast RSS audio files, cloud storage files, and authorized media CDN links). We do not perform unauthorized scraping or DRM circumvention on closed proprietary platforms.',
    },
    {
      q: 'Can I extract audio from a video file (e.g. MP4 to MP3 320kbps)?',
      a: 'Yes. Simply drop or select your video file (MP4, MOV, MKV, etc.) into the converter, and in the Target Output Format section, select MP3 or any desired audio container. The engine will automatically demux the video container and transcode the soundtrack to your chosen audio quality (up to 320 kbps Studio quality).',
    },
    {
      q: 'What are the file size limits for uploading?',
      a: 'MEDIA X accommodates up to 2 GB for audio files and up to 4 GB for video files. Preprocessing occurs client-side in your modern browser, ensuring seamless buffering and rapid packaging.',
    },
    {
      q: 'Are my uploaded files or converted media saved on your servers?',
      a: 'No. MEDIA X is architected with a strict Zero-Retention Privacy Policy. Files are processed ephemerally within memory-safe execution sandboxes. We never index, log, store, or sell user media or conversion histories.',
    },
    {
      q: 'What is the difference between 128 kbps and 320 kbps MP3?',
      a: '128 kbps is a lightweight bitrate commonly used for spoken podcasts to conserve bandwidth. 320 kbps is the absolute maximum perceptual quality achievable within the MP3 format, preserving crisp high frequencies (18kHz–20kHz), stereo separation, and punchy dynamics without audible compression noise.',
    },
  ];

  return (
    <section id="faq" className="py-16 sm:py-24 border-t border-white/10">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#1769FF] mb-2">
            FREQUENTLY ASKED QUESTIONS
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Everything You Need to Know
          </h2>
          <p className="mt-3 text-base text-slate-300">
            Answers to common questions about codecs, direct media protocol, and privacy.
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-white/10 bg-[#111A2D] transition-colors overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between p-5 text-left font-bold text-white transition-colors hover:text-[#1769FF]"
                >
                  <span className="text-sm sm:text-base pr-4">{faq.q}</span>
                  <ChevronDown
                    className={`h-5 w-5 text-slate-400 transition-transform duration-200 shrink-0 ${
                      isOpen ? 'rotate-180 text-[#1769FF]' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-white/5 animate-in fade-in duration-200">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
