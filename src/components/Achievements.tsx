import { Award, BookOpen } from 'lucide-react';
import { motion } from 'motion/react';
import { ACHIEVEMENTS } from '../data/profile';

interface AchievementsProps {
  reducedMotion: boolean;
}

export default function Achievements({ reducedMotion }: AchievementsProps) {
  return (
    <section
      id="achievements"
      aria-labelledby="achievements-heading"
      className="relative bg-[#05070D]/52 border-t border-white/[0.08]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-32">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl mb-12 sm:mb-14"
        >
          <p className="font-mono text-xs sm:text-sm text-[#60A5FA] mb-3">
            05. Achievements &amp; Milestones
          </p>
          <h2
            id="achievements-heading"
            className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-white tracking-tight leading-[1.12] text-balance"
          >
            Competitive recognition and disciplined technical growth.
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-7 items-stretch">
          {ACHIEVEMENTS.map((item, idx) => {
            const Icon = idx === 0 ? Award : BookOpen;
            return (
              <motion.article
                key={item.id}
                initial={reducedMotion ? false : { opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="panel-surface rounded-2xl p-5 sm:p-8 lg:p-9 flex flex-col justify-between gap-6 sm:gap-7 min-w-0"
              >
                <div>
                  <div className="flex items-center justify-between gap-4 mb-5 sm:mb-6">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-[#3B82F6]/12 border border-[#3B82F6]/25 text-[#60A5FA] shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="font-mono text-xs text-slate-400 truncate">
                        {item.category}
                      </span>
                    </div>
                    <span className="font-mono text-xs tabular-nums text-slate-500 shrink-0">
                      {item.index}
                    </span>
                  </div>

                  <h3 className="font-display text-xl sm:text-2xl lg:text-[26px] font-semibold text-white tracking-tight leading-snug">
                    {item.title}
                  </h3>

                  {item.projectLabel && (
                    <p className="mt-3 font-mono text-xs sm:text-sm text-[#60A5FA]">
                      {item.projectLabel}
                    </p>
                  )}

                  <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <ul className="pt-5 border-t border-white/[0.08] space-y-2 text-sm text-slate-300">
                  {item.highlights.map((hl) => (
                    <li key={hl} className="flex items-start gap-2.5">
                      <span aria-hidden="true" className="text-[#3B82F6]">
                        —
                      </span>
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
