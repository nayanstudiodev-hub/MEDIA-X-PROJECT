import React, { useState, useEffect, useRef } from 'react';
import { Download, CheckCircle2, Loader2, Sparkles, AlertCircle, Play, Eye, FileCheck, Volume2, Film, RefreshCw, Music, HardDrive, ShieldCheck, ArrowDownRight, Layers, Zap } from 'lucide-react';
import { MediaFileInfo, ConversionConfig, ProcessingState, ConvertedAudioResult, ConvertedVideoResult, CompressedVideoResult, ExtractedAudioResult, ToolMode } from '../types';
import { convertAudioWithFFmpeg, convertVideoWithFFmpeg, compressVideoWithFFmpeg, extractAudioFromVideo, checkDeviceMemory, isEngineBusy, createTestVideoFile, createMutedTestVideoFile } from '../services/ffmpegMediaEngine';

interface ProcessingSectionProps {
  mediaFile: MediaFileInfo;
  config: ConversionConfig;
  onSetGeneratedAudioFile?: (file: File) => void;
  onSetGeneratedVideoFile?: (file: File) => void;
}

export const ProcessingSection: React.FC<ProcessingSectionProps> = ({
  mediaFile,
  config,
  onSetGeneratedAudioFile,
  onSetGeneratedVideoFile,
}) => {
  // Real conversion states
  const [isProcessing, setIsProcessing] = useState(false);
  const [progressPercent, setProgressPercent] = useState<number>(0);
  const [statusLog, setStatusLog] = useState<string>('Ready for in-browser processing');
  const [conversionError, setConversionError] = useState<string | null>(null);
  const [audioResult, setAudioResult] = useState<ConvertedAudioResult | null>(null);
  const [videoResult, setVideoResult] = useState<ConvertedVideoResult | null>(null);
  const [compressedResult, setCompressedResult] = useState<CompressedVideoResult | null>(null);
  const [extractedAudioResult, setExtractedAudioResult] = useState<ExtractedAudioResult | null>(null);

  // Keep track of active blob URLs to clean up and avoid browser memory leaks
  const activeBlobUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    // When mediaFile changes, revoke previous object URLs to prevent browser memory leaks
    activeBlobUrlsRef.current.forEach((url) => {
      try {
        URL.revokeObjectURL(url);
      } catch {
        // Ignore
      }
    });
    activeBlobUrlsRef.current = [];
    setAudioResult(null);
    setVideoResult(null);
    setCompressedResult(null);
    setExtractedAudioResult(null);
    setConversionError(null);
    setProgressPercent(0);
    setStatusLog('Ready for in-browser processing');
  }, [mediaFile.name, mediaFile.size]);

  useEffect(() => {
    return () => {
      // Cleanup object URLs on unmount
      activeBlobUrlsRef.current.forEach((url) => {
        try {
          URL.revokeObjectURL(url);
        } catch {
          // Ignore
        }
      });
    };
  }, []);

  const activeMode: ToolMode =
    config.activeToolMode || (mediaFile.mediaType === 'audio' ? 'audio_conversion' : 'video_conversion');

  const isVideoOutput = ['MP4', 'WEBM'].includes(config.outputFormat);
  const isVideoProcessing = mediaFile.mediaType === 'video' || isVideoOutput;

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
  };

  // Helper to generate a clean synthetic WAV file for instant testing if no rawFile is attached yet
  const handleGenerateTestAudio = () => {
    try {
      const sampleRate = 44100;
      const numChannels = 2;
      const durationSec = 3;
      const numSamples = sampleRate * durationSec;
      const buffer = new ArrayBuffer(44 + numSamples * numChannels * 2);
      const view = new DataView(buffer);

      const writeString = (offset: number, str: string) => {
        for (let i = 0; i < str.length; i++) {
          view.setUint8(offset + i, str.charCodeAt(i));
        }
      };
      writeString(0, 'RIFF');
      view.setUint32(4, 36 + numSamples * numChannels * 2, true);
      writeString(8, 'WAVE');
      writeString(12, 'fmt ');
      view.setUint32(16, 16, true);
      view.setUint16(20, 1, true); // PCM
      view.setUint16(22, numChannels, true);
      view.setUint32(24, sampleRate, true);
      view.setUint32(28, sampleRate * numChannels * 2, true);
      view.setUint16(32, numChannels * 2, true);
      view.setUint16(34, 16, true);
      writeString(36, 'data');
      view.setUint32(40, numSamples * numChannels * 2, true);

      // 440 Hz stereo chord
      let offset = 44;
      for (let i = 0; i < numSamples; i++) {
        const t = i / sampleRate;
        const sampleL = Math.sin(2 * Math.PI * 440 * t) * 0.4;
        const sampleR = Math.sin(2 * Math.PI * 554.37 * t) * 0.4;
        view.setInt16(offset, Math.floor(sampleL * 32767), true);
        view.setInt16(offset + 2, Math.floor(sampleR * 32767), true);
        offset += 4;
      }

      const blob = new Blob([buffer], { type: 'audio/wav' });
      const testFile = new File([blob], 'test_stereo_sample_44.1k.wav', { type: 'audio/wav' });
      onSetGeneratedAudioFile?.(testFile);
      setConversionError(null);
      setStatusLog('Attached test audio "test_stereo_sample_44.1k.wav". Click Start to transcode.');
    } catch (e) {
      console.error('Failed to create sample test audio:', e);
    }
  };

  // Helper to generate a 3-second animated WebM test video WITH AUDIO for 1-click video testing
  const handleGenerateTestVideo = async () => {
    setStatusLog('Synthesizing 360p animated test stream with Canvas & MediaRecorder...');
    try {
      const testVideo = await createTestVideoFile();
      onSetGeneratedVideoFile?.(testVideo);
      setConversionError(null);
      setStatusLog('Attached test video "sample_media_x_360p_test.webm" (with audio stream). Ready for conversion/extraction.');
    } catch (e) {
      setConversionError(`Failed to synthesize test video: ${e instanceof Error ? e.message : String(e)}`);
    }
  };

  // Helper to generate a MUTED test video (NO AUDIO) to verify stream detection & error handling
  const handleGenerateMutedTestVideo = async () => {
    setStatusLog('Synthesizing muted video (zero audio streams)...');
    try {
      const mutedVideo = await createMutedTestVideoFile();
      onSetGeneratedVideoFile?.(mutedVideo);
      setConversionError(null);
      setStatusLog('Attached muted test video "muted_silent_test_video.webm". Ready to verify audio stream error handling.');
    } catch (e) {
      setConversionError(`Failed to synthesize muted test video: ${e instanceof Error ? e.message : String(e)}`);
    }
  };

  // 1. REAL In-Browser Audio Conversion Handler
  const handleStartRealAudioConversion = async () => {
    if (isEngineBusy() || isProcessing) {
      setConversionError('Another media conversion is currently processing. Please wait.');
      return;
    }

    if (!mediaFile.rawFile) {
      handleGenerateTestAudio();
      setConversionError('No local audio file was attached. Generated test audio "test_stereo_sample_44.1k.wav". Click Start again to transcode.');
      return;
    }

    setIsProcessing(true);
    setConversionError(null);
    setAudioResult(null);
    setProgressPercent(5);
    setStatusLog('Initializing local FFmpeg.wasm runtime...');

    try {
      const result = await convertAudioWithFFmpeg(
        mediaFile.rawFile,
        config,
        (percent, msg) => {
          setProgressPercent(percent);
          if (msg) setStatusLog(msg);
        }
      );

      activeBlobUrlsRef.current.push(result.url);
      setAudioResult(result);
      setProgressPercent(100);
      setStatusLog(`Audio transcode complete (${(result.fileSize / 1024 / 1024).toFixed(2)} MB output)`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      setConversionError(message);
      setStatusLog('Conversion halted due to error');
      setProgressPercent(0);
    } finally {
      setIsProcessing(false);
    }
  };

  // 2. REAL In-Browser Video Conversion Handler
  const handleStartRealVideoConversion = async () => {
    if (isEngineBusy() || isProcessing) {
      setConversionError('Another conversion is currently in progress. Please wait.');
      return;
    }

    if (!mediaFile.rawFile) {
      await handleGenerateTestVideo();
      setConversionError('No local video file was attached. Generated test video "sample_media_x_360p_test.webm" (640x360). Click Start again to transcode.');
      return;
    }

    setIsProcessing(true);
    setConversionError(null);
    setVideoResult(null);
    setProgressPercent(5);
    setStatusLog('Initializing single-threaded FFmpeg.wasm core...');

    const sourceDims = mediaFile.dimensions || { width: 1920, height: 1080 };

    try {
      const result = await convertVideoWithFFmpeg(
        mediaFile.rawFile,
        config,
        sourceDims,
        (percent, msg) => {
          setProgressPercent(percent);
          if (msg) setStatusLog(msg);
        }
      );

      activeBlobUrlsRef.current.push(result.url);
      setVideoResult(result);
      setProgressPercent(100);
      setStatusLog(`Video conversion finished: ${result.fileName} (${(result.fileSize / 1024 / 1024).toFixed(2)} MB)`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      setConversionError(message);
      setStatusLog('Video conversion halted due to error');
      setProgressPercent(0);
    } finally {
      setIsProcessing(false);
    }
  };

  // 3. REAL In-Browser Video Compression Handler
  const handleStartRealVideoCompression = async () => {
    if (isEngineBusy() || isProcessing) {
      setConversionError('Another conversion is currently in progress. Please wait.');
      return;
    }

    if (!mediaFile.rawFile) {
      await handleGenerateTestVideo();
      setConversionError('No local video file was attached. Generated test video "sample_media_x_360p_test.webm" (640x360). Click Start again to compress.');
      return;
    }

    setIsProcessing(true);
    setConversionError(null);
    setCompressedResult(null);
    setProgressPercent(5);
    setStatusLog('Initializing FFmpeg.wasm video compression pipeline...');

    const sourceDims = mediaFile.dimensions || { width: 1920, height: 1080 };

    try {
      const result = await compressVideoWithFFmpeg(
        mediaFile.rawFile,
        config,
        sourceDims,
        (percent, msg) => {
          setProgressPercent(percent);
          if (msg) setStatusLog(msg);
        }
      );

      activeBlobUrlsRef.current.push(result.url);
      setCompressedResult(result);
      setProgressPercent(100);
      setStatusLog(`Video compression completed: ${result.fileName} (${formatFileSize(result.fileSize)})`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      setConversionError(message);
      setStatusLog('Compression halted due to error');
      setProgressPercent(0);
    } finally {
      setIsProcessing(false);
    }
  };

  // 4. REAL In-Browser Video to Audio Extraction Handler
  const handleStartRealAudioExtraction = async () => {
    if (isEngineBusy() || isProcessing) {
      setConversionError('Another conversion is currently in progress. Please wait.');
      return;
    }

    if (!mediaFile.rawFile) {
      await handleGenerateTestVideo();
      setConversionError('No local video file was attached. Generated test video "sample_media_x_360p_test.webm" (with audio stream). Click Start again to extract audio.');
      return;
    }

    setIsProcessing(true);
    setConversionError(null);
    setExtractedAudioResult(null);
    setProgressPercent(5);
    setStatusLog('Probing source video audio streams with WebAssembly FFmpeg...');

    try {
      const targetFmt = ['MP3', 'WAV', 'AAC', 'M4A'].includes(config.outputFormat)
        ? (config.outputFormat as 'MP3' | 'WAV' | 'AAC' | 'M4A')
        : 'MP3';

      const channelsVal: '1' | '2' = config.audioChannels.includes('Mono') ? '1' : '2';

      const result = await extractAudioFromVideo(
        mediaFile.rawFile,
        {
          format: targetFmt,
          bitrate: config.audioBitrate,
          sampleRate: config.audioSampleRate,
          channels: channelsVal,
          allowStreamCopy: config.streamCopyAudio !== false,
        },
        (percent, msg) => {
          setProgressPercent(percent);
          if (msg) setStatusLog(msg);
        }
      );

      activeBlobUrlsRef.current.push(result.url);
      setExtractedAudioResult(result);
      setProgressPercent(100);
      setStatusLog(`Audio stream extracted: ${result.fileName} (${formatFileSize(result.fileSize)})`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      setConversionError(message);
      setStatusLog('Audio extraction halted');
      setProgressPercent(0);
    } finally {
      setIsProcessing(false);
    }
  };

  // Generic download trigger
  const triggerDownload = (url: string, fileName: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // Memory check warning for current file
  const memoryInfo = checkDeviceMemory(mediaFile.size, isVideoProcessing);

  return (
    <section id="processing" className="scroll-mt-24 py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-white/10 bg-[#111A2D] p-6 sm:p-8 shadow-2xl space-y-6">
          {/* Header */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-white/10">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#FF1744]">
                  EXECUTION MONITOR
                </span>
                <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded">
                  AUTHENTIC FFMPEG.WASM BROWSER ENGINE
                </span>
              </div>
              <h2 className="text-xl font-bold tracking-tight text-white">
                {activeMode === 'video_compression'
                  ? 'In-Browser Video Compression Engine'
                  : activeMode === 'audio_extraction'
                  ? 'In-Browser Video to Audio Extraction Engine'
                  : isVideoProcessing
                  ? 'In-Browser Video Transcoding'
                  : 'In-Browser Audio Transcoding'}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {activeMode === 'video_compression'
                  ? 'Authentic CRF-based video stream compression with aspect-ratio preservation and size-reduction metrics.'
                  : activeMode === 'audio_extraction'
                  ? 'Stream-level audio extraction from MP4, MOV, MKV, WEBM, AVI with stream-copy optimization.'
                  : 'Zero server upload. 100% processed locally on your client machine using WebAssembly.'}
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs font-mono text-slate-400 bg-[#070B16] border border-white/10 px-3 py-1.5 rounded-xl self-start lg:self-auto">
              <span className="text-slate-500">Pipeline:</span>
              <strong className="text-white uppercase">{config.outputFormat}</strong>
              <span className="text-slate-600">&bull;</span>
              <span className="text-emerald-400">
                {activeMode === 'video_compression'
                  ? `${config.selectedQualityId || '480p'} (CRF ${config.videoCompressionPreset || 'balanced'})`
                  : activeMode === 'audio_extraction'
                  ? `${config.audioBitrate} / ${config.audioSampleRate}`
                  : isVideoProcessing
                  ? `${config.selectedQualityId || '480p'}`
                  : `${config.audioBitrate} / ${config.audioSampleRate}`}
              </span>
            </div>
          </div>

          {/* Device Memory Alert Banner (If applicable) */}
          {memoryInfo.warning && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-950/20 p-3.5 text-xs text-amber-300 flex items-start gap-2.5">
              <HardDrive className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <strong className="text-white">Device Memory Advisory:</strong>
                <p className="leading-relaxed">{memoryInfo.warning}</p>
              </div>
            </div>
          )}

          {/* TELEMETRY & PROGRESS PANEL */}
          <div className="rounded-xl border border-white/10 bg-[#070B16] p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs font-mono font-semibold px-2.5 py-0.5 rounded-md border ${
                      isProcessing
                        ? 'text-[#FF1744] bg-[#FF1744]/10 border-[#FF1744]/30'
                        : audioResult || videoResult || compressedResult || extractedAudioResult
                        ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30'
                        : 'text-slate-400 bg-white/5 border-white/10'
                    }`}
                  >
                    {isProcessing
                      ? 'ENCODING WEBASSEMBLY'
                      : audioResult || videoResult || compressedResult || extractedAudioResult
                      ? 'CONVERSION READY'
                      : 'IDLE / READY'}
                  </span>
                  <span className="text-xs text-slate-400">
                    Mode: <strong className="text-white uppercase">{activeMode.replace('_', ' ')}</strong> &bull; Target:{' '}
                    <strong className="text-white">{config.outputFormat}</strong>
                  </span>
                </div>

                <h3 className="text-lg font-bold text-white">
                  {isProcessing
                    ? `Processing "${mediaFile.name}" with WebAssembly FFmpeg`
                    : compressedResult
                    ? `Video compression complete: ${compressedResult.fileName}`
                    : extractedAudioResult
                    ? `Audio extracted: ${extractedAudioResult.fileName}`
                    : videoResult
                    ? `Video conversion verified: ${videoResult.fileName}`
                    : audioResult
                    ? `Audio transcode verified: ${audioResult.fileName}`
                    : `Ready to process "${mediaFile.name}"`}
                </h3>
                <p className="text-xs text-slate-400 font-mono truncate max-w-2xl">{statusLog}</p>
              </div>

              <div className="text-right">
                <span className="font-mono text-3xl font-extrabold text-white tracking-tight tabular-nums">
                  {progressPercent}%
                </span>
                <span className="block text-[11px] text-slate-500 font-mono">
                  {isProcessing ? 'Authentic FFmpeg.wasm Telemetry' : progressPercent === 100 ? '100% Completed' : 'Awaiting trigger'}
                </span>
              </div>
            </div>

            {/* PROGRESS BAR */}
            <div className="space-y-2">
              <div className="h-3 w-full overflow-hidden rounded-full bg-white/10 p-0.5 border border-white/5">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#FF1744] via-[#1769FF] to-[#A855F7] transition-all duration-300 relative"
                  style={{ width: `${progressPercent}%` }}
                >
                  {isProcessing && (
                    <div className="absolute inset-0 bg-white/20 animate-pulse rounded-full" />
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono">
                <span>ENGINE: SINGLE-THREADED WEBASSEMBLY</span>
                <span>ASPECT RATIO: PRESERVED (-2:h)</span>
                <span>ZERO SERVER UPLOAD</span>
              </div>
            </div>
          </div>

          {/* Conversion Error Display */}
          {conversionError && (
            <div className="rounded-xl border border-red-500/40 bg-red-950/30 p-4 text-xs text-red-300 flex items-start gap-3">
              <AlertCircle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-bold text-white">Transcoding Diagnostic</div>
                <p className="leading-relaxed">{conversionError}</p>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* RESULT 1: VIDEO COMPRESSION RESULT & ANALYTICS */}
          {/* ======================================================== */}
          {compressedResult && (
            <div className="rounded-xl border border-emerald-500/30 bg-[#0c182c] p-5 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="font-bold text-white text-sm">{compressedResult.fileName}</div>
                    <div className="text-xs text-slate-400">
                      Preset: <span className="font-semibold text-white uppercase">{compressedResult.compressionPreset}</span> &bull; Res:{' '}
                      <span className="font-mono text-emerald-400 font-semibold">{compressedResult.height}p</span> &bull; Time:{' '}
                      <span className="font-mono text-slate-300">{(compressedResult.conversionTimeMs / 1000).toFixed(2)}s</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => triggerDownload(compressedResult.url, compressedResult.fileName)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-[#1769FF] px-6 py-2.5 text-xs font-bold text-white shadow-lg shadow-emerald-500/20 hover:brightness-110 active:scale-95 transition-all self-start sm:self-auto"
                >
                  <Download className="h-4 w-4" />
                  <span>Download Compressed Video</span>
                </button>
              </div>

              {/* SIZE REDUCTION METRICS PANEL */}
              <div className="rounded-xl border border-white/10 bg-[#070B16] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-1.5">
                    <ArrowDownRight className="h-4 w-4 text-emerald-400" />
                    <span>AUTHENTIC SIZE REDUCTION ANALYSIS</span>
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">
                    Aspect Ratio: {compressedResult.width} &times; {compressedResult.height}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                  <div className="p-3 rounded-lg bg-white/5 border border-white/5">
                    <span className="text-[11px] text-slate-400 block">Original Size</span>
                    <span className="text-sm font-bold text-white font-mono mt-0.5 block">
                      {formatFileSize(compressedResult.originalSize)}
                    </span>
                  </div>

                  <div className="p-3 rounded-lg bg-white/5 border border-white/5">
                    <span className="text-[11px] text-slate-400 block">Compressed Size</span>
                    <span className="text-sm font-bold text-emerald-400 font-mono mt-0.5 block">
                      {formatFileSize(compressedResult.fileSize)}
                    </span>
                  </div>

                  <div className="p-3 rounded-lg bg-white/5 border border-white/5">
                    <span className="text-[11px] text-slate-400 block">Space Saved</span>
                    <span className={`text-sm font-bold font-mono mt-0.5 block ${compressedResult.isLarger ? 'text-amber-400' : 'text-emerald-400'}`}>
                      {compressedResult.isLarger ? '0 B' : formatFileSize(compressedResult.spaceSaved)}
                    </span>
                  </div>

                  <div className="p-3 rounded-lg bg-white/5 border border-white/5">
                    <span className="text-[11px] text-slate-400 block">Reduction %</span>
                    <span className={`text-sm font-extrabold font-mono mt-0.5 block ${compressedResult.isLarger ? 'text-amber-400' : 'text-emerald-400'}`}>
                      {compressedResult.isLarger ? '0.0%' : `-${compressedResult.reductionPercent}%`}
                    </span>
                  </div>
                </div>

                {/* If compressed size is larger than original, report clearly */}
                {compressedResult.isLarger ? (
                  <div className="p-3 rounded-lg bg-amber-950/20 border border-amber-500/30 text-xs text-amber-300">
                    <strong>Notice:</strong> No size reduction occurred. The source video was already heavily compressed or the target encoding parameters yielded a larger binary. Try selecting a lower resolution (e.g. 240p or 144p) or Max Compact / Extreme Compression preset.
                  </div>
                ) : (
                  <div className="text-[11px] text-slate-400 leading-relaxed">
                    Compression results vary based on video complexity, high-frequency motion, duration, and source quality.
                  </div>
                )}
              </div>

              {/* In-Browser Video Player Preview */}
              <div className="space-y-2">
                <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <Film className="h-3.5 w-3.5 text-[#1769FF]" />
                  <span>In-Browser Video Preview (Compressed Output):</span>
                </span>
                <div className="overflow-hidden rounded-xl border border-white/10 bg-black max-w-xl mx-auto">
                  <video
                    controls
                    playsInline
                    src={compressedResult.url}
                    className="w-full max-h-[360px] aspect-video object-contain"
                  />
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* RESULT 2: AUDIO EXTRACTION RESULT */}
          {/* ======================================================== */}
          {extractedAudioResult && (
            <div className="rounded-xl border border-emerald-500/30 bg-[#0c182c] p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <Music className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="font-bold text-white text-sm">{extractedAudioResult.fileName}</div>
                    <div className="text-xs text-slate-400">
                      Format: <span className="font-semibold text-white">{extractedAudioResult.format}</span> &bull; Size:{' '}
                      <span className="font-mono text-emerald-400 font-semibold">{formatFileSize(extractedAudioResult.fileSize)}</span> &bull; Quality:{' '}
                      <span className="text-slate-300">{extractedAudioResult.bitrate}</span> &bull; Rate:{' '}
                      <span className="text-slate-300">{extractedAudioResult.sampleRate}</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => triggerDownload(extractedAudioResult.url, extractedAudioResult.fileName)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-[#1769FF] px-6 py-2.5 text-xs font-bold text-white shadow-lg shadow-emerald-500/20 hover:brightness-110 active:scale-95 transition-all self-start sm:self-auto"
                >
                  <Download className="h-4 w-4" />
                  <span>Download Extracted Audio ({extractedAudioResult.format})</span>
                </button>
              </div>

              {/* Stream Copy Status Tag */}
              <div className="p-3 rounded-lg bg-[#070B16] border border-white/10 flex items-center justify-between text-xs">
                <span className="text-slate-400">Extraction Method:</span>
                <span className={`font-mono font-bold px-2 py-0.5 rounded text-[11px] ${
                  extractedAudioResult.wasStreamCopied
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'bg-[#1769FF]/20 text-[#1769FF] border border-[#1769FF]/30'
                }`}>
                  {extractedAudioResult.wasStreamCopied
                    ? 'DIRECT STREAM COPY (-c:a copy, Lossless & Instant)'
                    : `TRANSCODED WITH VERIFIED ENCODER (${extractedAudioResult.channels}, ${extractedAudioResult.sampleRate})`}
                </span>
              </div>

              {/* In-Browser Audio Player Preview */}
              <div className="space-y-2">
                <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <Volume2 className="h-3.5 w-3.5 text-[#1769FF]" />
                  <span>In-Browser Audio Player Preview (Genuine Extracted Track):</span>
                </span>
                <audio
                  controls
                  src={extractedAudioResult.url}
                  className="w-full h-10 rounded-lg bg-[#070B16]"
                />
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* RESULT 3: CONVERTED VIDEO RESULT */}
          {/* ======================================================== */}
          {videoResult && !compressedResult && (
            <div className="rounded-xl border border-emerald-500/30 bg-[#0c182c] p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-bold text-white text-sm">{videoResult.fileName}</div>
                    <div className="text-xs text-slate-400">
                      Format: <span className="font-semibold text-white">{videoResult.format}</span> &bull; Res:{' '}
                      <span className="font-mono text-emerald-400 font-semibold">{videoResult.height}p</span> &bull; Size:{' '}
                      <span className="font-mono text-emerald-400 font-semibold">{formatFileSize(videoResult.fileSize)}</span> &bull; Time:{' '}
                      <span className="font-mono text-slate-300">{(videoResult.conversionTimeMs / 1000).toFixed(2)}s</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => triggerDownload(videoResult.url, videoResult.fileName)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-[#1769FF] px-6 py-2.5 text-xs font-bold text-white shadow-lg shadow-emerald-500/20 hover:brightness-110 active:scale-95 transition-all self-start sm:self-auto"
                >
                  <Download className="h-4 w-4" />
                  <span>Download Converted {videoResult.format}</span>
                </button>
              </div>

              {/* In-Browser Video Player Preview */}
              <div className="space-y-2">
                <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <Film className="h-3.5 w-3.5 text-[#1769FF]" />
                  <span>In-Browser Video Preview (Genuine FFmpeg Transcoded Output):</span>
                </span>
                <div className="overflow-hidden rounded-xl border border-white/10 bg-black max-w-xl mx-auto">
                  <video
                    controls
                    playsInline
                    src={videoResult.url}
                    className="w-full max-h-[360px] aspect-video object-contain"
                  />
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* RESULT 4: CONVERTED AUDIO RESULT */}
          {/* ======================================================== */}
          {audioResult && !extractedAudioResult && (
            <div className="rounded-xl border border-emerald-500/30 bg-[#0c182c] p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-bold text-white text-sm">{audioResult.fileName}</div>
                    <div className="text-xs text-slate-400">
                      Format: <span className="font-semibold text-white">{audioResult.format}</span> &bull; Size:{' '}
                      <span className="font-mono text-emerald-400 font-semibold">{formatFileSize(audioResult.fileSize)}</span> &bull; Time:{' '}
                      <span className="font-mono text-slate-300">{(audioResult.conversionTimeMs / 1000).toFixed(2)}s</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => triggerDownload(audioResult.url, audioResult.fileName)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-[#1769FF] px-6 py-2.5 text-xs font-bold text-white shadow-lg shadow-emerald-500/20 hover:brightness-110 active:scale-95 transition-all self-start sm:self-auto"
                >
                  <Download className="h-4 w-4" />
                  <span>Download Converted {audioResult.format}</span>
                </button>
              </div>

              {/* In-Browser Audio Player Preview */}
              <div className="space-y-2">
                <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <Volume2 className="h-3.5 w-3.5 text-[#1769FF]" />
                  <span>In-Browser Audio Preview (Genuine Transcoded Output):</span>
                </span>
                <audio
                  controls
                  src={audioResult.url}
                  className="w-full h-10 rounded-lg bg-[#070B16]"
                />
              </div>
            </div>
          )}

          {/* ACTION BUTTONS ROW */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
            <div className="text-xs text-slate-400 flex items-center gap-2">
              <FileCheck className="h-4 w-4 text-emerald-400" />
              <span>
                Source Input: <strong className="text-white font-mono">{mediaFile.name}</strong>{' '}
                ({formatFileSize(mediaFile.size)})
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
              {/* Quick test generator buttons */}
              {!mediaFile.rawFile && (
                <>
                  {isVideoProcessing ? (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={isProcessing}
                        onClick={handleGenerateTestVideo}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        <span>Sample Video (With Audio)</span>
                      </button>
                      <button
                        type="button"
                        disabled={isProcessing}
                        onClick={handleGenerateMutedTestVideo}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-red-500/20 bg-red-950/20 px-3 py-2 text-xs font-medium text-red-300 hover:bg-red-900/40 transition-colors"
                        title="Attach a muted video to test genuine audio stream detection"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        <span>Muted Video (Test Error)</span>
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={handleGenerateTestAudio}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Generate Sample WAV</span>
                    </button>
                  )}
                </>
              )}

              {/* Dynamic Execution Button per Tool Mode */}
              {activeMode === 'video_compression' ? (
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={handleStartRealVideoCompression}
                  className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl px-8 py-3.5 text-sm font-bold text-white transition-all shadow-xl ${
                    isProcessing
                      ? 'bg-slate-700 cursor-not-allowed opacity-80'
                      : 'bg-gradient-to-r from-[#FF1744] via-[#1769FF] to-[#A855F7] shadow-[#FF1744]/25 hover:brightness-110 active:scale-[0.98]'
                  }`}
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Compressing Video with FFmpeg...</span>
                    </>
                  ) : (
                    <>
                      <Layers className="h-4 w-4" />
                      <span>Start Video Compression (CRF {config.videoCompressionPreset?.toUpperCase() || 'BALANCED'})</span>
                    </>
                  )}
                </button>
              ) : activeMode === 'audio_extraction' ? (
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={handleStartRealAudioExtraction}
                  className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl px-8 py-3.5 text-sm font-bold text-white transition-all shadow-xl ${
                    isProcessing
                      ? 'bg-slate-700 cursor-not-allowed opacity-80'
                      : 'bg-gradient-to-r from-[#A855F7] via-[#FF1744] to-[#1769FF] shadow-[#A855F7]/25 hover:brightness-110 active:scale-[0.98]'
                  }`}
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Extracting Audio Stream with FFmpeg...</span>
                    </>
                  ) : (
                    <>
                      <Music className="h-4 w-4" />
                      <span>Extract Audio Track ({config.outputFormat})</span>
                    </>
                  )}
                </button>
              ) : isVideoProcessing ? (
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={handleStartRealVideoConversion}
                  className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl px-8 py-3.5 text-sm font-bold text-white transition-all shadow-xl ${
                    isProcessing
                      ? 'bg-slate-700 cursor-not-allowed opacity-80'
                      : 'bg-gradient-to-r from-[#1769FF] via-[#FF1744] to-[#A855F7] shadow-[#1769FF]/25 hover:brightness-110 active:scale-[0.98]'
                  }`}
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Transcoding Video with FFmpeg.wasm...</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4" />
                      <span>Start Real Video Conversion ({config.outputFormat})</span>
                    </>
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={handleStartRealAudioConversion}
                  className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl px-8 py-3.5 text-sm font-bold text-white transition-all shadow-xl ${
                    isProcessing
                      ? 'bg-slate-700 cursor-not-allowed opacity-80'
                      : 'bg-gradient-to-r from-[#FF1744] via-[#1769FF] to-[#A855F7] shadow-[#FF1744]/25 hover:brightness-110 active:scale-[0.98]'
                  }`}
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Transcoding Audio with FFmpeg.wasm...</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4" />
                      <span>Start Real Audio Conversion ({config.outputFormat})</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Privacy & Zero Server Retention Notice */}
          <div className="rounded-xl border border-white/5 bg-[#070B16]/50 p-4 text-xs text-slate-400 flex items-start gap-3">
            <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong className="text-slate-300">100% Client-Side WebAssembly Processing:</strong> Both audio and video encoding execute completely within your local browser. Media streams never touch an external server or cloud bucket. Virtual memory buffers are cleaned up immediately following encoding.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

