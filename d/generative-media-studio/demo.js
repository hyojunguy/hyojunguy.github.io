/* 샷 컴포저 (체험관). 생성 모델은 돌리지 않는다.
   - 프롬프트: 고정 규칙으로 조립 (모델은 내용만, 형식은 코드)
   - 화각·거리: 풀프레임 광학 공식
   - 사운드 로고: WebAudio 로 브라우저에서 합성, 분석기가 무대의 파형 링을 움직인다
   3D 무대(experience.js)가 없어도 프롬프트 조립과 사운드 로고는 그대로 동작한다. */
import { lensFov, lensDist } from "./scene.js";

/* 체험관 무대가 붙으면 여기에 api 를 걸어 둔다 (experience.js 와 같은 모듈 인스턴스) */
export const bus = { scene: null, onAttach: null };

const SUBJECT = {
  sprinter: "a sprinter driving out of the blocks, mid-stride",
  boxer: "a boxer in a high guard, weight on the back foot",
  climber: "a climber reaching for the next hold, one knee raised"
};
const MOVE = {
  dolly: { txt: "slow dolly-in", vf: "DOLLY IN" },
  orbit: { txt: "arcing orbit left to right", vf: "ORBIT" },
  crane: { txt: "crane up from knee height to high angle", vf: "CRANE UP" },
  lock: { txt: "locked-off tripod, no camera motion", vf: "LOCKED" }
};
const LIGHT = {
  tungsten: { txt: "warm tungsten key from camera left, magenta rim light behind", vf: "TUNGSTEN" },
  neon: { txt: "low cool key, hard magenta neon rim, deep shadows", vf: "NEON RIM" },
  overcast: { txt: "soft overcast top light, low contrast, no hard shadows", vf: "OVERCAST" }
};
/* 거리는 고정(SHOT_DIST)이라 초점거리가 곧 프레이밍이다. 라벨은 무대에서 실제로 보이는 크기에 맞춘다 */
const FRAMING = (mm) => (mm <= 24 ? "wide shot" : mm <= 35 ? "wide full shot" : mm <= 50 ? "full shot" : "medium close-up");
const APERTURE = (mm) => (mm >= 85 ? "f/1.8, very shallow depth of field" : mm >= 50 ? "f/2.0, shallow depth of field" : "f/4, deep focus");

/* 분위기 → 음계 · 템포. 반음 단위 (A4 = 440Hz 기준 MIDI) */
const MOOD = {
  bright: { name: "C maj", root: 60, scale: [0, 4, 7, 12, 14], chord: [0, 4, 7], bpm: 112, wave: "triangle", motif: [0, 2, 1, 3] },
  tense: { name: "D min", root: 62, scale: [0, 3, 5, 7, 10], chord: [0, 3, 7], bpm: 92, wave: "sawtooth", motif: [0, 1, 0, 2] },
  dream: { name: "F lyd", root: 65, scale: [0, 4, 6, 11, 14], chord: [0, 4, 11], bpm: 72, wave: "sine", motif: [0, 3, 2, 4] }
};
const hz = (midi) => 440 * Math.pow(2, (midi - 69) / 12);
const DEFAULTS = { subject: "sprinter", move: "dolly", lens: 50, light: "tungsten", mood: "bright" };

export function readShot(form) {
  const v = (k) => form?.querySelector(`input[name="gm-${k}"]:checked`)?.value;
  return {
    subject: SUBJECT[v("subject")] ? v("subject") : DEFAULTS.subject,
    move: MOVE[v("move")] ? v("move") : DEFAULTS.move,
    lens: Number(v("lens")) || DEFAULTS.lens,
    light: LIGHT[v("light")] ? v("light") : DEFAULTS.light,
    mood: MOOD[v("mood")] ? v("mood") : DEFAULTS.mood
  };
}

export function buildPrompt(s) {
  const fr = FRAMING(s.lens);
  return `${fr[0].toUpperCase()}${fr.slice(1)} on a ${s.lens}mm lens, ${APERTURE(s.lens)}. ` +
    `Subject: ${SUBJECT[s.subject]}, original athletic character, consistent face across shots. ` +
    `Camera: ${MOVE[s.move].txt}. Light: ${LIGHT[s.light].txt}. ` +
    `Set: dark cyclorama sound stage, turntable, floor tape marks. 4 s, 24 fps, 2.39:1.`;
}

export function createComposer(root, { t }) {
  const form = root.querySelector(".co-xp__panel");
  const out = (k) => root.querySelector(`[data-out="${k}"]`);
  let state = readShot(form);
  let ctx = null, analyser = null, buf = null, statusTimer = 0, playing = 0, take = 1;

  function update() {
    state = readShot(form);
    const m = MOOD[state.mood];
    out("fov").textContent = `${lensFov(state.lens).toFixed(1)}°`;
    out("dist").textContent = `${lensDist(state.lens).toFixed(1)} m`;
    out("key").textContent = m.name;
    out("bpm").textContent = String(m.bpm);
    out("prompt").textContent = buildPrompt(state);
    out("vf").textContent = `${state.lens}mm · ${MOVE[state.move].vf} · ${LIGHT[state.light].vf}`;
    out("take").textContent = `TAKE ${String(take).padStart(2, "0")}`;
    bus.scene?.setShot?.(state);
  }

  form.addEventListener("change", (e) => {
    if (!e.target.matches("input[type=radio]")) return;
    if (e.target.name !== "gm-mood") take += 1;
    update();
  });

  const status = out("status");
  const say = (key) => { status.textContent = key ? t(key) : ""; };

  function sting() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return say("xp.st.noaudio");
    ctx = ctx || new AC();
    ctx.resume?.();
    if (!analyser) {
      analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.7;
      analyser.connect(ctx.destination);
      buf = new Uint8Array(analyser.frequencyBinCount);
    }
    const m = MOOD[state.mood];
    const beat = 60 / m.bpm / 2;
    const t0 = ctx.currentTime + 0.05;
    const master = ctx.createGain();
    master.gain.value = 0.22;
    // 짧은 피드백 딜레이 = 공간감
    const dl = ctx.createDelay(1); dl.delayTime.value = beat * 1.5;
    const fb = ctx.createGain(); fb.gain.value = state.mood === "dream" ? 0.45 : 0.25;
    master.connect(analyser); master.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(analyser);

    const note = (midi, at, dur, type, vol) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
      o.type = type; o.frequency.value = hz(midi);
      f.type = "lowpass"; f.frequency.value = type === "sawtooth" ? 1800 : 5000;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(vol, at + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
      o.connect(f); f.connect(g); g.connect(master);
      o.start(at); o.stop(at + dur + 0.05);
    };
    // 모티프 4음 + 마지막 화음
    m.motif.forEach((d, i) => note(m.root + m.scale[d], t0 + i * beat, beat * 1.6, m.wave, 0.5));
    const end = t0 + m.motif.length * beat;
    m.chord.forEach((iv, i) => note(m.root - 12 + iv + (i ? 12 : 0), end, beat * 6, "sine", 0.32));
    // 서브 킥 (바닥 쿵)
    const k = ctx.createOscillator(), kg = ctx.createGain();
    k.frequency.setValueAtTime(120, end); k.frequency.exponentialRampToValueAtTime(40, end + 0.25);
    kg.gain.setValueAtTime(0.9, end); kg.gain.exponentialRampToValueAtTime(0.0001, end + 0.5);
    k.connect(kg); kg.connect(master); k.start(end); k.stop(end + 0.55);

    const total = (end - ctx.currentTime) + beat * 6 + 0.8;
    say("xp.st.playing");
    bus.scene?.setAudio?.(() => {
      analyser.getByteFrequencyData(buf);
      const lv = new Float32Array(36);
      for (let i = 0; i < 36; i++) lv[i] = buf[i + 1] / 255;
      return lv;
    });
    // 누를 때마다 만든 노드(마스터 · 딜레이 · 피드백 루프)는 그 소리가 끝나면 각자 끊는다.
    // 끊지 않으면 피드백 루프가 공유 분석기에 남아 누를수록 쌓인다.
    playing += 1;
    setTimeout(() => {
      master.disconnect(); dl.disconnect(); fb.disconnect();
      playing -= 1;
    }, total * 1000);
    clearTimeout(statusTimer);
    statusTimer = setTimeout(() => {
      if (playing > 0) return;
      bus.scene?.setAudio?.(null);
      say("xp.st.done");
    }, total * 1000 + 20);
  }

  async function copy() {
    const text = out("prompt").textContent;
    try {
      await navigator.clipboard.writeText(text);
      say("xp.st.copied");
    } catch {
      const r = document.createRange(); r.selectNodeContents(out("prompt"));
      const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
      say("xp.st.nocopy");
    }
  }

  root.querySelector('[data-act="sting"]').addEventListener("click", sting);
  root.querySelector('[data-act="copy"]').addEventListener("click", copy);
  bus.onAttach = update;
  update();
  return { update };
}
