import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ExternalLink, Github, Package, X } from 'lucide-react';
import type { Project } from '../../data/projects';

interface ProjectInspectorDrawerProps {
  project: Project | null;
  allProjects: Project[];
  onClose: () => void;
  onSwitchProject: (project: Project) => void;
}

type DrawerTab = 'overview' | 'pipeline' | 'benchmarks';

const TABS: { id: DrawerTab; label: string }[] = [
  { id: 'overview', label: '01 · Overview' },
  { id: 'pipeline', label: '02 · Pipeline' },
  { id: 'benchmarks', label: '03 · Benchmarks' },
];

const easeOutExpo: [number, number, number, number] = [0.16, 1, 0.3, 1];

export default function ProjectInspectorDrawer({
  project,
  allProjects,
  onClose,
  onSwitchProject,
}: ProjectInspectorDrawerProps) {
  // Lock page scroll while the drawer is open.
  useEffect(() => {
    if (!project) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [project]);

  // Keyboard: Esc closes, left and right cycle projects.
  useEffect(() => {
    if (!project) return;
    const currentIdx = allProjects.findIndex((p) => p.id === project.id);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (currentIdx < 0 || allProjects.length < 2) return;
      if (e.key === 'ArrowRight') {
        onSwitchProject(allProjects[(currentIdx + 1) % allProjects.length]);
      }
      if (e.key === 'ArrowLeft') {
        onSwitchProject(allProjects[(currentIdx - 1 + allProjects.length) % allProjects.length]);
      }
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, allProjects, onClose, onSwitchProject]);

  const currentIdx = project ? allProjects.findIndex((p) => p.id === project.id) : -1;
  const prevProject =
    currentIdx >= 0 ? allProjects[(currentIdx - 1 + allProjects.length) % allProjects.length] : null;
  const nextProject = currentIdx >= 0 ? allProjects[(currentIdx + 1) % allProjects.length] : null;

  return (
    <AnimatePresence>
      {project && (
        <div className="fixed inset-0 z-[95] flex justify-end" role="dialog" aria-modal="true" aria-label={`${project.title} details`}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: '0%' }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.45, ease: easeOutExpo }}
            className="relative z-10 flex h-full w-full max-w-3xl flex-col border-l border-dark-border bg-dark text-foreground shadow-2xl"
          >
            {/* Top bar */}
            <div className="flex items-center justify-between gap-3 border-b border-dark-border bg-dark-light px-5 py-4 md:px-8">
              <div className="flex min-w-0 items-center gap-3 font-mono text-xs">
                <span className="rounded bg-primary px-2 py-0.5 text-[11px] font-medium text-white">
                  {project.index}
                </span>
                <span className="truncate uppercase tracking-[0.14em] text-muted-foreground">
                  {project.role}
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {prevProject && allProjects.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onSwitchProject(prevProject)}
                    title={`Previous: ${prevProject.title}`}
                    aria-label="Previous project"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-dark-border bg-dark-card text-muted-foreground hover:border-primary hover:text-white"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                )}
                {nextProject && allProjects.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onSwitchProject(nextProject)}
                    title={`Next: ${nextProject.title}`}
                    aria-label="Next project"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-dark-border bg-dark-card text-muted-foreground hover:border-primary hover:text-white"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close project details"
                  className="ml-1 flex h-8 w-8 items-center justify-center rounded-lg border border-dark-border bg-dark-card text-white hover:border-primary hover:text-primary"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Scrollable body. Keyed by project so tabs and stage reset on switch. */}
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-6 md:px-8">
              <DrawerContent key={project.id} project={project} />
            </div>

            {/* Bottom action bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-dark-border bg-dark-light px-5 py-4 md:px-8">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                Use ← / → keys to switch projects
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {project.links.source && (
                  <a
                    href={project.links.source}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-dark-border bg-dark-card px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.1em] text-white transition-colors hover:border-primary hover:text-primary"
                  >
                    <Github className="h-3.5 w-3.5" />
                    Source
                  </a>
                )}
                {project.links.registry && (
                  <a
                    href={project.links.registry}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-dark-border bg-dark-card px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.1em] text-white transition-colors hover:border-primary hover:text-primary"
                  >
                    <Package className="h-3.5 w-3.5" />
                    Package
                  </a>
                )}
                {project.links.demo && (
                  <a
                    href={project.links.demo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg bg-primary px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.1em] text-white transition-colors hover:bg-primary/90"
                  >
                    Live
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

function DrawerContent({ project }: { project: Project }) {
  const [tab, setTab] = useState<DrawerTab>('overview');
  const [activeStageIdx, setActiveStageIdx] = useState(0);

  // Only show tabs that this project has data for.
  const availableTabs = TABS.filter((t) => {
    if (t.id === 'pipeline') return !!project.pipeline?.length;
    if (t.id === 'benchmarks') return !!project.benchmarks?.length || !!project.engineeringDecisions?.length;
    return true;
  });
  const activeTab = availableTabs.some((t) => t.id === tab) ? tab : 'overview';

  return (
    <>
      <h2 className="text-3xl font-bold tracking-tight text-white md:text-4xl">{project.title}</h2>
      <p className="mt-1 font-mono text-xs text-primary">{project.subtitle}</p>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-dark-border pb-3">
        {availableTabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-lg px-3 py-1.5 font-mono text-[11px] tracking-[0.1em] transition-colors ${
              activeTab === t.id
                ? 'bg-white text-dark'
                : 'border border-dark-border text-muted-foreground hover:text-white'
            }`}
          >
            {t.label.toUpperCase()}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="mt-6 space-y-6">
          <div className="overflow-hidden rounded-xl border border-dark-border">
            <img src={project.image} alt={project.title} className="h-56 w-full object-cover" />
          </div>

          <p className="leading-relaxed text-muted-foreground">{project.description ?? project.summary}</p>

          {project.metrics && project.metrics.length > 0 && (
            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-dark-border bg-dark-border sm:grid-cols-4">
              {project.metrics.map((m) => (
                <div key={m.label} className="bg-dark-card p-3.5">
                  <div className="font-mono text-lg font-semibold text-primary">{m.value}</div>
                  <div className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-white">
                    {m.label}
                  </div>
                  <div className="mt-1 text-[11px] leading-snug text-muted-foreground">{m.note}</div>
                </div>
              ))}
            </div>
          )}

          {(project.problem || project.solution) && (
            <div className="grid gap-4 md:grid-cols-2">
              {project.problem && (
                <div className="rounded-xl border border-dark-border bg-dark-card p-4">
                  <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                    Problem
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{project.problem}</p>
                </div>
              )}
              {project.solution && (
                <div className="rounded-xl border border-primary/30 bg-primary/5 p-4">
                  <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-primary">
                    Solution
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-foreground/90">{project.solution}</p>
                </div>
              )}
            </div>
          )}

          <div>
            <div className="mb-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              Production stack
            </div>
            <div className="flex flex-wrap gap-2">
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-full border border-dark-border bg-dark-card px-2.5 py-1 font-mono text-xs text-white"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'pipeline' && project.pipeline && (
        <div className="mt-6 space-y-5">
          <p className="font-mono text-xs text-muted-foreground">Select a stage to inspect how it works:</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {project.pipeline.map((node, idx) => {
              const active = activeStageIdx === idx;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setActiveStageIdx(idx)}
                  className={`rounded-xl border p-3.5 text-left transition-colors ${
                    active ? 'border-primary bg-primary/10' : 'border-dark-border bg-dark-card'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                    <span className={active ? 'text-primary' : 'text-white'}>{node.stage}</span>
                    {node.metric && <span className="shrink-0 text-[10px] text-secondary">{node.metric}</span>}
                  </div>
                  <div className="mt-1 font-mono text-[10px] text-muted-foreground">{node.tech}</div>
                </button>
              );
            })}
          </div>

          {project.pipeline[activeStageIdx] && (
            <div className="rounded-xl border border-dark-border bg-dark-card p-5">
              <div className="font-mono text-xs uppercase tracking-[0.14em] text-primary">
                Stage spec // {project.pipeline[activeStageIdx].stage}
              </div>
              <p className="mt-3 text-sm leading-relaxed text-foreground/90">
                {project.pipeline[activeStageIdx].detail}
              </p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'benchmarks' && (
        <div className="mt-6 space-y-6">
          {project.benchmarks && project.benchmarks.length > 0 && (
            <div className="space-y-4 rounded-xl border border-dark-border bg-dark-card p-5">
              <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-primary">
                Benchmark comparison
              </div>
              {project.benchmarks.map((b) => {
                const maxVal = Math.max(b.ours, b.baseline);
                const ourPct = Math.max(4, Math.round((b.ours / maxVal) * 100));
                const basePct = Math.max(4, Math.round((b.baseline / maxVal) * 100));
                return (
                  <div key={b.label} className="space-y-1.5">
                    <div className="flex justify-between font-mono text-xs">
                      <span className="text-white">{b.label}</span>
                      <span className="text-muted-foreground">
                        {b.higherIsBetter ? 'Higher = better' : 'Lower = faster'}
                      </span>
                    </div>
                    <div className="space-y-1 font-mono text-[11px]">
                      <div className="flex items-center gap-3">
                        <span className="w-20 shrink-0 text-primary">This build</span>
                        <div className="h-3 flex-1 rounded bg-dark-light">
                          <div className="h-full rounded bg-primary" style={{ width: `${ourPct}%` }} />
                        </div>
                        <span className="w-20 shrink-0 text-right text-white">{b.oursLabel}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="w-20 shrink-0 text-muted-foreground">Baseline</span>
                        <div className="h-3 flex-1 rounded bg-dark-light">
                          <div className="h-full rounded bg-dark-border" style={{ width: `${basePct}%` }} />
                        </div>
                        <span className="w-20 shrink-0 text-right text-muted-foreground">{b.baselineLabel}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {project.engineeringDecisions && project.engineeringDecisions.length > 0 && (
            <div className="space-y-3">
              <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                Engineering decisions
              </div>
              {project.engineeringDecisions.map((adr) => (
                <div key={adr.title} className="rounded-xl border border-dark-border bg-dark-card p-4">
                  <div className="font-mono text-xs font-medium text-white">{adr.title}</div>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{adr.decision}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
