import React, { useState } from 'react';
import { Mail, ArrowRight, Instagram, Twitter, Facebook, Sparkles } from 'lucide-react';

interface FooterProps {
  setTab: (tab: string) => void;
}

export default function Footer({ setTab }: FooterProps) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 5000);
    }
  };

  return (
    <footer className="bg-zinc-950 text-white pt-16 pb-12 mt-auto border-t border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 pb-12 border-b border-zinc-800">
          
          {/* Brand Info */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold font-display tracking-[0.25em]">WALKIN</h3>
            <p className="text-zinc-400 text-xs leading-relaxed max-w-xs">
              Designing premium footwear silhouettes engineered for comfort, crafted for luxury, and built for modern urban exploration. We combine minimal design with performance technology.
            </p>
            <div className="flex space-x-4 pt-2">
              <a href="#" className="text-zinc-400 hover:text-white transition-colors" aria-label="Instagram">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="#" className="text-zinc-400 hover:text-white transition-colors" aria-label="Twitter">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="#" className="text-zinc-400 hover:text-white transition-colors" aria-label="Facebook">
                <Facebook className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Navigational Links */}
          <div>
            <h4 className="text-xs font-display font-semibold uppercase tracking-[0.2em] text-zinc-300 mb-5">Collections</h4>
            <ul className="space-y-3 text-xs text-zinc-400">
              <li>
                <button
                  id="footer-col-streetwear"
                  onClick={() => setTab('shop')}
                  className="hover:text-white transition-colors focus:outline-none cursor-pointer"
                >
                  Streetwear Classics
                </button>
              </li>
              <li>
                <button
                  id="footer-col-performance"
                  onClick={() => setTab('shop')}
                  className="hover:text-white transition-colors focus:outline-none cursor-pointer"
                >
                  Performance Runners
                </button>
              </li>
              <li>
                <button
                  id="footer-col-minimalist"
                  onClick={() => setTab('shop')}
                  className="hover:text-white transition-colors focus:outline-none cursor-pointer"
                >
                  Minimalist Courts
                </button>
              </li>
              <li>
                <button
                  id="footer-col-new"
                  onClick={() => setTab('shop')}
                  className="hover:text-white transition-colors focus:outline-none cursor-pointer"
                >
                  New Arrivals
                </button>
              </li>
            </ul>
          </div>

          {/* Support / Help */}
          <div>
            <h4 className="text-xs font-display font-semibold uppercase tracking-[0.2em] text-zinc-300 mb-5">Experience</h4>
            <ul className="space-y-3 text-xs text-zinc-400">
              <li>
                <button
                  id="footer-exp-about"
                  onClick={() => setTab('about')}
                  className="hover:text-white transition-colors focus:outline-none cursor-pointer"
                >
                  Our Story
                </button>
              </li>
              <li>
                <button
                  id="footer-exp-contact"
                  onClick={() => setTab('contact')}
                  className="hover:text-white transition-colors focus:outline-none cursor-pointer"
                >
                  Contact Support
                </button>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors">Size Guide</a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors">Returns & Shipping Policy</a>
              </li>
            </ul>
          </div>

          {/* Newsletter Form */}
          <div className="space-y-4">
            <h4 className="text-xs font-display font-semibold uppercase tracking-[0.2em] text-zinc-300">Newsletter</h4>
            <p className="text-zinc-400 text-xs">Subscribe to receive private collection previews, exclusive events, and 10% off your first sneaker purchase.</p>
            
            <form onSubmit={handleSubscribe} className="relative mt-2">
              <input
                id="footer-newsletter-email"
                type="email"
                placeholder="Enter your email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 focus:border-white text-zinc-200 text-xs py-3 pl-3 pr-10 rounded-none focus:outline-none transition-colors font-sans"
              />
              <button
                id="footer-newsletter-submit"
                type="submit"
                className="absolute right-0 top-0 bottom-0 px-3 bg-zinc-800 hover:bg-white hover:text-zinc-950 transition-colors cursor-pointer flex items-center justify-center"
                aria-label="Subscribe"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {subscribed && (
              <p className="text-[11px] text-zinc-300 flex items-center gap-1.5 font-display mt-2">
                <Sparkles className="w-3 h-3 text-yellow-400 animate-pulse" />
                Welcome to Walkin. Check your inbox for 10% off.
              </p>
            )}
          </div>

        </div>

        {/* Footer Base */}
        <div className="flex flex-col sm:flex-row items-center justify-between pt-8 text-[11px] text-zinc-500 font-mono">
          <p>© {new Date().getFullYear()} Walkin Footwear Inc. All rights reserved.</p>
          <div className="flex space-x-6 mt-4 sm:mt-0">
            <a href="#" className="hover:text-zinc-300 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-zinc-300 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-zinc-300 transition-colors">Sitemap</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
