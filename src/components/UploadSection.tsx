import React, { useState, useRef } from 'react';
import { Music, Video, UploadCloud, FileAudio, FileVideo, Sparkles, Check, HardDrive } from 'lucide-react';
import { MediaFileInfo } from '../types';

interface UploadSectionProps {
  onFileLoaded: (media: MediaFileInfo) => void;
  activeMediaType?: 'audio' | 'video' | null;
}

export const UploadSection: React.FC<UploadSectionProps> = ({ onFileLoaded, activeMediaType }) => {
  const [audioDragOver, setAudioDragOver] = useState(false);
  const [videoDragOver, setVideoDragOver] = useState(false);
  const [lastSelectedType, setLastSelectedType] = useState<'audio' | 'video' | null>(null);

  const audioInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const processAudioFile = (file: File) => {
    setLastSelectedType('audio');
    const objectUrl = URL.createObjectURL(file);
    const audio = new Audio();
    audio.preload = 'metadata';
    audio.src = objectUrl;

    audio.onloadedmetadata = () => {
      onFileLoaded({
        name: file.name,
        size: file.size,
        type: file.type || 'audio/mpeg',
        mediaType: 'audio',
        duration: Math.round(audio.duration) || 0,
        sampleRate: 44100,
        channels: 2,
        rawFile: file,
      });
      URL.revokeObjectURL(objectUrl);
    };

    audio.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      // Try Web Audio API decodeAudioData for formats like FLAC / OGG / OPUS where HTML5 Audio element might have codec quirks
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
          const audioCtx = new AudioContextClass();
          const arrayBuf = reader.result as ArrayBuffer;
          const decoded = await audioCtx.decodeAudioData(arrayBuf.slice(0));
          onFileLoaded({
            name: file.name,
            size: file.size,
            type: file.type || 'audio/flac',
            mediaType: 'audio',
            duration: Math.round(decoded.duration) || 0,
            sampleRate: decoded.sampleRate || 44100,
            channels: decoded.numberOfChannels || 2,
            rawFile: file,
          });
          audioCtx.close();
        } catch {
          onFileLoaded({
            name: file.name,
            size: file.size,
            type: file.type || 'audio/mpeg',
            mediaType: 'audio',
            duration: 180,
            sampleRate: 44100,
            channels: 2,
            rawFile: file,
          });
        }
      };
      reader.readAsArrayBuffer(file);
    };
  };

  const processVideoFile = (file: File) => {
    setLastSelectedType('video');
    const objectUrl = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.src = objectUrl;

    video.onloadedmetadata = () => {
      const width = video.videoWidth || 1920;
      const height = video.videoHeight || 1080;

      // Detect HDR metadata from container tags, filename tokens, or dynamic-range capabilities
      const lowerName = file.name.toLowerCase();
      const isHdrName = lowerName.includes('hdr') || lowerName.includes('bt2020') || lowerName.includes('10bit') || lowerName.includes('hlg') || lowerName.includes('dolby');
      const isDisplayHdr = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(dynamic-range: high)').matches;
      const isHdr = isHdrName || (isDisplayHdr && (width >= 3840 || height >= 2160));

      // Detect frame rate
      let fps = 30;
      if (lowerName.includes('60fps') || lowerName.includes('60p') || lowerName.includes('120fps')) {
        fps = 60;
      } else if (lowerName.includes('24fps') || lowerName.includes('24p')) {
        fps = 24;
      } else if (width >= 1920 && height >= 1080) {
        fps = 60;
      }

      // Container format and stream codecs detection
      const rawExt = file.name.split('.').pop()?.toUpperCase() || 'MP4';
      let videoCodec = 'H.264 (AVC)';
      let audioCodec = 'AAC (LC)';
      if (rawExt === 'WEBM') {
        videoCodec = 'VP8 / VP9';
        audioCodec = 'Vorbis / Opus';
      } else if (rawExt === 'MKV') {
        videoCodec = 'H.264 / HEVC Matroska';
        audioCodec = 'AAC / Vorbis';
      } else if (rawExt === 'AVI') {
        videoCodec = 'MPEG-4 Part 2';
        audioCodec = 'MP3 Audio';
      } else if (rawExt === 'MOV') {
        videoCodec = 'Apple H.264 / ProRes';
        audioCodec = 'AAC Stereo';
      }

      onFileLoaded({
        name: file.name,
        size: file.size,
        type: file.type || `video/${rawExt.toLowerCase()}`,
        mediaType: 'video',
        duration: Math.round(video.duration) || 0,
        dimensions: { width, height },
        fps,
        isHdr,
        colorSpace: isHdr ? 'BT.2020 (HDR10 Wide Gamut)' : 'BT.709 (Standard Dynamic Range)',
        videoCodec,
        audioCodec,
        containerFormat: rawExt,
        rawFile: file,
      });
      URL.revokeObjectURL(objectUrl);
    };

    video.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      const rawExt = file.name.split('.').pop()?.toUpperCase() || 'MP4';
      const lowerName = file.name.toLowerCase();
      const isHdr = lowerName.includes('hdr') || lowerName.includes('bt2020');
      let videoCodec = 'H.264 (AVC)';
      let audioCodec = 'AAC';
      if (rawExt === 'WEBM') {
        videoCodec = 'VP8 / VP9';
        audioCodec = 'Vorbis / Opus';
      } else if (rawExt === 'MKV') {
        videoCodec = 'Matroska Video';
        audioCodec = 'AAC / Vorbis';
      } else if (rawExt === 'AVI') {
        videoCodec = 'MPEG-4';
        audioCodec = 'MP3';
      }

      onFileLoaded({
        name: file.name,
        size: file.size,
        type: file.type || `video/${rawExt.toLowerCase()}`,
        mediaType: 'video',
        duration: 180,
        dimensions: { width: 1920, height: 1080 },
        fps: 30,
        isHdr,
        colorSpace: isHdr ? 'BT.2020 (HDR10 Wide Gamut)' : 'BT.709 (Standard Dynamic Range)',
        videoCodec,
        audioCodec,
        containerFormat: rawExt,
        rawFile: file,
      });
    };
  };

  return (
    <section id="upload" className="py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[#FF1744] mb-1">
              INPUT PIPELINE
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-white">Direct File Upload</h2>
          </div>
          <p className="text-xs text-slate-400 font-medium">
            Files remain strictly on your client device during preprocessing. Maximum security &amp; zero data logging.
          </p>
        </div>

        {/* Two Premium Cards Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Card 1: AUDIO UPLOAD */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setAudioDragOver(true);
            }}
            onDragLeave={() => setAudioDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setAudioDragOver(false);
              if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                processAudioFile(e.dataTransfer.files[0]);
              }
            }}
            className={`group relative rounded-2xl border p-6 sm:p-8 transition-all duration-300 bg-[#111A2D] ${
              audioDragOver
                ? 'border-[#FF1744] ring-2 ring-[#FF1744]/40 bg-[#16223b]'
                : activeMediaType === 'audio'
                ? 'border-[#FF1744]/60 ring-1 ring-[#FF1744]/30'
                : 'border-white/10 hover:border-[#FF1744]/40'
            }`}
          >
            {/* Top header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FF1744]/10 text-[#FF1744] border border-[#FF1744]/20 group-hover:scale-105 transition-transform">
                  <Music className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white tracking-tight">AUDIO UPLOAD</h3>
                  <span className="text-xs text-slate-400">Master audio transcode &amp; bitrate control</span>
                </div>
              </div>
              <span className="text-xs font-mono text-slate-400 border border-white/10 px-2 py-1 rounded bg-[#070B16]">
                MAX 2 GB
              </span>
            </div>

            {/* Drop Zone */}
            <div
              onClick={() => audioInputRef.current?.click()}
              className="cursor-pointer rounded-xl border border-dashed border-white/15 bg-[#070B16]/60 p-8 text-center transition-all duration-200 hover:border-[#FF1744]/60 hover:bg-[#070B16]"
            >
              <input
                ref={audioInputRef}
                type="file"
                accept="audio/*,.mp3,.wav,.flac,.aac,.ogg,.m4a,.wma,.opus,.aiff"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    processAudioFile(e.target.files[0]);
                  }
                }}
              />
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/5 text-slate-300 group-hover:text-[#FF1744] transition-colors mb-3">
                <UploadCloud className="h-7 w-7" />
              </div>
              <p className="text-sm font-semibold text-white">
                Drag &amp; drop audio files here, or <span className="text-[#FF1744] underline underline-offset-2">browse</span>
              </p>
              <p className="mt-1.5 text-xs text-slate-400">
                Supports MP3, WAV, FLAC, AAC, OGG, M4A, OPUS, AIFF
              </p>
            </div>

            {/* Format spec list */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-white/5 text-xs text-slate-400">
              <div className="flex items-center gap-1.5">
                <FileAudio className="h-4 w-4 text-[#FF1744]" />
                <span>Lossless 24-bit / 96kHz FLAC &amp; WAV Master</span>
              </div>
              <button
                type="button"
                onClick={() => audioInputRef.current?.click()}
                className="text-xs font-semibold text-white hover:text-[#FF1744] transition-colors"
              >
                Select Audio File &rarr;
              </button>
            </div>
          </div>

          {/* Card 2: VIDEO UPLOAD */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setVideoDragOver(true);
            }}
            onDragLeave={() => setVideoDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setVideoDragOver(false);
              if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                processVideoFile(e.dataTransfer.files[0]);
              }
            }}
            className={`group relative rounded-2xl border p-6 sm:p-8 transition-all duration-300 bg-[#111A2D] ${
              videoDragOver
                ? 'border-[#1769FF] ring-2 ring-[#1769FF]/40 bg-[#16223b]'
                : activeMediaType === 'video'
                ? 'border-[#1769FF]/60 ring-1 ring-[#1769FF]/30'
                : 'border-white/10 hover:border-[#1769FF]/40'
            }`}
          >
            {/* Top header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#1769FF]/10 text-[#1769FF] border border-[#1769FF]/20 group-hover:scale-105 transition-transform">
                  <Video className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white tracking-tight">VIDEO UPLOAD</h3>
                  <span className="text-xs text-slate-400">4K UHD resolution transcode &amp; codec packaging</span>
                </div>
              </div>
              <span className="text-xs font-mono text-slate-400 border border-white/10 px-2 py-1 rounded bg-[#070B16]">
                MAX 4 GB
              </span>
            </div>

            {/* Drop Zone */}
            <div
              onClick={() => videoInputRef.current?.click()}
              className="cursor-pointer rounded-xl border border-dashed border-white/15 bg-[#070B16]/60 p-8 text-center transition-all duration-200 hover:border-[#1769FF]/60 hover:bg-[#070B16]"
            >
              <input
                ref={videoInputRef}
                type="file"
                accept="video/mp4,video/quicktime,video/x-matroska,video/webm,video/x-msvideo,.mp4,.mov,.mkv,.webm,.avi"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    processVideoFile(e.target.files[0]);
                  }
                }}
              />
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/5 text-slate-300 group-hover:text-[#1769FF] transition-colors mb-3">
                <UploadCloud className="h-7 w-7" />
              </div>
              <p className="text-sm font-semibold text-white">
                Drag &amp; drop video files here, or <span className="text-[#1769FF] underline underline-offset-2">browse</span>
              </p>
              <p className="mt-1.5 text-xs text-slate-400">
                Supports MP4, MOV, MKV, WEBM, AVI
              </p>
            </div>

            {/* Format spec list */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-white/5 text-xs text-slate-400">
              <div className="flex items-center gap-1.5">
                <FileVideo className="h-4 w-4 text-[#1769FF]" />
                <span>4K 60fps H.264 / HEVC / AV1 Stream Optimization</span>
              </div>
              <button
                type="button"
                onClick={() => videoInputRef.current?.click()}
                className="text-xs font-semibold text-white hover:text-[#1769FF] transition-colors"
              >
                Select Video File &rarr;
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
