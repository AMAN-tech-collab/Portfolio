import { ArrowUp, Github, Linkedin, Mail } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { NAV_ITEMS } from './Navbar';

interface FooterProps {
  onNavigate: (sectionId: string) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#05070D]/82 border-t border-white/[0.08]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pb-8 border-b border-white/[0.06]">
          <div className="min-w-0">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('home');
              }}
              className="font-display text-xl font-bold tracking-[0.14em] text-white hover:text-[#60A5FA] transition-colors"
            >
              {PROFILE.brandExtended}
            </a>
            <p className="mt-2 text-sm text-slate-400">
              {PROFILE.name} · B.Tech CST, Delhi Technical Campus
            </p>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-5 sm:gap-x-6 gap-y-2">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.id);
                }}
                className="py-1.5 text-sm text-slate-400 hover:text-white transition-colors whitespace-nowrap"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Aman Kumar on GitHub"
              className="inline-flex items-center justify-center w-11 h-11 rounded-lg border border-white/10 bg-[#0B0F1A] text-slate-300 hover:text-white hover:border-[#3B82F6]/50 transition-colors"
            >
              <Github className="w-4 h-4" />
            </a>
            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Aman Kumar on LinkedIn"
              className="inline-flex items-center justify-center w-11 h-11 rounded-lg border border-white/10 bg-[#0B0F1A] text-slate-300 hover:text-white hover:border-[#3B82F6]/50 transition-colors"
            >
              <Linkedin className="w-4 h-4" />
            </a>
            <a
              href={`mailto:${PROFILE.email}`}
              aria-label="Email Aman Kumar"
              className="inline-flex items-center justify-center w-11 h-11 rounded-lg border border-white/10 bg-[#0B0F1A] text-slate-300 hover:text-white hover:border-[#3B82F6]/50 transition-colors"
            >
              <Mail className="w-4 h-4" />
            </a>
          </div>
        </div>

        <div className="pt-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <p className="font-mono tabular-nums">
            © {currentYear} {PROFILE.name}. Crafted with React, Three.js &amp; Tailwind CSS.
          </p>

          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors cursor-pointer min-h-[44px] sm:min-h-[36px]"
          >
            <span>Back to top</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
