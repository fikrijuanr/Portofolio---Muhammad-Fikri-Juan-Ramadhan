import React, { useState } from 'react';
import {
  Mail,
  Linkedin,
  Github,
  Instagram,
  Globe,
  ArrowUpRight,
  Copy,
  Check,
  SlidersHorizontal,
  Lock,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { SocialLinkItem } from '../data/portfolioConfig';

export const ContactSection: React.FC = () => {
  const { config, openEditor, isAdminUnlocked } = usePortfolio();
  const [name, setName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [topic, setTopic] = useState('General Inquiry');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState('');

  const getIcon = (platform: SocialLinkItem['platform']) => {
    switch (platform) {
      case 'email':
        return Mail;
      case 'linkedin':
        return Linkedin;
      case 'github':
        return Github;
      case 'instagram':
        return Instagram;
      default:
        return Globe;
    }
  };

  const formattedMessage = `Name: ${name || 'Visitor'}\nEmail: ${
    senderEmail || 'Not provided'
  }\nTopic: ${topic}\n\n${message}`;

  const handleComposeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      setNotice('Please enter a short message first.');
      return;
    }

    const configuredEmail =
      config.contact.email.trim() ||
      config.contact.links.find((l) => l.platform === 'email' && l.href)?.href.replace('mailto:', '');

    if (configuredEmail) {
      const subject = encodeURIComponent(`[Portfolio Inquiry] ${topic} — ${name || 'Visitor'}`);
      const body = encodeURIComponent(formattedMessage);
      window.location.href = `mailto:${configuredEmail}?subject=${subject}&body=${body}`;
      setNotice('Opening your email client with the prepared message.');
    } else {
      navigator.clipboard?.writeText(formattedMessage);
      setCopied(true);
      setNotice(
        'Message copied to clipboard. Add your email address in Customize Portfolio to enable direct mailto links.'
      );
      setTimeout(() => setCopied(false), 3000);
    }
  };

  const handleCopyMessage = async () => {
    if (!message.trim()) {
      setNotice('Write a message before copying.');
      return;
    }
    try {
      await navigator.clipboard.writeText(formattedMessage);
      setCopied(true);
      setNotice('Inquiry text copied to clipboard.');
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setNotice('Unable to access clipboard in this browser context.');
    }
  };

  return (
    <section id="contact" className="py-20 sm:py-28 border-b border-white/[0.06]">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Column: Headline & Direct Channels */}
          <div className="lg:col-span-6">
            <p className="font-mono-tech text-xs tracking-[0.16em] uppercase text-[#8B9CFF] mb-3">
              Connect &amp; Collaborate
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#F1F3F6] mb-4">
              {config.contact.headline}
            </h2>
            <p className="text-[15px] sm:text-base text-[#9AA4B2] leading-relaxed max-w-lg mb-8">
              {config.contact.supportingText}
            </p>

            {/* Configurable Channels */}
            <div className="space-y-3 mb-6">
              {config.contact.links.map((link) => {
                const Icon = getIcon(link.platform);
                const isConfigured = Boolean(link.href && link.href.trim());

                if (isConfigured) {
                  const isMail = link.platform === 'email' && !link.href.startsWith('mailto:');
                  const targetHref = isMail ? `mailto:${link.href}` : link.href;
                  return (
                    <a
                      key={link.id}
                      href={targetHref}
                      target={link.platform === 'email' ? undefined : '_blank'}
                      rel={link.platform === 'email' ? undefined : 'noopener noreferrer'}
                      className="group flex items-center justify-between gap-4 p-4 rounded-xl bg-[#11151C] border border-white/[0.08] hover:border-[#8B9CFF]/60 transition-colors"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-10 h-10 rounded-lg bg-[#171C25] border border-white/10 flex items-center justify-center text-[#8B9CFF] shrink-0">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <span className="block font-mono-tech text-[11px] uppercase tracking-wider text-[#9AA4B2]">
                            {link.label}
                          </span>
                          <span className="block text-sm font-medium text-[#F1F3F6] truncate">
                            {link.value || link.href}
                          </span>
                        </div>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-[#9AA4B2] group-hover:text-[#53D6BB] shrink-0" />
                    </a>
                  );
                }

                return (
                  <button
                    key={link.id}
                    type="button"
                    onClick={openEditor}
                    className="w-full text-left flex items-center justify-between gap-4 p-4 rounded-xl bg-[#11151C]/60 border border-dashed border-white/[0.12] hover:border-[#8B9CFF]/45 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-[#171C25] border border-white/10 flex items-center justify-center text-[#9AA4B2] shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <span className="block font-mono-tech text-[11px] uppercase tracking-wider text-[#9AA4B2]">
                          {link.label}
                        </span>
                        <span className="block text-sm text-[#9AA4B2] truncate">
                          {link.value}
                        </span>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#8B9CFF] shrink-0">
                      {isAdminUnlocked ? (
                        <SlidersHorizontal className="w-3.5 h-3.5" />
                      ) : (
                        <Lock className="w-3.5 h-3.5" />
                      )}
                      <span>Configure</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Structured Inquiry Composer */}
          <div className="lg:col-span-6 rounded-2xl bg-[#11151C] border border-white/[0.08] p-6 sm:p-8">
            <h3 className="font-display text-xl font-semibold text-[#F1F3F6] mb-1.5">
              Prepare an Inquiry
            </h3>
            <p className="text-xs sm:text-sm text-[#9AA4B2] mb-6">
              Draft your message below to open your email application or copy a formatted note.
            </p>

            <form onSubmit={handleComposeSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block font-mono-tech text-xs text-[#9AA4B2] mb-1.5"
                  >
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#090B0F] border border-white/12 text-sm text-[#F1F3F6] placeholder:text-[#9AA4B2]/50 focus:outline-none focus:border-[#8B9CFF]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block font-mono-tech text-xs text-[#9AA4B2] mb-1.5"
                  >
                    Your Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#090B0F] border border-white/12 text-sm text-[#F1F3F6] placeholder:text-[#9AA4B2]/50 focus:outline-none focus:border-[#8B9CFF]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-topic"
                  className="block font-mono-tech text-xs text-[#9AA4B2] mb-1.5"
                >
                  Area of Discussion
                </label>
                <select
                  id="contact-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#090B0F] border border-white/12 text-sm text-[#F1F3F6] focus:outline-none focus:border-[#8B9CFF]"
                >
                  <option value="General Inquiry">General Inquiry</option>
                  <option value="ERP Operations & Support">ERP Operations &amp; Support</option>
                  <option value="IT Support & Infrastructure">IT Support &amp; Infrastructure</option>
                  <option value="Network & NOC Operations">Network &amp; NOC Operations</option>
                  <option value="AI-Assisted Application Prototype">
                    AI-Assisted Application Prototype
                  </option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block font-mono-tech text-xs text-[#9AA4B2] mb-1.5"
                >
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share context about your project, technical challenge, or role opportunity..."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#090B0F] border border-white/12 text-sm text-[#F1F3F6] placeholder:text-[#9AA4B2]/50 focus:outline-none focus:border-[#8B9CFF]"
                />
              </div>

              {notice && (
                <p className="text-xs text-[#53D6BB] leading-relaxed" role="status">
                  {notice}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#8B9CFF] text-[#090B0F] text-sm font-semibold hover:bg-[#9FADFF] transition-colors cursor-pointer min-h-[44px]"
                >
                  <Mail className="w-4 h-4" />
                  <span>Compose Email</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyMessage}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#171C25] border border-white/12 text-sm font-medium text-[#F1F3F6] hover:border-[#53D6BB]/60 transition-colors cursor-pointer min-h-[44px]"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-[#53D6BB]" />
                  ) : (
                    <Copy className="w-4 h-4 text-[#9AA4B2]" />
                  )}
                  <span>{copied ? 'Copied' : 'Copy Message'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
