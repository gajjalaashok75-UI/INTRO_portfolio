import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import type { Project } from '../../data/projects';

interface SelectedSystemsTrackProps {
  projects: Project[];
  onSelectProject: (project: Project) => void;
}

/**
 * Pinned horizontal track: the section holds still on screen while the page
 * scrolls, and the cards slide from right to left. Scrolling back up moves the
 * cards the other way, because the position comes from page scroll progress.
 * Below the large breakpoint, or with reduced motion, it becomes a normal
 * snap carousel.
 */
export default function SelectedSystemsTrack({ projects, onSelectProject }: SelectedSystemsTrackProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);

  const [distance, setDistance] = useState(0);
  const [cardStep, setCardStep] = useState(1);
  const [viewportHeight, setViewportHeight] = useState(0);
  const [pinned, setPinned] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [progress, setProgress] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });
  const x = useTransform(scrollYProgress, (value) => -distance * value);

  useMotionValueEvent(scrollYProgress, 'change', (value) => {
    setProgress(value);
    // The counter follows the leftmost visible card, so it matches what the eye
    // reads on the track instead of jumping ahead.
    const next = Math.min(
      projects.length - 1,
      Math.max(0, Math.floor((distance * value) / Math.max(1, cardStep))),
    );
    setActiveIdx((prev) => (prev === next ? prev : next));
  });

  useEffect(() => {
    const measure = () => {
      const track = trackRef.current;
      const desktop = window.matchMedia('(min-width: 1024px)').matches;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      setViewportHeight(window.innerHeight);

      if (!desktop || reduced || !track) {
        setPinned(false);
        setDistance(0);
        return;
      }

      const nextDistance = Math.max(0, Math.ceil(track.scrollWidth - window.innerWidth));
      const cards = Array.from(track.children) as HTMLElement[];
      const step =
        cards.length > 1 ? Math.abs(cards[1].offsetLeft - cards[0].offsetLeft) : nextDistance;

      setDistance(nextDistance);
      setCardStep(step > 0 ? step : 1);
      setPinned(nextDistance > 0);
    };

    measure();

    const observer = new ResizeObserver(measure);
    if (trackRef.current) observer.observe(trackRef.current);
    if (sectionRef.current) observer.observe(sectionRef.current);
    window.addEventListener('resize', measure);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [projects.length]);

  const scrollRail = (dir: -1 | 1) => {
    const rail = railRef.current;
    if (!rail) return;
    rail.scrollBy({ left: dir * rail.clientWidth * 0.85, behavior: 'smooth' });
  };

  const total = String(projects.length).padStart(2, '0');
  const current = String(activeIdx + 1).padStart(2, '0');

  const openProject = (project: Project, e?: KeyboardEvent<HTMLElement>) => {
    if (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
    }
    onSelectProject(project);
  };

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="relative bg-dark"
      style={pinned ? { height: distance + viewportHeight } : undefined}
    >
      <div
        className={
          pinned
            ? 'sticky top-0 flex h-screen flex-col justify-center overflow-hidden'
            : 'relative py-24 md:py-32'
        }
      >
        {/* Header */}
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10 lg:mb-12">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <span className="block font-mono text-sm text-primary mb-4">
                03. Projects <span className="text-muted-foreground">// Selected Systems</span>
              </span>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white">
                Featured <span className="text-gradient">Projects</span>
              </h2>
              <p className="mt-4 max-w-2xl text-muted-foreground">
                {projects.length} systems - published packages, AI agents and full-stack builds that people can install
                and use. Click a card to inspect it.
              </p>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden lg:flex items-center gap-3 font-mono text-xs text-muted-foreground">
                <span>
                  {current} / {total}
                </span>
                <div className="h-[2px] w-32 bg-dark-border">
                  <div
                    className="h-full bg-primary transition-[width] duration-100"
                    style={{ width: `${Math.max(8, Math.round(progress * 100))}%` }}
                  />
                </div>
              </div>

              <div className="flex lg:hidden items-center gap-2">
                <button
                  type="button"
                  onClick={() => scrollRail(-1)}
                  aria-label="Previous project"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-dark-border bg-dark-card text-white"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollRail(1)}
                  aria-label="Next project"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-dark-border bg-dark-card text-white"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Desktop track: pinned and driven by page scroll */}
        <div className={pinned ? 'hidden lg:block w-full overflow-hidden' : 'hidden lg:block w-full overflow-x-auto pb-4'}>
          <motion.div
            ref={trackRef}
            style={{ x, paddingLeft: 'max(1rem, calc((100vw - 80rem) / 2 + 2rem))' }}
            className="flex items-stretch gap-6 pr-16 will-change-transform"
          >
            {projects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onOpen={() => openProject(project)}
                onKeyOpen={(e) => openProject(project, e)}
              />
            ))}
          </motion.div>
        </div>

        {/* Mobile and tablet rail */}
        <div
          ref={railRef}
          className="flex lg:hidden snap-x snap-mandatory gap-4 overflow-x-auto px-4 sm:px-6 pb-4"
        >
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              compact
              onOpen={() => openProject(project)}
              onKeyOpen={(e) => openProject(project, e)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

interface ProjectCardProps {
  project: Project;
  compact?: boolean;
  onOpen: () => void;
  onKeyOpen: (e: KeyboardEvent<HTMLElement>) => void;
}

function ProjectCard({ project, compact = false, onOpen, onKeyOpen }: ProjectCardProps) {
  const Icon = project.icon;

  return (
    <article
      role="button"
      tabIndex={0}
      aria-label={`Inspect ${project.title}`}
      onClick={onOpen}
      onKeyDown={onKeyOpen}
      className={`group relative flex shrink-0 cursor-pointer flex-col overflow-hidden rounded-2xl border border-dark-border bg-dark-card text-left transition-colors duration-300 hover:border-primary focus:outline-none focus-visible:border-primary ${
        compact ? 'w-[86vw] snap-start sm:w-[70vw]' : 'w-[74vw] max-w-[780px] xl:w-[680px]'
      }`}
    >
      {/* Image */}
      <div className={`relative shrink-0 overflow-hidden ${compact ? 'h-40' : 'h-60 xl:h-64'}`}>
        <img
          src={project.image}
          alt={project.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-dark-card via-dark-card/45 to-transparent" />

        <div className="absolute left-4 top-4 flex min-w-0 items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-white/80">
          <span className="rounded bg-primary/90 px-1.5 py-0.5 font-medium text-white">{project.index}</span>
          {!compact && <span className="truncate">{project.role}</span>}
        </div>

        {project.badge && (
          <div
            className={`absolute right-4 flex items-center gap-1.5 rounded-full bg-primary px-2.5 py-1 font-medium text-white ${
              compact ? 'bottom-3 top-auto text-[10px]' : 'top-4 text-[11px]'
            }`}
          >
            <Sparkles size={12} />
            {project.badge}
          </div>
        )}

        {project.flag && (
          <div
            className={`absolute bottom-3 left-4 flex items-center gap-1.5 rounded-full border border-white/15 bg-black/60 px-2.5 py-1 text-[10px] font-medium text-white backdrop-blur $
              ${compact ? 'text-[10px]' : 'text-[11px]'}
            `}
          >
            {project.flag}
          </div>
        )}
      </div>

      {/* Body */}
      <div className={`flex flex-1 flex-col ${compact ? 'p-4' : 'p-6'}`}>
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3
              className={`flex items-center gap-2 font-bold text-white transition-colors group-hover:text-primary truncate ${
                compact ? 'text-lg' : 'text-xl md:text-2xl'
              }`}
            >
              {Icon && <Icon size={compact ? 18 : 22} className="shrink-0 text-primary" />}
              <span className="truncate">{project.title}</span>
            </h3>
            <p className="mt-1 font-mono text-[11px] text-muted-foreground truncate">{project.subtitle}</p>
          </div>

          {project.heroMetric && (
            <div className="shrink-0 rounded-lg border border-dark-border bg-dark-light px-2.5 py-1.5 text-right">
              <div className="font-mono text-base font-semibold text-primary">{project.heroMetric}</div>
              <div className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                {project.heroMetricLabel}
              </div>
            </div>
          )}
        </div>

        <p
          className={`mt-3 text-sm leading-relaxed text-muted-foreground ${
            compact ? 'line-clamp-3' : 'line-clamp-4'
          }`}
        >
          {project.summary}
        </p>

        <div className="mt-5 flex items-center justify-between gap-4 border-t border-dark-border pt-4">
          <div className="flex flex-wrap gap-1.5">
            {project.stack.slice(0, compact ? 3 : 4).map((tech) => (
              <span
                key={tech}
                className="rounded-full bg-primary/10 px-2.5 py-0.5 font-mono text-[10px] text-primary"
              >
                {tech}
              </span>
            ))}
          </div>

          <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-white transition-transform group-hover:translate-x-1 group-hover:text-primary">
            Inspect
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </article>
  );
}
