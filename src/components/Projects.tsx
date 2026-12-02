import {
  ArrowUpRight,
  BrainCircuit,
  ExternalLink,
  Github,
  Globe,
  Layers,
  Maximize2,
  X,
} from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import projectsData from '../data/projects.js';
import MagneticButton from './MagneticButton';

export interface ProjectItem {
  id: number | string;
  title: string;
  category: string;
  description: string;
  liveUrl?: string;
  githubUrl?: string;
  technologies: string[];
  featured?: boolean;
  thumbnail?: string;
  thumbnailType?: string;
  highlights?: string[];
}

interface ProjectsProps {
  reducedMotion: boolean;
}

const DEFAULT_CATEGORIES = [
  'All Projects',
  'Web Development',
  'Frontend Development',
  'AI / ML',
];

function DefaultProjectThumbnail({
  title,
  category,
}: {
  title: string;
  category: string;
}) {
  const isAi = category.toLowerCase().includes('ai') || category.toLowerCase().includes('ml');
  const isFrontend = category.toLowerCase().includes('frontend');
  const Icon = isAi ? BrainCircuit : isFrontend ? Layers : Globe;

  return (
    <div className="relative w-full h-full bg-gradient-to-br from-[#0B1020] via-[#090D18] to-[#060811] flex flex-col items-center justify-center p-6 overflow-hidden select-none">
      {/* Subtle Blue & Violet Radial Ambient Lighting */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-65"
        style={{
          background: isAi
            ? 'radial-gradient(circle at 75% 25%, rgba(56,189,248,0.22), transparent 52%), radial-gradient(circle at 20% 80%, rgba(124,58,237,0.25), transparent 55%)'
            : isFrontend
              ? 'radial-gradient(circle at 30% 25%, rgba(124,58,237,0.26), transparent 55%), radial-gradient(circle at 80% 75%, rgba(59,130,246,0.22), transparent 52%)'
              : 'radial-gradient(circle at 65% 30%, rgba(59,130,246,0.24), transparent 52%), radial-gradient(circle at 25% 75%, rgba(99,102,241,0.2), transparent 55%)',
        }}
      />

      {/* Precision Architectural Blueprint SVG */}
      <svg
        viewBox="0 0 400 300"
        className="absolute inset-0 w-full h-full opacity-55"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <pattern id="projBlueprint" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" stroke="rgba(148,163,184,0.14)" strokeWidth="0.7" />
          </pattern>
        </defs>
        <rect width="400" height="300" fill="url(#projBlueprint)" />

        {isAi ? (
          <>
            <path
              d="M36 226 C 95 215, 118 158, 168 172 C 218 186, 250 105, 305 118 C 335 125, 354 88, 372 72"
              stroke="#38BDF8"
              strokeWidth="2"
            />
            <path
              d="M36 242 C 110 232, 145 190, 200 194 C 255 198, 290 144, 372 118"
              stroke="#8B5CF6"
              strokeWidth="1.5"
              strokeDasharray="5 5"
            />
            <circle cx="168" cy="172" r="4" fill="#38BDF8" />
            <circle cx="305" cy="118" r="4" fill="#60A5FA" />
            <circle cx="372" cy="72" r="4.5" fill="#A78BFA" />
          </>
        ) : isFrontend ? (
          <>
            <rect x="64" y="54" width="210" height="142" rx="10" stroke="rgba(148,163,184,0.35)" fill="rgba(15,23,42,0.55)" />
            <rect x="128" y="92" width="208" height="140" rx="10" stroke="rgba(96,165,250,0.48)" fill="rgba(11,15,28,0.78)" />
            <circle cx="145" cy="108" r="3" fill="#60A5FA" />
            <circle cx="157" cy="108" r="3" fill="#8B5CF6" />
            <circle cx="169" cy="108" r="3" fill="#38BDF8" />
            <rect x="108" y="250" width="184" height="18" rx="9" stroke="rgba(255,255,255,0.22)" fill="rgba(15,23,42,0.72)" />
          </>
        ) : (
          <>
            <rect x="52" y="48" width="296" height="204" rx="12" stroke="rgba(148,163,184,0.3)" fill="rgba(11,15,28,0.55)" />
            <line x1="52" y1="80" x2="348" y2="80" stroke="rgba(148,163,184,0.22)" />
            <rect x="74" y="102" width="122" height="122" rx="8" stroke="rgba(96,165,250,0.45)" fill="rgba(37,99,235,0.1)" />
            <rect x="212" y="102" width="114" height="54" rx="8" stroke="rgba(167,139,250,0.38)" fill="rgba(124,58,237,0.09)" />
            <rect x="212" y="170" width="114" height="54" rx="8" stroke="rgba(56,189,248,0.35)" fill="rgba(6,182,212,0.08)" />
          </>
        )}
      </svg>

      <div className="relative z-10 text-center max-w-[260px] px-4 py-3 rounded-xl bg-[#070A13]/82 border border-white/10">
        <Icon className="w-6 h-6 text-[#60A5FA] mx-auto mb-2" />
        <p className="font-mono text-[11px] text-[#93C5FD] mb-1">{category}</p>
        <p className="font-display text-base font-semibold text-white leading-snug">
          {title}
        </p>
      </div>
    </div>
  );
}

function ProjectCard({
  project,
  index,
  reducedMotion,
  onInspect,
}: {
  project: ProjectItem;
  index: number;
  reducedMotion: boolean;
  onInspect: (project: ProjectItem) => void;
}) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [imgFailed, setImgFailed] = useState(false);
  const [light, setLight] = useState({ x: 50, y: 50, active: false });

  const mx = useMotionValue(0);
  const my = useMotionValue(0);

  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [7.5, -7.5]), {
    stiffness: 220,
    damping: 22,
    mass: 0.5,
  });
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-8.5, 8.5]), {
    stiffness: 220,
    damping: 22,
    mass: 0.5,
  });
  const imgParallaxX = useSpring(useTransform(mx, [-0.5, 0.5], [-10, 10]), {
    stiffness: 200,
    damping: 24,
  });
  const imgParallaxY = useSpring(useTransform(my, [-0.5, 0.5], [-8, 8]), {
    stiffness: 200,
    damping: 24,
  });

  const hasLiveUrl = Boolean(project.liveUrl && project.liveUrl.trim().length > 0);
  const hasGithubUrl = Boolean(project.githubUrl && project.githubUrl.trim().length > 0);
  const hasThumbnail =
    Boolean(project.thumbnail && project.thumbnail.trim().length > 0) && !imgFailed;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || e.pointerType !== 'mouse' || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    const relY = (e.clientY - rect.top) / rect.height;
    mx.set(relX - 0.5);
    my.set(relY - 0.5);
    setLight({
      x: relX * 100,
      y: relY * 100,
      active: true,
    });
  };

  const handlePointerLeave = () => {
    mx.set(0);
    my.set(0);
    setLight((prev) => ({ ...prev, active: false }));
  };

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.52, delay: index * 0.07, ease: [0.16, 1, 0.3, 1] }}
      style={{ perspective: 1200 }}
      className="h-full"
    >
      <motion.article
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        whileHover={reducedMotion ? undefined : { y: -6 }}
        style={
          reducedMotion
            ? undefined
            : {
                rotateX,
                rotateY,
                transformStyle: 'preserve-3d',
              }
        }
        className="group relative h-full rounded-2xl p-[1px] bg-white/[0.08] overflow-hidden transition-shadow duration-300 hover:shadow-[0_24px_65px_-22px_rgba(37,99,235,0.42)] will-change-transform"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-200"
          style={{
            opacity: light.active ? 1 : 0,
            background: `radial-gradient(360px circle at ${light.x}% ${light.y}%, rgba(96,165,250,0.85), rgba(139,92,246,0.45) 40%, transparent 72%)`,
          }}
        />

        <div className="relative h-full rounded-[15px] bg-[#0B0F1A]/92 overflow-hidden flex flex-col">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-200"
            style={{
              opacity: light.active ? 1 : 0,
              background: `radial-gradient(340px circle at ${light.x}% ${light.y}%, rgba(59,130,246,0.13), rgba(124,58,237,0.06) 42%, transparent 70%)`,
            }}
          />

          <div
            data-cursor="project"
            onClick={() => onInspect(project)}
            className="relative aspect-[4/3] w-full overflow-hidden bg-[#080B14] border-b border-white/[0.07] cursor-pointer"
          >
            {hasThumbnail ? (
              <motion.img
                src={project.thumbnail}
                alt={`${project.title} — ${project.thumbnailType ?? 'project preview'}`}
                referrerPolicy="no-referrer"
                loading="lazy"
                decoding="async"
                onError={() => setImgFailed(true)}
                style={
                  reducedMotion
                    ? undefined
                    : {
                        x: imgParallaxX,
                        y: imgParallaxY,
                        scale: light.active ? 1.06 : 1.01,
                      }
                }
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="w-full h-full object-cover object-top will-change-transform"
              />
            ) : (
              <motion.div
                style={
                  reducedMotion
                    ? undefined
                    : {
                        x: imgParallaxX,
                        y: imgParallaxY,
                        scale: light.active ? 1.05 : 1.0,
                      }
                }
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="w-full h-full will-change-transform"
              >
                <DefaultProjectThumbnail title={project.title} category={project.category} />
              </motion.div>
            )}

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0F1A]/90 via-transparent to-transparent"
            />

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onInspect(project);
              }}
              aria-label={`Inspect ${project.title} details`}
              className="absolute top-3 right-3 z-30 inline-flex items-center justify-center w-10 h-10 sm:w-9 sm:h-9 rounded-lg bg-[#060810]/88 border border-white/15 text-slate-200 hover:text-white hover:border-[#3B82F6] transition-colors cursor-pointer"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>

          <div className="relative z-10 p-5 sm:p-6 flex-1 flex flex-col justify-between gap-5 min-w-0">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-400 mb-2.5">
                <span className="text-[#60A5FA]">{project.category}</span>
                {project.thumbnailType && (
                  <>
                    <span aria-hidden="true" className="text-slate-600">
                      ·
                    </span>
                    <span className="text-slate-300">{project.thumbnailType}</span>
                  </>
                )}
                {project.featured && (
                  <>
                    <span aria-hidden="true" className="text-slate-600">
                      ·
                    </span>
                    <span>Featured</span>
                  </>
                )}
              </div>

              <h3 className="font-display text-xl sm:text-2xl font-semibold text-white tracking-tight leading-snug">
                <button
                  type="button"
                  onClick={() => onInspect(project)}
                  className="text-left hover:text-[#60A5FA] transition-colors cursor-pointer"
                >
                  {project.title}
                </button>
              </h3>

              <p className="mt-3 text-sm sm:text-[15px] text-slate-300 leading-relaxed">
                {project.description}
              </p>

              {project.highlights && project.highlights.length > 0 && (
                <ul className="mt-4 pt-4 border-t border-white/[0.06] space-y-1.5 text-xs sm:text-sm text-slate-400">
                  {project.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span aria-hidden="true" className="text-[#3B82F6] mt-0.5">
                        —
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="space-y-5">
              <div className="pt-4 border-t border-white/[0.06] flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs font-mono text-slate-400">
                {project.technologies.map((tech, idx) => (
                  <span key={tech} className="inline-flex items-center gap-2.5">
                    <span className="text-slate-300">{tech}</span>
                    {idx < project.technologies.length - 1 && (
                      <span aria-hidden="true" className="text-slate-600">
                        /
                      </span>
                    )}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                {hasLiveUrl && (
                  <MagneticButton
                    as="a"
                    href={project.liveUrl as string}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="primary"
                    reducedMotion={reducedMotion}
                    magneticStrength={0.18}
                    className="px-4 py-2.5 text-xs sm:text-sm min-h-[44px]"
                  >
                    <span>Live Demo</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </MagneticButton>
                )}

                {hasGithubUrl && (
                  <MagneticButton
                    as="a"
                    href={project.githubUrl as string}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="secondary"
                    reducedMotion={reducedMotion}
                    magneticStrength={0.18}
                    className="px-4 py-2.5 text-xs sm:text-sm min-h-[44px]"
                  >
                    <Github className="w-4 h-4" />
                    <span>GitHub Repo</span>
                  </MagneticButton>
                )}

                {!hasLiveUrl && !hasGithubUrl && (
                  <MagneticButton
                    variant="secondary"
                    reducedMotion={reducedMotion}
                    magneticStrength={0.18}
                    onClick={() => onInspect(project)}
                    className="px-4 py-2.5 text-xs sm:text-sm min-h-[44px]"
                  >
                    <span>View Model Details</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </MagneticButton>
                )}
              </div>
            </div>
          </div>
        </div>
      </motion.article>
    </motion.div>
  );
}

export default function Projects({ reducedMotion }: ProjectsProps) {
  const projects = projectsData as ProjectItem[];
  const [activeCategory, setActiveCategory] = useState<string>('All Projects');
  const [inspectedProject, setInspectedProject] = useState<ProjectItem | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>(DEFAULT_CATEGORIES);
    projects.forEach((p) => {
      if (p.category && p.category.trim()) {
        set.add(p.category.trim());
      }
    });
    return Array.from(set);
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'All Projects') return projects;
    return projects.filter((p) => p.category === activeCategory);
  }, [projects, activeCategory]);

  useEffect(() => {
    if (!inspectedProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setInspectedProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [inspectedProject]);

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="relative bg-[#05070D]/52 border-t border-white/[0.08]"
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
              03. Featured Projects
            </p>
            <h2
              id="projects-heading"
              className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-white tracking-tight leading-[1.12] text-balance"
            >
              Selected web applications and applied AI/ML work.
            </h2>
          </motion.div>

          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-[#0B0F1A]/90 border border-white/[0.09]"
          >
            {categories.map((category) => {
              const isSelected = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveCategory(category)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px] sm:min-h-[38px] ${
                    isSelected
                      ? 'bg-[#3B82F6] text-white shadow-[0_0_20px_-4px_rgba(59,130,246,0.65)]'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {filteredProjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-7">
            {filteredProjects.map((project, idx) => (
              <ProjectCard
                key={project.id}
                project={project}
                index={idx}
                reducedMotion={reducedMotion}
                onInspect={setInspectedProject}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-white/[0.08] bg-[#0B0F1A]/88 p-12 text-center">
            <p className="font-display text-lg text-white">
              No projects listed under &ldquo;{activeCategory}&rdquo; yet.
            </p>
            <button
              type="button"
              onClick={() => setActiveCategory('All Projects')}
              className="mt-4 px-4 py-2 text-sm font-medium text-white bg-[#3B82F6] hover:bg-[#2563EB] rounded-lg transition-colors cursor-pointer"
            >
              Show All Projects
            </button>
          </div>
        )}
      </div>

      <AnimatePresence>
        {inspectedProject && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setInspectedProject(null)}
            className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-6 bg-black/84"
          >
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-3xl max-h-[90dvh] overflow-y-auto rounded-2xl bg-[#0B0F1A] border border-white/15 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setInspectedProject(null)}
                aria-label="Close project preview"
                className="absolute top-3 right-3 sm:top-4 sm:right-4 z-10 inline-flex items-center justify-center w-11 h-11 sm:w-10 sm:h-10 rounded-lg bg-[#06070A]/90 border border-white/15 text-slate-200 hover:text-white hover:border-[#3B82F6] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="aspect-[4/3] max-h-[50vh] sm:max-h-[56vh] w-full bg-[#080B14] border-b border-white/[0.08] overflow-hidden">
                {inspectedProject.thumbnail && inspectedProject.thumbnail.trim() ? (
                  <img
                    src={inspectedProject.thumbnail}
                    alt={`${inspectedProject.title} — ${inspectedProject.thumbnailType ?? 'showcase'}`}
                    referrerPolicy="no-referrer"
                    decoding="async"
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <DefaultProjectThumbnail
                    title={inspectedProject.title}
                    category={inspectedProject.category}
                  />
                )}
              </div>

              <div className="p-5 sm:p-8 space-y-5 sm:space-y-6">
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono text-slate-400 mb-2">
                    <span className="text-[#60A5FA]">{inspectedProject.category}</span>
                    {inspectedProject.featured && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>Featured Project</span>
                      </>
                    )}
                  </div>
                  <h3
                    id="project-modal-title"
                    className="font-display text-2xl sm:text-3xl font-semibold text-white"
                  >
                    {inspectedProject.title}
                  </h3>
                  <p className="mt-3 text-base text-slate-300 leading-relaxed">
                    {inspectedProject.description}
                  </p>
                </div>

                {inspectedProject.highlights && inspectedProject.highlights.length > 0 && (
                  <div className="pt-4 border-t border-white/[0.08]">
                    <p className="font-mono text-xs text-slate-400 mb-3">Key Focus &amp; Models</p>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-slate-200">
                      {inspectedProject.highlights.map((h) => (
                        <li key={h} className="flex items-start gap-2">
                          <span aria-hidden="true" className="text-[#3B82F6]">
                            —
                          </span>
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="pt-4 border-t border-white/[0.08]">
                  <p className="font-mono text-xs text-slate-400 mb-2.5">Technologies</p>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm font-mono text-slate-200">
                    {inspectedProject.technologies.map((tech, idx) => (
                      <span key={tech} className="inline-flex items-center gap-3">
                        <span>{tech}</span>
                        {idx < inspectedProject.technologies.length - 1 && (
                          <span aria-hidden="true" className="text-slate-600">
                            /
                          </span>
                        )}
                      </span>
                    ))}
                  </div>
                </div>

                {(inspectedProject.liveUrl?.trim() || inspectedProject.githubUrl?.trim()) && (
                  <div className="pt-4 border-t border-white/[0.08] flex flex-wrap items-center gap-3">
                    {inspectedProject.liveUrl?.trim() && (
                      <MagneticButton
                        as="a"
                        href={inspectedProject.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        variant="primary"
                        reducedMotion={reducedMotion}
                        className="px-5 py-2.5 text-sm"
                      >
                        <span>Open Live Demo</span>
                        <ExternalLink className="w-4 h-4" />
                      </MagneticButton>
                    )}
                    {inspectedProject.githubUrl?.trim() && (
                      <MagneticButton
                        as="a"
                        href={inspectedProject.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        variant="secondary"
                        reducedMotion={reducedMotion}
                        className="px-5 py-2.5 text-sm"
                      >
                        <Github className="w-4 h-4" />
                        <span>View Source on GitHub</span>
                      </MagneticButton>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
