import React from 'react';
import { Settings2, Music, Video, Info, Sliders, Volume2, Film, Check, Sparkles, RefreshCw, Layers } from 'lucide-react';
import { MediaFileInfo, ConversionConfig, OutputFormat, AudioBitrate, AudioSampleRate, AudioChannels, VideoResolution, VideoFrameRate, VideoCodec, VideoQualityOption, ToolMode, VideoCompressionPreset } from '../types';
import { VideoQualitySelector } from './VideoQualitySelector';

interface ConversionOptionsProps {
  mediaFile: MediaFileInfo;
  config: ConversionConfig;
  onConfigChange: (newConfig: ConversionConfig) => void;
  onResetFile: () => void;
  onOpenUpgradeModal: (qualityTitle?: string) => void;
  onUpdateSourcePreset?: (dimensions: { width: number; height: number }, fps: number, isHdr: boolean) => void;
}

export const ConversionOptions: React.FC<ConversionOptionsProps> = ({
  mediaFile,
  config,
  onConfigChange,
  onResetFile,
  onOpenUpgradeModal,
  onUpdateSourcePreset,
}) => {
  // Audio Output Formats supported by FFmpeg.wasm build
  const audioFormats: OutputFormat[] = ['MP3', 'WAV', 'AAC', 'FLAC', 'OGG', 'M4A'];
  // Video Output Formats: MP4 (libx264) and WEBM (libvpx) with verified encoder availability
  const videoFormats: OutputFormat[] = ['MP4', 'WEBM'];
  // Audio extraction formats
  const audioExtractionFormats: OutputFormat[] = ['MP3', 'WAV', 'AAC', 'M4A'];

  // Audio Bitrates required: 128 kbps, 192 kbps, 256 kbps, 320 kbps
  const bitrates: AudioBitrate[] = ['320kbps', '256kbps', '192kbps', '128kbps'];
  // Sample Rates required: 22050 Hz, 32000 Hz, 44100 Hz, 48000 Hz
  const sampleRates: AudioSampleRate[] = ['48000 Hz', '44100 Hz', '32000 Hz', '22050 Hz'];
  // Channels required: Stereo or Mono
  const channels: AudioChannels[] = ['Stereo (2.0)', 'Mono (1.0)'];

  const frameRates: VideoFrameRate[] = ['60 fps', '30 fps', '24 fps (Cinema)'];
  const codecs: VideoCodec[] = ['H.264 (Universal)', 'H.265 / HEVC (High Efficiency)', 'VP9 (Web)', 'AV1 (Next-Gen)'];

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
  };

  const formatDuration = (seconds?: number): string => {
    if (!seconds) return 'Unknown';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Calculate estimated output size
  const estimateOutputSize = (): string => {
    if (!mediaFile.size) return 'Estimated ~12 MB';
    if (config.outputFormat === 'MP3') {
      const duration = mediaFile.duration || 180;
      const kbps = config.audioBitrate === '320kbps' ? 320 : config.audioBitrate === '256kbps' ? 256 : config.audioBitrate === '192kbps' ? 192 : 128;
      const bytes = (duration * (kbps * 1000)) / 8;
      return formatFileSize(bytes);
    }
    if (config.outputFormat === 'FLAC' || config.outputFormat === 'WAV') {
      return formatFileSize(mediaFile.size * 1.2);
    }
    if (config.outputFormat === 'MP4' || config.outputFormat === 'WEBM') {
      const q = config.selectedQualityId || '';
      if (q === '144p') return formatFileSize(mediaFile.size * 0.08);
      if (q === '240p') return formatFileSize(mediaFile.size * 0.15);
      if (q === '360p') return formatFileSize(mediaFile.size * 0.25);
      if (q === '480p') return formatFileSize(mediaFile.size * 0.35);
      if (q === '720p') return formatFileSize(mediaFile.size * 0.55);
      if (q === '1080p') return formatFileSize(mediaFile.size * 0.75);
      if (q === '1440p') return formatFileSize(mediaFile.size * 1.1);
      if (q === '2160p') return formatFileSize(mediaFile.size * 1.5);
      if (q.includes('4320p')) return formatFileSize(mediaFile.size * 2.4);
      return formatFileSize(mediaFile.size * 0.5);
    }
    return formatFileSize(mediaFile.size * 0.8);
  };

  const isVideoOutput = videoFormats.includes(config.outputFormat);

  const activeMode: ToolMode =
    config.activeToolMode || (mediaFile.mediaType === 'audio' ? 'audio_conversion' : 'video_conversion');

  const handleSelectVideoQuality = (quality: VideoQualityOption) => {
    onConfigChange({
      ...config,
      selectedQualityId: quality.id,
      videoResolution: quality.label,
    });
  };

  // Compression preset definitions
  const compressionPresets: { id: VideoCompressionPreset; label: string; crf: number; desc: string; badge?: string }[] = [
    { id: 'high', label: 'High Quality', crf: 23, desc: 'CRF 23 • Preserves high fidelity details' },
    { id: 'balanced', label: 'Balanced', crf: 28, desc: 'CRF 28 • Recommended balance of quality & size', badge: 'POPULAR' },
    { id: 'fast', label: 'Max Compact', crf: 32, desc: 'CRF 32 • Significant size reduction for sharing' },
    { id: 'extreme', label: 'Extreme Compression', crf: 36, desc: 'CRF 36 • Ultra-compact for low bandwidth', badge: 'MAX SAVINGS' },
  ];

  // Free resolutions for compression & conversion
  const freeResolutions = [
    { id: '144p', label: '144p', res: '256x144', desc: 'Ultra Compact' },
    { id: '240p', label: '240p', res: '426x240', desc: 'Mobile Low' },
    { id: '360p', label: '360p', res: '640x360', desc: 'Web Standard' },
    { id: '480p', label: '480p', res: '854x480', desc: 'SD High' },
  ];

  return (
    <section id="converter-config" className="scroll-mt-24 py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-white/10 bg-[#111A2D] p-6 sm:p-8 shadow-2xl space-y-8">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-[#FF1744] to-[#1769FF] text-white">
                <Sliders className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold tracking-tight text-white">Transcoding &amp; Output Configuration</h2>
                <p className="text-xs text-slate-400">
                  Select target tool, container formats, bitrate compression, and display resolution.
                </p>
              </div>
            </div>

            <button
              onClick={onResetFile}
              className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white transition-colors self-start sm:self-auto"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Change Source</span>
            </button>
          </div>

          {/* WORKSPACE TOOL SELECTOR TABS */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[#FF1744]" />
                <span>CHOOSE WORKSPACE TOOL</span>
              </span>
              <span className="text-[11px] text-slate-400 font-mono">
                Active Source: <strong className="text-white uppercase">{mediaFile.mediaType}</strong>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-1.5 bg-[#070B16] rounded-xl border border-white/10">
              {mediaFile.mediaType === 'video' ? (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      onConfigChange({
                        ...config,
                        activeToolMode: 'video_conversion',
                        outputFormat: config.outputFormat === 'WEBM' ? 'WEBM' : 'MP4',
                      })
                    }
                    className={`px-4 py-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                      activeMode === 'video_conversion'
                        ? 'bg-[#1769FF] text-white shadow-lg shadow-[#1769FF]/20 ring-1 ring-[#1769FF]'
                        : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Film className="h-4 w-4" />
                    <div className="text-left">
                      <div className="leading-tight">Video Conversion</div>
                      <div className="text-[10px] font-normal opacity-75">MP4 / WebM • Resolutions</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onConfigChange({
                        ...config,
                        activeToolMode: 'video_compression',
                        outputFormat: config.outputFormat === 'WEBM' ? 'WEBM' : 'MP4',
                        videoCompressionPreset: config.videoCompressionPreset || 'balanced',
                      })
                    }
                    className={`px-4 py-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                      activeMode === 'video_compression'
                        ? 'bg-gradient-to-r from-[#FF1744] to-[#A855F7] text-white shadow-lg shadow-[#FF1744]/20 ring-1 ring-[#FF1744]'
                        : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Layers className="h-4 w-4" />
                    <div className="text-left">
                      <div className="leading-tight flex items-center gap-1.5">
                        <span>Video Compression</span>
                        <span className="text-[9px] bg-white/20 px-1.5 py-0.2 rounded font-mono">CRF</span>
                      </div>
                      <div className="text-[10px] font-normal opacity-75">High / Balanced / Max / Extreme</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onConfigChange({
                        ...config,
                        activeToolMode: 'audio_extraction',
                        outputFormat: 'MP3',
                        audioBitrate: '320kbps',
                        audioSampleRate: '44100 Hz',
                        audioChannels: 'Stereo (2.0)',
                      })
                    }
                    className={`px-4 py-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                      activeMode === 'audio_extraction'
                        ? 'bg-gradient-to-r from-[#A855F7] to-[#1769FF] text-white shadow-lg shadow-[#A855F7]/20 ring-1 ring-[#A855F7]'
                        : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Music className="h-4 w-4" />
                    <div className="text-left">
                      <div className="leading-tight flex items-center gap-1.5">
                        <span>Video to Audio</span>
                        <span className="text-[9px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-1 py-0.2 rounded font-mono">EXTRACT</span>
                      </div>
                      <div className="text-[10px] font-normal opacity-75">MP3 / WAV / AAC / M4A</div>
                    </div>
                  </button>
                </>
              ) : (
                <div className="col-span-3 px-4 py-3 rounded-lg text-xs font-bold bg-[#FF1744] text-white shadow-lg shadow-[#FF1744]/20 flex items-center gap-2">
                  <Music className="h-4 w-4" />
                  <span>Audio Conversion Engine (Transcode between MP3, WAV, AAC, FLAC, OGG, M4A)</span>
                </div>
              )}
            </div>
          </div>

          {/* Top Inspector Box: FILE INFORMATION */}
          <div className="rounded-xl border border-white/10 bg-[#070B16] p-5">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/5">
              <div className="flex items-center gap-2">
                <Info className="h-4 w-4 text-[#1769FF]" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-200">
                  FILE INFORMATION INSPECTOR
                </span>
              </div>
              <span className="text-xs text-emerald-400 font-medium">
                {mediaFile.isDirectUrl ? 'Remote Stream Verified' : 'Local File Loaded'}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 text-xs">
              <div>
                <span className="text-slate-500 block">File Name</span>
                <span className="font-semibold text-white truncate block mt-0.5" title={mediaFile.name}>
                  {mediaFile.name}
                </span>
              </div>

              <div>
                <span className="text-slate-500 block">Source Size</span>
                <span className="font-mono text-white font-medium block mt-0.5 tabular-nums">
                  {formatFileSize(mediaFile.size)}
                </span>
              </div>

              <div>
                <span className="text-slate-500 block">Duration</span>
                <span className="font-mono text-white font-medium block mt-0.5 tabular-nums">
                  {formatDuration(mediaFile.duration)}
                </span>
              </div>

              <div>
                <span className="text-slate-500 block">Source Format</span>
                <span className="font-semibold text-white block mt-0.5 uppercase">
                  {mediaFile.mediaType} ({mediaFile.type.split('/')[1] || 'generic'})
                </span>
              </div>

              <div>
                <span className="text-slate-500 block">Target Output</span>
                <span className="font-bold text-[#FF1744] block mt-0.5">
                  {config.outputFormat}
                </span>
              </div>

              <div>
                <span className="text-slate-500 block">Estimated Size</span>
                <span className="font-mono text-emerald-400 font-semibold block mt-0.5 tabular-nums">
                  {estimateOutputSize()}
                </span>
              </div>
            </div>

            {mediaFile.dimensions && (
              <div className="mt-3 pt-3 border-t border-white/5 flex flex-wrap items-center gap-4 text-xs text-slate-400">
                <span>Native Resolution: <strong className="text-white font-mono">{mediaFile.dimensions.width} &times; {mediaFile.dimensions.height}</strong></span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span>Aspect Ratio: <strong className="text-white">{(mediaFile.dimensions.width / mediaFile.dimensions.height).toFixed(2)}:1</strong></span>
                {mediaFile.fps && (
                  <>
                    <span aria-hidden="true" className="text-slate-600">·</span>
                    <span>Frame Rate: <strong className="text-white font-mono">{mediaFile.fps} FPS</strong></span>
                  </>
                )}
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span>Color Depth: <strong className={mediaFile.isHdr ? "text-amber-400" : "text-white"}>{mediaFile.isHdr ? "10-bit HDR (BT.2020)" : "8-bit SDR (BT.709)"}</strong></span>
                {mediaFile.videoCodec && (
                  <>
                    <span aria-hidden="true" className="text-slate-600">·</span>
                    <span>Video Codec: <strong className="text-[#1769FF] font-mono">{mediaFile.videoCodec}</strong></span>
                  </>
                )}
                {mediaFile.audioCodec && (
                  <>
                    <span aria-hidden="true" className="text-slate-600">·</span>
                    <span>Audio Track: <strong className="text-emerald-400 font-mono">{mediaFile.audioCodec}</strong></span>
                  </>
                )}
                {mediaFile.containerFormat && (
                  <>
                    <span aria-hidden="true" className="text-slate-600">·</span>
                    <span>Container: <strong className="text-white font-mono">{mediaFile.containerFormat}</strong></span>
                  </>
                )}
              </div>
            )}
          </div>

          {/* ======================================================== */}
          {/* TOOL VIEW 1: VIDEO COMPRESSION ENGINE */}
          {/* ======================================================== */}
          {activeMode === 'video_compression' && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 pb-2 border-b border-white/10">
                <Layers className="h-5 w-5 text-[#FF1744]" />
                <div>
                  <h3 className="text-base font-bold text-white">Video Compression Configuration</h3>
                  <p className="text-xs text-slate-400">
                    Reduce file footprint using authentic FFmpeg Constant Rate Factor (CRF) encoding and downscaling.
                  </p>
                </div>
              </div>

              {/* 1. Target Container */}
              <div>
                <label className="text-xs text-slate-400 font-medium block mb-2">1. Target Container</label>
                <div className="flex gap-3">
                  {videoFormats.map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => onConfigChange({ ...config, outputFormat: fmt })}
                      className={`px-5 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
                        config.outputFormat === fmt
                          ? 'bg-[#1769FF] text-white shadow-md shadow-[#1769FF]/20 ring-1 ring-[#1769FF]'
                          : 'bg-[#070B16] text-slate-400 border border-white/10 hover:text-white'
                      }`}
                    >
                      <span>{fmt}</span>
                      <span className="text-[10px] opacity-75 font-mono">
                        {fmt === 'MP4' ? '(H.264 / libx264)' : '(VP8 / libvpx)'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 2. Compression Presets */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs text-slate-400 font-medium">2. Compression Quality Presets</label>
                  <span className="text-[11px] text-slate-500">Constant Rate Factor (CRF)</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {compressionPresets.map((preset) => {
                    const isSelected = (config.videoCompressionPreset || 'balanced') === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => onConfigChange({ ...config, videoCompressionPreset: preset.id })}
                        className={`p-3.5 rounded-xl text-left transition-all border relative ${
                          isSelected
                            ? 'bg-[#112347] border-[#FF1744] text-white ring-1 ring-[#FF1744]/50 shadow-lg'
                            : 'bg-[#070B16] border-white/5 text-slate-400 hover:text-white hover:border-white/20'
                        }`}
                      >
                        {preset.badge && (
                          <span className="absolute top-2 right-2 text-[9px] font-mono font-bold bg-[#FF1744]/20 text-[#FF1744] border border-[#FF1744]/30 px-1.5 py-0.2 rounded">
                            {preset.badge}
                          </span>
                        )}
                        <div className="font-bold text-sm text-white">{preset.label}</div>
                        <div className="text-xs font-mono text-[#1769FF] font-semibold mt-0.5">CRF {preset.crf}</div>
                        <div className="text-[11px] text-slate-400 mt-1 leading-snug">{preset.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Output Resolution */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs text-slate-400 font-medium">3. Output Resolution (Scale -2:Height)</label>
                  <span className="text-[11px] text-emerald-400 font-mono">&#10003; Aspect Ratio Strictly Preserved</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {freeResolutions.map((res) => {
                    const isSelected = (config.selectedQualityId || '480p') === res.id;
                    return (
                      <button
                        key={res.id}
                        type="button"
                        onClick={() =>
                          onConfigChange({
                            ...config,
                            selectedQualityId: res.id,
                            videoResolution: res.id,
                          })
                        }
                        className={`p-3 rounded-xl text-left transition-all border ${
                          isSelected
                            ? 'bg-[#112347] border-[#1769FF] text-white ring-1 ring-[#1769FF]/50 shadow-md'
                            : 'bg-[#070B16] border-white/5 text-slate-400 hover:text-white hover:border-white/20'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-sm text-white">{res.label}</span>
                          <span className="text-[10px] text-emerald-400 font-mono">FREE</span>
                        </div>
                        <div className="text-xs font-mono text-slate-300 mt-0.5">{res.res}</div>
                        <div className="text-[10px] text-slate-500 mt-0.5">{res.desc}</div>
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] text-slate-500 mt-2">
                  Scale filter uses <code className="text-[#1769FF]">scale=-2:height,format=yuv420p</code>. Width is calculated automatically to maintain original proportions and rounded to even pixels. Unnecessary upscaling is automatically prevented.
                </p>
              </div>

              {/* 4. Audio Stream Preservation / Removal */}
              <div className="rounded-xl border border-white/10 bg-[#070B16] p-4">
                <label className="flex items-center justify-between cursor-pointer">
                  <div>
                    <span className="text-xs font-bold text-white block">Remove Audio Track (Mute Video)</span>
                    <span className="text-[11px] text-slate-400">
                      Strips all audio streams (-an flag) to maximize file size reduction for silent clips.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={config.removeAudioTrack}
                    onChange={(e) => onConfigChange({ ...config, removeAudioTrack: e.target.checked })}
                    className="h-4 w-4 rounded border-white/20 bg-[#111A2D] text-[#FF1744] focus:ring-[#FF1744] accent-[#FF1744]"
                  />
                </label>

                {!config.removeAudioTrack && (
                  <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between text-xs text-emerald-400">
                    <span>&#10003; Audio stream will be preserved and synchronized</span>
                    <span className="text-slate-400 font-mono">{config.outputFormat === 'WEBM' ? 'Vorbis 128k' : 'AAC Stereo 128k'}</span>
                  </div>
                )}
              </div>

              {/* Compression Variance Notice */}
              <div className="rounded-xl border border-white/10 bg-[#070B16] p-4 text-xs text-slate-400 space-y-1">
                <div className="font-bold text-slate-200 flex items-center gap-1.5">
                  <Info className="h-4 w-4 text-[#FF1744]" />
                  <span>Compression Sizing &amp; Variability Notice</span>
                </div>
                <p className="leading-relaxed">
                  Output file size and compression percentage vary substantially based on video content complexity, high-frequency motion, duration, and original bitrate. Modern pre-compressed video clips may yield lower reduction percentages than raw camera captures.
                </p>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* TOOL VIEW 2: VIDEO TO AUDIO EXTRACTION */}
          {/* ======================================================== */}
          {activeMode === 'audio_extraction' && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 pb-2 border-b border-white/10">
                <Music className="h-5 w-5 text-[#A855F7]" />
                <div>
                  <h3 className="text-base font-bold text-white">Video-to-Audio Extraction Configuration</h3>
                  <p className="text-xs text-slate-400">
                    Extract soundtracks, dialogue, or audio tracks directly from video containers with stream copy or master transcoding.
                  </p>
                </div>
              </div>

              {/* 1. Target Audio Container */}
              <div>
                <label className="text-xs text-slate-400 font-medium block mb-2">1. Target Audio Format</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {audioExtractionFormats.map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => onConfigChange({ ...config, outputFormat: fmt })}
                      className={`p-3 rounded-xl text-left transition-all border ${
                        config.outputFormat === fmt
                          ? 'bg-[#112347] border-[#A855F7] text-white ring-1 ring-[#A855F7]/50 shadow-md'
                          : 'bg-[#070B16] border-white/5 text-slate-400 hover:text-white hover:border-white/20'
                      }`}
                    >
                      <div className="font-bold text-sm text-white">{fmt}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        {fmt === 'MP3'
                          ? 'MPEG Audio (libmp3lame)'
                          : fmt === 'WAV'
                          ? 'Uncompressed 16-bit PCM'
                          : fmt === 'AAC'
                          ? 'Raw Advanced Audio Coding'
                          : 'M4A Container (AAC)'}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* 2. Audio Bitrate (if not WAV) */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs text-slate-400 font-medium">2. Audio Bitrate</label>
                  {config.outputFormat === 'WAV' && (
                    <span className="text-[11px] text-amber-400 font-mono">WAV uses Uncompressed 16-bit PCM</span>
                  )}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {bitrates.map((rate) => {
                    const isSelected = config.audioBitrate === rate;
                    const isDisabled = config.outputFormat === 'WAV';
                    return (
                      <button
                        key={rate}
                        type="button"
                        disabled={isDisabled}
                        onClick={() => onConfigChange({ ...config, audioBitrate: rate })}
                        className={`p-3 rounded-xl text-left transition-all border ${
                          isDisabled
                            ? 'opacity-40 bg-[#070B16] border-white/5 text-slate-600 cursor-not-allowed'
                            : isSelected
                            ? 'bg-[#112347] border-[#FF1744] text-white ring-1 ring-[#FF1744]/50'
                            : 'bg-[#070B16] border-white/5 text-slate-400 hover:text-white'
                        }`}
                      >
                        <div className="font-bold text-xs text-white">{rate}</div>
                        <div className="text-[10px] text-slate-500 mt-0.5">
                          {rate === '320kbps' ? 'Studio Quality' : rate === '256kbps' ? 'High Fidelity' : rate === '192kbps' ? 'Standard' : 'Compact'}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Sample Rates & Channels */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="text-xs text-slate-400 font-medium block mb-2">3. Sample Rate</label>
                  <div className="grid grid-cols-2 gap-2">
                    {sampleRates.map((sr) => (
                      <button
                        key={sr}
                        type="button"
                        onClick={() => onConfigChange({ ...config, audioSampleRate: sr })}
                        className={`px-3 py-2 rounded-lg text-xs font-semibold text-left transition-all border ${
                          config.audioSampleRate === sr
                            ? 'bg-[#112347] border-[#1769FF] text-white ring-1 ring-[#1769FF]/50'
                            : 'bg-[#070B16] border-white/5 text-slate-400 hover:text-white'
                        }`}
                      >
                        <div>{sr}</div>
                        <div className="text-[10px] text-slate-500 font-normal">
                          {sr === '48000 Hz' ? 'Broadcast' : sr === '44100 Hz' ? 'CD Audio' : sr === '32000 Hz' ? 'Speech / Radio' : 'Voice'}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs text-slate-400 font-medium block mb-2">4. Audio Channels</label>
                  <div className="grid grid-cols-2 gap-2">
                    {channels.map((ch) => (
                      <button
                        key={ch}
                        type="button"
                        onClick={() => onConfigChange({ ...config, audioChannels: ch })}
                        className={`px-3 py-2 rounded-lg text-xs font-semibold text-left transition-all border ${
                          config.audioChannels === ch
                            ? 'bg-[#112347] border-[#A855F7] text-white ring-1 ring-[#A855F7]/50'
                            : 'bg-[#070B16] border-white/5 text-slate-400 hover:text-white'
                        }`}
                      >
                        <div>{ch}</div>
                        <div className="text-[10px] text-slate-500 font-normal">
                          {ch.includes('Stereo') ? '2-Channel Spatial' : '1-Channel Mono'}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Stream Copy Optimization Switch */}
              <div className="rounded-xl border border-white/10 bg-[#070B16] p-4 space-y-2">
                <label className="flex items-center justify-between cursor-pointer">
                  <div>
                    <span className="text-xs font-bold text-white block">
                      Stream Copy Optimization (-c:a copy)
                    </span>
                    <span className="text-[11px] text-slate-400">
                      When the source video has an AAC audio stream and target is M4A or AAC, copies the audio stream directly with zero re-encoding loss in milliseconds.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={config.streamCopyAudio !== false}
                    onChange={(e) => onConfigChange({ ...config, streamCopyAudio: e.target.checked })}
                    className="h-4 w-4 rounded border-white/20 bg-[#111A2D] text-[#A855F7] focus:ring-[#A855F7] accent-[#A855F7]"
                  />
                </label>
              </div>

              {/* Audio Stream Detection Alert Banner */}
              <div className="rounded-xl border border-emerald-500/20 bg-emerald-950/10 p-3.5 text-xs text-emerald-300 flex items-start gap-2.5">
                <Check className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <strong className="text-white">Authentic Audio Stream Detection:</strong>
                  <p className="text-slate-400 leading-relaxed">
                    Prior to extraction, FFmpeg analyzes the video stream descriptors. If no audio stream is present (silent video), an informative notification is presented without corrupting output files.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* TOOL VIEW 3: VIDEO CONVERSION (Existing) */}
          {/* ======================================================== */}
          {activeMode === 'video_conversion' && (
            <div className="space-y-8">
              {/* Output Format Selector */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm font-bold text-white flex items-center gap-2">
                    <Layers className="h-4 w-4 text-[#FF1744]" />
                    <span>Target Output Format</span>
                  </label>
                  <span className="text-xs text-slate-400">FFmpeg.wasm Verified Containers</span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {videoFormats.map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => onConfigChange({ ...config, outputFormat: fmt })}
                      className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                        config.outputFormat === fmt
                          ? 'bg-[#1769FF] text-white shadow-md shadow-[#1769FF]/25 ring-1 ring-[#1769FF]'
                          : 'bg-[#070B16] text-slate-300 border border-white/10 hover:border-white/20 hover:text-white'
                      }`}
                    >
                      <span>{fmt}</span>
                      <span className="text-[10px] opacity-75 font-mono">
                        {fmt === 'MP4' ? '(H.264 / AAC)' : '(VP8 / Vorbis)'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Advanced YouTube-Style Video Resolution Selector */}
              <VideoQualitySelector
                sourceMedia={mediaFile}
                selectedQualityId={config.selectedQualityId || '480p'}
                onSelectQuality={handleSelectVideoQuality}
                onOpenUpgradeModal={onOpenUpgradeModal}
                onUpdateSourcePreset={onUpdateSourcePreset}
              />

              {/* Video Compression & Audio Track Controls */}
              <div className="pt-6 border-t border-white/10">
                <div className="flex items-center gap-2 mb-4">
                  <Film className="h-4 w-4 text-[#1769FF]" />
                  <h3 className="text-sm font-bold text-white">Video Compression &amp; Audio Stream Controls</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Compression Preset */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-xs text-slate-400 font-medium">Compression Quality</label>
                      <span className="text-[11px] text-slate-500">Output file size varies by content</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {[
                        { id: 'high', label: 'High', desc: 'CRF 23' },
                        { id: 'balanced', label: 'Balanced', desc: 'CRF 28' },
                        { id: 'fast', label: 'Compact', desc: 'CRF 32' },
                        { id: 'extreme', label: 'Extreme', desc: 'CRF 36' },
                      ].map((item) => {
                        const isSelected = (config.videoCompressionPreset || 'balanced') === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() =>
                              onConfigChange({
                                ...config,
                                videoCompressionPreset: item.id as VideoCompressionPreset,
                              })
                            }
                            className={`p-2.5 rounded-lg text-left text-xs transition-colors border ${
                              isSelected
                                ? 'bg-[#112347] border-[#1769FF] text-white ring-1 ring-[#1769FF]/50'
                                : 'bg-[#070B16] border-white/5 text-slate-400 hover:text-white hover:border-white/20'
                            }`}
                          >
                            <div className="font-semibold">{item.label}</div>
                            <div className="text-[10px] text-slate-500 mt-0.5">{item.desc}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Audio Removal Switch */}
                  <div>
                    <label className="text-xs text-slate-400 font-medium block mb-2">Audio Stream Packaging</label>
                    <div className="rounded-xl border border-white/10 bg-[#070B16] p-4 space-y-3">
                      <label className="flex items-center justify-between cursor-pointer">
                        <div>
                          <span className="text-xs font-semibold text-white block">Remove Audio Track (Mute)</span>
                          <span className="text-[11px] text-slate-400">Strips all audio streams (-an flag).</span>
                        </div>
                        <input
                          type="checkbox"
                          checked={config.removeAudioTrack}
                          onChange={(e) => onConfigChange({ ...config, removeAudioTrack: e.target.checked })}
                          className="h-4 w-4 rounded border-white/20 bg-[#111A2D] text-[#1769FF] focus:ring-[#1769FF] accent-[#1769FF]"
                        />
                      </label>

                      {!config.removeAudioTrack && (
                        <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[11px] text-emerald-400">
                          <span>&#10003; Audio track will be preserved</span>
                          <span className="text-slate-400">{config.outputFormat === 'WEBM' ? 'Vorbis 128k' : 'AAC Stereo 128k'}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Framerate & Codec */}
              <div className="pt-6 border-t border-white/10 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-xs text-slate-400 font-medium block mb-2">Target Framerate (FPS)</label>
                  <div className="flex flex-col gap-2">
                    {frameRates.map((fps) => (
                      <button
                        key={fps}
                        type="button"
                        onClick={() => onConfigChange({ ...config, videoFrameRate: fps })}
                        className={`px-3 py-2 rounded-lg text-xs font-medium text-left transition-colors flex items-center justify-between ${
                          config.videoFrameRate === fps
                            ? 'bg-[#111A2D] text-white border border-[#1769FF]'
                            : 'bg-[#070B16] text-slate-400 border border-white/5 hover:text-white'
                        }`}
                      >
                        <span>{fps}</span>
                        {config.videoFrameRate === fps && <Check className="h-3 w-3 text-[#1769FF]" />}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs text-slate-400 font-medium block mb-2">Target Codec</label>
                  <div className="flex flex-col gap-2">
                    {codecs.map((codec) => (
                      <button
                        key={codec}
                        type="button"
                        onClick={() => onConfigChange({ ...config, videoCodec: codec })}
                        className={`px-3 py-2 rounded-lg text-xs font-medium text-left transition-colors flex items-center justify-between ${
                          config.videoCodec === codec
                            ? 'bg-[#111A2D] text-white border border-[#1769FF]'
                            : 'bg-[#070B16] text-slate-400 border border-white/5 hover:text-white'
                        }`}
                      >
                        <span className="truncate">{codec}</span>
                        {config.videoCodec === codec && <Check className="h-3 w-3 text-[#1769FF] shrink-0" />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* TOOL VIEW 4: AUDIO CONVERSION (Existing) */}
          {/* ======================================================== */}
          {activeMode === 'audio_conversion' && (
            <div className="space-y-6">
              <div>
                <label className="text-sm font-bold text-white flex items-center gap-2 mb-3">
                  <Music className="h-4 w-4 text-[#FF1744]" />
                  <span>Target Audio Output Format</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {audioFormats.map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => onConfigChange({ ...config, outputFormat: fmt })}
                      className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                        config.outputFormat === fmt
                          ? 'bg-[#FF1744] text-white shadow-md shadow-[#FF1744]/25 ring-1 ring-[#FF1744]'
                          : 'bg-[#070B16] text-slate-300 border border-white/10 hover:border-white/20 hover:text-white'
                      }`}
                    >
                      {fmt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Bitrate & Sample Rate & Channels */}
              <div className="pt-6 border-t border-white/10 grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="text-xs text-slate-400 font-medium block mb-2">Audio Bitrate</label>
                  <div className="grid grid-cols-2 gap-2">
                    {bitrates.map((rate) => (
                      <button
                        key={rate}
                        type="button"
                        onClick={() => onConfigChange({ ...config, audioBitrate: rate })}
                        className={`px-3 py-2 rounded-lg text-xs font-medium text-left transition-colors ${
                          config.audioBitrate === rate
                            ? 'bg-[#111A2D] text-white border border-[#FF1744] shadow-sm'
                            : 'bg-[#070B16] text-slate-400 border border-white/5 hover:text-white'
                        }`}
                      >
                        <div className="font-semibold">{rate}</div>
                        <div className="text-[10px] text-slate-500">
                          {rate === '320kbps' ? 'Studio Master' : rate === '256kbps' ? 'High Fidelity' : 'Standard'}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs text-slate-400 font-medium block mb-2">Sample Rate</label>
                  <div className="flex flex-col gap-2">
                    {sampleRates.map((sr) => (
                      <button
                        key={sr}
                        type="button"
                        onClick={() => onConfigChange({ ...config, audioSampleRate: sr })}
                        className={`px-3 py-2 rounded-lg text-xs font-medium text-left transition-colors flex items-center justify-between ${
                          config.audioSampleRate === sr
                            ? 'bg-[#111A2D] text-white border border-[#1769FF]'
                            : 'bg-[#070B16] text-slate-400 border border-white/5 hover:text-white'
                        }`}
                      >
                        <span>{sr}</span>
                        <span className="text-[10px] text-slate-500">
                          {sr === '48000 Hz' ? 'Broadcast' : sr === '44100 Hz' ? 'CD Audio' : 'Standard'}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs text-slate-400 font-medium block mb-2">Audio Channels</label>
                  <div className="flex flex-col gap-2">
                    {channels.map((ch) => (
                      <button
                        key={ch}
                        type="button"
                        onClick={() => onConfigChange({ ...config, audioChannels: ch })}
                        className={`px-3 py-2 rounded-lg text-xs font-medium text-left transition-colors flex items-center justify-between ${
                          config.audioChannels === ch
                            ? 'bg-[#111A2D] text-white border border-[#A855F7]'
                            : 'bg-[#070B16] text-slate-400 border border-white/5 hover:text-white'
                        }`}
                      >
                        <span>{ch}</span>
                        {config.audioChannels === ch && <Check className="h-3 w-3 text-[#A855F7]" />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};


