/* 체험관 3D: 히어로와 같은 사운드 스테이지를 샷 카메라 시점(demo)으로 하나 더 띄운다.
   계약: company-kit 의 mount(ctx) -> { render, resize, dispose }
   조작은 demo.js 의 컴포저가 소유한다 (3D 가 없어도 프롬프트 조립은 돌아야 하므로).
   무대는 3D 블로킹(사전 동선 연습)일 뿐 생성 모델의 출력이 아니다. */
import mountStage from "./scene.js";
import { bus, readShot } from "./demo.js";

export default function mount(ctx) {
  const stage = mountStage({ ...ctx, frame: "full", startMode: "demo", autoplay: false });
  stage.setProgress(1);
  const form = document.querySelector("#experience .co-xp__panel");
  stage.setShot(readShot(form));
  bus.scene = stage;
  bus.onAttach?.();
  return {
    render: stage.render,
    resize: stage.resize,
    dispose() {
      if (bus.scene === stage) bus.scene = null;
      stage.dispose();
    }
  };
}
