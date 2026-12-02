import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { PROFILE } from '../data/profile';
import MagneticButton from './MagneticButton';

export const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'journey', label: 'Journey' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'contact', label: 'Contact' },
] as const;

interface NavbarProps {
  activeSection: string;
  reducedMotion: boolean;
  onNavigate: (sectionId: string) => void;
}

export default function Navbar({
  activeSection,
  reducedMotion,
  onNavigate,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(sectionId);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 ${
        scrolled
          ? 'py-2.5 bg-[#05070D]/92 border-b border-white/[0.09] shadow-[0_8px_32px_rgba(0,0,0,0.45)]'
          : 'py-4 bg-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 sm:gap-6">
        <a
          href="#home"
          onClick={(e) => handleLinkClick(e, 'home')}
          className="font-display text-lg sm:text-xl font-bold tracking-[0.16em] text-white hover:text-[#60A5FA] transition-colors whitespace-nowrap shrink-0"
          aria-label="AMAN — Back to top"
        >
          {PROFILE.brand}
        </a>

        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-6 xl:gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => handleLinkClick(e, item.id)}
                className={`group relative py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive ? 'text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                <span>{item.label}</span>

                {!isActive && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-white/45 origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-200 ease-out"
                  />
                )}

                {isActive && (
                  <motion.span
                    layoutId="nav-active-underline"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-gradient-to-r from-[#3B82F6] via-[#38BDF8] to-[#8B5CF6] shadow-[0_0_12px_rgba(59,130,246,0.85)]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <div className="hidden sm:block">
            <MagneticButton
              as="a"
              href="#contact"
              variant="primary"
              reducedMotion={reducedMotion}
              magneticStrength={0.2}
              onClick={(e) => handleLinkClick(e, 'contact')}
              className="px-4 py-2 text-xs sm:text-sm min-h-[42px]"
            >
              Let&apos;s Connect
            </MagneticButton>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-white/10 bg-[#0B0F1A] text-slate-200 hover:text-white hover:border-[#3B82F6]/50 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => setMobileOpen(false)}
              className="lg:hidden fixed inset-0 top-[60px] bg-black/55 -z-10"
            />
            <motion.nav
              id="mobile-navigation-drawer"
              aria-label="Mobile navigation"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="lg:hidden mt-2 mx-3 sm:mx-4 rounded-xl border border-white/12 bg-[#0A0D16] p-4 shadow-2xl max-h-[calc(100dvh-5.5rem)] overflow-y-auto"
            >
              <ul className="flex flex-col divide-y divide-white/[0.06]">
                {NAV_ITEMS.map((item) => {
                  const isActive = activeSection === item.id;
                  return (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        onClick={(e) => handleLinkClick(e, item.id)}
                        className={`flex items-center justify-between py-3 px-2 text-sm font-medium transition-colors min-h-[46px] ${
                          isActive ? 'text-[#60A5FA]' : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        <span>{item.label}</span>
                        {isActive && (
                          <span className="font-mono text-xs text-[#60A5FA]">Current</span>
                        )}
                      </a>
                    </li>
                  );
                })}
              </ul>
              <div className="pt-3 mt-2 border-t border-white/[0.08]">
                <a
                  href="#contact"
                  onClick={(e) => handleLinkClick(e, 'contact')}
                  className="flex items-center justify-center w-full py-3 px-4 rounded-lg bg-[#2563EB] hover:bg-[#3B82F6] text-sm font-medium text-white transition-colors min-h-[46px]"
                >
                  Let&apos;s Connect
                </a>
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
