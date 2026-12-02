import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { JOURNEY_STEPS } from '../data/profile';

gsap.registerPlugin(ScrollTrigger);

interface JourneyProps {
  reducedMotion: boolean;
}

export default function Journey({ reducedMotion }: JourneyProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const progressLineRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState<number>(0);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || !progressLineRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        progressLineRef.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 65%',
            end: 'bottom 70%',
            scrub: 0.4,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="journey"
      ref={sectionRef}
      aria-labelledby="journey-heading"
      className="relative bg-[#070A12]/62 border-t border-white/[0.08]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-32">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl mb-12 sm:mb-16"
        >
          <p className="font-mono text-xs sm:text-sm text-[#60A5FA] mb-3">
            04. Developer Journey
          </p>
          <h2
            id="journey-heading"
            className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-white tracking-tight leading-[1.12] text-balance"
          >
            Continuous technical progression from UI craft to intelligent software.
          </h2>
        </motion.div>

        <div className="relative pl-6 sm:pl-12">
          <div
            aria-hidden="true"
            className="absolute left-1.5 sm:left-4 top-2 bottom-2 w-[1px] bg-white/[0.1]"
          />
          <div
            ref={progressLineRef}
            aria-hidden="true"
            className="absolute left-1.5 sm:left-4 top-2 bottom-2 w-[1.5px] bg-gradient-to-b from-[#3B82F6] via-[#38BDF8] to-[#7C3AED] origin-top"
            style={{ transform: reducedMotion ? 'scaleY(1)' : 'scaleY(0)' }}
          />

          <ol className="space-y-5 sm:space-y-6">
            {JOURNEY_STEPS.map((step, idx) => {
              const isSelected = activeIndex === idx;
              return (
                <motion.li
                  key={step.index}
                  initial={reducedMotion ? false : { opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                  className="relative"
                >
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[22px] sm:-left-[37px] top-7 w-2.5 h-2.5 rounded-full border transition-colors ${
                      isSelected
                        ? 'bg-[#3B82F6] border-[#93C5FD]'
                        : 'bg-[#070A12] border-white/35'
                    }`}
                  />

                  <button
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-expanded={isSelected}
                    className={`w-full text-left rounded-2xl p-5 sm:p-7 border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#0F1526]/92 border-[#3B82F6]/45'
                        : 'bg-[#0B0F1A]/85 border-white/[0.08] hover:border-white/20'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                      <div className="flex items-baseline gap-2.5 sm:gap-3 min-w-0">
                        <span className="font-mono text-xs tabular-nums text-[#60A5FA] shrink-0">
                          {step.index}
                        </span>
                        <h3 className="font-display text-lg sm:text-2xl font-semibold text-white">
                          {step.title}
                        </h3>
                      </div>
                      <span className="font-mono text-xs text-slate-400">
                        {step.domain}
                      </span>
                    </div>

                    <p className="text-sm sm:text-[15px] text-slate-300 leading-relaxed max-w-3xl">
                      {step.description}
                    </p>

                    <div className="mt-5 pt-4 border-t border-white/[0.06] flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-mono text-slate-400">
                      {step.keyTopics.map((topic, tIdx) => (
                        <span key={topic} className="inline-flex items-center gap-3">
                          <span className="text-slate-300">{topic}</span>
                          {tIdx < step.keyTopics.length - 1 && (
                            <span aria-hidden="true" className="text-slate-600">
                              ·
                            </span>
                          )}
                        </span>
                      ))}
                    </div>
                  </button>
                </motion.li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
