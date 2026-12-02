import { GraduationCap, MapPin } from 'lucide-react';
import { motion } from 'motion/react';
import amanProfileImg from '../assets/aman-profile.png';
import { PROFILE } from '../data/profile';

interface AboutProps {
  reducedMotion: boolean;
}

const MARQUEE_ITEMS = [
  'Frontend Engineering',
  'React & Interactive UI',
  'Full Stack Systems',
  'Python & Machine Learning',
  'SQL & Relational Databases',
  'B.Tech CST · Delhi Technical Campus',
];

export default function About({ reducedMotion }: AboutProps) {
  return (
    <section id="about" aria-labelledby="about-heading" className="relative bg-[#05070D]/55">
      <div
        aria-hidden="true"
        className="border-y border-white/[0.08] bg-[#060811]/78 py-3.5 overflow-hidden select-none"
      >
        <div className="animate-marquee flex items-center gap-10 text-xs font-mono text-slate-400">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span key={idx} className="inline-flex items-center gap-10 whitespace-nowrap">
              <span>{item}</span>
              <span className="text-[#3B82F6]">·</span>
            </span>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-32">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl mb-12 sm:mb-14"
        >
          <p className="font-mono text-xs sm:text-sm text-[#60A5FA] mb-3">01. About Me</p>
          <h2
            id="about-heading"
            className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-white tracking-tight leading-[1.12] text-balance"
          >
            Engineering thoughtful web interfaces while exploring intelligent systems.
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 space-y-6"
          >
            {PROFILE.aboutParagraphs.map((paragraph, idx) => (
              <p
                key={idx}
                className={`${
                  idx === 0
                    ? 'text-lg sm:text-xl text-slate-100 leading-relaxed font-normal'
                    : 'text-base text-slate-300 leading-relaxed'
                }`}
              >
                {paragraph}
              </p>
            ))}

            <div className="pt-6 border-t border-white/[0.08]">
              <p className="font-mono text-xs text-slate-400 mb-3">Core Focus Areas</p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-slate-200">
                {PROFILE.roles.map((role, index) => (
                  <span key={role} className="inline-flex items-center gap-3">
                    <span>{role}</span>
                    {index < PROFILE.roles.length - 1 && (
                      <span aria-hidden="true" className="text-slate-600">
                        ·
                      </span>
                    )}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 space-y-6"
          >
            <div className="panel-surface rounded-2xl p-5 sm:p-6 flex items-center gap-4">
              <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border border-white/15 bg-[#070A12] shrink-0">
                <img
                  src={amanProfileImg}
                  alt="Aman Kumar portrait"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="min-w-0">
                <p className="font-mono text-xs text-[#60A5FA]">Personal Identity</p>
                <h3 className="font-display text-lg font-semibold text-white mt-0.5">
                  {PROFILE.name}
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 mt-1">
                  Frontend · Full Stack · AI/ML Learner
                </p>
              </div>
            </div>

            <div className="panel-surface rounded-2xl p-5 sm:p-7">
              <div className="flex items-center justify-between gap-4 mb-5">
                <span className="font-mono text-xs text-[#60A5FA]">Education</span>
                <span className="font-mono text-xs tabular-nums text-slate-400">
                  {PROFILE.education.period}
                </span>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="mt-0.5 flex items-center justify-center w-10 h-10 rounded-xl bg-[#3B82F6]/12 border border-[#3B82F6]/25 text-[#60A5FA] shrink-0">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-base sm:text-lg font-semibold text-white leading-snug">
                    {PROFILE.education.degree}
                  </h3>
                  <p className="mt-2 inline-flex items-start gap-1.5 text-sm text-slate-300">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-1" />
                    <span>{PROFILE.education.institution}</span>
                  </p>
                </div>
              </div>
            </div>

            <div className="panel-surface rounded-2xl p-6 sm:p-7">
              <p className="font-mono text-xs text-slate-400 mb-3">Current Direction</p>
              <p className="text-sm text-slate-300 leading-relaxed">
                Bridging clean frontend craft with backend APIs, structured SQL databases, and
                practical machine learning experiments—learning by building and shipping real
                projects.
              </p>
            </div>
          </motion.div>
        </div>

        <div className="mt-16 pt-12 border-t border-white/[0.08] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {PROFILE.technicalInterests.map((interest, idx) => (
            <motion.div
              key={interest.title}
              initial={reducedMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="panel-surface rounded-xl p-5 flex flex-col justify-between"
            >
              <div>
                <span className="font-mono text-xs tabular-nums text-slate-500">
                  0{idx + 1}
                </span>
                <h3 className="mt-3 font-display text-base font-semibold text-white">
                  {interest.title}
                </h3>
                <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                  {interest.detail}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
