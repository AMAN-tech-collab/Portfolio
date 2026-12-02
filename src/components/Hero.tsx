import {
  ArrowDown,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  User,
} from 'lucide-react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { useRef, useState } from 'react';
import amanProfileImg from '../assets/aman-profile.png';
import { PROFILE } from '../data/profile';
import type { AtmospherePreset } from '../three/UniverseBackground';
import MagneticButton from './MagneticButton';

interface HeroProps {
  reducedMotion: boolean;
  preset: AtmospherePreset;
  onPresetChange: (preset: AtmospherePreset) => void;
  isPaused: boolean;
  onTogglePause: () => void;
  onNavigate: (sectionId: string) => void;
}

const PRESET_OPTIONS: { id: AtmospherePreset; label: string }[] = [
  { id: 'cobalt', label: 'Cobalt' },
  { id: 'violet', label: 'Violet' },
  { id: 'cyan', label: 'Cyan' },
];

function Portrait3DFrame({ reducedMotion }: { reducedMotion: boolean }) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [imgError, setImgError] = useState(false);
  const [glare, setGlare] = useState({ x: 50, y: 35, active: false });

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [10, -10]), {
    stiffness: 180,
    damping: 20,
    mass: 0.6,
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-11, 11]), {
    stiffness: 180,
    damping: 20,
    mass: 0.6,
  });
  const innerShiftX = useSpring(useTransform(mouseX, [-0.5, 0.5], [-8, 8]), {
    stiffness: 170,
    damping: 22,
  });
  const innerShiftY = useSpring(useTransform(mouseY, [-0.5, 0.5], [-8, 8]), {
    stiffness: 170,
    damping: 22,
  });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || e.pointerType !== 'mouse' || !frameRef.current) return;
    const rect = frameRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(nx);
    mouseY.set(ny);
    setGlare({
      x: (nx + 0.5) * 100,
      y: (ny + 0.5) * 100,
      active: true,
    });
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    setGlare((prev) => ({ ...prev, active: false }));
  };

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.75, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="relative w-full max-w-[290px] sm:max-w-[370px] lg:max-w-[430px] mx-auto lg:ml-auto lg:mr-0"
      style={{ perspective: 1200 }}
    >
      {/* Soft Animated Blue & Violet Ambient Lighting Halo Behind Frame */}
      <motion.div
        aria-hidden="true"
        animate={
          reducedMotion
            ? undefined
            : {
                scale: [1, 1.05, 1],
                opacity: [0.55, 0.78, 0.55],
              }
        }
        transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -inset-3 sm:-inset-6 rounded-[32px] blur-2xl"
        style={{
          background:
            'radial-gradient(circle at 28% 32%, rgba(124,58,237,0.42), transparent 58%), radial-gradient(circle at 78% 68%, rgba(59,130,246,0.46), transparent 60%)',
        }}
      />

      {/* Floating 3D Tilted Glass Frame */}
      <motion.div
        ref={frameRef}
        data-cursor="portrait"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        animate={
          reducedMotion
            ? undefined
            : {
                y: [0, -8, 0],
              }
        }
        transition={{ duration: 5.8, repeat: Infinity, ease: 'easeInOut' }}
        style={
          reducedMotion
            ? undefined
            : {
                rotateX,
                rotateY,
                transformStyle: 'preserve-3d',
              }
        }
        className="relative rounded-[26px] p-3 bg-[#0B0F1A]/88 border border-white/15 shadow-[0_28px_80px_-20px_rgba(0,0,0,0.88),0_0_40px_-14px_rgba(59,130,246,0.42)] will-change-transform"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[26px] transition-opacity duration-200"
          style={{
            opacity: glare.active ? 1 : 0.45,
            background: `radial-gradient(320px circle at ${glare.x}% ${glare.y}%, rgba(96,165,250,0.28), rgba(139,92,246,0.14) 40%, transparent 72%)`,
          }}
        />

        <div className="relative overflow-hidden rounded-[14px] aspect-square bg-[#070A12] border border-white/10">
          {!imgError ? (
            <motion.img
              src={amanProfileImg}
              alt="Aman Kumar — Frontend, Full Stack & AI/ML Developer"
              decoding="async"
              fetchPriority="high"
              onError={() => setImgError(true)}
              style={
                reducedMotion
                  ? undefined
                  : {
                      x: innerShiftX,
                      y: innerShiftY,
                      scale: 1.04,
                    }
              }
              className="w-full h-full object-cover object-top select-none will-change-transform"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-b from-[#0E1528] via-[#090D18] to-[#070A12]">
              <div className="relative mb-5">
                <div
                  aria-hidden="true"
                  className="absolute -inset-4 rounded-full blur-xl opacity-55"
                  style={{
                    background:
                      'linear-gradient(135deg, rgba(124,58,237,0.6), rgba(59,130,246,0.6))',
                  }}
                />
                <div className="relative w-24 h-24 rounded-full border-2 border-[#60A5FA]/60 bg-[#0B1020] flex items-center justify-center text-[#93C5FD]">
                  <User className="w-10 h-10" />
                </div>
              </div>
              <p className="font-display text-lg font-semibold text-white">
                {PROFILE.name}
              </p>
              <p className="mt-2 text-xs font-mono text-slate-400 max-w-[240px] leading-relaxed">
                Portrait asset slot ready at src/assets/aman-profile.png
              </p>
            </div>
          )}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#060810]/95 via-[#060810]/45 to-transparent"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-200"
            style={{
              opacity: glare.active ? 0.55 : 0,
              background: `radial-gradient(240px circle at ${glare.x}% ${glare.y}%, rgba(255,255,255,0.16), transparent 62%)`,
            }}
          />

          <div className="absolute inset-x-3.5 sm:inset-x-4 bottom-3 sm:bottom-3.5 flex items-end justify-between gap-2 sm:gap-3">
            <div className="min-w-0">
              <p className="font-display text-sm sm:text-base font-semibold text-white leading-tight truncate">
                {PROFILE.name}
              </p>
              <p className="text-[11px] sm:text-xs text-slate-300 mt-0.5 truncate">
                B.Tech CST · Delhi Technical Campus
              </p>
            </div>
            <span className="font-mono text-[10px] sm:text-[11px] tabular-nums text-[#93C5FD] shrink-0">
              2024–2028
            </span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Hero({
  reducedMotion,
  preset,
  onPresetChange,
  isPaused,
  onTogglePause,
  onNavigate,
}: HeroProps) {
  const [dockOpen, setDockOpen] = useState(false);

  return (
    <section
      id="home"
      aria-label="Hero introduction"
      className="relative min-h-screen w-full flex items-center overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#04060C]/45 via-transparent to-[#04060C]/70"
      />

      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-28 sm:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 sm:gap-12 lg:gap-10 items-center">
          <div className="lg:col-span-7 min-w-0">
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-wrap items-center gap-x-2.5 sm:gap-x-3 gap-y-1 text-xs sm:text-sm font-mono tracking-wide text-slate-300 mb-5 sm:mb-6"
            >
              <span className="text-[#60A5FA] font-medium">HELLO, I&apos;M AMAN.</span>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span className="text-slate-200">{PROFILE.availability}</span>
            </motion.div>

            <motion.h1
              initial={reducedMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="font-display font-bold text-white tracking-[-0.025em] leading-[1.06] text-balance break-words"
              style={{ fontSize: 'clamp(1.95rem, 5.4vw, 4.15rem)' }}
            >
              I BUILD DIGITAL EXPERIENCES THAT FEEL ALIVE.
            </motion.h1>

            <motion.p
              initial={reducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="mt-5 sm:mt-6 text-sm sm:text-base lg:text-lg text-slate-200 leading-relaxed max-w-xl"
            >
              {PROFILE.heroSubtitle}
            </motion.p>

            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.42, ease: [0.16, 1, 0.3, 1] }}
              className="mt-8 sm:mt-9 flex flex-col xs:flex-row sm:flex-row flex-wrap items-stretch sm:items-center gap-3.5 sm:gap-4"
            >
              <MagneticButton
                variant="primary"
                reducedMotion={reducedMotion}
                onClick={() => onNavigate('projects')}
                className="px-6 py-3.5 text-sm font-semibold min-h-[48px] w-full sm:w-auto"
                wrapperClassName="w-full sm:w-auto"
              >
                <span>Explore My Work</span>
                <ArrowUpRight className="w-4 h-4" />
              </MagneticButton>

              <MagneticButton
                variant="secondary"
                reducedMotion={reducedMotion}
                onClick={() => onNavigate('contact')}
                className="px-6 py-3.5 text-sm font-medium min-h-[48px] w-full sm:w-auto"
                wrapperClassName="w-full sm:w-auto"
              >
                <span>Let&apos;s Connect</span>
              </MagneticButton>
            </motion.div>

            <motion.div
              initial={reducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.55 }}
              className="mt-9 sm:mt-10 pt-5 sm:pt-6 border-t border-white/[0.1] flex flex-wrap items-center gap-x-3 sm:gap-x-4 gap-y-2 text-xs sm:text-sm text-slate-300"
            >
              <span>B.Tech CST · Delhi Technical Campus</span>
              <span aria-hidden="true" className="text-slate-600">
                /
              </span>
              <span className="font-mono tabular-nums text-slate-200">2024–2028</span>
              <span aria-hidden="true" className="text-slate-600">
                /
              </span>
              <span>React · Full Stack · AI/ML</span>
            </motion.div>
          </div>

          <div className="lg:col-span-5 flex justify-center lg:justify-end min-w-0">
            <Portrait3DFrame reducedMotion={reducedMotion} />
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onNavigate('about')}
        aria-label="Scroll to About section"
        className="absolute bottom-6 left-4 sm:left-8 z-20 inline-flex items-center gap-2 text-xs font-mono text-slate-300 hover:text-white transition-colors cursor-pointer min-h-[44px]"
      >
        <ArrowDown className="w-4 h-4 text-[#60A5FA] shrink-0" />
        <span className="hidden sm:inline">Scroll to explore</span>
        <span className="sm:hidden">Scroll</span>
      </button>

      <div className="absolute bottom-6 right-4 sm:right-8 z-20 flex flex-col items-end">
        {dockOpen && (
          <div className="mb-2 p-2.5 rounded-xl bg-[#0A0D16]/95 border border-white/12 flex flex-wrap items-center justify-end gap-2 shadow-2xl max-w-[calc(100vw-2rem)]">
            <div
              role="group"
              aria-label="3D Atmosphere color preset"
              className="flex items-center gap-1 p-1 rounded-lg bg-[#05070D]"
            >
              {PRESET_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onPresetChange(opt.id)}
                  className={`px-2.5 py-2 sm:py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer min-h-[36px] ${
                    preset === opt.id
                      ? 'bg-[#3B82F6] text-white'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {!reducedMotion && (
              <button
                type="button"
                onClick={onTogglePause}
                aria-label={isPaused ? 'Resume 3D universe motion' : 'Pause 3D universe motion'}
                className="inline-flex items-center gap-1.5 px-3 py-2 sm:py-1.5 text-xs font-medium text-slate-200 hover:text-white bg-[#131826] border border-white/10 rounded-lg transition-colors whitespace-nowrap cursor-pointer min-h-[36px]"
              >
                {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                <span>{isPaused ? 'Resume' : 'Pause'}</span>
              </button>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={() => setDockOpen((prev) => !prev)}
          aria-expanded={dockOpen}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-200 hover:text-white bg-[#0B0E18]/92 border border-white/12 hover:border-[#3B82F6]/50 rounded-lg transition-colors cursor-pointer min-h-[44px] sm:min-h-[38px] whitespace-nowrap"
        >
          <span>3D Universe</span>
          {dockOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
        </button>
      </div>
    </section>
  );
}
