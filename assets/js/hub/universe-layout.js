/* 기술 우주의 좌표 — three.js 씬과 정적 SVG 폴백이 같은 배치를 쓴다.
   three 를 import 하지 않는다. 폴백 경로(모바일 · WebGL 없음)에서 2MB 를 받지 않기 위해서다.

   배치: 원점에 원천 공학 코어, 그 둘레 기울어진 고리 위에 그룹 4개, 각 그룹 둘레에 디비전 4개.
   순서는 divisions.js 의 순서 그대로다. */

import { GROUPS, DIVISIONS } from "../divisions.js";

const RING = 7.2;        // 코어 → 그룹 중심 거리
const SPREAD = 2.15;     // 그룹 중심 → 디비전 거리
const TILT = 0.32;       // 고리 기울기 (rad)

/* 그룹마다 노드 4개를 정사면체 꼭짓점에 둔다. 평면 배치보다 회전할 때 깊이가 읽힌다. */
const TETRA = [
  [1, 1, 1],
  [1, -1, -1],
  [-1, 1, -1],
  [-1, -1, 1]
].map(([x, y, z]) => [x / Math.sqrt(3), y / Math.sqrt(3), z / Math.sqrt(3)]);

export function universeLayout() {
  const groups = GROUPS.map((g, gi) => {
    const a = (gi / GROUPS.length) * Math.PI * 2 + Math.PI / 4;
    const x = Math.cos(a) * RING;
    const z = Math.sin(a) * RING;
    const y = Math.sin(a * 2) * 0.9 + Math.sin(a) * RING * Math.sin(TILT);
    return { ...g, index: gi, center: [x, y, z] };
  });

  const nodes = DIVISIONS.map((d) => {
    const g = groups.find((x) => x.key === d.group);
    const k = DIVISIONS.filter((o) => o.group === d.group).indexOf(d);
    const t = TETRA[k % TETRA.length];
    // 그룹마다 사면체를 조금씩 돌려 네 덩어리가 같은 모양으로 보이지 않게 한다.
    const r = g.index * 0.9;
    const tx = t[0] * Math.cos(r) - t[2] * Math.sin(r);
    const tz = t[0] * Math.sin(r) + t[2] * Math.cos(r);
    return {
      ...d,
      groupIndex: g.index,
      pos: [g.center[0] + tx * SPREAD, g.center[1] + t[1] * SPREAD, g.center[2] + tz * SPREAD]
    };
  });

  return { groups, nodes };
}

/* 정적 폴백용 투영. 카메라를 고정 각도로 두고 원근만 준다. 반환 좌표는 0..1 정규화. */
export function projectStatic({ groups, nodes }, yaw = 0.42, pitch = 0.36, dist = 24) {
  const rot = ([x, y, z]) => {
    const x1 = x * Math.cos(yaw) - z * Math.sin(yaw);
    const z1 = x * Math.sin(yaw) + z * Math.cos(yaw);
    const y2 = y * Math.cos(pitch) - z1 * Math.sin(pitch);
    const z2 = y * Math.sin(pitch) + z1 * Math.cos(pitch);
    const s = dist / (dist + z2);
    return { x: 0.5 + (x1 * s) / 26, y: 0.5 - (y2 * s) / 20, s, z: z2 };
  };
  return {
    core: rot([0, 0, 0]),
    groups: groups.map((g) => ({ ...g, p: rot(g.center) })),
    nodes: nodes.map((n) => ({ ...n, p: rot(n.pos) }))
  };
}
