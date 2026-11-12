import React, { useState } from 'react';
import { Menu, X, ArrowUpRight, Zap } from 'lucide-react';

interface HeaderProps {
  onNavigate: (sectionId: string) => void;
  onOpenPrivacy: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onNavigate, onOpenPrivacy }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: 'Home', id: 'hero' },
    { label: 'Tools', id: 'tools' },
    { label: 'Guides', id: 'guides' },
    { label: 'About', id: 'about' },
    { label: 'FAQ', id: 'faq' },
    { label: 'Contact', id: 'contact' },
  ];

  const handleLinkClick = (id: string) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-[#070B16]/90 backdrop-blur-md transition-all">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Mark */}
        <button
          onClick={() => handleLinkClick('hero')}
          className="group flex items-center gap-3 text-left focus:outline-none shrink-0"
        >
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-[#111A2D] border border-white/10 transition-transform duration-300 group-hover:scale-105 group-hover:border-[#FF1744]/40">
            <span className="text-xl font-extrabold tracking-tighter text-white">
              M<span className="text-[#FF1744]">X</span>
            </span>
            <div className="absolute -inset-0.5 rounded-xl bg-gradient-to-r from-[#FF1744] to-[#1769FF] opacity-0 blur-sm transition-opacity duration-300 group-hover:opacity-30" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white whitespace-nowrap">
            MEDIA <span className="bg-gradient-to-r from-[#FF1744] via-[#1769FF] to-[#A855F7] bg-clip-text text-transparent">X</span>
          </span>
        </button>

        {/* Zone 2: Navigation Links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => handleLinkClick(link.id)}
              className="transition-colors hover:text-white hover:underline hover:underline-offset-8 decoration-[#FF1744] whitespace-nowrap shrink-0"
            >
              {link.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Primary Action & Mobile Menu Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => handleLinkClick('tools')}
            className="hidden sm:inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#FF1744] to-[#1769FF] px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-[#FF1744]/15 transition-all duration-200 hover:brightness-110 active:scale-95 whitespace-nowrap shrink-0"
          >
            <Zap className="h-3.5 w-3.5" />
            <span>Launch Studio</span>
          </button>

          {/* Mobile hamburger button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle mobile menu"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-[#111A2D] text-slate-300 transition-colors hover:bg-white/5 hover:text-white md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="border-b border-white/10 bg-[#070B16] px-4 pt-3 pb-6 md:hidden animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex flex-col space-y-3">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => handleLinkClick(link.id)}
                className="flex items-center justify-between rounded-lg px-3 py-2 text-left text-base font-medium text-slate-300 hover:bg-[#111A2D] hover:text-white"
              >
                <span>{link.label}</span>
                <ArrowUpRight className="h-4 w-4 text-slate-500" />
              </button>
            ))}
            <div className="pt-2">
              <button
                onClick={() => handleLinkClick('tools')}
                className="w-full flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#FF1744] to-[#1769FF] py-3 text-sm font-semibold text-white"
              >
                <Zap className="h-4 w-4" />
                <span>Launch Media Studio</span>
              </button>
            </div>
            <div className="pt-1 text-center text-xs text-slate-500">
              <button onClick={() => { onOpenPrivacy(); setMobileMenuOpen(false); }} className="hover:underline">
                Privacy Policy & Compliance
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
