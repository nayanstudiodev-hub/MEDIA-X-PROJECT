import React, { useState } from 'react';
import { Mail, MessageSquare, Send, CheckCircle2, Clock, ShieldCheck, Sparkles } from 'lucide-react';

export const ContactSection: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    topic: 'Support',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;
    setSubmitted(true);
  };

  return (
    <section id="contact" className="py-16 sm:py-24 border-t border-white/10 bg-[#070B16]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Info Side */}
          <div className="lg:col-span-5 space-y-6">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#FF1744]">
              GET IN TOUCH
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Connect with the MEDIA X Engineering Team
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Have feedback, need assistance with a specialized codec container, or exploring high-volume media processing? Our engineering team is here to assist.
            </p>

            <div className="space-y-4 pt-4 border-t border-white/10 text-xs">
              <div className="flex items-center gap-3 text-slate-300">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#111A2D] text-[#1769FF] border border-white/10">
                  <Mail className="h-4 w-4" />
                </div>
                <div>
                  <span className="text-slate-500 block">Direct Inquiries</span>
                  <span className="font-semibold text-white">support@media-x.io</span>
                </div>
              </div>

              <div className="flex items-center gap-3 text-slate-300">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#111A2D] text-emerald-400 border border-white/10">
                  <Clock className="h-4 w-4" />
                </div>
                <div>
                  <span className="text-slate-500 block">Response Benchmark</span>
                  <span className="font-semibold text-white">&lt; 12 Hours SLA</span>
                </div>
              </div>

              <div className="flex items-center gap-3 text-slate-300">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#111A2D] text-[#A855F7] border border-white/10">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div>
                  <span className="text-slate-500 block">Security Inquiries</span>
                  <span className="font-semibold text-white">security@media-x.io</span>
                </div>
              </div>
            </div>
          </div>

          {/* Form Side */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-white/10 bg-[#111A2D] p-6 sm:p-8 shadow-2xl relative">
              {submitted ? (
                <div className="text-center py-12 space-y-4 animate-in fade-in duration-300">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                    <CheckCircle2 className="h-7 w-7" />
                  </div>
                  <h3 className="text-xl font-bold text-white">Transmission Received</h3>
                  <p className="text-xs text-slate-300 max-w-md mx-auto leading-relaxed">
                    Thank you, <strong className="text-white">{formData.name}</strong>. Your message regarding <span className="text-[#1769FF] font-semibold">{formData.topic}</span> has been logged. An engineer will follow up shortly at <span className="font-mono text-slate-200">{formData.email}</span>.
                  </p>
                  <button
                    onClick={() => {
                      setSubmitted(false);
                      setFormData({ name: '', email: '', topic: 'Support', message: '' });
                    }}
                    className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/15 transition-colors"
                  >
                    <span>Send Another Message</span>
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        Your Name
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Alex Morgan"
                        className="w-full rounded-xl border border-white/10 bg-[#070B16] px-4 py-3 text-xs text-white placeholder-slate-500 focus:border-[#FF1744] focus:outline-none focus:ring-1 focus:ring-[#FF1744] transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        Email Address
                      </label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="alex@organization.com"
                        className="w-full rounded-xl border border-white/10 bg-[#070B16] px-4 py-3 text-xs text-white placeholder-slate-500 focus:border-[#1769FF] focus:outline-none focus:ring-1 focus:ring-[#1769FF] transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Subject / Topic
                    </label>
                    <select
                      value={formData.topic}
                      onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                      className="w-full rounded-xl border border-white/10 bg-[#070B16] px-4 py-3 text-xs text-white focus:border-[#A855F7] focus:outline-none focus:ring-1 focus:ring-[#A855F7] transition-colors"
                    >
                      <option value="Support">Technical Support &amp; Conversion Question</option>
                      <option value="Codec Request">Feature / Format Codec Request</option>
                      <option value="Direct Link">Direct Media URL Protocol Inquiry</option>
                      <option value="API Enterprise">High-Volume Batch API &amp; Enterprise</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Message
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Describe your inquiry, file codec specifics, or questions..."
                      className="w-full rounded-xl border border-white/10 bg-[#070B16] px-4 py-3 text-xs text-white placeholder-slate-500 focus:border-[#FF1744] focus:outline-none focus:ring-1 focus:ring-[#FF1744] transition-colors"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FF1744] via-[#1769FF] to-[#A855F7] py-3.5 text-xs font-semibold text-white shadow-lg shadow-[#1769FF]/20 hover:brightness-110 active:scale-[0.99] transition-all"
                  >
                    <Send className="h-4 w-4" />
                    <span>Transmit Message</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
