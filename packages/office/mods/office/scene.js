// 장면을 key마다 요소 하나로 맞춰 둔다.
// - 모양(sig)이 같으면 요소를 그대로 둔다. 다시 만들면 CSS 애니메이션이 처음부터 다시 돈다.
// - 겹치는 차례는 z-index로 정한다. 요소를 DOM에서 옮기면 애니메이션과 걷기가 끊긴다.
// - 걷는 것(walk)은 겉상자를 계속 두고 left/top만 바꿔서, CSS transition으로 걸어가게 한다.
import { div } from './dom.js';

const px = (v) => `${Math.round(v * 100) / 100}px`;

export class Scene {
  constructor(stage) {
    this.stage = stage;
    this.items = new Map();
  }

  /** list: [{ key, sig, make, walk? }] — 앞의 것이 아래에 깔린다. */
  sync(list) {
    const keep = new Set();
    let z = 0;
    for (const it of list) {
      if (!it) continue;
      z += 1;
      keep.add(it.key);
      const cur = it.walk ? this.walker(it) : this.plain(it);
      if (cur.z !== z) {
        cur.el.style.zIndex = String(z);
        cur.z = z;
      }
    }
    for (const [key, cur] of this.items) {
      if (keep.has(key)) continue;
      cur.el.remove();
      this.items.delete(key);
    }
  }

  get(key) {
    return this.items.get(key)?.el ?? null;
  }

  plain(it) {
    let cur = this.items.get(it.key);
    if (cur && !cur.walker && cur.sig === it.sig) return cur;
    const el = it.make();
    if (cur) cur.el.replaceWith(el);
    else this.stage.append(el);
    cur = { el, sig: it.sig, z: 0 };
    this.items.set(it.key, cur);
    return cur;
  }

  // 걷는 것: walk = { x, y, ax, ay, w, h, dur, from: {x, y} | null, cls, data }
  walker(it) {
    const wk = it.walk;
    let cur = this.items.get(it.key);
    if (cur && !cur.walker) {
      cur.el.remove();
      cur = null;
    }
    if (!cur) {
      const el = div(`a walker${wk.cls ? ` ${wk.cls}` : ''}`, null);
      const start = wk.from || wk;
      el.style.left = px(start.x - wk.ax);
      el.style.top = px(start.y - wk.ay);
      this.stage.append(el);
      cur = { el, walker: true, sig: null, z: 0, x: start.x, y: start.y, ax: wk.ax, ay: wk.ay };
      this.items.set(it.key, cur);
      // 처음 선 자리를 한 번 그려 둔 뒤에 옮겨야 걸어간다.
      if (wk.from) void el.offsetWidth;
    }
    const el = cur.el;
    if (cur.w !== wk.w || cur.h !== wk.h) {
      el.style.width = px(wk.w);
      el.style.height = px(wk.h);
      cur.w = wk.w;
      cur.h = wk.h;
    }
    if (cur.x !== wk.x || cur.y !== wk.y || cur.ax !== wk.ax || cur.ay !== wk.ay) {
      el.style.transition = wk.dur > 0 ? `left ${Math.round(wk.dur)}ms ease-in-out, top ${Math.round(wk.dur)}ms ease-in-out` : 'none';
      el.style.left = px(wk.x - wk.ax);
      el.style.top = px(wk.y - wk.ay);
      Object.assign(cur, { x: wk.x, y: wk.y, ax: wk.ax, ay: wk.ay });
    }
    if (wk.data) for (const [k, v] of Object.entries(wk.data)) if (el.dataset[k] !== v) el.dataset[k] = v;
    if (wk.label != null && el.getAttribute('aria-label') !== wk.label) el.setAttribute('aria-label', wk.label);
    if (cur.sig !== it.sig) {
      el.replaceChildren(...[].concat(it.make()).filter(Boolean));
      cur.sig = it.sig;
    }
    return cur;
  }

  clear() {
    for (const cur of this.items.values()) cur.el.remove();
    this.items.clear();
  }
}
