import { motion, useInView } from 'framer-motion';
import { Suspense, lazy, useEffect, useRef, useState, type ReactNode } from 'react';
import { createAnimatable } from 'animejs';
import { ExternalLink, Github, ArrowUpRight, Bot, Sparkles, Terminal, SearchCode, Package, BookOpen, Loader2, Video, Database } from 'lucide-react';
import type { ReadmeTarget } from '../components/ProjectReadmeModal';

// Markdown rendering is ~170 kB of the bundle and is only needed once someone
// actually opens a README, so it is split into its own chunk on demand.
const ProjectReadmeModal = lazy(() => import('../components/ProjectReadmeModal'));

const projects = [
  {
    title: 'GakrCLI',
    description: 'A terminal-first AI coding agent that puts 20+ providers and 200+ models (OpenAI-compatible APIs, Gemini, DeepSeek, local Ollama) behind one CLI. It edits files and runs shell commands with permission modes, calls MCP tool servers, delegates to sub-agents with per-agent model routing, keeps persistent project memory and runs background sessions. A headless gRPC server, a VS Code extension and a Chrome extension expose the same engine to other apps.',
    image: '/project-gakrcli.jpg',
    tech: ['TypeScript', 'Node.js', 'Bun', 'MCP', 'gRPC'],
    links: {
      demo: 'https://gakrcli.netlify.app/',
      source: 'https://github.com/gajjalaashok75-UI/GakrCLI',
      registry: 'https://www.npmjs.com/package/@gakr-gakr/gakrcli',
    },
    icon: Terminal,
    badge: 'Published on npm',
    repo: 'gajjalaashok75-UI/GakrCLI',
  },
  {
    title: 'scout-it',
    description: 'A Python toolkit and CLI for web search and content extraction across web, news, image, video, GitHub and social sources. It fetches pages through a 5-tier fallback chain (including Playwright for JavaScript-heavy pages), extracts text with a 5-strategy pipeline with confidence scoring, integrates 10+ search and data APIs, and offers semantic search with embeddings over a LanceDB vector store. 28 subcommands and about 790 pytest tests.',
    image: '/project-scoutit.jpg',
    tech: ['Python', 'Playwright', 'REST APIs', 'LanceDB', 'sentence-transformers', 'pytest'],
    links: {
      demo: 'https://datascout.netlify.app/',
      source: 'https://github.com/gajjalaashok75-UI/scout-it',
      registry: 'https://pypi.org/project/scout-it/',
    },
    icon: SearchCode,
    badge: 'Published on PyPI',
    repo: 'gajjalaashok75-UI/scout-it',
  },
  {
    title: 'GAKR InsightForge',
    description: 'A business intelligence platform for uploading datasets and building dashboards and reports. Supports CSV, Excel and JSON upload up to 500 MB with schema detection and profiling, 14+ chart types and a report builder. FastAPI backend with JWT authentication and argon2 hashing, React and TypeScript frontend, two-container Docker deployment, and backend modules for H2O AutoML and local LLM insights.',
    image: '/project-bi-platform.jpg',
    tech: ['Python', 'FastAPI', 'React', 'TypeScript', 'H2O AutoML', 'Docker'],
    links: {
      source: 'https://github.com/gajjalaashok75-UI/GAKR-InsightForge',
    },
    icon: Database,
    badge: 'Flagship',
    repo: 'gajjalaashok75-UI/GAKR-InsightForge',
  },
  {
    title: 'Video Dubbing',
    description: 'An AI video dubbing app that transcribes, translates and re-voices video into target languages while keeping the original timing.',
    image: '/project-video-dubbing.jpg',
    tech: ['Python', 'Speech', 'Translation', 'FFmpeg'],
    links: {
      source: 'https://github.com/gajjalaashok75-UI/video-dubbing',
    },
    icon: Video,
    badge: null,
    repo: 'gajjalaashok75-UI/video-dubbing',
  },
  {
    title: 'GAKR AI Chatbot',
    description: 'A full-stack AI chatbot with a FastAPI backend and a responsive frontend. Streams responses in real time, renders Markdown with syntax-highlighted code, and runs CPU-only inference with llama.cpp and GGUF models.',
    image: '/project-ai.jpg',
    tech: ['FastAPI', 'Python', 'LLM', 'Streaming', 'GGUF', 'llama.cpp'],
    links: {
      demo: 'https://gakrbot.netlify.app/',
      source: 'https://github.com/gajjalaashok75-UI',
    },
    icon: Bot,
    badge: null,
  },
  {
    title: 'AI/ML Model Deployments',
    description: 'Models and AI apps deployed on Hugging Face Spaces, including Qwen and DeepSeek variants and custom fine-tuned models.',
    image: '/project-data.jpg',
    tech: ['Python', 'Hugging Face', 'Qwen', 'DeepSeek', 'TensorFlow'],
    links: {
      demo: 'https://huggingface.co/Ashok75',
    },
    icon: null,
    badge: null,
  },
  {
    title: 'Web Development Projects',
    description: 'Responsive full-stack web apps built with clean, maintainable code.',
    image: '/project-web.jpg',
    tech: ['HTML', 'CSS', 'JavaScript', 'Python', 'Flask'],
    links: {
      source: 'https://github.com/gajjalaashok75-UI/INTRO_portfolio',
    },
    icon: null,
    badge: null,
  },
  {
    title: 'Data Science & Analysis',
    description: 'Data analysis and visualization projects with Python libraries.',
    image: '/project-academic.jpg',
    tech: ['Python', 'Pandas', 'NumPy', 'Matplotlib', 'Seaborn'],
    links: {
      source: 'https://github.com/gajjalaashok75-UI',
    },
    icon: null,
    badge: null,
  },
];

const easeOutExpo: [number, number, number, number] = [0.16, 1, 0.3, 1];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: easeOutExpo,
    },
  },
};

/**
 * Wraps project-card content in an Anime.js-driven 3D tilt that tracks the
 * pointer. Lives on an inner element so it never fights the outer
 * framer-motion entrance transform on the same node.
 */
function TiltSurface({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const tilt = createAnimatable(el, {
      rotateX: 350,
      rotateY: 350,
      scale: 350,
      ease: 'out(3)',
    });

    const handleMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      tilt.rotateY(px * 8);
      tilt.rotateX(py * -8);
      tilt.scale(1.012);
    };
    const handleLeave = () => {
      tilt.rotateX(0);
      tilt.rotateY(0);
      tilt.scale(1);
    };

    el.addEventListener('pointermove', handleMove);
    el.addEventListener('pointerleave', handleLeave);
    return () => {
      el.removeEventListener('pointermove', handleMove);
      el.removeEventListener('pointerleave', handleLeave);
    };
  }, []);

  return (
    <div ref={ref} style={{ transformStyle: 'preserve-3d' }} className={className}>
      {children}
    </div>
  );
}

export default function Projects() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const [readmeTarget, setReadmeTarget] = useState<ReadmeTarget | null>(null);

  return (
    <section id="projects" className="relative py-24 md:py-32 bg-dark">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" style={{ perspective: '1400px' }}>
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: easeOutExpo }}
          className="text-center mb-16"
        >
          <span className="text-primary font-mono text-sm mb-4 block">03. Projects</span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4">
            Featured <span className="text-gradient">Projects</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Three flagship projects and five more - published packages, AI agents and full-stack systems that people can install and use.
          </p>
        </motion.div>

        {/* Projects Grid */}
        <motion.div
          ref={ref}
          variants={containerVariants}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="grid lg:grid-cols-2 gap-8"
        >
          {projects.map((project) => (
            <motion.div
              key={project.title}
              variants={itemVariants}
              className="group relative h-full"
            >
              <TiltSurface className="relative h-full rounded-2xl overflow-hidden bg-dark-card border border-dark-border group-hover:border-primary transition-colors duration-300 flex flex-col">
                {/* Badge */}
                {project.badge && (
                  <div className="absolute top-4 left-4 z-20 flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary text-white text-sm font-medium">
                    <Sparkles size={14} />
                    {project.badge}
                  </div>
                )}

                {/* Image */}
                <div className="relative overflow-hidden h-56 shrink-0">
                  <img
                    src={project.image}
                    alt={project.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-dark-card via-dark-card/50 to-transparent" />
                </div>

                {/* Content */}
                <div className="relative p-6 flex flex-col flex-1">
                  <div className="flex items-start justify-between mb-4 gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {project.icon && (
                        <project.icon size={26} className="text-primary shrink-0" />
                      )}
                      <h3 className="text-xl md:text-2xl font-bold text-white group-hover:text-primary transition-colors truncate">
                        {project.title}
                      </h3>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      {project.repo && (
                        <motion.button
                          onClick={() =>
                            setReadmeTarget({
                              title: project.title,
                              repo: project.repo,
                              repoUrl: project.links.source,
                            })
                          }
                          className="p-2 rounded-lg bg-primary text-white hover:bg-primary/90 transition-all shadow-glow hover:shadow-glow-lg"
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.95 }}
                          aria-label={`Read README of ${project.title}`}
                          title="View README"
                        >
                          <BookOpen size={18} />
                        </motion.button>
                      )}
                      {project.links.source && (
                        <motion.a
                          href={project.links.source}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-lg bg-white/5 text-muted-foreground hover:text-white hover:bg-white/10 transition-all"
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.95 }}
                          aria-label="View Source"
                        >
                          <Github size={18} />
                        </motion.a>
                      )}
                      {project.links.registry && (
                        <motion.a
                          href={project.links.registry}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-lg bg-white/5 text-muted-foreground hover:text-white hover:bg-white/10 transition-all"
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.95 }}
                          aria-label="View Package Registry"
                        >
                          <Package size={18} />
                        </motion.a>
                      )}
                      {project.links.demo && (
                        <motion.a
                          href={project.links.demo}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-lg bg-primary text-white hover:bg-primary/90 transition-all"
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.95 }}
                          aria-label="View Demo"
                        >
                          <ExternalLink size={18} />
                        </motion.a>
                      )}
                    </div>
                  </div>

                  <p className="text-muted-foreground mb-6 leading-relaxed">
                    {project.description}
                  </p>

                  {/* Tech Stack */}
                  <div className="flex flex-wrap gap-2 mt-auto">
                    {project.tech.map((tech) => (
                      <span
                        key={tech}
                        className="px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-mono"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Hover Overlay */}
                <div className="absolute inset-0 border-2 border-primary opacity-0 group-hover:opacity-100 rounded-2xl transition-opacity duration-300 pointer-events-none" />
              </TiltSurface>
            </motion.div>
          ))}
        </motion.div>

        {/* View All Link */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.6, duration: 0.6 }}
          className="text-center mt-12"
        >
          <motion.a
            href="https://github.com/gajjalaashok75-UI"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/5 text-white hover:bg-white/10 border border-dark-border hover:border-primary transition-all duration-300"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
          >
            View All Projects on GitHub
            <ArrowUpRight size={18} />
          </motion.a>
        </motion.div>
      </div>

      {/* README Viewer */}
      {readmeTarget && (
        <Suspense
          fallback={
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 backdrop-blur-md">
              <Loader2 size={28} className="animate-spin text-primary" />
            </div>
          }
        >
          <ProjectReadmeModal target={readmeTarget} onClose={() => setReadmeTarget(null)} />
        </Suspense>
      )}
    </section>
  );
}
