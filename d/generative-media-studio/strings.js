/* Generative Media Studio 문구. 한국어 정적 문구는 index.html 이 원본이고, 여기 ko 에는 JS 에서만 쓰는 키를 둔다. */
export default {
  ko: {
    "xp.st.playing": "재생 중 · 브라우저에서 합성",
    "xp.st.done": "끝. 다른 분위기로 다시 눌러 보세요",
    "xp.st.copied": "복사했습니다",
    "xp.st.nocopy": "복사 권한이 없어 선택만 해 두었습니다",
    "xp.st.noaudio": "이 브라우저는 WebAudio를 지원하지 않습니다"
  },
  en: {
    "meta.title": "Generative Media Studio · Hyojung Han",
    "meta.desc": "Follow one character through eight shots of a 43-second ad. Then frame the next shot and get a prompt for it.",

    "hero.lede": "Follow one character through eight shots of a 43-second ad. Then frame the next shot and get a prompt for it.",
    "hero.cta": "Watch the ad",
    "hero.cta2": "Compose a shot",

    "ov.k1": "Focus", "ov.v1": "Video, character, music and voice generation pipeline",
    "ov.k2": "Customers (hypothesis)", "ov.v2": "Brand and commerce marketing, education content, game and IP studios",
    "ov.k3": "Stage", "ov.v3": "Working prototype · the ad-film service is Vision",
    "ov.k4": "Foundation", "ov.v4": "20+ years of engineering",

    "sol.kc": "Challenge", "sol.kd": "What we deploy", "sol.ko": "Target outcome",

    "arch.title": "System architecture",
    "arch.lede": "Generators are swappable parts. What stays fixed is the shot-spec format and the gates before anything ships.",
    "arch.cap": "Solid lines are built paths; dimmed boxes are still a vision or in development. A take that fails a gate goes back to the shot spec instead of a prompt tweak.",
    "arch.l1": "Our own design", "arch.l1d": "Shot-spec format · measurement gates",
    "arch.l2": "Swappable generators", "arch.l2d": "On top of open-weight models",
    "arch.l3": "Vision · in development", "arch.l3d": "The service and the audience-data loop",

    "xp.title": "Shot composer",
    "xp.lede": "Set a camera position to preview the composition and copy the prompt. This demo does not generate a video.",
    "xp.badge": "Simulation · 3D blocking",
    "xp.aria": "A 3D sound stage where the camera films the subject according to the chosen shot spec",
    "xp.panel": "Shot spec",
    "xp.subject": "Subject", "xp.sprinter": "Sprinter", "xp.boxer": "Boxer", "xp.climber": "Climber",
    "xp.move": "Camera move", "xp.dolly": "Dolly in", "xp.orbit": "Orbit", "xp.crane": "Crane", "xp.lock": "Locked",
    "xp.lens": "Lens (full-frame equivalent)",
    "xp.light": "Light", "xp.tungsten": "Tungsten", "xp.neon": "Neon rim", "xp.overcast": "Overcast",
    "xp.mood": "Sound-logo mood", "xp.bright": "Bright", "xp.tense": "Tense", "xp.dream": "Dreamy",
    "xp.promptK": "Assembled shot prompt",
    "xp.play": "Play sound logo",
    "xp.copy": "Copy prompt",
    "xp.note": "This experience center is a simulation that runs no generation model. The stage camera is 3D blocking (a pre-rehearsal of movement), the prompt is assembled by code from fixed rules, and the sound logo is synthesized on the spot by the browser's WebAudio. Prompt assembly and the sound logo still work in browsers without 3D. Real generated results are in the gallery below.",
    "xp.st.playing": "Playing · synthesized in your browser",
    "xp.st.done": "Done. Try another mood",
    "xp.st.copied": "Copied",
    "xp.st.nocopy": "No clipboard permission, so the text is selected instead",
    "xp.st.noaudio": "This browser does not support WebAudio",

    "gal.title": "NUBO COFFEE · 43-second film",
    "gal.lede": "Only real generated results. Every person is synthetic and the brand is fictional. Each frame carries one line on what it proves.",
    "gal.a1": "Three columns for two synthetic people: the reference image, the baseline LoRA output and the reference-conditioned LoRA output. The conditioned output keeps the face, but the background is pulled toward the reference instead of following the prompt.",
    "gal.c1": "Before and after · held-out prompts with unfamiliar backgrounds",
    "gal.p1": "That the face was kept and prompt following was given up. The background pulled toward the reference in the right column is the price.",
    "gal.a2": "Four reference stills for each of the two synthetic people used in training",
    "gal.c2": "Training input · synthetic reference stills",
    "gal.p2": "That training used only a synthetic dataset, with no real people.",
    "gal.a3": "Stills from the eight shots of an ad for a fictional coffee brand. The same person appears in a kitchen, a street, an office, a cafe and close-ups.",
    "gal.c3": "NUBO COFFEE",
    "gal.p3": "Eight shots for a fictional coffee brand",
    "gal.a4": "Generative media pipeline introduction film, 33 seconds",
    "gal.c4": "Studio introduction",
    "gal.p4": "33 seconds with Korean captions",

    "bm.c1": "Metric", "bm.c2": "Result", "bm.c3": "Conditions", "bm.c4": "Source", "bm.c5": "Type",

    "biz.f1k": "Customers", "biz.f1": "Brand and commerce marketing teams, education content makers, game and IP studios",
    "biz.f2k": "Offer", "biz.f2": "A brand character and sound logo, plus cuts that passed the gates",
    "biz.f3k": "Pricing (hypothesis)", "biz.f3": "Setup fee + usage by finished length",
    "biz.f4k": "Moat", "biz.f4": "Gates distilled from failures, and the character ontology",

  }
};
