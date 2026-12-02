import {
  BrainCircuit,
  Code2,
  Database,
  Layers,
  Server,
  Wrench,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { SKILL_GROUPS, type SkillGroup } from '../data/profile';

interface SkillsProps {
  reducedMotion: boolean;
}

const CATEGORY_ICONS: Record<string, typeof Code2> = {
  frontend: Layers,
  backend: Server,
  database: Database,
  programming: Code2,
  aiml: BrainCircuit,
  tools: Wrench,
};

function SkillCategoryCard({
  group,
  index,
  reducedMotion,
}: {
  group: SkillGroup;
  index: number;
  reducedMotion: boolean;
}) {
  const Icon = CATEGORY_ICONS[group.id] ?? Code2;

  return (
    <motion.article
      initial={reducedMotion ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
      className="panel-surface rounded-2xl p-5 sm:p-7 flex flex-col justify-between min-w-0"
    >
      <div>
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-[#3B82F6]/12 border border-[#3B82F6]/25 text-[#60A5FA] shrink-0">
              <Icon className="w-5 h-5" />
            </div>
            <h3 className="font-display text-lg font-semibold text-white truncate">
              {group.category}
            </h3>
          </div>
          <span className="font-mono text-xs tabular-nums text-slate-500 shrink-0">
            {String(group.items.length).padStart(2, '0')}
          </span>
        </div>

        <p className="text-sm text-slate-400 leading-relaxed mb-5 sm:mb-6">
          {group.summary}
        </p>

        <ul className="divide-y divide-white/[0.06] border-t border-white/[0.06]">
          {group.items.map((tech) => (
            <li
              key={tech.name}
              className="group py-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-0.5 sm:gap-4 transition-transform duration-150 sm:hover:translate-x-1"
            >
              <span className="text-sm font-medium text-slate-100 group-hover:text-[#60A5FA] transition-colors">
                {tech.name}
              </span>
              <span className="text-xs text-slate-400 sm:text-right">
                {tech.focus}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </motion.article>
  );
}

export default function Skills({ reducedMotion }: SkillsProps) {
  const [selectedGroup, setSelectedGroup] = useState<string>('all');

  const visibleGroups =
    selectedGroup === 'all'
      ? SKILL_GROUPS
      : SKILL_GROUPS.filter((g) => g.id === selectedGroup);

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="relative bg-[#070A12]/62 border-t border-white/[0.08]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-32">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 sm:gap-8 mb-12 sm:mb-14">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-2xl"
          >
            <p className="font-mono text-xs sm:text-sm text-[#60A5FA] mb-3">
              02. Skills &amp; Technologies
            </p>
            <h2
              id="skills-heading"
              className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-white tracking-tight leading-[1.12] text-balance"
            >
              Tools and technologies powering my builds and experiments.
            </h2>
          </motion.div>

          <div
            role="tablist"
            aria-label="Filter skills by category"
            className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-[#0B0F1A]/90 border border-white/[0.09]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedGroup === 'all'}
              onClick={() => setSelectedGroup('all')}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px] sm:min-h-[38px] ${
                selectedGroup === 'all'
                  ? 'bg-[#3B82F6] text-white'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              All Stack
            </button>
            {SKILL_GROUPS.map((group) => (
              <button
                key={group.id}
                type="button"
                role="tab"
                aria-selected={selectedGroup === group.id}
                onClick={() => setSelectedGroup(group.id)}
                className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px] sm:min-h-[38px] ${
                  selectedGroup === group.id
                    ? 'bg-[#3B82F6] text-white'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {group.category}
              </button>
            ))}
          </div>
        </div>

        <div
          className={`grid gap-6 ${
            visibleGroups.length === 1
              ? 'grid-cols-1 max-w-2xl'
              : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {visibleGroups.map((group, idx) => (
            <SkillCategoryCard
              key={group.id}
              group={group}
              index={idx}
              reducedMotion={reducedMotion}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
