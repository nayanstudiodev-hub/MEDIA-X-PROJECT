/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { MediaLinkSection } from './components/MediaLinkSection';
import { UploadSection } from './components/UploadSection';
import { ConversionOptions } from './components/ConversionOptions';
import { ProcessingSection } from './components/ProcessingSection';
import { FeaturesSection } from './components/FeaturesSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { GuidesSection } from './components/GuidesSection';
import { AboutSection } from './components/AboutSection';
import { FaqSection } from './components/FaqSection';
import { ContactSection } from './components/ContactSection';
import { PrivacyModal } from './components/PrivacyModal';
import { PremiumModal } from './components/PremiumModal';
import { Footer } from './components/Footer';
import { MediaFileInfo, ConversionConfig } from './types';

export default function App() {
  const [privacyModalOpen, setPrivacyModalOpen] = useState(false);
  const [premiumModalOpen, setPremiumModalOpen] = useState(false);
  const [premiumQualityTitle, setPremiumQualityTitle] = useState<string | undefined>(undefined);

  // Active loaded media file (initialized with a realistic 4K video source so the new YouTube-style resolution selector is immediately active and testable)
  const [activeMedia, setActiveMedia] = useState<MediaFileInfo>({
    name: 'cyberpunk_neon_city_4k.mp4',
    size: 84500000, // 84.5 MB
    type: 'video/mp4',
    mediaType: 'video',
    duration: 184, // 3m 04s
    dimensions: { width: 3840, height: 2160 },
    fps: 60,
    isHdr: false,
    colorSpace: 'BT.709 (Standard Dynamic Range)',
  });

  // Current conversion configuration
  const [conversionConfig, setConversionConfig] = useState<ConversionConfig>({
    outputFormat: 'MP4',
    selectedQualityId: '480p',
    videoResolution: '480p',
    audioBitrate: '320kbps',
    audioSampleRate: '44100 Hz',
    audioChannels: 'Stereo (2.0)',
    videoFrameRate: '60 fps',
    videoCodec: 'H.264 (Universal)',
    videoCompressionPreset: 'balanced',
    normalizeAudio: true,
    removeAudioTrack: false,
    activeToolMode: 'video_conversion',
  });

  const handleNavigate = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleMediaLoaded = (media: MediaFileInfo) => {
    setActiveMedia(media);
    // Auto-adjust target output format recommendation based on input
    if (media.mediaType === 'audio') {
      setConversionConfig((prev) => ({
        ...prev,
        outputFormat: 'MP3',
        audioBitrate: '320kbps',
      }));
    } else {
      setConversionConfig((prev) => ({
        ...prev,
        outputFormat: 'MP4',
        selectedQualityId: '480p',
        videoResolution: '480p',
      }));
    }

    // Smooth scroll to conversion configuration
    setTimeout(() => {
      const configEl = document.getElementById('converter-config');
      if (configEl) {
        configEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 150);
  };

  const handleUpdateSourcePreset = (
    dimensions: { width: number; height: number },
    fps: number,
    isHdr: boolean
  ) => {
    setActiveMedia((prev) => ({
      ...prev,
      dimensions,
      fps,
      isHdr,
      colorSpace: isHdr ? 'BT.2020 (HDR10 Wide Gamut)' : 'BT.709 (Standard Dynamic Range)',
    }));
  };

  const handleResetFile = () => {
    const uploadEl = document.getElementById('upload');
    if (uploadEl) {
      uploadEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#070B16] text-white flex flex-col selection:bg-[#FF1744] selection:text-white">
      {/* Header */}
      <Header
        onNavigate={handleNavigate}
        onOpenPrivacy={() => setPrivacyModalOpen(true)}
      />

      <main className="flex-1">
        {/* Hero Section */}
        <Hero
          onScrollToConverter={() => handleNavigate('upload')}
          onScrollToDirectLink={() => handleNavigate('tools')}
        />

        {/* Media Link Section (Direct URLs only) */}
        <MediaLinkSection
          onDirectMediaLoaded={handleMediaLoaded}
        />

        {/* Upload Section (AUDIO & VIDEO cards) */}
        <UploadSection
          onFileLoaded={handleMediaLoaded}
          activeMediaType={activeMedia?.mediaType}
        />

        {/* Conversion Options (Format, Video Resolution, Audio Quality, File Info) */}
        {activeMedia && (
          <ConversionOptions
            mediaFile={activeMedia}
            config={conversionConfig}
            onConfigChange={setConversionConfig}
            onResetFile={handleResetFile}
            onOpenUpgradeModal={(title) => {
              setPremiumQualityTitle(title);
              setPremiumModalOpen(true);
            }}
            onUpdateSourcePreset={handleUpdateSourcePreset}
          />
        )}

        {/* Processing Section (Progress Bar, Status, Download Button) */}
        {activeMedia && (
          <ProcessingSection
            mediaFile={activeMedia}
            config={conversionConfig}
            onSetGeneratedAudioFile={(file) => {
              handleMediaLoaded({
                name: file.name,
                size: file.size,
                type: file.type,
                mediaType: 'audio',
                duration: 3,
                sampleRate: 44100,
                channels: 2,
                rawFile: file,
              });
            }}
            onSetGeneratedVideoFile={(file) => {
              handleMediaLoaded({
                name: file.name,
                size: file.size,
                type: file.type,
                mediaType: 'video',
                duration: 3,
                dimensions: { width: 640, height: 360 },
                fps: 30,
                videoCodec: 'VP8 / VP9',
                audioCodec: 'Opus Audio',
                containerFormat: 'WEBM',
                rawFile: file,
              });
            }}
          />
        )}

        {/* Features Section */}
        <FeaturesSection />

        {/* How It Works Section */}
        <HowItWorksSection />

        {/* Guides Section */}
        <GuidesSection />

        {/* About Section */}
        <AboutSection />

        {/* FAQ Section */}
        <FaqSection />

        {/* Contact Section */}
        <ContactSection />
      </main>

      {/* Footer */}
      <Footer
        onNavigate={handleNavigate}
        onOpenPrivacy={() => setPrivacyModalOpen(true)}
      />

      {/* Privacy Policy Modal */}
      <PrivacyModal
        isOpen={privacyModalOpen}
        onClose={() => setPrivacyModalOpen(false)}
      />

      {/* Premium Upgrade Modal */}
      <PremiumModal
        isOpen={premiumModalOpen}
        onClose={() => setPremiumModalOpen(false)}
        selectedQualityTitle={premiumQualityTitle}
      />
    </div>
  );
}
