import { FFmpeg } from '@ffmpeg/ffmpeg';
import { toBlobURL } from '@ffmpeg/util';

let ffmpegInstance: FFmpeg | null = null;
let isLoaded = false;
let isLoading = false;
let loadPromise: Promise<FFmpeg> | null = null;
let isCurrentlyTranscoding = false;

export const isEngineReady = () => isLoaded;
export const isEngineBusy = () => isCurrentlyTranscoding;
export const setEngineBusy = (busy: boolean) => {
  isCurrentlyTranscoding = busy;
};

/**
 * Checks available device memory where supported and returns guidance
 */
export const checkDeviceMemory = (
  fileSizeBytes: number,
  isVideo: boolean = false
): { ok: boolean; warning?: string } => {
  const sizeMb = fileSizeBytes / (1024 * 1024);

  if (typeof navigator !== 'undefined' && 'deviceMemory' in navigator) {
    const memoryGb = (navigator as { deviceMemory?: number }).deviceMemory;
    if (memoryGb && memoryGb <= 2) {
      if (sizeMb > 30) {
        return {
          ok: true,
          warning: `Low device RAM detected (~${memoryGb} GB on Android/Mobile). Converting a ${sizeMb.toFixed(1)} MB file in WebAssembly requires close memory monitoring. Choose 240p or 360p for highest stability.`,
        };
      }
    }
  }

  // Warn on large video files for in-browser single-threaded WASM
  if (isVideo && sizeMb > 75) {
    return {
      ok: true,
      warning: `Large video file (${sizeMb.toFixed(1)} MB). In-browser WebAssembly processing is memory-intensive. For best stability on Android Chrome, shorter clips (<50 MB) or lower resolutions are recommended.`,
    };
  }

  if (!isVideo && sizeMb > 150) {
    return {
      ok: true,
      warning: `Notice: Large audio file (${sizeMb.toFixed(1)} MB) requires significant WebAssembly heap allocation.`,
    };
  }

  return { ok: true };
};

/**
 * Loads and initializes the single-threaded FFmpeg.wasm singleton instance
 * Shared across Audio Conversion, Video Conversion, Video Compression, and Audio Extraction.
 */
export const loadFFmpeg = async (onStatus?: (msg: string) => void): Promise<FFmpeg> => {
  if (isLoaded && ffmpegInstance) {
    return ffmpegInstance;
  }

  if (isLoading && loadPromise) {
    return loadPromise;
  }

  isLoading = true;
  loadPromise = (async () => {
    try {
      const ffmpeg = new FFmpeg();
      ffmpegInstance = ffmpeg;

      onStatus?.('Initializing single-threaded WebAssembly runtime...');

      // Load local core assets from /public/ffmpeg/
      try {
        const coreURL = await toBlobURL('/ffmpeg/ffmpeg-core.js', 'text/javascript');
        const wasmURL = await toBlobURL('/ffmpeg/ffmpeg-core.wasm', 'application/wasm');
        await ffmpeg.load({ coreURL, wasmURL });
      } catch (localErr) {
        onStatus?.('Connecting to CDN WebAssembly mirrors...');
        const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm';
        const coreURL = await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript');
        const wasmURL = await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm');
        await ffmpeg.load({ coreURL, wasmURL });
      }

      isLoaded = true;
      isLoading = false;
      onStatus?.('FFmpeg.wasm media engine ready');
      return ffmpeg;
    } catch (err: unknown) {
      isLoading = false;
      loadPromise = null;
      const errorMsg = err instanceof Error ? err.message : String(err);
      if (
        errorMsg.includes('memory') ||
        errorMsg.includes('Out of memory') ||
        errorMsg.includes('allocation')
      ) {
        throw new Error(
          'Device out of memory: The browser could not allocate WebAssembly memory for the transcoding engine. Please close other apps/tabs and try again.'
        );
      }
      throw new Error(`Failed to load WebAssembly media engine: ${errorMsg}`);
    }
  })();

  return loadPromise;
};
