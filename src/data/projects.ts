import type { LucideIcon } from 'lucide-react';
import { Bot, Database, SearchCode, Sparkles, Terminal, Video } from 'lucide-react';

export interface ProjectMetric {
  label: string;
  value: string;
  note: string;
}

export interface PipelineNode {
  id: string;
  stage: string;
  tech: string;
  detail: string;
  metric?: string;
}

export interface BenchmarkBar {
  label: string;
  ours: number;
  baseline: number;
  oursLabel: string;
  baselineLabel: string;
  higherIsBetter: boolean;
}

export interface EngineeringDecision {
  title: string;
  decision: string;
}

export interface Project {
  /** Stable key. Used to switch projects in the drawer. */
  id: string;
  /** Shown as the card index, e.g. "01". */
  index: string;
  title: string;
  /** One line under the title. */
  subtitle: string;
  /** What you did on the build. */
  role: string;
  /** Short card text. Keep it to one or two sentences. */
  summary: string;
  /** Long text for the drawer. Falls back to summary when missing. */
  description?: string;
  image: string;
  stack: string[];
  icon?: LucideIcon | null;
  /** Small label on the card image, e.g. "Published on npm". */
  badge?: string | null;
  links: {
    demo?: string;
    source?: string;
    registry?: string;
  };
  /** Big number on the card. Leave out when there is no real number. */
  heroMetric?: string;
  heroMetricLabel?: string;
  /** All case-study fields below are optional, so new projects can be added with the basics only. */
  problem?: string;
  solution?: string;
  metrics?: ProjectMetric[];
  pipeline?: PipelineNode[];
  benchmarks?: BenchmarkBar[];
  engineeringDecisions?: EngineeringDecision[];
}

export const projects: Project[] = [
  {
    id: 'gakrcli',
    index: '01',
    title: 'GakrCLI',
    subtitle: 'Terminal-first AI coding agent',
    role: 'Creator · Agent runtime',
    summary:
      '20+ providers and 200+ models behind one CLI. It edits files, runs shell commands, calls MCP tool servers and delegates to sub-agents.',
    description:
      'A terminal-first AI coding agent that puts 20+ providers and 200+ models (OpenAI-compatible APIs, Gemini, DeepSeek, local Ollama) behind one CLI. It edits files and runs shell commands with permission modes, calls MCP tool servers, delegates to sub-agents with per-agent model routing, keeps persistent project memory and runs background sessions. A headless gRPC server, a VS Code extension and a Chrome extension expose the same engine to other apps.',
    image: '/project-gakrcli.jpg',
    stack: ['TypeScript', 'Node.js', 'Bun', 'MCP', 'gRPC'],
    icon: Terminal,
    badge: 'Published on npm',
    links: {
      demo: 'https://gakrcli.netlify.app/',
      source: 'https://github.com/gajjalaashok75-UI/GakrCLI',
      registry: 'https://www.npmjs.com/package/@gakr-gakr/gakrcli',
    },
    heroMetric: '200+',
    heroMetricLabel: 'Models routed',
    problem:
      'A coding agent is only as useful as the model it can reach. Most tools tie the agent to one provider, so a user with a local model, a Gemini key and a DeepSeek key needs a different tool for each.',
    solution:
      'One agent engine with a provider layer in front of it. The engine does the work (edit files, run commands, call MCP tools, run sub-agents) and the provider layer decides which model answers.',
    metrics: [
      { label: 'Providers', value: '20+', note: 'OpenAI-compatible, Gemini, DeepSeek, Ollama' },
      { label: 'Models', value: '200+', note: 'Routed per agent' },
      { label: 'Surfaces', value: '4', note: 'CLI, gRPC server, VS Code, Chrome' },
      { label: 'Registry', value: 'npm', note: '@gakr-gakr/gakrcli' },
    ],
    pipeline: [
      {
        id: 'route',
        stage: 'Provider routing',
        tech: 'TypeScript · Bun',
        detail:
          'Resolves the provider and the model for each request, so one CLI session can mix a cloud model and a local Ollama model.',
        metric: '20+ providers',
      },
      {
        id: 'tools',
        stage: 'Tool execution',
        tech: 'MCP',
        detail:
          'Edits files and runs shell commands behind permission modes, and calls MCP tool servers for outside data.',
        metric: 'Permission modes',
      },
      {
        id: 'subagents',
        stage: 'Sub-agent delegation',
        tech: 'Agent loop',
        detail:
          'Hands a task to a sub-agent with its own model route, so cheap work runs on a cheap model and hard work on a strong one.',
        metric: 'Per-agent routing',
      },
      {
        id: 'memory',
        stage: 'Memory and sessions',
        tech: 'Project store',
        detail:
          'Keeps persistent project memory between runs and can keep a session running in the background.',
        metric: 'Persistent',
      },
      {
        id: 'surfaces',
        stage: 'Other surfaces',
        tech: 'gRPC · VS Code · Chrome',
        detail:
          'A headless gRPC server and two editor extensions call the same engine, so behavior stays the same everywhere.',
        metric: 'One engine',
      },
    ],
    engineeringDecisions: [
      {
        title: 'One engine, many surfaces',
        decision:
          'The agent loop lives behind a headless gRPC server. The CLI, the VS Code extension and the Chrome extension are thin clients, so a fix to the loop reaches every surface at once.',
      },
      {
        title: 'Permissions before power',
        decision:
          'File edits and shell commands go through permission modes instead of running freely. The agent can be useful without giving it full control of the machine.',
      },
    ],
  },
  {
    id: 'scout-it',
    index: '02',
    title: 'scout-it',
    subtitle: 'Web search and content extraction toolkit',
    role: 'Creator · Python toolkit',
    summary:
      'Search and extraction across web, news, image, video, GitHub and social sources, with a fallback fetch chain and about 790 tests.',
    description:
      'A Python toolkit and CLI for web search and content extraction across web, news, image, video, GitHub and social sources. It fetches pages through a 5-tier fallback chain (including Playwright for JavaScript-heavy pages), extracts text with a 5-strategy pipeline with confidence scoring, integrates 10+ search and data APIs, and offers semantic search with embeddings over a LanceDB vector store. 28 subcommands and about 790 pytest tests.',
    image: '/project-scoutit.jpg',
    stack: ['Python', 'Playwright', 'REST APIs', 'LanceDB', 'sentence-transformers', 'pytest'],
    icon: SearchCode,
    badge: 'Published on PyPI',
    links: {
      demo: 'https://datascout.netlify.app/',
      source: 'https://github.com/gajjalaashok75-UI/scout-it',
      registry: 'https://pypi.org/project/scout-it/',
    },
    heroMetric: '~790',
    heroMetricLabel: 'Pytest tests',
    problem:
      'A single fetch method fails often: some pages need a browser, some block plain requests, and some return HTML with no readable body. Extraction fails the same way when it trusts one rule.',
    solution:
      'A fetch chain that steps down to the next method when one fails, and an extraction pipeline that tries five strategies and scores its own confidence before it returns text.',
    metrics: [
      { label: 'Fetch tiers', value: '5', note: 'Fallback chain, ends with Playwright' },
      { label: 'Extraction', value: '5', note: 'Strategies with confidence scoring' },
      { label: 'Data APIs', value: '10+', note: 'Search and data integrations' },
      { label: 'Tests', value: '~790', note: 'pytest suite' },
    ],
    pipeline: [
      {
        id: 'fetch',
        stage: 'Fetch ladder',
        tech: 'Python · Playwright',
        detail:
          'Tries the cheapest fetch first and steps down the chain when a page fails, ending with a real browser for JavaScript-heavy pages.',
        metric: '5 tiers',
      },
      {
        id: 'extract',
        stage: 'Extraction',
        tech: 'Readability · custom rules',
        detail:
          'Runs five extraction strategies and keeps the result with the best confidence score instead of trusting a single rule.',
        metric: 'Confidence scored',
      },
      {
        id: 'apis',
        stage: 'Source integrations',
        tech: 'REST APIs',
        detail:
          'Covers web, news, image, video, GitHub and social sources through 10+ search and data APIs.',
        metric: '10+ APIs',
      },
      {
        id: 'semantic',
        stage: 'Semantic search',
        tech: 'sentence-transformers · LanceDB',
        detail:
          'Embeds the extracted text and stores the vectors in LanceDB, so results can be searched by meaning and not only by keyword.',
        metric: 'Vector store',
      },
      {
        id: 'cli',
        stage: 'CLI',
        tech: '28 subcommands',
        detail:
          'Each source and each step is reachable from the command line, which also makes the toolkit scriptable.',
        metric: '28 subcommands',
      },
    ],
    engineeringDecisions: [
      {
        title: 'Fallbacks beat one good fetch',
        decision:
          'The fetch chain moves to the next method when a page fails. A browser is the last step and not the default, because it is slow and heavy.',
      },
      {
        title: 'Score the extraction',
        decision:
          'The pipeline returns a confidence score with the text, so a caller can tell a clean page from a partial one.',
      },
    ],
  },
  {
    id: 'insightforge',
    index: '03',
    title: 'GAKR InsightForge',
    subtitle: 'Business intelligence platform',
    role: 'Creator · Full-stack platform',
    summary:
      'Upload datasets and build dashboards and reports. FastAPI and React, JWT auth, 14+ chart types, Docker deployment.',
    description:
      'A business intelligence platform for uploading datasets and building dashboards and reports. Supports CSV, Excel and JSON upload up to 500 MB with schema detection and profiling, 14+ chart types and a report builder. FastAPI backend with JWT authentication and argon2 hashing, React and TypeScript frontend, two-container Docker deployment, and backend modules for H2O AutoML and local LLM insights.',
    image: '/project-bi-platform.jpg',
    stack: ['Python', 'FastAPI', 'React', 'TypeScript', 'H2O AutoML', 'Docker'],
    icon: Database,
    badge: 'Flagship',
    links: {
      source: 'https://github.com/gajjalaashok75-UI/GAKR-InsightForge',
    },
    heroMetric: '500 MB',
    heroMetricLabel: 'Upload ceiling',
    problem:
      'Turning a raw spreadsheet into a usable dashboard usually means moving data between tools, and the first step is always the same work: find the columns, check the types, drop the junk.',
    solution:
      'Upload a file, get a profiled schema, then build charts and reports in the same app. Analysis modules run next to the data instead of in a separate tool.',
    metrics: [
      { label: 'Upload', value: '500 MB', note: 'CSV, Excel, JSON' },
      { label: 'Charts', value: '14+', note: 'Plus a report builder' },
      { label: 'Auth', value: 'JWT', note: 'argon2 password hashing' },
      { label: 'Deploy', value: '2', note: 'Docker containers' },
    ],
    pipeline: [
      {
        id: 'upload',
        stage: 'Ingest',
        tech: 'FastAPI · pandas',
        detail:
          'Accepts CSV, Excel and JSON up to 500 MB, detects the schema and profiles each column before the data is used.',
        metric: '500 MB',
      },
      {
        id: 'auth',
        stage: 'Access',
        tech: 'JWT · argon2',
        detail:
          'Signs in users with JWT tokens and stores passwords as argon2 hashes, so datasets stay behind a login.',
        metric: 'JWT',
      },
      {
        id: 'viz',
        stage: 'Dashboards',
        tech: 'React · TypeScript',
        detail:
          'Builds dashboards from 14+ chart types and groups them into reports inside the same workspace.',
        metric: '14+ charts',
      },
      {
        id: 'ml',
        stage: 'Analysis modules',
        tech: 'H2O AutoML · local LLM',
        detail:
          'Backend modules add AutoML runs and local LLM summaries on top of the uploaded data, without sending it to a third party.',
        metric: 'Local',
      },
    ],
    engineeringDecisions: [
      {
        title: 'Two containers, clear edges',
        decision:
          'A frontend container and a backend container talk over one API. Each side deploys and restarts on its own.',
      },
      {
        title: 'Profile before charting',
        decision:
          'Schema detection runs at upload time, so the chart builder starts from known column types instead of guessing later.',
      },
    ],
  },
  {
    id: 'video-dubbing',
    index: '04',
    title: 'Video Dubbing',
    subtitle: 'AI dubbing that keeps the original timing',
    role: 'Creator · AI media',
    summary:
      'Transcribes, translates and re-voices a video into a target language, and lines the new audio up with the original timing.',
    description:
      'An AI video dubbing app that transcribes, translates and re-voices video into target languages while keeping the original timing.',
    image: '/project-video-dubbing.jpg',
    stack: ['Python', 'Speech', 'Translation', 'FFmpeg'],
    icon: Video,
    links: {
      source: 'https://github.com/gajjalaashok75-UI/video-dubbing',
    },
    heroMetric: '3',
    heroMetricLabel: 'Dubbing stages',
    problem:
      'A dubbed video feels wrong when the new voice runs ahead of or behind the picture. Translation alone does not fix timing.',
    solution:
      'A three-stage pipeline on the original audio timeline: transcribe, translate, then re-voice, with FFmpeg muxing the result back onto the video.',
    metrics: [
      { label: 'Stages', value: '3', note: 'Transcribe, translate, re-voice' },
      { label: 'Muxing', value: 'FFmpeg', note: 'Audio back onto the video' },
      { label: 'Output', value: 'Timed', note: 'Keeps the original timing' },
    ],
    pipeline: [
      {
        id: 'transcribe',
        stage: 'Transcribe',
        tech: 'Speech to text',
        detail: 'Turns the original audio into timed text segments that the next stage can work on.',
      },
      {
        id: 'translate',
        stage: 'Translate',
        tech: 'Translation',
        detail: 'Translates each segment into the target language and keeps the time code from its source segment.',
      },
      {
        id: 'voice',
        stage: 'Re-voice and mux',
        tech: 'Speech synthesis · FFmpeg',
        detail: 'Speaks the translated segments and puts the new audio track back on the video at the original times.',
      },
    ],
    engineeringDecisions: [
      {
        title: 'Timing is part of the data',
        decision:
          'Time codes travel with each segment from transcription to translation, so the final voice track lines up with the picture.',
      },
    ],
  },
  {
    id: 'ai-chatbot',
    index: '05',
    title: 'GAKR AI Chatbot',
    subtitle: 'Streaming chat app that runs without a GPU',
    role: 'Creator · Full-stack',
    summary:
      'FastAPI backend and a responsive frontend. Streams answers, renders Markdown with highlighted code, and runs CPU-only with llama.cpp.',
    description:
      'A full-stack AI chatbot with a FastAPI backend and a responsive frontend. Streams responses in real time, renders Markdown with syntax-highlighted code, and runs CPU-only inference with llama.cpp and GGUF models.',
    image: '/project-ai.jpg',
    stack: ['FastAPI', 'Python', 'LLM', 'Streaming', 'GGUF', 'llama.cpp'],
    icon: Bot,
    links: {
      demo: 'https://gakrbot.netlify.app/',
      source: 'https://github.com/gajjalaashok75-UI',
    },
    heroMetric: 'CPU',
    heroMetricLabel: 'Only inference',
    problem:
      'Most local chat setups assume a GPU. On a normal laptop the model loads slowly and the user watches a blank screen until the whole answer is ready.',
    solution:
      'A CPU-only llama.cpp backend that streams tokens as they arrive, plus a frontend that renders Markdown and code while the text grows.',
    metrics: [
      { label: 'Inference', value: 'CPU', note: 'llama.cpp with GGUF models' },
      { label: 'Response', value: 'Streamed', note: 'Tokens arrive in real time' },
      { label: 'Rendering', value: 'Markdown', note: 'Syntax-highlighted code blocks' },
    ],
    pipeline: [
      {
        id: 'load',
        stage: 'Model load',
        tech: 'llama.cpp · GGUF',
        detail: 'Loads a quantized GGUF model in CPU memory, so no GPU is needed to run the app.',
      },
      {
        id: 'stream',
        stage: 'Streaming',
        tech: 'FastAPI',
        detail: 'Sends the answer token by token over a streaming response instead of waiting for the full text.',
      },
      {
        id: 'render',
        stage: 'Render',
        tech: 'React',
        detail: 'Renders Markdown and code blocks as the text arrives, so the user reads while the model writes.',
      },
    ],
    engineeringDecisions: [
      {
        title: 'Stream from the first token',
        decision:
          'The answer is sent as a stream, because a slow first token feels broken while a slow last token feels normal.',
      },
    ],
  },
  {
    id: 'ml-deployments',
    index: '06',
    title: 'AI/ML Model Deployments',
    subtitle: 'Models live on Hugging Face Spaces',
    role: 'Builder · Deployments',
    summary:
      'Models and AI apps deployed on Hugging Face Spaces, including Qwen and DeepSeek variants and custom fine-tuned models.',
    description:
      'Models and AI apps deployed on Hugging Face Spaces, including Qwen and DeepSeek variants and custom fine-tuned models.',
    image: '/project-data.jpg',
    stack: ['Python', 'Hugging Face', 'Qwen', 'DeepSeek', 'TensorFlow'],
    icon: Sparkles,
    links: {
      demo: 'https://huggingface.co/Ashok75',
    },
    heroMetric: 'HF',
    heroMetricLabel: 'Spaces deploys',
    metrics: [
      { label: 'Platform', value: 'Spaces', note: 'Hugging Face hosted demos' },
      { label: 'Models', value: 'Qwen · DeepSeek', note: 'Plus fine-tuned models' },
    ],
  },
  {
    id: 'web-projects',
    index: '07',
    title: 'Web Development Projects',
    subtitle: 'Responsive full-stack web apps',
    role: 'Developer · Web',
    summary: 'Responsive full-stack web apps built with clean, maintainable code.',
    description: 'Responsive full-stack web apps built with clean, maintainable code.',
    image: '/project-web.jpg',
    stack: ['HTML', 'CSS', 'JavaScript', 'Python', 'Flask'],
    icon: null,
    links: {
      source: 'https://github.com/gajjalaashok75-UI/INTRO_portfolio',
    },
  },
  {
    id: 'data-science',
    index: '08',
    title: 'Data Science & Analysis',
    subtitle: 'Analysis and visualization work',
    role: 'Analyst · Data',
    summary: 'Data analysis and visualization projects with Python libraries.',
    description: 'Data analysis and visualization projects with Python libraries.',
    image: '/project-academic.jpg',
    stack: ['Python', 'Pandas', 'NumPy', 'Matplotlib', 'Seaborn'],
    icon: null,
    links: {
      source: 'https://github.com/gajjalaashok75-UI',
    },
  },
];
