import React from 'react';
import { X, ShieldCheck, Lock, EyeOff, ServerOff, Database } from 'lucide-react';

interface PrivacyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PrivacyModal: React.FC<PrivacyModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl rounded-2xl border border-white/15 bg-[#111A2D] p-6 sm:p-8 shadow-2xl text-slate-300 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">MEDIA X Privacy Constitution</h2>
              <span className="text-xs text-slate-400">Zero Retention Policy &bull; Direct Media Protocol</span>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close dialog"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        <div className="space-y-4 text-xs leading-relaxed max-h-[60vh] overflow-y-auto pr-2">
          <div className="rounded-xl bg-[#070B16] p-4 border border-white/5 space-y-2">
            <div className="flex items-center gap-2 text-white font-bold text-sm">
              <ServerOff className="h-4 w-4 text-[#FF1744]" />
              <span>1. Zero File Retention Guarantee</span>
            </div>
            <p className="text-slate-400">
              MEDIA X does not maintain persistent file storage databases. All uploaded audio, video streams, or direct remote media links exist strictly in volatile memory or local client-side WebAssembly buffers during the conversion cycle. Once your browser session terminates or you download the final file, intermediate buffers are expunged immediately.
            </p>
          </div>

          <div className="rounded-xl bg-[#070B16] p-4 border border-white/5 space-y-2">
            <div className="flex items-center gap-2 text-white font-bold text-sm">
              <Lock className="h-4 w-4 text-[#1769FF]" />
              <span>2. Authorized Direct Media URLs Only</span>
            </div>
            <p className="text-slate-400">
              Our direct stream parser only processes publicly accessible, authorized HTTP/HTTPS media endpoints. We do not decrypt DRM, bypass subscription firewalls, or rip content from unauthorized closed networks. Users are responsible for ensuring they possess rights to transcode the remote media streams they provide.
            </p>
          </div>

          <div className="rounded-xl bg-[#070B16] p-4 border border-white/5 space-y-2">
            <div className="flex items-center gap-2 text-white font-bold text-sm">
              <EyeOff className="h-4 w-4 text-[#A855F7]" />
              <span>3. No Third-Party Tracking or Telemetry Harvesting</span>
            </div>
            <p className="text-slate-400">
              We despise intrusive advertising trackers and analytics profiling. MEDIA X operates with zero marketing surveillance pixels, zero biometric scans, and zero behavioral telemetry sales.
            </p>
          </div>

          <div className="rounded-xl bg-[#070B16] p-4 border border-white/5 space-y-2">
            <div className="flex items-center gap-2 text-white font-bold text-sm">
              <Database className="h-4 w-4 text-emerald-400" />
              <span>4. Data Ownership</span>
            </div>
            <p className="text-slate-400">
              All converted audio stems, video files, and metadata remain the sole intellectual property of the user. MEDIA X claims zero license, ownership, or derivative rights over any content processed on this platform.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-white/10 text-xs">
          <span className="text-slate-500">Effective Revision: 2026.01</span>
          <button
            onClick={onClose}
            className="rounded-xl bg-white/10 px-5 py-2 font-semibold text-white hover:bg-white/15 transition-colors"
          >
            Acknowledge &amp; Close
          </button>
        </div>
      </div>
    </div>
  );
};
