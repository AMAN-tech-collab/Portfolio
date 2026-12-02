import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import About from './components/About';
import Achievements from './components/Achievements';
import Contact from './components/Contact';
import CustomCursor from './components/CustomCursor';
import Footer from './components/Footer';
import Hero from './components/Hero';
import Journey from './components/Journey';
import Loader from './components/Loader';
import Navbar, { NAV_ITEMS } from './components/Navbar';
import Projects from './components/Projects';
import Skills from './components/Skills';
import { useActiveSection } from './hooks/useActiveSection';
import { useReducedMotion } from './hooks/useReducedMotion';
import type { AtmospherePreset } from './three/UniverseBackground';

const UniverseBackground = lazy(() => import('./three/UniverseBackground'));

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const reducedMotion = useReducedMotion();
  const lenisRef = useRef<Lenis | null>(null);
  const [preset, setPreset] = useState<AtmospherePreset>('cobalt');
  const [isPaused, setIsPaused] = useState(false);

  const sectionIds = useMemo(() => NAV_ITEMS.map((item) => item.id), []);
  const activeSection = useActiveSection(sectionIds);

  // Smooth scrolling via Lenis synced cleanly with GSAP ScrollTrigger
  useEffect(() => {
    if (reducedMotion) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const rafHandler = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(rafHandler);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(rafHandler);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  const handleNavigate = useCallback(
    (sectionId: string) => {
      const target = document.getElementById(sectionId);
      if (!target) return;

      if (lenisRef.current && !reducedMotion) {
        lenisRef.current.scrollTo(target, { offset: -64 });
      } else {
        target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    },
    [reducedMotion]
  );

  return (
    <div className="relative min-h-screen bg-[#04060C] text-[#F1F5F9] overflow-x-clip">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[120] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#3B82F6] focus:text-white focus:text-sm focus:font-medium"
      >
        Skip to main content
      </a>

      {/* Persistent Full-Viewport Animated 3D Universe Background */}
      <Suspense fallback={<div aria-hidden="true" className="fixed inset-0 z-0 bg-[#04060C]" />}>
        <UniverseBackground
          preset={preset}
          isPaused={isPaused}
          reducedMotion={reducedMotion}
        />
      </Suspense>

      <Loader reducedMotion={reducedMotion} />
      <CustomCursor reducedMotion={reducedMotion} />
      <Navbar
        activeSection={activeSection}
        reducedMotion={reducedMotion}
        onNavigate={handleNavigate}
      />

      {/* Foreground Content Layer Above Persistent 3D Universe */}
      <div className="relative z-10">
        <main id="main-content">
          <Hero
            reducedMotion={reducedMotion}
            preset={preset}
            onPresetChange={setPreset}
            isPaused={isPaused}
            onTogglePause={() => setIsPaused((prev) => !prev)}
            onNavigate={handleNavigate}
          />
          <About reducedMotion={reducedMotion} />
          <Skills reducedMotion={reducedMotion} />
          <Projects reducedMotion={reducedMotion} />
          <Journey reducedMotion={reducedMotion} />
          <Achievements reducedMotion={reducedMotion} />
          <Contact reducedMotion={reducedMotion} />
        </main>

        <Footer onNavigate={handleNavigate} />
      </div>
    </div>
  );
}
