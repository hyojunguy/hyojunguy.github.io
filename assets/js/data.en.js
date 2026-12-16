/* 영문 콘텐츠 원본. data.js 와 키 구조가 완전히 같아야 한다.
   숫자는 국문판과 한 글자도 다르면 안 된다 — 두 언어가 다른 실적을 주장하는 순간
   둘 다 못 믿을 문서가 된다. tools/qa.mjs 의 언어 게이트가 이걸 검사한다. */

export const profile = {
  name: "Hyojung Han",
  nameEn: "한효정",
  role: "AI Systems Architect · Researcher · Engineering Lead",
  eyebrow: "HYOJUNGUY TECHNOLOGY STUDIO / INDEPENDENT ENGINEERING & RESEARCH",
  positioning: "20+ Years of Engineering Experience",
  tagline: "Engineering the Future of Entire Industries.",
  grad: "Entire Industries.",
  sub: "From fundamental science to autonomous enterprises.",
  lead:
    "I design and build the whole path: from fundamental algorithms and mathematics, through models and runtimes, " +
    "up to enterprises that operate themselves. This is a technology map, not a résumé. " +
    "Sixteen technology divisions interlock on one architecture.",
  metaTitle: "Hyojung Han · AI Systems Architect — Engineering the Future of Entire Industries",
  metaDesc:
    "The technology studio of Hyojung Han, building recognition engines, machine learning platforms and AI infrastructure since 2007. " +
    "From fundamental science to autonomous enterprises: twenty-two technology divisions on one architecture.",
  photo: { webp: "assets/img/profile-480.webp", jpg: "assets/img/profile-480.jpg", alt: "Hyojung Han" },
  location: "Seoul, Korea",
  education: "M.S. Computer Science, Yonsei University, 2007",
  current: { org: "ThakiCloud", where: "Seoul", since: "2025.04" }
};

export const stats = [
  { value: "20+", unit: "", label: "Years of Engineering · since 2007" },
  { value: "12", unit: "", label: "arXiv Papers" },
  { value: "22", unit: "", label: "Technology Divisions" },
  { value: "3", unit: "", label: "Patents" }
];

export const hub = {
  careerH2: "Since 2007, from recognition engines to AI platforms",
  explore: "Explore the 22 divisions",
  contactBtn: "Get in touch",
  universe: {
    label: "Technology universe — 22 divisions in 5 groups",
    idleKicker: "TECHNOLOGY UNIVERSE",
    idle: "Hover a node or focus the list below to read a division. Click or press Enter to open it.",
    indexTitle: "Jump to a division",
    fallbackNote: "Where 3D is unavailable, a static map and this list stand in."
  },
  proof: {
    eyebrow: "Proof of Independent Business Capability",
    h2: "Four businesses one engineer can stand up end to end",
    lede:
      "Four independent businesses. Understanding the domain rules, designing the operating flow, " +
      "and making it actually run with agents and optimization engines are all one person's job.",
    note:
      "These descriptions are each business's design scope. Feature status (shipped, prototype, in development, roadmap) " +
      "is labeled separately on each division page.",
    proves: "What it proves",
    open: "Open division"
  },
  systems: {
    eyebrow: "Large-Scale System Design",
    h2: "Large-scale system design",
    lede:
      "Systems where scale and reliability come first: live video, radio signals, security operations, many clouds. " +
      "The design is about how the parts are split and where failure is stopped.",
    scope: "Design scope"
  },
  divisions: {
    eyebrow: "Technology Universe",
    h2: "22 technology divisions",
    lede:
      "Four groups, rising from infrastructure through enterprise operations and core science to revenue and company value. " +
      "Every division has its own address and its own 3D world.",
    flagship: "Independent business",
    system: "System design"
  },
  arch: {
    eyebrow: "Independent Technology Architecture",
    h2: "Independent technology architecture",
    lede:
      "The products differ, the floors beneath them do not. An execution engine owns state, approval, verification and " +
      "long-term memory; intelligence engines, a runtime and core engineering hold it up.",
    caption:
      "A design architecture. Implementation status per component is labeled on each division page.",
    tiers: [
      { key: "products", label: "Products", sub: "What customers touch",
        items: ["CompanyOS", "Merchant AI", "Scheduler", "Security", "Voice AI", "GEO", "Revenue AI", "Valuation"] },
      { key: "engine", label: "Execution Engine", sub: "Independent Business Execution Engine",
        items: ["Execution", "State", "Approval", "Verification", "Long-term memory"] },
      { key: "intel", label: "Intelligence Engines", sub: "Shared model capabilities",
        items: ["LLM", "Voice", "Vision", "Search", "Recommendation", "Optimization"] },
      { key: "runtime", label: "Independent Runtime", sub: "Own hardware or any API",
        items: ["Local AI", "API", "GPU", "Model gateway", "Data"] },
      { key: "core", label: "Core Engineering & Research", sub: "What everything rests on",
        items: ["Algorithms", "Mathematics", "Systems", "Physics"] }
    ]
  },
  flagship: ["personal-ai", "agent-companyos", "platAid-geo", "optimization-os"],
  showcase: ["video-vision", "communication-systems", "autonomous-soc", "armada-cloud"],
  copy: {
    "agent-companyos": {
      d: "An operating system for a company, designed so agents carry tax, accounting and HR work while people only approve and decide. Every action passes through a state record, an approval and a verification gate.",
      proves: "Turning dense regulatory rules into code and approval flows"
    },
    "platAid-geo": {
      d: "A GEO (generative engine optimization) service that measures how AI search answers about a brand, then fixes content and structure so the brand ends up inside the answer.",
      proves: "A product loop that starts with measurement and ends in marketing outcomes"
    },
    "personal-ai": {
      d: "A personal AI assistant that ties calendar, mail, notes and files together on-device and surfaces the next task before you ask. Jarvis is the engine underneath; data stays on the user\'s device by design.",
      proves: "Orchestration that turns hundreds of personal skills into one assistant flow"
    },
    "optimization-os": {
      d: "Solves tangled assignment problems such as rosters, dispatch and production schedules with mathematical optimization. A language model turns requests into constraints; the solver produces the answer.",
      proves: "Redesigning, as a general product, the approach that cut a two-week roster to five minutes at Toss"
    },
    "video-vision": {
      d: "A video operations system that ingests many camera streams, understands scenes with vision-language models and keeps incidents as searchable records.",
      scope: ["Stream ingest", "Edge inference", "Event records", "Video search"]
    },
    "communication-systems": {
      d: "A communications and RF system that splits transmitter, channel and receiver so the signal chain runs on commodity servers, and generalizes signal fingerprints with learning.",
      scope: ["RF fingerprints", "Channel models", "Receiver chain", "GPU signal processing"]
    },
    "autonomous-soc": {
      d: "Autonomous security operations: when an alert fires, an agent gathers logs and asset context and investigates first, and any response runs only after human approval.",
      scope: ["Alert triage", "Investigation agent", "Approved response", "Audit trail"]
    },
    "armada-cloud": {
      d: "A multi-cloud AI platform that schedules and deploys across clouds and on-premises GPUs as one fleet.",
      scope: ["Multi-cluster scheduling", "GPU queues", "GitOps delivery", "Model gateway"]
    }
  }
};

export const work = [
  {
    id: "thaki-platform",
    era: "2025 — present",
    org: "ThakiCloud",
    title: "Three AI platforms: definition, architecture, build",
    summary: "I set up three platform pillars covering inference, training and agents, and lead the team building them.",
    problem:
      "A model alone does not let a company use AI. It needs somewhere to be served, somewhere to be retrained " +
      "on the company's own data, and somewhere those results attach to real workflows.",
    approach:
      "I split the roles into an inference platform, a training and fine-tuning platform, and an agent " +
      "automation platform. GPU scheduling and multi-tenancy sit on Kubernetes, and GitOps pins deployment.",
    result:
      "I designed the roadmap and architecture for all three, and I still implement model training and serving configuration in code myself.",
    metrics: [
      { k: "Team", v: "Leads the 7-person AI platform team" },
      { k: "Public models", v: "124 on Hugging Face (2026-10-23)" },
      { k: "Papers", v: "8 on arXiv (Sep–Oct 2026)" },
      { k: "Open source", v: "vLLM RFC #62145 · PR #62272" }
    ],
    stack: ["Kubernetes", "vLLM", "Kueue", "ArgoCD", "Go", "React"],
    tags: ["Platform", "Infrastructure", "Leadership"],
    featured: true
  },
  {
    id: "thaki-blog", late: true,
    era: "2024 — present",
    org: "ThakiCloud",
    title: "Tech blog operation and a multilingual publishing pipeline",
    summary:
      "I launched and run tech blogs in Korean and English. 2,636 posts written so far, 1,704 published.",
    problem:
      "Platform products sell on technical trust. Written entirely by hand, a technical blog tops out at one or " +
      "two posts a week, so neither search traffic nor brand ever compounds.",
    approach:
      "I built a Jekyll blog and wired drafting, fact-checking, translation, diagramming and deployment into one " +
      "pipeline. Content is split across 11 categories such as LLMOps, agent operations, research reviews and " +
      "tutorials, with quality gates enforced in code rather than by reminders.",
    result:
      "2,636 posts written since May 2024, 1,704 currently published: 852 in Korean and 852 in English. " +
      "A URL ratchet in CI keeps published addresses alive, and both languages are held to the same quality bar.",
    metrics: [
      { k: "Written · published", v: "2,636 · 1,704 live" },
      { k: "Languages", v: "Korean · English" },
      { k: "Categories", v: "11" }
    ],
    stack: ["Jekyll", "GitHub Actions", "LLM pipeline", "i18n", "SEO"],
    tags: ["Content", "Automation", "Operations"],
    link: { label: "Open the blog", url: "https://thakicloud.com/tech-blog" },
    featured: true
  },
  {
    id: "music-gen-bench", fold: true,
    era: "2026",
    org: "ThakiCloud",
    title: "A music model from ingest to serving: 12.7x from the execution stack alone",
    summary: "Brought a 57GB music generation model onto in-house GPUs two days after its release, then raised throughput 12.7x on the same card.",
    problem:
      "When a new multimodal model lands, the work usually stops at 'it runs'. To make it a product you need to know " +
      "how many songs one GPU produces per hour and what a single song costs. Without those numbers you cannot price it or size it.",
    approach:
      "I measured the ingest path first. The official download client sustained 2.1MB/s; parallel HTTP reached 48MB/s. " +
      "Staging the weights in internal object storage means every later job has the model in 75 seconds. " +
      "Then I ran the same weights through two execution stacks, the reference pipeline and a serving engine, and compared them.",
    result:
      "The reference path produced 36 songs per hour, the serving stack 463. Same hardware, same weights, different execution. " +
      "Cost lands near $0.007 per song, and I generated 17 tracks across five languages. " +
      "I also recorded what did not hold: the model card promises five-minute songs and that never reproduced.",
    metrics: [
      { k: "Execution stack", v: "36 → 463 songs/hour" },
      { k: "Cost per song", v: "~$0.007" },
      { k: "Ingest time", v: "162 min → 75 s" }
    ],
    stack: ["B200", "Kubernetes", "diffusers", "SGLang", "Object storage"],
    tags: ["Multimodal", "Benchmark", "Infrastructure"],
    featured: true
  },
  {
    id: "hanji", fold: true,
    era: "2026",
    org: "Personal project · Open source",
    title: "hanji, a document converter that never uploads your files",
    summary:
      "Built and released a tool that opens and converts Korean HWP documents, PDFs, images and video in one place. " +
      "It ships as both a web app and a desktop app.",
    problem:
      "Every online converter sends the file to a server. For anyone handling contracts or HR records, " +
      "'we delete it quickly' is not an answer. Korea also mandated open document formats for public agencies " +
      "from May 2026, which made converting Korean HWP files a far more common chore.",
    approach:
      "Parsing, rendering and encoding all happen inside the browser, which narrows the product to a single claim. " +
      "Rather than assert that claim, 40 checks drive real documents through a real browser and confirm zero outbound " +
      "requests on every run. The desktop binary ships with no networking library at all, so the dependency list is itself the proof.",
    result:
      "Released for macOS and Windows at 9.3MB, with the source public under MIT. " +
      "A defect where Korean tables overran the page was traced by bisecting 358 upstream commits and then patched.",
    metrics: [
      { k: "No-upload proof", v: "40 real-browser checks · 0 outbound requests" },
      { k: "Install size", v: "9.3MB · zero networking libraries" },
      { k: "Upstream defect", v: "Bisected across 358 commits, then patched" }
    ],
    stack: ["TypeScript", "WebAssembly", "Tauri", "Rust", "pdf-lib"],
    tags: ["Product", "Open source", "Local-first"],
    link: { label: "Download page", url: "https://hyojunguy.github.io/hanji-download/" },
    featured: true
  },
  {
    id: "2i-studio",
    era: "2024 — 2025",
    org: "2i Studio (founded)",
    title: "Face-based generative AI content platform",
    summary: "I built a generation pipeline that preserves identity and grew it to 50,000 paying users.",
    problem:
      "Generative models usually turn a person into someone else. Whether it is an avatar or a sticker, " +
      "once the \"that is me\" feeling is gone, nobody pays.",
    approach:
      "I reworked a DreamBooth fine-tuning pipeline to preserve identity, built a generation queue on FastAPI " +
      "and RabbitMQ, and shipped app and web together with Expo and Next.js.",
    result:
      "400M KRW in cumulative revenue and 50,000 paying users. Use cases widened to emoji, game avatars and " +
      "ad imagery, and the product launched in Japan, Taiwan and Hong Kong.",
    metrics: [
      { k: "Cumulative revenue", v: "400M KRW" },
      { k: "Paying users", v: "50,000" },
      { k: "Markets", v: "Japan · Taiwan · Hong Kong" }
    ],
    stack: ["Stable Diffusion", "DreamBooth", "PyTorch", "FastAPI", "RabbitMQ", "Next.js", "AWS"],
    tags: ["Generative AI", "Product", "Monetization"],
    featured: true
  },
  {
    id: "toss-cdp",
    era: "2021 — 2023",
    org: "Toss",
    title: "Customer data platform and personalized prediction",
    summary: "I replaced hand-carved SQL segments with a per-user probability.",
    problem:
      "Every push and content slot meant a marketer writing a fresh SQL segment. A/B tests were always late " +
      "because everyone waited for the result.",
    approach:
      "I ran CTR and CVR prediction per service and per user so the probabilities filled themselves in, and " +
      "built a separate model to judge A/B tests so experiments could be stopped early.",
    result:
      "Click-through and conversion both rose, contributing to loan, card and account brokerage revenue. " +
      "A/B test duration fell by 75%.",
    metrics: [
      { k: "A/B duration", v: "75% shorter" },
      { k: "Coverage", v: "All push and in-app content" }
    ],
    stack: ["LightGBM", "CatBoost", "Airflow", "Python"],
    tags: ["ML", "Personalization", "Data"],
    featured: true
  },
  {
    id: "toss-tosst", fold: true,
    era: "2023",
    org: "Toss",
    title: "Tosst, a graphics generation tool for designers",
    summary: "Work that took weeks per character came down to two or three days.",
    problem:
      "Every 2D and 3D asset went out to an agency. The cycle from planning to design to development stalled every time.",
    approach:
      "I layered Toss style templates onto a Stable Diffusion prompt engine so designers' intent carried through, " +
      "and added a path that converted the 2D characters from the Toss Securities community into a 3D style.",
    result:
      "Production dropped from weeks to two or three days and saved tens of millions of KRW in agency cost. " +
      "It was used across Toss blog, web and app graphics.",
    metrics: [
      { k: "Production cycle", v: "Weeks → 2-3 days" },
      { k: "Agency cost", v: "Tens of millions KRW saved" }
    ],
    stack: ["Stable Diffusion", "Prompt engineering", "Python"],
    tags: ["Generative AI", "Design tooling"],
    featured: true
  },
  {
    id: "toss-uigen", fold: true,
    era: "2023",
    org: "Toss",
    title: "UI code generator and RAG search",
    summary: "I fine-tuned LLaMA on internal UI code and brought prototyping down to minutes.",
    problem:
      "The design system was documented but hard to search. Components were rebuilt from scratch or used against the style guide.",
    approach:
      "I fine-tuned LLaMA on an internal dataset so that feeding it YAML produced code matching the Toss UI system, " +
      "then chunked and embedded docs, code and style guides and added natural language search with LangChain and ChromaDB.",
    result:
      "UI prototyping went from hours to minutes. Onboarding for new developers and component reuse improved alongside it.",
    metrics: [{ k: "Prototyping", v: "Hours → minutes" }],
    stack: ["LLaMA", "HuggingFace", "LangChain", "ChromaDB", "OpenAI API"],
    tags: ["LLM", "RAG", "Developer tooling"],
    featured: true
  },
  {
    id: "toss-face",
    era: "2022 — 2023",
    org: "Toss",
    title: "Face payment and smart door lock authentication",
    summary: "I added 3D depth-based anti-spoofing so people could pass with no card and no PIN.",
    problem:
      "Face authentication falls to a single photograph. Before it could touch payments or building access, spoofing had to be closed.",
    approach:
      "I filtered spoofing with 3D depth information and customized AdaFace and ArcFace to raise accuracy, " +
      "then wired the modules into Android and iOS natively through JNI.",
    result:
      "Real-time authentication shortened payment time and ran building access without dedicated security hardware. " +
      "De-identification followed internal policy, so privacy was designed in rather than bolted on.",
    stack: ["OpenCV", "C++", "AdaFace", "ArcFace", "JNI", "Android NDK", "iOS"],
    tags: ["Computer vision", "Security", "Native"]
  },
  {
    id: "toss-scheduling",
    era: "2023",
    org: "Toss",
    title: "Automated shift scheduling for the contact center",
    summary: "A roster two people spent two weeks on now comes out in five minutes.",
    problem:
      "Hundreds of shifts, leave requests and rotation rules were matched by hand. One change meant starting over.",
    approach:
      "I modeled the constraints as a linear program and solved it with Google OR-Tools, keeping the structure " +
      "loose enough to re-solve in real time.",
    result:
      "Scheduling fell from two weeks to five minutes. The same engine went on to assign lodging for a workshop of several thousand people.",
    metrics: [{ k: "Scheduling time", v: "2 weeks → 5 minutes" }],
    stack: ["Google OR-Tools", "Python", "Linear programming"],
    tags: ["Optimization", "Operations automation"]
  },
  {
    id: "electronics-mlplatform",
    era: "2017 — 2018",
    org: "Global electronics company",
    title: "Machine learning platform on the internal cloud",
    summary: "An organization that took days to deploy a model started doing it in hours.",
    problem:
      "Each team ran models on its own servers. Experiments did not reproduce and every deployment was manual.",
    approach:
      "I designed a Kubernetes-based ML platform on the internal cloud infrastructure, versioned models with Docker, " +
      "and auto-deployed WaveNet, DeepVoice2, SRGAN, CycleGAN and SSD behind APIs.",
    result:
      "Development to deployment went from days to hours. With several teams experimenting on the same platform, " +
      "models that had been stuck at PoC moved into production.",
    metrics: [{ k: "Deployment lead time", v: "Days → hours" }],
    stack: ["Kubernetes", "Docker", "TensorFlow", "Jenkins", "GitLab"],
    tags: ["Platform", "MLOps"],
    featured: true
  },
  {
    id: "electronics-vran", fold: true,
    era: "2019 — 2020",
    org: "Global electronics company · Networks",
    title: "5G vRAN GPU automation and statistical analysis",
    summary: "I caught the problems that surfaced in an early 5G launch by designing UDP log analysis.",
    problem:
      "There was no visibility into where the virtualized radio access network bottlenecked. Latency and error rates " +
      "climbed with no identifiable cause.",
    approach:
      "I designed a statistics system that watched traffic, latency and error rates in real time and optimized " +
      "CUDA-based parallel processing. I also ran the workshops with NVIDIA headquarters and aligned the technical specs.",
    result:
      "Automatic bottleneck detection and resource reallocation raised operational efficiency. Anomaly detection and " +
      "failure prediction improved availability, and I became the channel for the global technical collaboration.",
    stack: ["CUDA", "NVIDIA GPU", "Kubernetes", "Prometheus", "Grafana", "InfluxDB"],
    tags: ["GPU", "5G", "Global collaboration"]
  },
  {
    id: "electronics-music",
    era: "2014 — 2015",
    org: "Global electronics company · Research",
    title: "Real-time music recognition across 3 million songs",
    summary: "I built the fingerprinting engine in house, with no external API.",
    problem:
      "Depending on an outside service for music recognition means paying forever and handing the product roadmap to someone else.",
    approach:
      "I generated audio fingerprints with compact sub-fingerprint hashing and designed a fast hash indexing structure, " +
      "then built the Android app and the metadata management UI on top.",
    result:
      "More than 3 million songs recognized in real time. Removing the external API dependency fixed both cost and " +
      "reliability, and the work reached the final round of the company paper award.",
    metrics: [
      { k: "Index size", v: "3M+ songs" },
      { k: "Internal recognition", v: "Paper award finalist" }
    ],
    stack: ["C++", "Python", "Flask", "BerkeleyDB", "mmap", "Android"],
    tags: ["Audio", "Search", "In-house engine"]
  },
  {
    id: "daum-vision",
    era: "2008 — 2011",
    org: "Daum",
    title: "Object recognition and image search",
    summary: "In 2010 I built visual search that matched 7 million images in real time.",
    problem:
      "Searching by image was still unfamiliar technology. Deduplication and quality filtering were being done by hand.",
    approach:
      "I implemented large-scale real-time matching with histogram-based Hamming embedding and LIS indexing, " +
      "and built image hash deduplication, adult image filtering, face detection and a category classifier alongside it.",
    result:
      "At 7 million images it returned faster responses and higher precision than what was typical at the time. " +
      "The work carried into representative image recommendation for shopping search, where it improved conversion.",
    metrics: [{ k: "Index size", v: "7M images" }],
    stack: ["OpenCV", "C++", "Python", "MySQL", "BerkeleyDB", "Twisted"],
    tags: ["Computer vision", "Search"]
  }
];

export const timeline = [
  {
    period: "2025.04 — present",
    org: "ThakiCloud",
    role: "AI platform definition, architecture and leadership",
    where: "Seoul",
    note: "Building three platform pillars, inference, training and agents, and leading the team.",
    accent: true
  },
  {
    period: "2024.03 — 2025.04",
    org: "2i Studio",
    role: "Founder",
    where: "Yongin, Gyeonggi",
    note: "Built a face-based generative AI platform to 50,000 paying users and 400M KRW in revenue."
  },
  {
    period: "2021.01 — 2024.02",
    org: "Toss",
    role: "Senior Machine Learning Engineer",
    where: "Seoul",
    note: "Crossed domains: CDP personalization, generative AI tooling, face authentication, shift scheduling and credit scoring."
  },
  {
    period: "2011.09 — 2020.12",
    org: "Global electronics company",
    role: "Senior Software Engineer · ML Researcher · Development Manager",
    where: "Gyeonggi",
    note: "Built the ML platform, 5G vRAN GPU work, music recognition and unified search, and shaped technical direction."
  },
  {
    period: "2008.09 — 2011.08",
    org: "Daum",
    role: "Machine Learning Engineer",
    where: "Jeju",
    note: "Built object recognition and image search."
  },
  {
    period: "2007.01 — 2008.08",
    org: "Computer vision startup",
    role: "Software Engineer",
    where: "Seoul",
    note: "Started in image processing and pattern recognition. Those problems led directly to the image search work later."
  }
];

export const strategy = {
  intro:
    "My title said engineer, but a good share of the work with the most impact came from strategy and planning. " +
    "Defining the problem precisely and bringing back an answer that can actually be executed is where I am strongest.",
  items: [
    {
      org: "Toss",
      title: "Toss Securities community and overseas equities strategy",
      note: "Proposed an execution roadmap that treated retention and new acquisition as one problem, and folded in the feedback."
    },
    {
      org: "Global electronics company",
      title: "n-Screen cloud service strategy",
      note: "Designed and presented a content continuity structure linking phone, TV and tablet. (2011)"
    },
    {
      org: "Global electronics company",
      title: "Platform transition strategy",
      note: "Analyzed the limits of a strategy centered on an in-house mobile OS and proposed moving to Android with the messenger as a platform. (2012)"
    },
    {
      org: "Global electronics company",
      title: "In-house venture program first cohort reviewer · venture investment advisor",
      note: "Assessed early ideas for market viability and feasibility. Received several proposal awards."
    },
    {
      org: "Daum",
      title: "Search quality improvement",
      note: "Analyzed hundreds of long-tail queries myself and proposed fixes. The Road View advertising idea shipped and won an award."
    }
  ]
};

export const research = {
  title: "I push the fields I know much wider, much faster",
  body:
    "Vision, signal processing, combinatorial optimization and recommendation are domains I have worked in for years, " +
    "and agents let me extend them further. Because I already know what has to be measured for an answer to count, " +
    "I go from reading a paper straight to an implementation I can measure. When someone who knows the domain holds " +
    "the agent, speed and depth rise together. I write results down as they came out. I have published one saying " +
    "the wall I hit turned out to be my own model.",
  counts: [
    { k: "Repositories built", v: "174" },
    { k: "Finished builds with measurements", v: "42" },
    { k: "Core domains", v: "Optimization · Infra · RecSys · Signal" }
  ],
  link: { label: "Open the technology catalog", url: "tech.html" }
};

export const stack = [
  {
    group: "Agent harness · orchestration",
    note: "Agents",
    items: [
      "Harness engineering", "Loop engineering", "Graph engineering", "MCP tool integration",
      "Skill routing · retrieval augmentation", "LangGraph", "Human-in-the-loop approval", "Policy · audit trail",
      "Deterministic verification gates", "Multi-agent consensus"
    ]
  },
  {
    group: "Training · fine-tuning · distillation",
    note: "Training",
    items: [
      "SFT", "CPT", "DPO", "GRPO", "GKD", "LoRA · QLoRA", "Knowledge distillation",
      "FSDP · DDP", "TRL", "Unsloth", "MLflow", "Eval sets · regression tests"
    ]
  },
  {
    group: "Inference · serving · compression",
    note: "Inference & Serving",
    items: [
      "vLLM", "NVIDIA Dynamo", "LMCache", "Prefill-decode disaggregation", "NVFP4 · W4A16",
      "LLM Compressor", "MoE compression · pruning", "Scale-to-zero", "KServe", "Model routing"
    ]
  },
  {
    group: "Speech · vision · generative models",
    items: [
      "VoxCPM2 TTS", "Qwen3-TTS", "Qwen3-ASR", "Speaker diarization (pyannote)", "VLM video understanding",
      "Stable Diffusion", "DreamBooth", "GPT Image", "Text-to-video", "EmbeddingGemma",
      "AdaFace · ArcFace", "OpenCV · ViT"
    ]
  },
  {
    group: "Platform · GPU infrastructure",
    items: [
      "Kubernetes", "Kueue · MultiKueue", "ArgoCD · GitOps", "Helm", "Keycloak",
      "SeaweedFS", "CloudNativePG", "NATS", "Prometheus · Grafana", "CUDA", "Docker"
    ]
  },
  {
    group: "Languages · frameworks",
    items: [
      "Python", "Go (Fiber)", "TypeScript", "C++", "React 19", "Next.js",
      "FastAPI", "PyTorch", "PostgreSQL", "Redis"
    ]
  },
  {
    group: "Classical ML · optimization",
    items: [
      "LightGBM", "CatBoost", "XGBoost", "scikit-learn", "Google OR-Tools",
      "Airflow", "Linear · constraint optimization", "Time series · ranking"
    ]
  }
];

export const contact = {
  title: "What I want to do next",
  body:
    "Building on my experience in AI research and development, I want to contribute to company-wide AI transformation, beyond any single technology or product.",
  /* An offer to work on a larger problem together, not a request for authority. Written so current colleagues can read it too; the work on this site carries the confidence. */
  stance: [
    "Working across the whole path, from researching and building models to standing up infrastructure, running services and shipping them in real products, taught me one thing. Connecting a technology to real value for the organization and the business matters as much as building it well.",
    "Every company has a different environment and different problems to solve. I don't believe I have the answer to every one of them. I do think the trial and error I've been through, and the technical approach I've built from it, can be of some help to a company working through its own AI transformation.",
    "This site collects what I have thought through, tested and built. It includes the attempts that fell short alongside the ones that worked. It is also a record of which problems I care about and how I approach and solve them.",
    "Next, I want to take on a role where I can think through technology, business and organizational direction together. AI transformation is hard to complete through one team or one person; it goes further when leadership and many teams move toward the same goal.",
    "If you want to open up new possibilities with AI, I would be glad to talk, whatever your title or the size of your company.",
    "<strong>In the end, what I enjoy most is researching new technology, building it myself, and seeing the moment it creates real value.</strong>"
  ],
  links: [
    { label: "Contact · request résumé", url: "resume.html?lang=en", kind: "primary" },
    { label: "GitHub", url: "https://github.com/hyojunguy", kind: "github" },
    { label: "Experiment log", url: "https://2icorp.github.io/papers.html", kind: "link" }
  ],
  resume: {
    title: "Resume",
    note: "My résumé is not public. Request it on the request page and I will send the PDF.",
    items: [
      { label: "Request résumé", sub: "Request page", url: "resume.html?lang=en" }
    ]
  }
};

export const reels = [
  /* lead 는 data.js 와 같은 편을 가리켜야 한다. 두 언어가 다른 영상을 앞세우면 안 된다. */
  { n: "00", slug: "00-ainative", cat: "AI native · Jarvis", palette: "amber", ready: true, dur: "0:50",
    lead: true,
    hook: "It starts with speech and ends with speech.",
    blurb: "It starts with speech and ends with speech. One assistant picks from more than 1,500 skills. This is already running on this laptop." },
  { n: "01", slug: "01-comms", cat: "Communications, end to end", palette: "cyan", ready: true, dur: "0:52",
    blurb: "Signal fingerprinting generalized to radio, with transmitter, channel and receiver split apart to run on a single ordinary server." },
  { n: "02", slug: "02-recsys", cat: "Recommender systems", palette: "amber", ready: true, dur: "1:00",
    blurb: "Moved onto the problems companies actually want solved: coupon budgets, delivery volume, offer ranking." },
  { n: "03", slug: "03-agent", cat: "Agent platform", palette: "violet", ready: true, dur: "0:53",
    blurb: "One assistant operating more than 1,500 skills. Routing, loops and verification are owned by code." },
  { n: "04", slug: "04-nphard", fold: true, cat: "NP-hard optimization", palette: "emerald", ready: true, dur: "0:43",
    blurb: "Assignment problems deep learning handles badly: shift rosters, contact center staffing, league schedules." },
  { n: "05", slug: "05-quant", cat: "LLM quantization", palette: "indigo", ready: true, dur: "0:48",
    blurb: "The same model, cheaper to run. Only the ones verified through serving are counted." },
  { n: "06", slug: "06-distill", cat: "Small model distillation", palette: "teal", ready: true, dur: "0:31",
    blurb: "Repetitive workers move to a small model, and the large one is kept for the places that need judgment." },
  { n: "07", slug: "07-acoustic", cat: "Acoustics", palette: "lime", ready: true, dur: "0:40",
    blurb: "From recognizing 3 million songs in real time to predictive maintenance. What sound can do." },
  { n: "08", slug: "08-vision", cat: "Vision", palette: "crimson", ready: true, dur: "0:55",
    blurb: "Object search across 7 million images, and optical channels. Moving data where there is no network." },
  { n: "09", slug: "09-aiplatform", cat: "AI Platform · Inference · Training · Agents", palette: "azure", ready: true, dur: "1:13",
    blurb: "The current work. Setting product direction and base architecture, and personally handling agent builder integration and model quantization." },
  { n: "10", slug: "10-mediagen", fold: true, cat: "Video · image generation", palette: "violet", ready: true, dur: "0:33",
    blurb: "Assets produced repeatedly without hands. These reels came out of that pipeline." },
  { n: "11", slug: "11-marketing", fold: true, cat: "Marketing automation", palette: "amber", ready: true, dur: "0:28",
    blurb: "Unattended tech blog operation and competitor intel, automated through to publication." },
  { n: "12", slug: "12-storage", fold: true, cat: "Storage durability", palette: "teal", ready: true, dur: "0:34",
    blurb: "Only what was counted after injecting real faults. Vendor claims verified by measurement." },
  { n: "13", slug: "13-product", fold: true, cat: "Domain products", palette: "emerald", ready: true, dur: "0:29",
    blurb: "Legal, education, healthcare, finance. Built local-first where regulation applies." },
  { n: "14", slug: "14-devtool", fold: true, cat: "Developer tooling", palette: "azure", ready: true, dur: "0:27",
    blurb: "The floor that makes everything else fast. Templates, checkers, documentation, authoring tools." },
  { n: "15", slug: "15-career", fold: true, cat: "Career archive", palette: "crimson", ready: true, dur: "0:53",
    blurb: "From founding 2i back through Toss, a global electronics company and Daum. Twenty years of screens moving again." }
];

/* Now — output of the last two months. Figures measured 2026-10-23 (arXiv API, Hugging Face API). */
export const now = {
  eyebrow: "Now · Sep–Oct 2026",
  h2: "What I am building now",
  lede: "I build models on top of the platform, publish them as papers, and put them to work as agents. Here is what the last two months produced.",
  papersTitle: "12 arXiv papers",
  papersNote: "Submitted Sep–Nov 2026 · 6 single-author, 6 co-authored · dates are arXiv v1 submission (IDs follow the listing month)",
  papersMore: "Show the other 6",
  papers: [
    { id: "2611.21974", date: "11.16", t: "Beyond Bitwidth: Deployment-Constrained Mixed-Precision Quantization for Multilingual LLM Inference on NVIDIA Blackwell", d: "Evaluates low-bit quantization of an 8B model under deployment conditions (accuracy, supported-kernel execution, memory and latency limits) and finds a mixed-precision configuration that passes every pre-registered gate." },
    { id: "2611.14835", date: "11.10", t: "What Does an RF Fingerprint Identify? A Cross-Corpus Evaluation of Hardware-Family-Associated and Unit-Level Signal", d: "Asks whether RF fingerprinting benchmarks separate individual units or hardware families, by comparing real hardware groupings with size-matched random groupings across several corpora." },
    { id: "2611.11892", date: "11.09", t: "When Answer Decodability Is Not a Decision: Separating Final-Answer and Imminent-Emission Signals in Chain-of-Thought", d: "Reading an answer from chain-of-thought hidden states does not by itself show the model has decided." },
    { id: "2611.11965", date: "11.09", t: "ChainCheck: Near-Perfect Evidence-Sufficiency Scores Can Conceal Sensitivity to Construction Artifacts -- Paired Conditional Contrasts that Expose an Evaluation Confound", d: "An evaluation-validity audit showing that near-perfect evidence-sufficiency scores can reflect sensitivity to editing artifacts rather than multi-hop reasoning, using paired contrasts with artifact-only baselines." },
    { id: "2610.27397", date: "10.19", t: "When PTQ Calibration Helps or Hurts", d: "Measures where calibration data collapses a quantized embedder, and gates around it." },
    { id: "2610.19343", date: "10.14", t: "Counterfactual Gate-Support Decomposition", d: "Splits a data filter's effect into selection and redistribution." },
    { id: "2610.17643", date: "10.13", lead: true, r: "On a 300-item benchmark with hidden answers, reasoning raises action accuracy by 17.3 points", t: "When Should Enterprise Policy Decisions Be Learned, and When Should They Be Reasoned?", d: "An empirical rule for learning versus reasoning enterprise policy decisions." },
    { id: "2610.09227", date: "10.06", t: "Quantize by Drift", d: "Label-free mixed-precision post-training quantization for text embedders." },
    { id: "2610.00170", date: "09.16", lead: true, r: "Within 3 MiB and 20 ms p95: 75.0% mid-category top-5 on real product names (18.4% permutation baseline)", t: "On-Device Commercial Intent Retrieval in 3 MiB", d: "A 3 MiB on-device intent retrieval system under size, latency and privacy limits." },
    { id: "2610.00164", date: "09.14", t: "Metric-Construction Coupling Inflates Synthetic Dialect Recovery", d: "Shows how metric design inflates synthetic dialect recovery scores." },
    { id: "2609.16391", date: "09.14", t: "Where Post-Training Quantization Breaks Text Embedders", d: "A measured map of where PTQ breaks four embedder families." },
    { id: "2609.11291", date: "09.10", t: "Off-Target Effects of Response-Style Alignment in a Korean 27B LM", d: "Measures the side effects of style alignment on a Korean 27B model." }
  ],
  modelsTitle: "124 public models on Hugging Face",
  modelsNote: "As of 2026-10-23 · domain models I trained for conversational agents",
  modelsLink: { label: "See the ThakiCloud org", url: "https://huggingface.co/ThakiCloud" },
  models: [
    { name: "Human-KO chatbot family", tag: "27B · Korean dialogue", d: "Enterprise support, small-merchant front desk, finance, safety and five regional dialects. Each learns when to answer, ask back, call a tool or hand off to a human.", url: "https://huggingface.co/ThakiCloud/Qwen3.8-27B-Human-KO-MerchantDesk-v0.1" },
    { name: "RAG-Gate", tag: "4B · 8B · 9B · 27B", d: "Sits after retrieval and before generation and decides in one token: answer, retrieve again, or stop.", url: "https://huggingface.co/ThakiCloud/RAG-Gate-9B" },
    { name: "FactGuard · ChainCheck-Judge", tag: "4B – 27B", d: "A claim–evidence verifier, and a RAG judge that scores whether the reasoning chain is intact.", url: "https://huggingface.co/ThakiCloud/ChainCheck-Judge-Qwen3.8-27B" },
    { name: "PolicyGate · Decision", tag: "2B · 9B", d: "Decision models that read a Korean policy and facts and pick the agent's next action. The design is proposed to vLLM as RFC #62145 and PR #62272.", url: "https://huggingface.co/ThakiCloud/Thaki-Decision-2B-v0.2" },
    { name: "SKILLRET", tag: "22M – 8B", d: "Embedders and a reranker that find the right agent skill for a request, plus quantized Edge builds for devices.", url: "https://huggingface.co/ThakiCloud/SKILLRET-Embedding-0.6B" },
    { name: "Serving-grade quantized builds", tag: "NVFP4 · W4A16", d: "Qwen3.8-27B and Qwen3-Coder-30B shrunk with NVFP4, GPTQ and AWQ, verified through serving with DFlash speculative decoding.", url: "https://huggingface.co/ThakiCloud/Qwen3.8-27B-NVFP4-GPTQ-txt" }
  ],
  foldReels: "Show 7 more reels",
  foldWork: "Show earlier work",
  proof: "12 arXiv papers · 124 public models on Hugging Face · vLLM RFC and PR",
  play: "Play video",
  subs: "English subtitles"
};
