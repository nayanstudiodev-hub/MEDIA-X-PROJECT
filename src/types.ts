export type MediaType = 'audio' | 'video';

export type AudioFormat = 'MP3' | 'WAV' | 'AAC' | 'FLAC' | 'OGG' | 'M4A' | 'OPUS';
export type VideoFormat = 'MP4' | 'WEBM' | 'MKV' | 'MOV' | 'AVI' | 'GIF';

export type OutputFormat = AudioFormat | VideoFormat;

export type AudioBitrate = '320kbps' | '256kbps' | '192kbps' | '128kbps' | 'Lossless';
export type AudioSampleRate = '48000 Hz' | '44100 Hz' | '32000 Hz' | '22050 Hz' | '48.0kHz' | '44.1kHz' | '96.0kHz';
export type AudioChannels = 'Stereo (2.0)' | 'Mono (1.0)' | 'Surround (5.1)';

export interface ConvertedAudioResult {
  blob: Blob;
  url: string;
  fileName: string;
  fileSize: number;
  format: string;
  durationSeconds: number;
  conversionTimeMs: number;
}

export interface ConvertedVideoResult {
  blob: Blob;
  url: string;
  fileName: string;
  fileSize: number;
  format: string;
  width: number;
  height: number;
  durationSeconds: number;
  conversionTimeMs: number;
  videoCodec: string;
  audioCodec: string;
}

export type VideoQualityTier = 'free' | 'premium';

export interface VideoQualityOption {
  id: string;
  label: string;
  shortLabel: string;
  resolution: string;
  width: number;
  height: number;
  tier: VideoQualityTier;
  isHdr?: boolean;
  recommendedBitrate: string;
  badge?: string;
}

export type VideoResolution = '4K UHD (2160p)' | '1080p FHD' | '720p HD' | '480p SD' | 'Source Match' | string;
export type VideoFrameRate = '60 fps' | '30 fps' | '24 fps (Cinema)';
export type VideoCodec = 'H.264 (Universal)' | 'H.265 / HEVC (High Efficiency)' | 'VP9 (Web)' | 'AV1 (Next-Gen)';

export interface MediaFileInfo {
  name: string;
  size: number; // in bytes
  type: string;
  mediaType: MediaType;
  duration?: number; // in seconds
  dimensions?: { width: number; height: number };
  sampleRate?: number;
  channels?: number;
  fps?: number;
  isHdr?: boolean;
  colorSpace?: string;
  videoCodec?: string;
  audioCodec?: string;
  hasAudioTrack?: boolean;
  containerFormat?: string;
  isDirectUrl?: boolean;
  directUrl?: string;
  rawFile?: File;
}

export type ToolMode = 'video_conversion' | 'video_compression' | 'audio_extraction' | 'audio_conversion';

export type VideoCompressionPreset = 'high' | 'balanced' | 'fast' | 'extreme';

export interface CompressedVideoResult extends ConvertedVideoResult {
  originalSize: number;
  spaceSaved: number;
  reductionPercent: number;
  isLarger: boolean;
  compressionPreset: VideoCompressionPreset;
}

export interface ExtractedAudioResult extends ConvertedAudioResult {
  wasStreamCopied: boolean;
  sourceVideoName: string;
  channels: string;
  sampleRate: string;
  bitrate: string;
}

export interface ConversionConfig {
  outputFormat: OutputFormat;
  audioBitrate: AudioBitrate;
  audioSampleRate: AudioSampleRate;
  audioChannels: AudioChannels;
  videoResolution: VideoResolution;
  selectedQualityId?: string; // YouTube-style resolution ID (e.g., '480p', '1080p')
  videoFrameRate: VideoFrameRate;
  videoCodec: VideoCodec;
  videoCompressionPreset?: VideoCompressionPreset;
  normalizeAudio: boolean;
  removeAudioTrack: boolean;
  streamCopyAudio?: boolean;
  activeToolMode?: ToolMode;
}

export type ProcessingState = 'idle' | 'analyzing' | 'transcoding' | 'packaging' | 'ready';


