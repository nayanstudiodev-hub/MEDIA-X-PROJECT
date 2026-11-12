import React from 'react';
import { ShieldCheck, Heart, ArrowUp } from 'lucide-react';

interface FooterProps {
  onNavigate: (sectionId: string) => void;
  onOpenPrivacy: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenPrivacy }) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-white/10 bg-[#070B16] text-slate-400 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-10 border-b border-white/10">
          {/* Logo & Vision */}
          <div className="space-y-3 max-w-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#111A2D] border border-white/10 text-white font-extrabold">
                M<span className="text-[#FF1744]">X</span>
              </div>
              <span className="text-xl font-bold tracking-tight text-white">
                MEDIA <span className="bg-gradient-to-r from-[#FF1744] via-[#1769FF] to-[#A855F7] bg-clip-text text-transparent">X</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Premium high-fidelity audio and video conversion platform. Engineered for studio-grade bitrates, 4K resolution, and zero-retention ephemeral security.
            </p>
          </div>

          {/* Quick Links */}
          <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-xs font-medium text-slate-300">
            <button onClick={() => onNavigate('hero')} className="hover:text-white transition-colors">
              Home
            </button>
            <button onClick={() => onNavigate('tools')} className="hover:text-white transition-colors">
              Tools
            </button>
            <button onClick={() => onNavigate('guides')} className="hover:text-white transition-colors">
              Guides
            </button>
            <button onClick={() => onNavigate('about')} className="hover:text-white transition-colors">
              About
            </button>
            <button onClick={() => onNavigate('faq')} className="hover:text-white transition-colors">
              FAQ
            </button>
            <button onClick={() => onNavigate('contact')} className="hover:text-white transition-colors">
              Contact
            </button>
            <button onClick={onOpenPrivacy} className="hover:text-white text-[#FF1744] transition-colors">
              Privacy Policy
            </button>
          </div>

          {/* Back to top */}
          <button
            onClick={scrollToTop}
            aria-label="Back to top"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#111A2D] text-slate-400 hover:text-white hover:border-white/20 transition-all self-end md:self-auto"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        </div>

        {/* Bottom Bar: Copyright & Compliance */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            &copy; {new Date().getFullYear()} MEDIA X Platform. All rights reserved. Built with precision dark SaaS aesthetics.
          </p>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span>Strict RFC Direct Protocol &bull; Zero Unauthorized Platform Ripping</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
