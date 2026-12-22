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
  /** Highlight chip on the card image, e.g. a country flag. */
  flag?: string | null;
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
      'An AI coding agent in your terminal. 20+ providers and 200+ models behind one command, with file edits, shell commands, MCP tools, sub-agents and background sessions.',
    description:
      'A terminal-first AI coding agent, published on npm as @gakr-gakr/gakrcli. One engine puts 20+ providers and 200+ models behind a single command: OpenAI-compatible APIs, Gemini, GitHub Models, Codex, Bedrock, Vertex and local Ollama. It reads and edits files, runs shell commands behind permission modes, calls MCP tool servers and hands work to sub-agents with their own model routes. It keeps a searchable project memory, ranks a git-aware repo map so context stays small, drives a real Chromium browser, and runs long jobs as background sessions that survive the terminal closing.',
    image: '/project-gakrcli.jpg',
    stack: ['TypeScript', 'Node.js 22+', 'Bun', 'MCP', 'gRPC', 'Playwright'],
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
      'A coding agent is only as useful as the model it can reach. Most tools tie the agent to one provider, so a user with a local model, a Gemini key and a DeepSeek key needs a different tool for each one. They also keep the whole repository in context, which makes long sessions slow and expensive.',
    solution:
      'One agent engine with a provider layer in front of it. The engine does the work (edit files, run commands, call MCP tools, delegate to sub-agents) and the provider layer decides which model answers. A repo map and a memory index keep the context small, so a big workspace costs no more than a small one.',
    metrics: [
      { label: 'Providers', value: '20+', note: 'OpenAI-compatible, Gemini, Codex, Ollama' },
      { label: 'Models', value: '200+', note: 'Routed per agent' },
      { label: 'Surfaces', value: '4', note: 'CLI, gRPC server, VS Code, Chrome' },
      { label: 'Registry', value: 'npm', note: '@gakr-gakr/gakrcli, Node 22+' },
    ],
    pipeline: [
      {
        id: 'route',
        stage: 'Model routing',
        tech: 'TypeScript · Bun',
        detail:
          'The model picker merges every configured provider into one catalog and still lets you type in a model it does not list. Each sub-agent can be routed to its own model, so cheap work runs on a cheap model and the main session keeps a strong one.',
        metric: '20+ providers',
      },
      {
        id: 'tools',
        stage: 'Tool runtime',
        tech: 'MCP · bash · Playwright',
        detail:
          'Bash, file read, write and edit, grep, glob, web search and fetch, MCP tool servers, and a real Chromium the agent can click and type in. File edits and shell commands go through permission modes: Default, Accept Edits, Plan, Bypass and Full Access.',
        metric: 'Permission modes',
      },
      {
        id: 'context',
        stage: 'Context and memory',
        tech: 'SQLite index · repo map',
        detail:
          'Durable project memory with a full-text index and a rolling summary per session, plus a git-aware, PageRank-ranked map of tracked files. Context follows .gitignore and stays inside the files that matter.',
        metric: 'Searchable',
      },
      {
        id: 'sessions',
        stage: 'Background sessions',
        tech: 'Daemon · gRPC',
        detail:
          'A daemon keeps long tasks running after the terminal is free. Logs follow live, a session can be killed by name, and a script can wait on one and read a JSON result.',
        metric: 'Resumable',
      },
      {
        id: 'surfaces',
        stage: 'Other surfaces',
        tech: 'gRPC · VS Code · Chrome',
        detail:
          'The same engine serves a headless gRPC stream, a VS Code extension with a native diff viewer, and a Chrome extension. A fix to the agent loop reaches every surface at once.',
        metric: 'One engine',
      },
    ],
    engineeringDecisions: [
      {
        title: 'One engine, many surfaces',
        decision:
          'The agent loop lives behind a headless gRPC server. The CLI, the VS Code extension and the Chrome extension are thin clients, so behavior cannot drift between them.',
      },
      {
        title: 'Permissions before power',
        decision:
          'File edits and shell commands go through permission modes instead of running freely. The agent can be useful on a real machine without being trusted with all of it.',
      },
      {
        title: 'Read the repo, do not dump it',
        decision:
          'A ranked repo map and a memory index decide what enters the context. Sending whole files wastes tokens and pushes the model to guess which parts are current.',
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
      'Search, fetch and extract clean text from the web, news, GitHub and social sources. 32 subcommands, a 5-tier fetch ladder and about 790 tests.',
    description:
      'A Python CLI and library that turns a search query into clean, structured content. Each URL goes down a five-tier fetch ladder: plain requests, TLS impersonation, a real browser, a learned per-domain tier, then AMP, mobile, print or Wayback copies. The page is extracted by the first of five strategies to clear its confidence bar. On top of that sit 32 subcommands, 12 GitHub extractors, 4 social sources, 31 source plugins, six API search providers and a semantic index over the extracted text. About 790 pytest tests cover the pipeline.',
    image: '/project-scoutit.jpg',
    stack: ['Python', 'Playwright', 'curl_cffi', 'Trafilatura', 'LanceDB', 'pytest'],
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
      'A single fetch method fails often: some pages need a browser, some block plain requests, and some return HTML with no readable body. Extraction fails the same way when it trusts one rule. The user sees an empty result and cannot tell which step broke.',
    solution:
      'A fetch ladder that steps down to the next method when one fails, and an extraction pipeline that tries five strategies and scores its own confidence before it returns text. A discovery stage ranks candidates before extraction, so a search costs seconds instead of a minute.',
    metrics: [
      { label: 'Fetch tiers', value: '5', note: 'Ends with AMP, mobile or Wayback' },
      { label: 'Extraction', value: '5', note: 'Confidence scored, 1.0 to 0.70' },
      { label: 'Subcommands', value: '32', note: 'Web, news, GitHub, social, AI' },
      { label: 'Tests', value: '~790', note: 'pytest suite' },
    ],
    pipeline: [
      {
        id: 'search',
        stage: 'Search fan-out',
        tech: 'DuckDuckGo · RSS · APIs',
        detail:
          'DuckDuckGo web, news, image and video search runs beside optional Brave, Bing, Google and SerpAPI results, 65 RSS feeds across 13 categories, and six API search providers. Results are merged, ranked and de-duplicated in one pass.',
        metric: 'Parallel',
      },
      {
        id: 'fetch',
        stage: 'Fetch ladder',
        tech: 'requests · curl_cffi · Playwright',
        detail:
          'Each URL is tried at the cheapest tier first and steps down when it fails. A per-domain bandit remembers which tier worked there before, so the ladder gets faster with use. DNS-over-HTTPS and a proxy pool cover the rest.',
        metric: '5 tiers',
      },
      {
        id: 'extract',
        stage: 'Extraction',
        tech: 'Trafilatura · justext · BoilerPy3',
        detail:
          'Five strategies run in priority order with a confidence score each: Trafilatura, justext, BoilerPy3, Readability, BeautifulSoup. The first result that clears the bar is kept, and a low-confidence page is retried with the browser.',
        metric: 'Confidence scored',
      },
      {
        id: 'rank',
        stage: 'Staged ranking',
        tech: 'Discovery-first pipeline',
        detail:
          'About 40 candidates are collected and ranked, only the top 15 are extracted, and the final order is scored on the real text. A normal search returns in about 10 seconds instead of 30 to 60.',
        metric: '~10 s',
      },
      {
        id: 'sources',
        stage: 'Structured sources',
        tech: '12 GitHub extractors · 4 social',
        detail:
          'GitHub repos, commits, pull requests, issues, discussions, files, folders and code search, plus Telegram, Discord, Reddit and Instagram, all reachable as subcommands or as library calls.',
        metric: '31 plugins',
      },
      {
        id: 'output',
        stage: 'Output',
        tech: 'JSON · Markdown · LanceDB',
        detail:
          'Results go to JSON or Markdown under .scout-it/, or to stdout for pipes. Extracted text can be embedded into LanceDB, so later searches work by meaning and not only by keyword.',
        metric: 'Structured',
      },
    ],
    engineeringDecisions: [
      {
        title: 'Fallbacks beat one good fetch',
        decision:
          'The ladder moves to the next method when a page fails, and a browser is the last step rather than the default, because it is slow and heavy.',
      },
      {
        title: 'Score the extraction',
        decision:
          'The pipeline returns a confidence score with the text, so a caller can tell a clean page from a partial one and decide whether to retry.',
      },
      {
        title: 'Reuse the browser',
        decision:
          'One browser instance serves every URL in a run instead of starting per page: 3 to 8 seconds of overhead drops to about 0.5 seconds per page.',
      },
      {
        title: 'Rank before you extract',
        decision:
          'Extraction is the expensive step, so candidates are ranked first and only the top 15 are fetched. Search time fell from 30 to 60 seconds to about 10.',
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
      'Upload datasets, build dashboards and train models in one app. React 19 and FastAPI, 14 chart types, H2O AutoML, and no external database needed.',
    description:
      'A business intelligence platform built from scratch, in the shape of Power BI and Tableau. Upload a CSV, Excel or JSON file up to 500 MB and get schema detection, per-column statistics, a correlation matrix and duplicate checks on the spot. From there: a query engine with 15 filter operators and time intelligence, a multi-page report canvas with 14 chart types, dashboards with KPI widgets and cross-filtering, H2O AutoML runs, a model registry with promotions, SHAP explainability, PSI drift scores, and four analysis types plus Ask-AI answered by a local SmolLM-135M. Core data lives in JSON files, so there is no database to install; Postgres, Redis and Celery are wired for scale.',
    image: '/project-bi-platform.jpg',
    stack: ['Python', 'FastAPI', 'React 19', 'TypeScript', 'H2O AutoML', 'Docker'],
    icon: Database,
    badge: 'Flagship',
    links: {
      source: 'https://github.com/gajjalaashok75-UI/GAKR-InsightForge',
    },
    heroMetric: '14',
    heroMetricLabel: 'Chart types',
    problem:
      'Turning a raw spreadsheet into a usable dashboard usually means moving data between tools, and the first step is always the same work: find the columns, check the types, drop the junk. Model training then starts in a third tool with a copy of the data, and an outside AI service sees it too.',
    solution:
      'Upload a file, get a profiled schema, then build charts, reports and models in the same app. The analysis runs next to the data: H2O AutoML on the backend, a 135M model on the CPU for written insights, and no data sent to a third-party API.',
    metrics: [
      { label: 'Charts', value: '14', note: 'Plus a multi-page report canvas' },
      { label: 'Upload', value: '500 MB', note: 'CSV, Excel, JSON, profiled' },
      { label: 'Query rows', value: '1M', note: 'Filters, group by, time intelligence' },
      { label: 'Algorithms', value: '12+', note: 'AutoML plus scikit-learn' },
    ],
    pipeline: [
      {
        id: 'ingest',
        stage: 'Ingest and profile',
        tech: 'FastAPI · pandas',
        detail:
          'Pandas detects delimiter, encoding and column types, then the profiler reports null percentages, unique counts, min and max, skew, kurtosis, duplicates, constant columns and a correlation matrix. Files are stored per user, and metadata lives in a JSON index.',
        metric: '500 MB',
      },
      {
        id: 'query',
        stage: 'Query engine',
        tech: 'pandas · Pydantic v2',
        detail:
          'Fifteen filter operators, GROUP BY aggregations, multi-column sort and paging up to 1,000,000 rows, plus YoY, MoM, QoQ, YTD and MTD time intelligence and calculated fields. One filter state can drive several visuals at once.',
        metric: '15 operators',
      },
      {
        id: 'reports',
        stage: 'Reports and dashboards',
        tech: 'React 19 · Recharts',
        detail:
          'A visual editor places and resizes charts on named report pages, and dashboards group them into KPI tiles, charts and tables with a fullscreen viewer. Fourteen chart types share one renderer with currency and percent formatting.',
        metric: '14 chart types',
      },
      {
        id: 'ml',
        stage: 'AutoML and registry',
        tech: 'H2O · scikit-learn',
        detail:
          'H2O AutoML compares GLM, DRF, GBM, XGBoost, XRT and stacked ensembles; a scikit-learn path covers 12+ algorithms. Models are versioned per dataset and target, scored on R2, RMSE, MAE or accuracy, F1 and AUC, then promoted to production.',
        metric: '12+ algorithms',
      },
      {
        id: 'insight',
        stage: 'Explain and monitor',
        tech: 'SHAP · PSI · SmolLM-135M',
        detail:
          'SHAP shows which features moved a prediction, PSI drift scores mark a model as healthy, warning or critical, and four analysis types (descriptive, diagnostic, predictive, prescriptive) each return a written insight from a local 135M model on the CPU.',
        metric: 'SHAP · PSI',
      },
    ],
    engineeringDecisions: [
      {
        title: 'No database to install',
        decision:
          'Core data sits in JSON files with an uploads folder, so the whole platform starts with docker compose and no database server. Postgres, Redis and Celery are pre-wired for the day one is needed.',
      },
      {
        title: 'Local LLM for insights',
        decision:
          'SmolLM-135M runs on the CPU there is already, with a prompt template per analysis type. Written insights work offline, cost nothing per call, and no dataset leaves the machine.',
      },
      {
        title: 'Profile before charting',
        decision:
          'Schema detection and profiling run at upload time, so the chart builder starts from known column types and the user sees data quality problems before drawing anything.',
      },
      {
        title: 'Two containers, clear edges',
        decision:
          'Nginx serves the React build and proxies /api to FastAPI. Each side restarts and deploys on its own, and the API stays reachable for scripts.',
      },
    ],
  },
  {
    id: 'video-dubbing',
    index: '04',
    title: 'VideoTrans',
    subtitle: 'Offline dubbing for Indian languages',
    role: 'Creator · AI media',
    summary:
      'Dub a talking-head video into an Indian language in a voice cloned from the same speaker, with the mouth re-synced. Fully offline, 0 ms A/V drift.',
    description:
      'An offline dubbing studio for Indian languages. Four models run in order: faster-whisper transcribes with word timings, NLLB-200 translates, IndicF5 speaks in a voice cloned from that speaker, and Wav2Lip re-syncs the mouth. Optional Demucs keeps the original music and effects under the new dialogue, and optional pyannote gives each actor their own voice. A React studio talks to a FastAPI engine inside a Tauri desktop shell, so nothing is uploaded: no API key, no per-minute cost, no account. Every render scores its own speaker similarity and A/V drift.',
    image: '/project-video-dubbing.jpg',
    stack: ['Python', 'FastAPI', 'React 19', 'Tauri', 'faster-whisper', 'NLLB-200', 'IndicF5', 'Wav2Lip'],
    icon: Video,
    badge: '100% offline',
    flag: '🇮🇳 Indian languages',
    links: {
      source: 'https://github.com/gajjalaashok75-UI/video-dubbing',
    },
    heroMetric: '0 ms',
    heroMetricLabel: 'A/V drift',
    problem:
      'A dubbed video feels wrong when the new voice runs ahead of or behind the picture, and worse when the voice belongs to nobody in the frame. Translation alone fixes neither problem, and hosted dubbing services charge per minute and want the file uploaded.',
    solution:
      'A pipeline that carries time codes from transcription through translation and speech, clones each speaker from 6 to 12 seconds of their own audio, assembles overlapping lines without cutting a solo line, and re-syncs only the mouth. It runs on the local machine and degrades one stage at a time instead of failing.',
    metrics: [
      { label: 'A/V drift', value: '0 ms', note: 'Every render, both modes' },
      { label: 'Similarity', value: '0.91', note: 'Same-language re-voice' },
      { label: 'Dub CER', value: '0.09', note: 'Cross-lingual, 14 clips' },
      { label: 'Runs', value: 'Offline', note: 'No key, no upload, no account' },
    ],
    pipeline: [
      {
        id: 'separate',
        stage: 'Separate soundtrack',
        tech: 'Demucs htdemucs',
        detail:
          'Optional. Splits the soundtrack so the film music, effects and ambience survive under the new dialogue, while the vocal track goes to transcription.',
        metric: 'Optional',
      },
      {
        id: 'transcribe',
        stage: 'Transcribe',
        tech: 'faster-whisper large-v3',
        detail:
          'Words with timestamps, gated by voice activity detection so silence is never heard as speech. It stays on the CPU because the CTranslate2 runtime has no Metal backend.',
        metric: 'CPU',
      },
      {
        id: 'diarize',
        stage: 'Diarize',
        tech: 'pyannote 3.1',
        detail:
          'Optional. Finds who spoke when, then picks the cleanest 6 to 12 seconds of each speaker as that voice reference. A speaker with no clean audio is marked unresolved instead of taking another actor voice.',
        metric: 'Per speaker',
      },
      {
        id: 'translate',
        stage: 'Translate',
        tech: 'NLLB-200 distilled 600M',
        detail:
          'One segment at a time, with code-switching repaired after the pass. Each translated segment keeps the time code of the segment it came from.',
        metric: '200 languages',
      },
      {
        id: 'speak',
        stage: 'Clone and speak',
        tech: 'IndicF5 · vocos',
        detail:
          'Speaks each phrase in the cloned voice. Synthesis is seeded, so a re-run is reproducible, and a per-phrase cache means one edited line costs one phrase instead of the whole render.',
        metric: 'Seeded',
      },
      {
        id: 'assemble',
        stage: 'Assemble and mix',
        tech: 'Overlap-safe assembly',
        detail:
          'One voice per speaker, with overlapping lines keeping their own start times. Level is managed only where two voices coincide, so a solo line is never pulled down by a distant overlap.',
        metric: 'No clipping',
      },
      {
        id: 'lipsync',
        stage: 'Lip sync',
        tech: 'Wav2Lip · s3fd',
        detail:
          'Detects the face and replaces only the mouth region, then composites it back with a feathered mask and muxes the new audio at the video exact length.',
        metric: 'Mouth only',
      },
    ],
    engineeringDecisions: [
      {
        title: 'Timing is part of the data',
        decision:
          'Time codes travel with each segment from transcription to translation to speech, so the voice track lines up with the picture instead of being fitted afterwards.',
      },
      {
        title: 'Score every render',
        decision:
          'A WavLM x-vector similarity score and the A/V drift are reported per job, so a bad run is visible before it is played and not after.',
      },
      {
        title: 'Degrade, do not fail',
        decision:
          'Demucs and pyannote are optional extras. If one cannot run, the job finishes in its reduced form and the summary names the stage it skipped and the reason.',
      },
      {
        title: 'One heavy stage at a time',
        decision:
          'Everything except Whisper shares the GPU in sequence. Loading two large models at once runs out of memory on a consumer card and gains no speed.',
      },
    ],
  },
  {
    id: 'ai-chatbot',
    index: '05',
    title: 'GAKR AI Agent System',
    subtitle: 'Streaming agent with tools and a workspace',
    role: 'Creator · Full-stack agent platform',
    summary:
      'A streaming chat agent that calls tools while it answers. Stop a reply and continue it later, browse and edit a workspace, and run on remote inference.',
    description:
      'A full-stack agent platform: a React front end, a FastAPI backend and a ReAct loop that calls tools while it answers. Replies stream over SSE, and a stopped answer is not lost: the stream state is saved in SQLite and continue resumes the same turn. The agent reads and writes files through a workspace explorer, searches the web, sends email, runs commands inside an allowed folder, describes uploaded images with a vision worker, and keeps conversation history plus vector memory. Inference runs on Cloudflare Workers or on a Hugging Face Space.',
    image: '/project-ai.jpg',
    stack: ['FastAPI', 'React', 'SQLite', 'SSE', 'MCP', 'Cloudflare Workers'],
    icon: Bot,
    badge: 'Single-user runtime',
    links: {
      demo: 'https://gakrbot.netlify.app/',
      source: 'https://github.com/gajjalaashok75-UI',
    },
    heroMetric: 'SSE',
    heroMetricLabel: 'Streamed turns',
    problem:
      'A chat window that only prints text is not an agent. Most small setups lose the answer when the user stops it, cannot touch a file, and forget the last session, so the model starts every turn from nothing.',
    solution:
      'A ReAct loop with a real tool runtime behind it, and a stream state written to the database as tokens arrive. Stopping marks the turn inactive but keeps it resumable, so continue picks up where the user left off.',
    metrics: [
      { label: 'Transport', value: 'SSE', note: 'Token, thinking and tool events' },
      { label: 'Storage', value: 'SQLite', note: 'Chats, messages, stream state' },
      { label: 'Files', value: '5', note: 'Per message, 10 MB each' },
      { label: 'Inference', value: '2', note: 'Cloudflare Workers, HF Space' },
    ],
    pipeline: [
      {
        id: 'request',
        stage: 'Request and stream',
        tech: 'FastAPI · SSE',
        detail:
          'The message and any files post to the streaming route, the turn is saved, and events flow back as token, thinking, tool and done. The UI paints partial text while the model is still writing.',
        metric: 'Live tokens',
      },
      {
        id: 'loop',
        stage: 'Agent loop',
        tech: 'ReAct orchestration',
        detail:
          'Each step decides whether to answer or to call a tool, and the result is folded back into the conversation before the next step. Tool calls are visible in the transcript, not hidden.',
        metric: 'Multi-step',
      },
      {
        id: 'tools',
        stage: 'Tool runtime',
        tech: 'MCP bridge',
        detail:
          'Email and current time are always registered. A bridge server adds fetch and web search, filesystem work and run_command inside the allowed workspace, and extra MCP servers can load from a local config without changing the app.',
        metric: 'Bridge + MCP',
      },
      {
        id: 'files',
        stage: 'Files and images',
        tech: 'Parsers · vision worker',
        detail:
          'Text, code, data, PDF, Word and Excel uploads are parsed to text up to 80,000 characters, and images are described by a Cloudflare vision worker before they join the prompt.',
        metric: '10 MB per file',
      },
      {
        id: 'memory',
        stage: 'Memory and resume',
        tech: 'SQLite · vector memory',
        detail:
          'Conversations and messages persist on disk, a long-term summary and a vector store carry context between sessions, and the saved stream state makes a stopped turn resumable.',
        metric: 'Resumable',
      },
      {
        id: 'inference',
        stage: 'Remote inference',
        tech: 'Cloudflare · HF Space',
        detail:
          'Two workers answer for text and image, and a Hugging Face Space runtime serves queue-based streaming with a worker pool for larger models. A health check shows which one is live.',
        metric: 'Health checked',
      },
    ],
    engineeringDecisions: [
      {
        title: 'Stop must not lose work',
        decision:
          'Stream state is written to SQLite while tokens arrive. Stop deactivates generation but keeps the state, so continue resumes the same turn instead of starting over.',
      },
      {
        title: 'One bridge for tools',
        decision:
          'Fetch, filesystem and shell tools live behind a single bridge server, and MCP is an extension point rather than a requirement. The app boots with no MCP config present.',
      },
      {
        title: 'Bound the workspace',
        decision:
          'File and command tools can only reach the workspace folder, and uploads are capped per request. An agent with shell access needs a fence, not a promise.',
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
