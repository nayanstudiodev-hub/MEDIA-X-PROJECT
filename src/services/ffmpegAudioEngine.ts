import { fetchFile } from '@ffmpeg/util';
import { ConvertedAudioResult, ConversionConfig } from '../types';
import { loadFFmpeg, isEngineReady, isEngineBusy, setEngineBusy, checkDeviceMemory } from './ffmpegCore';

export { isEngineReady, checkDeviceMemory, loadFFmpeg };

/**
 * Executes authentic in-browser audio conversion using shared FFmpeg.wasm singleton
 */
export const convertAudioWithFFmpeg = async (
  file: File,
  config: ConversionConfig,
  onProgress: (percent: number, logMsg?: string) => void
): Promise<ConvertedAudioResult> => {
  // Empty file check
  if (!file || file.size === 0) {
    throw new Error('Cannot process empty or 0-byte audio file.');
  }

  // Concurrency check
  if (isEngineBusy()) {
    throw new Error('Another conversion is currently in progress. Please wait for it to complete.');
  }

  setEngineBusy(true);
  const startTime = performance.now();

  // Verify memory requirements
  const memoryCheck = checkDeviceMemory(file.size, false);
  if (memoryCheck.warning) {
    onProgress(2, memoryCheck.warning);
  }

  onProgress(5, 'Loading WebAssembly audio engine...');
  const ffmpeg = await loadFFmpeg((msg) => onProgress(10, msg));

  // Determine input extension
  const rawExt = file.name.split('.').pop()?.toLowerCase() || 'mp3';
  const validInputs = ['mp3', 'wav', 'aac', 'flac', 'ogg', 'm4a', 'opus', 'wma', 'aiff'];
  if (!validInputs.includes(rawExt)) {
    setEngineBusy(false);
    throw new Error(`Input format "${rawExt.toUpperCase()}" is not supported. Supported: MP3, WAV, AAC, FLAC, OGG, M4A, OPUS.`);
  }

  // Target output extension
  const targetFormat = config.outputFormat.toLowerCase();
  const validOutputs = ['mp3', 'wav', 'aac', 'flac', 'ogg', 'm4a'];
  if (!validOutputs.includes(targetFormat)) {
    setEngineBusy(false);
    throw new Error(`Output format "${config.outputFormat}" is not supported by this audio engine. Supported: MP3, WAV, AAC, FLAC, OGG, M4A.`);
  }

  // Unique virtual file names
  const timestamp = Date.now();
  const inputFileName = `in_${timestamp}.${rawExt}`;
  const outputFileName = `out_${timestamp}.${targetFormat}`;

  onProgress(15, `Buffering "${file.name}" into virtual memory...`);

  // Write file to FFmpeg virtual FS
  const fileData = await fetchFile(file);
  await ffmpeg.writeFile(inputFileName, fileData);

  // Parse conversion parameters
  let bitrateStr = '320k';
  if (config.audioBitrate.includes('128')) bitrateStr = '128k';
  else if (config.audioBitrate.includes('192')) bitrateStr = '192k';
  else if (config.audioBitrate.includes('256')) bitrateStr = '256k';
  else if (config.audioBitrate.includes('320')) bitrateStr = '320k';

  // Sample Rate: 22050, 32000, 44100, 48000
  let sampleRateStr = '44100';
  if (config.audioSampleRate.includes('22050')) sampleRateStr = '22050';
  else if (config.audioSampleRate.includes('32000')) sampleRateStr = '32000';
  else if (config.audioSampleRate.includes('48000') || config.audioSampleRate.includes('48.0')) sampleRateStr = '48000';
  else if (config.audioSampleRate.includes('44100') || config.audioSampleRate.includes('44.1')) sampleRateStr = '44100';

  // Channels: Stereo (2) or Mono (1)
  const channelsStr = config.audioChannels.includes('Mono') ? '1' : '2';

  // Build FFmpeg command arguments
  const ffmpegArgs: string[] = ['-i', inputFileName, '-vn'];

  // Add format-specific encoder parameters
  switch (targetFormat) {
    case 'mp3':
      ffmpegArgs.push('-c:a', 'libmp3lame', '-b:a', bitrateStr, '-ar', sampleRateStr, '-ac', channelsStr);
      break;
    case 'wav':
      // Uncompressed 16-bit PCM
      ffmpegArgs.push('-c:a', 'pcm_s16le', '-ar', sampleRateStr, '-ac', channelsStr);
      break;
    case 'aac':
      ffmpegArgs.push('-c:a', 'aac', '-b:a', bitrateStr, '-ar', sampleRateStr, '-ac', channelsStr);
      break;
    case 'flac':
      // Lossless compression
      ffmpegArgs.push('-c:a', 'flac', '-ar', sampleRateStr, '-ac', channelsStr);
      break;
    case 'ogg':
      // Vorbis in Ogg container
      ffmpegArgs.push('-c:a', 'libvorbis', '-b:a', bitrateStr, '-ar', sampleRateStr, '-ac', channelsStr);
      break;
    case 'm4a':
      // AAC in MP4 container
      ffmpegArgs.push('-c:a', 'aac', '-b:a', bitrateStr, '-ar', sampleRateStr, '-ac', channelsStr);
      break;
    default:
      ffmpegArgs.push('-b:a', bitrateStr, '-ar', sampleRateStr, '-ac', channelsStr);
  }

  ffmpegArgs.push(outputFileName);

  // Set up progress tracking
  const progressHandler = ({ progress, time }: { progress: number; time: number }) => {
    // progress in ffmpeg 0.12 is 0.0 to 1.0 (sometimes slightly > 1.0 at completion)
    const normalized = Math.min(99, Math.max(15, Math.round(15 + progress * 80)));
    onProgress(normalized, `Transcoding elementary stream (${normalized}%)...`);
  };

  const logHandler = ({ message }: { message: string }) => {
    // Check for critical memory or codec errors in ffmpeg logs
    if (message.toLowerCase().includes('out of memory') || message.includes('cannot allocate')) {
      throw new Error('Device out of memory while allocating audio frame buffers.');
    }
  };

  ffmpeg.on('progress', progressHandler);
  ffmpeg.on('log', logHandler);

  onProgress(20, `Transcoding to ${config.outputFormat} (${bitrateStr}, ${sampleRateStr}Hz, ${channelsStr === '1' ? 'Mono' : 'Stereo'})...`);

  try {
    // Run FFmpeg transcoding command
    const exitCode = await ffmpeg.exec(ffmpegArgs);

    if (exitCode !== 0) {
      throw new Error(`FFmpeg transcoding failed with exit code ${exitCode}. Please verify that the audio file is not corrupt.`);
    }

    onProgress(95, 'Reading finalized audio buffer from virtual memory...');

    // Read converted binary data from virtual FS
    const outputData = await ffmpeg.readFile(outputFileName);

    // Convert outputData to Uint8Array/ArrayBuffer for Blob creation
    let buffer: Uint8Array;
    if (typeof outputData === 'string') {
      buffer = new TextEncoder().encode(outputData);
    } else {
      buffer = outputData as Uint8Array;
    }

    // Determine correct MIME type
    const mimeMap: Record<string, string> = {
      mp3: 'audio/mpeg',
      wav: 'audio/wav',
      aac: 'audio/aac',
      flac: 'audio/flac',
      ogg: 'audio/ogg',
      m4a: 'audio/mp4',
    };
    const mimeType = mimeMap[targetFormat] || 'audio/mpeg';
    const copyBuffer = new Uint8Array(buffer.byteLength);
    copyBuffer.set(buffer);
    const blob = new Blob([copyBuffer.buffer as ArrayBuffer], { type: mimeType });
    const url = URL.createObjectURL(blob);

    const baseName = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
    const finalFileName = `${baseName}_converted.${targetFormat}`;

    const endTime = performance.now();
    const durationMs = Math.round(endTime - startTime);

    onProgress(100, `Conversion completed successfully in ${(durationMs / 1000).toFixed(1)}s!`);

    return {
      blob,
      url,
      fileName: finalFileName,
      fileSize: blob.size,
      format: config.outputFormat,
      durationSeconds: Math.round(durationMs / 1000),
      conversionTimeMs: durationMs,
    };
  } finally {
    setEngineBusy(false);

    // Crucial Requirement #14: Clear temporary files after conversion
    try {
      await ffmpeg.deleteFile(inputFileName);
    } catch {
      // Ignore if file doesn't exist
    }
    try {
      await ffmpeg.deleteFile(outputFileName);
    } catch {
      // Ignore if file doesn't exist
    }

    // Remove event listeners
    ffmpeg.off('progress', progressHandler);
    ffmpeg.off('log', logHandler);
  }
};
