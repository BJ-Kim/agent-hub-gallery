// 사무실의 픽셀 그림: 그림이 어디 있고 얼마나 큰지, 책상 조각들이 어떻게 맞물리는지.
// herdr-office(MIT, DustyPolk)의 art.js를 DOM으로 옮겼다. 그림은 assets/에, 크기는 sprites.js에 있다.
import { SIZE, ANIM, CAST, LIVE } from './sprites.js';
import { img } from './dom.js';

export { SIZE, CAST };

// 한 단위(P)와 한 그림 픽셀(S, 단위의 절반)이 몇 px인지. 장면이 높이를 보고 정한다.
export let P = 4;
export let S = 2;
export const setScale = (p) => {
  P = p;
  S = p / 2;
};

// mod 폴더 안 파일의 주소. mount가 hub.mod.url로 바꿔 끼운다.
let urlOf = (path) => path;
export const useUrl = (fn) => {
  urlOf = fn;
};
const fileOf = (name, anim) => urlOf(`assets/${name}.${anim || LIVE.includes(name) ? 'webp' : 'png'}`);

// 그림을 미리 받아 둔다. 장면은 상태가 바뀔 때 요소를 새로 만들기도 하는데, 받는 중인 그림의 요소가
// 사라지면 브라우저가 받기를 멈추고 같은 그림을 쓰는 다른 요소까지 깨진 그림이 된다.
const kept = [];
export function preload() {
  if (kept.length) return;
  for (const name of Object.keys(SIZE)) kept.push(fetchImage(fileOf(name)));
  for (const name of Object.keys(ANIM)) kept.push(fetchImage(fileOf(name, true)));
}
function fetchImage(src) {
  const image = new Image();
  image.decoding = 'async';
  image.src = src;
  return image;
}

// 멈춘 그림의 크기 (px).
export const w = (name, s = S) => SIZE[name][0] * s;
export const h = (name, s = S) => SIZE[name][1] * s;

/** 멈춘 그림. 왼쪽 아래 모서리가 (x, bottom). "<이름>-l"은 왼쪽을 보는 같은 그림. */
export function still(name, x, bottom, s = S, cls) {
  const [sw, sh] = SIZE[name] ?? SIZE[name.slice(0, -2)];
  return img(fileOf(name), x, bottom - sh * s, sw * s, sh * s, cls);
}

/** 도는 그림. 두 발 사이가 (x, y). */
export function clip(name, x, y, s = S, cls) {
  const [cw, ch, dx, dy] = ANIM[name];
  return img(fileOf(name, true), x + dx * s, y + dy * s, cw * s, ch * s, cls);
}

// 사람은 모두 이만한 상자(그림 픽셀)에 그린다. 바닥 가운데에 선다.
export const BOX_W = 48;
export const BOX_H = 60;
export const HEAD = 48; // 선 키

/** 무언가 하는 사람: walk, walk-l, drink, drink-l, type, cheer, help, nap. 없는 동작이면 선 그림. */
export function actor(who, doing, s = S) {
  const name = `p-${who}-${doing}`;
  if (ANIM[name]) return clip(name, (BOX_W / 2) * s, BOX_H * s, s);
  return still(`p-${who}`, ((BOX_W - SIZE[`p-${who}`][0]) / 2) * s, BOX_H * s, s);
}

// 고양이는 그려진 것보다 조금 작게 그린다. 사람 곁에서 고양이만 하게.
export const CAT_SCALE = 0.75;
export const CAT_W = 38;
export const CAT_H = 36;
export const kitty = (doing) => clip(`cat-${doing}`, (CAT_W / 2) * S, CAT_H * S, S * CAT_SCALE);

export const SLOT = 48; // 책상 하나의 너비 (단위)

// 책상: 자리 왼쪽 끝과 바닥에서 잰 그림 픽셀. 의자가 왼쪽에, 책상이 그 옆에 있다.
export const DESK = {
  x: 26, // 책상의 왼쪽 끝
  monitor: 30, // 책상 왼쪽 끝에서 모니터 왼쪽 끝까지
  screen: [3, 23, 23, 14], // 모니터 받침에서 잰 화면의 x, 높이, 너비, 높이
  lip: 5, // 그림 윗변에서 책상 면까지
};
export const CHAIR = {
  seat: 14, // 앉는 자리의 가운데
  rise: 12, // 앉으면 이만큼 올라간다 (발이 바닥에서 뜬다)
};
export const DESKS = ['desk-wood-xl', 'desk-pink-xl', 'desk-mint-xl', 'desk-blue-xl', 'desk-lilac-xl', 'desk-butter-xl'];
export const CHAIRS = ['chair-side-pink', 'chair-side-sky', 'chair-side-mint', 'chair-side-butter'];
export const MONITORS = ['monitor-white', 'monitor-pink'];
// 모니터 위의 작은 장난감.
export const TOYS = [
  't-duck', 't-succulent', 't-bunny', 't-dino', 't-cactus', 't-snowglobe', 't-bear', 't-robot', 't-fishbowl',
  't-sprout', 't-gumball', 't-apple', 't-alarmclock', 't-cupcake', 't-piggy', 't-globe', 't-boba', 't-candle',
];
export const deskOf = (i) => DESKS[i % DESKS.length];
// 책상 면이 바닥에서 몇 px 위인지.
export const surface = (i) => (SIZE[deskOf(i)][1] - DESK.lip) * S;

// 엔진마다 머그 색: claude #d97757, codex #e8e8e8, agy #4f86f7, pi #9b6bdc.
// 원본에서 같은 색으로 물들인 머그를 골랐다 (agy는 gemini 머그, pi는 amp 머그와 색이 같다).
export const MUGS = { claude: 't-mug-claude', codex: 't-mug-codex', agy: 't-mug-gemini', pi: 't-mug-amp' };

export function hashOf(text) {
  let n = 2166136261;
  for (const ch of String(text)) n = Math.imul(n ^ ch.charCodeAt(0), 16777619) >>> 0;
  return n;
}
