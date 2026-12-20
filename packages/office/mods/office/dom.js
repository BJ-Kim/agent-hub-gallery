// 장면의 요소를 만드는 작은 도우미. 요소는 앱이 넘겨 준 `hub.ui.h`로 만든다.
// 숫자로 준 길이는 px가 된다. 움직임은 style.css의 키프레임에 값만 넘겨서 CSS가 돌린다.

let make = null;
export const useH = (h) => {
  make = h;
};

const NO_UNIT = new Set(['opacity', 'zIndex', 'fontWeight', 'lineHeight', 'flex', 'flexGrow', 'flexShrink']);
const round = (v) => Math.round(v * 100) / 100;

function css(style) {
  const out = {};
  for (const key of Object.keys(style)) {
    const v = style[key];
    if (v == null || v === false) continue;
    out[key] = typeof v === 'number' && !NO_UNIT.has(key) ? `${round(v)}px` : v;
  }
  return out;
}

/** 요소 하나. `attrs`는 class 말고 다른 속성(src, alt …). */
export function el(tag, cls, style, attrs, ...kids) {
  return make(tag, { ...(attrs || {}), class: cls || null, style: style ? css(style) : null }, ...kids);
}

/** 자리를 잡은 div (`a`: position absolute). */
export const div = (cls, style, ...kids) => el('div', cls, style, null, ...kids);

/** 그림 한 장. 픽셀을 뭉개지 않고 그대로 키운다. */
export const img = (src, left, top, width, height, cls) =>
  el('img', `a px${cls ? ` ${cls}` : ''}`, { left, top, width, height }, { src, alt: '', draggable: 'false', onerror: retry });

// 받다가 끊긴 그림은 한 번 더 받아 본다.
function retry(e) {
  const image = e.target;
  if (image.dataset.retried) return;
  image.dataset.retried = '1';
  const src = image.getAttribute('src');
  image.src = `${src}${src.includes('?') ? '&' : '?'}retry=1`;
}

const unit = (v, kind) => (typeof v === 'number' ? (kind === 'fade' ? String(v) : `${round(v)}px`) : v);

/**
 * 계속 오가는 움직임. kind:
 * - fade: 투명도, bob: 위아래(translateY), sway: 좌우(translateX), grow: 너비 — from과 to 사이를 오간다
 * - fall: top을 from에서 to로 떨어뜨리고 처음부터 다시
 * period는 한쪽으로 가는 시간(ms).
 */
export function loop(node, kind, from, to, period, { easing, delay } = {}) {
  node.classList.add(`lp-${kind}`);
  node.style.setProperty('--f', unit(from, kind));
  node.style.setProperty('--t', unit(to, kind));
  node.style.setProperty('--d', `${Math.round(period)}ms`);
  if (easing) node.style.setProperty('--e', easing);
  if (delay) node.style.setProperty('--w', `${Math.round(delay)}ms`);
  return node;
}

/** 글자가 차례로 바뀌는 말풍선. 바꾸는 일은 main.js의 시계가 `[data-frames]`를 돌며 한다. */
export function frames(node, list, period, now = Date.now()) {
  node.dataset.frames = JSON.stringify(list);
  node.dataset.period = String(Math.round(period));
  node.textContent = frameAt(list, period, now);
  return node;
}

export const frameAt = (list, period, now) => list[Math.floor(now / period) % list.length];
