/* Local-First Productivity 페이지 문구. 한국어는 index.html 에 그대로 있고 여기서는 영어를 준다. */
export const STRINGS = {
  ko: {},
  en: {
    "meta.title": "Local-First Productivity · Hyojung Han",
    "meta.desc": "Drop a file into the app and save a local copy in another format. The document stays on your device.",

    "hero.lede": "Drop a file into the app and save a local copy in another format. The document stays on your device.",
    "hero.zero": "outbound requests · the value the end-to-end test enforces",
    "hero.zeroAria": "Zero outbound requests, the value the end-to-end test enforces",
    "hero.cta": "Redact sample text",
    "hero.cta2": "Download hanji",

    "ov.k1": "Focus", "ov.v1": "HWP document conversion · privacy · on-device inference",
    "ov.k2": "Customers", "ov.v2": "Organizations and people who cannot send documents out",
    "ov.k3": "Delivery", "ov.v3": "One bundle for browser and desktop · no public release yet",
    "ov.k4": "Foundation", "ov.v4": "20+ years of engineering",

    "sol.kc": "Challenge", "sol.kd": "What we deploy", "sol.ko": "Target outcome",

    "nav.xp": "Experience center",

    "arch.title": "System architecture",
    "arch.lede": "The strongest form of 'we don't send it' is having no code that could. Dashed boxes are at research stage or outside the boundary.",
    "arch.cap": "Inside the shared bundle a document passes through its format's engine and is kept as a file. The line from the document flow to the network is cut, and the desktop shell has no HTTP client dependency.",
    "arch.l1": "Core in-house technology", "arch.l1d": "The shared bundle and the network-zero badge",
    "arch.l2": "Built on open source", "arch.l2d": "The patched HWP engine, pdf-lib, Tauri",
    "arch.l3": "Research · outside", "arch.l3d": "On-device model, the network",

    "demo.title": "Preview redactions",
    "demo.lede": "Choose what to hide in the sample. Keep sensitive documents out of the demo.",
    "demo.samplesAria": "Sample documents",
    "demo.s0": "HR memo",
    "demo.s1": "Billing inquiry",
    "demo.s2": "Contract excerpt",
    "demo.modeAria": "Redaction mode",
    "demo.mMask": "Mask",
    "demo.mSynth": "Synthetic",
    "demo.mHash": "Hash",
    "demo.inLabel": "Original",
    "demo.outLabel": "Output · the file you would save",
    "demo.meterLabel": "Requests that left",
    "demo.meterNote": "Text is processed in this browser.",
    "demo.findAria": "Findings",
    "demo.realK": "<b>Real code</b> format rules · national ID checksum · Luhn · request meter",
    "demo.illK": "<b>Illustrative</b> the three texts are made up · items such as names that need a model are not handled",
    "demo.note": "Illustrative demo. Redaction really runs in this browser, but it is a reduced version that uses only format rules and checksums (national ID, Luhn) and does not handle items such as names that need a model. It is not a product's redaction feature.",

    "gal.title": "Product preview",
    "gal.lede": "Not hand-made footage. demo-record.py in the public repository drives the real app through a real drop and a real conversion; these are that recording and frames taken from it. If a feature breaks, these screens break with it.",
    "gal.a1": "Real hanji recording: drop, open and save as HWPX",
    "gal.c1": "Save as HWPX",
    "gal.p1": "From opening a file to saving a copy",
    "gal.a2": "An open two-page exam paper with \"2 pages, parsed in 51 ms\" and HWPX, PDF and PNG save buttons",
    "gal.c2": "Parse time and save formats",
    "gal.p2": "A real two-page exam paper was parsed in 51 ms, and each save format states under its button what it gives up.",
    "gal.a3": "Finished screen showing the HWPX saved notice and the 'sent 0' badge",
    "gal.c3": "Converted document",
    "gal.p3": "Saved file and outgoing requests",
    "gal.a4": "First screen with a large 'drop a document' headline and the list of supported formats",
    "gal.c4": "Open a file",
    "gal.p4": "Supported drag-and-drop formats",
    "gal.a5": "Landing page with the headline 'documents do not leave this device' and download buttons",
    "gal.c5": "Landing · download page",
    "gal.p5": "A landing page leads with the product's promise. The release files its buttons point to are not public yet, which is the roadmap's Now stage.",

    "bm.c1": "Metric", "bm.c2": "Result", "bm.c3": "Conditions", "bm.c4": "Source", "bm.c5": "Type",

    "biz.f1k": "Customer", "biz.f1": "Organizations and people who cannot send documents out",
    "biz.f2k": "Offer", "biz.f2": "Opening, converting and redacting that finish on the device",
    "biz.f3k": "Pricing", "biz.f3": "Free for individuals · subscription for organizations (hypothesis)",
    "biz.f4k": "Moat", "biz.f4": "A fidelity corpus and network zero anyone can verify",

    "road.w1": "Done", "road.w2": "Now", "road.w3": "Vision",

  }
};
