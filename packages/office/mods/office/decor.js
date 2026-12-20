// 방의 붙박이: 벽에 거는 것, 문, 창밖, 철마다 바뀌는 장식. 모두 장면의 px로 자리를 잡는다.
// herdr-office(MIT, DustyPolk)의 decor.js를 DOM으로 옮겼다. 날씨(인터넷)와 화상 회의는 뺐다.
import * as A from './art.js';
import { div, loop } from './dom.js';

const TRIM = '#fffaf2';
const TRIM_SHADE = '#e6d2b8';
const INK = '#5b4a5e';
const PAPER = '#fffdf8';
const CURTAINS = [['#f9bfd0', '#ee9db5'], ['#bfe8d4', '#98d4b9'], ['#d3c4f5', '#b7a3e8'], ['#fbe3a0', '#f0cd72']];
const SILL_POTS = ['pot-tulip', 'pot-sunflower', 'pot-succulent'];

/** 창: 하얀 틀 안에 하늘, 묶어 둔 커튼, 창턱의 화분. 12월에는 눈이 온다. */
export function windowPane(x, y, w, h, sky, snow, k = 0) {
  const [cloth, fold] = CURTAINS[k % CURTAINS.length];
  const pot = SILL_POTS[k % SILL_POTS.length];
  const gw = w - 8;
  const gh = h - 8;
  const glass = div('a clip-box', { left: 4, top: 4, width: gw, height: gh, borderRadius: 3, background: sky.bottom },
    div('a', { left: 0, top: 0, width: '100%', height: h * 0.55, background: sky.top }),
    sky.stars
      ? [[14, 10], [70, 18], [96, 6], [40, 26]].map(([sx, sy]) =>
          loop(div('a', { left: sx, top: sy, width: 2, height: 2, background: '#fff7d6' }), 'fade', 0.3, 1, 900 + sx * 10))
      : null,
    div('a', { left: gw - 40, top: 8, width: 14, height: 14, borderRadius: '50%', background: sky.stars ? '#f6f0d2' : '#ffe58a' }),
    sky.stars || snow ? null : cloud(18, 14, 0.9),
    snow ? flakes(gw, gh) : null,
    div('a', { left: gw / 2 - 2, top: 0, width: 4, height: '100%', background: TRIM }),
    div('a', { left: 0, top: gh / 2 - 2, width: '100%', height: 4, background: TRIM }),
  );
  const drape = (left) =>
    div('a', { left: left ? 4 : w - 22, top: 4, width: 18, height: h - 14, background: cloth, borderRadius: '0 0 9px 9px' },
      div('a', { left: left ? 11 : 4, top: 0, width: 3, height: '100%', background: fold, opacity: 0.7 }));
  const valance = div('a', { left: 0, top: 0, width: w, height: 12, borderRadius: 4, background: cloth },
    Array.from({ length: Math.floor(w / 15) }, (_, i) =>
      div('a', { left: i * 15 + (w % 15) / 2, top: 6, width: 15, height: 11, borderRadius: '0 0 8px 8px', background: cloth })));
  return div('a', { left: x, top: y, width: w, height: h },
    div('a', { left: 0, top: 0, width: w, height: h, borderRadius: 6, background: TRIM, border: `1px solid ${TRIM_SHADE}` }),
    glass, drape(true), drape(false), valance,
    div('a', { left: -6, top: h - 4, width: w + 12, height: 7, borderRadius: 3, background: TRIM, border: `1px solid ${TRIM_SHADE}` }),
    A.still(pot, w - A.w(pot) - 16, h - 3),
  );
}

// 작은 뭉게구름.
function cloud(x, y, opacity) {
  return [[0, 5, 30, 9], [6, 0, 12, 12], [15, 2, 10, 10]].map(([cx, cy, cw, ch]) =>
    div('a', { left: x + cx, top: y + cy, width: cw, height: ch, borderRadius: '50%', background: '#ffffff', opacity }));
}

// 창밖에 내리는 눈.
function flakes(w, h) {
  const n = (k, a, b) => a + ((k * 7919) % (b - a));
  return Array.from({ length: 11 }, (_, k) => {
    const x = n(k, 4, w - 6);
    const fall = loop(div('a', { left: x, top: -6, width: 3, height: 3 }), 'fall', -6 - (k % 4) * 10, h, 3000 + (k % 5) * 400, { delay: -k * 700 });
    fall.append(loop(div('a', { left: 0, top: 0, width: 3, height: 3, borderRadius: '50%', background: '#ffffff' }), 'sway', -3, 3, 700 + (k % 3) * 150));
    return fall;
  });
}

/** 액자. 할 말이 있으면 아래에 놋쇠 명판. */
export function picture(x, y, [name, caption]) {
  const w = A.w(name);
  const h = A.h(name);
  return div('a col-c', { left: x, top: y, width: w },
    div('rel', { width: w, height: h }, A.still(name, 0, h)),
    caption
      ? div('plate-brass', { marginTop: 3, padding: '1px 4px', fontSize: 7 }, caption.split('\n').map((l) => div(null, null, l)))
      : null,
  );
}

/** 벽에 기대 선 큰 것. 왼쪽 아래 모서리가 (x, base). */
export const against = (name, x, base) => A.still(name, x, base);

/** 천장에 매단 화분. */
export const hanging = (name, x) => A.still(name, x, A.h(name));

/** 고양이 시계: 바늘 대신 지금 시각. */
export function clock(x, y, text) {
  const S = A.S;
  return div('a', { left: x, top: y, width: A.w('clock-cat'), height: A.h('clock-cat') },
    A.still('clock-cat', 0, A.h('clock-cat')),
    div('a center bold', { left: 3 * S, top: 9 * S, width: 17 * S, height: 11 * S, fontSize: S >= 3 ? 11 : 8, color: INK }, text),
  );
}

/** 화이트보드: [색, 이름, 수, 보일지]. */
export function whiteboard(x, y, rows, small) {
  const W = 150;
  return div('a', { left: x, top: y, width: W },
    div('board', { width: W, padding: small ? '5px 6px 5px' : '8px 6px 6px', fontSize: small ? 9 : 10, background: PAPER },
      rows.filter((r) => r[3] !== false).map(([color, label, count]) =>
        div('board-row', { color }, div('clip-text', null, label), count == null ? null : div(null, null, String(count))))),
    div('a', { left: 20, bottom: -4, width: 110, height: 5, borderRadius: 2, background: '#b9c4da' }),
    div('a', { left: 34, bottom: -2, width: 14, height: 4, borderRadius: 2, background: '#f08fa8' }),
    div('a', { left: 52, bottom: -2, width: 14, height: 4, borderRadius: 2, background: '#7fb8f0' }),
    A.still('t-heart', W - A.w('t-heart') - 2, A.h('t-heart') - 5),
    A.still('t-star', W - A.w('t-heart') - A.w('t-star') - 2, A.h('t-star') - 6),
  );
}

/** "마지막 사고 후 며칠": 불이 나면 깜빡이는 0으로 돌아간다. */
export function incidentSign(x, y, h, days, now, [above, below]) {
  const tall = Math.max(54, Math.min(h, 96));
  const digit = Math.max(15, Math.min(24, tall - 38));
  const num = div('sign-num', { fontSize: digit, color: now ? '#ff8a8a' : '#9dffb4' }, String(now ? 0 : days));
  if (now) loop(num, 'fade', 0.35, 1, 300);
  return div('a sign', { left: x, top: y, width: 96, height: tall },
    div('sign-text', null, above), num, div('sign-text', null, below));
}

// 초상화 상자 w 너비에 사람 얼굴: 그 사람 그림의 윗부분, 그림 픽셀 하나에 s px.
function face(who, w, s) {
  const name = `p-${who}`;
  return A.still(name, (w - A.w(name, s)) / 2, 2 * s + A.h(name, s), s);
}

/** 이달의 직원: 금빛 액자에 가장 많이 끝낸 사람. */
export function portrait(x, y, h, star, [title, vacant]) {
  const inner = Math.max(22, Math.min(h - 30, 56));
  return div('a col-c', { left: x - 6, top: y, width: 96, gap: 2 },
    div('rel', { width: 72, height: inner + 8, borderRadius: 6, background: '#f3cd6a', border: '2px solid #cf9f3c' },
      div('a clip-box', { left: 4, top: 4, width: 60, height: inner - 4, borderRadius: 3, background: '#bfe6f7' },
        star ? face(star.who, 60, 2) : div('center', { width: '100%', height: '100%', fontSize: 18, color: '#ffffff' }, '?')),
      A.still('t-star', 72 - A.w('t-star') + 5, A.h('t-star') - 6)),
    div('plate-brass', { width: 96, padding: '1px 0' },
      div('bold', { fontSize: 7 }, title),
      div('clip-text', { maxWidth: 90, fontSize: 8 }, star ? star.name : vacant)),
  );
}

/** 드나드는 문. 누가 지나갈 때 열려 있다. */
export function door(x, base, open) {
  const S = A.S;
  const w = A.w('door');
  const h = A.h('door');
  return div('a', { left: x, top: base - h, width: w, height: h },
    // 위가 모자라면 문틀에 걸쳐 단다.
    div('a center bold exit', { left: w / 2 - 22, top: Math.max(-24, 2 - (base - h)), width: 44, height: 18 }, 'EXIT'),
    A.still('door', 0, h),
    open ? div('a', { left: 4 * S, top: 4 * S, width: 26 * S, height: 54 * S, background: '#3a2c36' }) : null,
    open ? div('a', { left: 4 * S, top: 50 * S, width: 26 * S, height: 8 * S, background: '#5a4650' }) : null,
  );
}

/** 12월과 새해의 꼬마전구. */
export function stringLights(W, y) {
  const colors = ['#f07a7a', '#f6cf5a', '#7ad68f', '#6aa9f0'];
  const bulbs = [];
  for (let x = 14, k = 0; x < W; x += 28, k++)
    bulbs.push(loop(div('a', { left: x, top: y + 1, width: 5, height: 7, borderRadius: 3, background: colors[k % 4] }),
      'fade', k % 2 ? 0.35 : 1, k % 2 ? 1 : 0.35, 800));
  return div('a', { left: 0, top: 0, width: W, height: y + 10 }, div('a', { left: 0, top: y, width: W, height: 1, background: '#5a7a5a' }), bulbs);
}

export function banner(W, y, text, bg) {
  return div('a center bold', { left: W / 2 - 110, top: y, width: 220, height: 22, borderRadius: 11, background: bg, fontSize: 12, color: '#fffaf0' }, text);
}

/** 불이 났다: 책상 위의 빨간 경광등, 방 전체가 붉게 번쩍인다. */
export function alarm(W, H, x) {
  return div('a', { left: 0, top: 0, width: W, height: H },
    loop(div('a', { left: 0, top: 0, width: W, height: H, background: '#ff2a2a' }), 'fade', 0, 0.13, 450),
    loop(div('a', { left: x - 40, top: 0, width: 80, height: 30, borderRadius: '50%', background: '#ff5a5a' }), 'fade', 0, 0.35, 225),
    loop(A.still('t-siren', x - A.w('t-siren') / 2, A.h('t-siren')), 'fade', 0.55, 1, 225),
  );
}
