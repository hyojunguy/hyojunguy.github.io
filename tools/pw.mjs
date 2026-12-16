/* playwright 해석과 브라우저 실행을 한 곳에서. qa.mjs · audit.mjs 가 쓴다.
   로컬 playwright → 로컬 playwright-core → 전역 설치 순서로 찾는다(저장소에 node_modules 를 두지 않는다).
   설치된 playwright 와 캐시된 브라우저 빌드 번호가 어긋나면 캐시에 있는 가장 새 빌드로 띄운다. */
import { readdirSync, existsSync } from "node:fs";
import { homedir } from "node:os";
import { execSync } from "node:child_process";

async function load() {
  for (const spec of ["playwright", "playwright-core"]) {
    try { return await import(spec); } catch (_) {}
  }
  const root = execSync("npm root -g").toString().trim();
  for (const p of [`${root}/playwright/index.mjs`, `${root}/playwright-core/index.mjs`]) {
    try { return await import(p); } catch (_) {}
  }
  throw new Error("playwright not found (npm i -g playwright-core && npx playwright install chromium)");
}
const pw = await load();
export const chromium = pw.chromium;
export const devices = pw.devices;

function cachedChromium() {
  const dir = process.env.PLAYWRIGHT_BROWSERS_PATH || `${homedir()}/Library/Caches/ms-playwright`;
  if (!existsSync(dir)) return null;
  const cands = readdirSync(dir)
    .filter((d) => /^chromium(_headless_shell)?-\d+$/.test(d))
    .sort((a, b) => Number(b.split("-").pop()) - Number(a.split("-").pop()));
  for (const d of cands) {
    for (const rel of [
      "chrome-headless-shell-mac-arm64/chrome-headless-shell",
      "chrome-headless-shell-mac-x64/chrome-headless-shell",
      "chrome-headless-shell-linux64/chrome-headless-shell",
      "chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing",
      "chrome-linux/chrome"
    ]) if (existsSync(`${dir}/${d}/${rel}`)) return `${dir}/${d}/${rel}`;
  }
  return null;
}

export async function launch(opts = {}) {
  try {
    return await chromium.launch(opts);
  } catch (e) {
    const exe = cachedChromium();
    if (!exe) throw e;
    return chromium.launch({ ...opts, executablePath: exe });
  }
}
