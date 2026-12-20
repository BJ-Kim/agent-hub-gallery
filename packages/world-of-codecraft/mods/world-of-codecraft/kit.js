// 여러 역할이 함께 쓰는 것: 요소 만들기, 화면 조각 아틀라스, 테두리와 단추, 보석, 말풍선(툴팁),
// 글꼴, 영웅의 정체(종족은 번호에서, 직업은 엔진에서), 하루의 때.
import { ART } from './art-data.js';
import { tr, raw } from './i18n.js';

export const VILLAGE = 'Valbrume';
export const RACES = ['elf', 'orc', 'human', 'undead', 'dwarf'];
const NAMES = {
  elf: ['Aelith', 'Sylvarin', 'Elowen', 'Thalindra', 'Faelar', 'Liriel', 'Ithrandë'],
  orc: ['Grokka', 'Murzag', 'Ushna', 'Thrakk', 'Bolgra', 'Zugor', 'Krasha'],
  human: ['Aldric', 'Maëlle', 'Gauvain', 'Isolde', 'Bertrand', 'Ysaline', 'Tancrède'],
  undead: ['Morvane', 'Ossian', 'Cendrine', 'Lugubre', 'Sépulcrin', 'Vespérine', 'Fanel'],
  dwarf: ['Durgan', 'Helga', 'Ostrik', 'Brunna', 'Gromdal', 'Barbefer', 'Kordi'],
};

/** 화면 색. 그림과 같은 색 계열 (따뜻한 빛, 보랏빛 그늘). 그림의 일부라서 테마를 따르지 않는다. */
export const P = {
  ink: '#120c10', night: '#17111a', enamel: '#231b27', enamelHi: '#2e2433', leather: '#1d1410', well: '#140e0b',
  cream: '#f6ead0', parch: '#e9d9b4', muted: '#cdb98f', dim: '#9a8a72', faint: '#6f6252',
  gold: '#f2c25a', goldHi: '#ffe39a', goldLo: '#b47a22', bronze: '#8a6334',
  ink2: '#2e2016', inkSoft: '#5e4630', wax: '#9c2230',
  working: '#6fdc78', blocked: '#ff6a52', done: '#f6c24a', idle: '#b9b1d2', guard: '#a8b4c4',
};
export const TONE = { working: P.working, blocked: P.blocked, done: P.done, idle: P.idle, guard: P.guard };

// ───────── 요소 ─────────

let H = null;
/** mount가 hub.ui.h를 넘겨 준다. */
export const useH = (h) => {
  H = h;
};

/** `el('div.a.b', {style, data-tip, on…}, …자식)`. */
export function el(spec, props, ...kids) {
  const [tag, ...cls] = spec.split('.');
  const p = props ? { ...props } : {};
  if (cls.length) p.class = p.class ? `${cls.join(' ')} ${p.class}` : cls.join(' ');
  // style 객체의 사용자 정의 속성(--x)은 Object.assign으로 들어가지 않는다. 따로 넣는다.
  let vars = null;
  if (p.style && typeof p.style === 'object') {
    for (const k of Object.keys(p.style)) {
      if (!k.startsWith('--')) continue;
      vars = vars || {};
      vars[k] = p.style[k];
    }
    if (vars) {
      p.style = { ...p.style };
      for (const k of Object.keys(vars)) delete p.style[k];
    }
  }
  const node = H(tag || 'div', p, ...kids);
  if (vars) for (const [k, v] of Object.entries(vars)) node.style.setProperty(k, String(v));
  return node;
}

/** 절대 자리 스타일. */
export const at = (x, y, w, h, extra) => ({ left: `${x}px`, top: `${y}px`, ...(w != null ? { width: `${w}px` } : {}), ...(h != null ? { height: `${h}px` } : {}), ...extra });

// ───────── 화면 조각 아틀라스 (art/ui.webp) ─────────

const U = ART.ui;
export const has = (name) => Boolean(U.at[name]);
export const size = (name) => {
  const a = U.at[name];
  return a ? [a[2], a[3]] : [0, 0];
};

/** 아틀라스 조각의 배경 스타일 (그 조각의 왼쪽 위에서 시작). */
export function bg(name) {
  const a = U.at[name];
  if (!a) return {};
  return { backgroundPosition: `${-a[0]}px ${-a[1]}px` };
}

/** 조각 하나를 제 크기로. */
export function piece(name, extra = {}, cls = '') {
  const [w, h] = size(name);
  return el(`i.u${cls ? '.' + cls : ''}`, { style: { width: `${w}px`, height: `${h}px`, ...bg(name), ...extra } });
}

/** 네 모서리와 네 변. 변은 길게 그려 둔 띠를 상자 크기만큼 잘라 쓴다 (늘리지 않아 픽셀이 그대로다). */
export function frame(kind) {
  const [C] = size(`${kind}-tl`);
  const [, t] = size(`${kind}-t`);
  const edge = (name, style) => el('i.u.fr', { style: { ...bg(name), ...style } });
  return [
    edge(`${kind}-t`, { left: `${C}px`, right: `${C}px`, top: 0, height: `${t}px` }),
    edge(`${kind}-b`, { left: `${C}px`, right: `${C}px`, bottom: 0, height: `${t}px` }),
    edge(`${kind}-l`, { top: `${C}px`, bottom: `${C}px`, left: 0, width: `${t}px` }),
    edge(`${kind}-r`, { top: `${C}px`, bottom: `${C}px`, right: 0, width: `${t}px` }),
    edge(`${kind}-tl`, { left: 0, top: 0, width: `${C}px`, height: `${C}px` }),
    edge(`${kind}-tr`, { right: 0, top: 0, width: `${C}px`, height: `${C}px` }),
    edge(`${kind}-bl`, { left: 0, bottom: 0, width: `${C}px`, height: `${C}px` }),
    edge(`${kind}-br`, { right: 0, bottom: 0, width: `${C}px`, height: `${C}px` }),
  ];
}
export const frameT = (kind) => size(`${kind}-t`)[1];

/** 가로 막대: 왼쪽 끝, 잘라 쓰는 가운데, 오른쪽 끝. */
export function bar(kind, cls = '') {
  const [C, Hh] = size(`${kind}-l`);
  const part = (name, style) => el(`i.u.fr${cls ? '.' + cls : ''}`, { style: { ...bg(name), top: 0, height: `${Hh}px`, ...style } });
  return [part(`${kind}-m`, { left: `${C}px`, right: `${C}px` }), part(`${kind}-l`, { left: 0, width: `${C}px` }), part(`${kind}-r`, { right: 0, width: `${C}px` })];
}

/** 쇠 단추 (금빛 경보 단추는 face 'or'). 마우스를 올리면 밝아지고, 누르면 눌린다. */
export function button(content, onClick, { face = '', tip = '', cls = '', h = 28, label = '' } = {}) {
  const f = face ? `btn-${face}-` : 'btn-';
  const b = el(`button.wbtn${cls ? '.' + cls : ''}`, {
    type: 'button',
    'data-tip': tip || null,
    'aria-label': label || tip || null,
    style: { height: `${h}px` },
    onclick: (e) => {
      e.stopPropagation();
      onClick(e);
    },
  });
  // 눌린 면 위에 밝은 면: 올리면 둘 다 보이고(밝은 면), 누르면 밝은 면만 사라진다(눌린 면)
  b.append(el('span.face.n', null, ...bar(`${f}n`)), el('span.face.p', null, ...bar(`${f}p`)), el('span.face.h', null, ...bar(`${f}h`)));
  b.append(el('span.wbtn-in', null, ...(Array.isArray(content) ? content : [content])));
  return b;
}

/** 쇠 네모 단추 (칸 머리). 안의 그림은 아틀라스 조각이나 앱의 선 아이콘. */
export function iconButton(inner, onClick, tip) {
  const b = el('button.ibtn', {
    type: 'button',
    'data-tip': tip,
    'aria-label': tip,
    onclick: (e) => {
      e.stopPropagation();
      onClick(e);
    },
  });
  b.append(piece('bouton-n', {}, 'face n'), piece('bouton-p', {}, 'face p'), piece('bouton-h', {}, 'face h'), el('span.ibtn-in', null, inner));
  return b;
}

/** 글자. */
export const txt = (s, cls = '') => el(`span.t${cls ? '.' + cls : ''}`, null, String(s ?? ''));

/** 상태 보석 (일함 에메랄드, 도움 루비, 끝냄 토파즈, 쉼 월장석). 도움은 깜박이고 끝냄은 빛난다. */
export function gem(st, small = false) {
  const s = small ? 15 : 18;
  if (!['working', 'blocked', 'done', 'idle'].includes(st)) return el('i.gem-none', { style: { width: `${s}px`, height: `${s}px` } });
  return piece(`gemme-${st}${small ? '-s' : ''}`, {}, `gem st-${st}`);
}

/** 퀘스트 표: 깜박이는 노란 "!" (도움) 또는 빛나는 금빛 "?" (끝냄). */
export function mark(st) {
  if (st === 'blocked') return piece('marque-quete', {}, 'mark st-blocked');
  if (st === 'done') return piece('marque-rendu', {}, 'mark st-done');
  return null;
}

const CLOTH = ['#7a1f2b', '#2f4a7a', '#2f6b4a', '#6b3a8a', '#8a5a1f', '#1f6b6b', '#8a2f5a', '#4a5a2f'];
const CHARGES = ['etoile', 'lune', 'tour', 'cle', 'chene', 'coupe', 'epee', 'soleil'];
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX'];
export const roman = (n) => ROMAN[n - 1] ?? String(n);

/** 프로젝트가 구역이 될 때: 깃발 색, 문장, 번호. */
export function district(project, index) {
  const h = hash(`project:${project.id}`);
  return { cloth: h % CLOTH.length, charge: CHARGES[(h >>> 4) % CHARGES.length], num: roman(index + 1), name: project.name };
}
/** 구역의 깃발 (26 × 40). */
export const banner = (d) => piece(`banniere-${d.cloth}-${d.charge}`, {}, 'banner');

/** 영웅의 초상: 22 (목록) · 26 (칸 머리) · 카드 (66 × 98). */
export const portrait = (hero, kind = 'p22') => piece(`p/${hero.race}-${hero.cls}-${kind}`, {}, 'portrait');

// ───────── 말풍선 (툴팁) ─────────
// 앱의 말풍선은 mod의 그림자 DOM 안을 보지 못한다. data-tip을 가진 것에 마우스를 올리면 mod가 직접 띄운다.

export function tooltips(root) {
  const tip = el('div.tip', { role: 'tooltip' });
  root.append(tip);
  let anchor = null;
  const hide = () => {
    anchor = null;
    tip.classList.remove('on');
  };
  // 나타나기를 조금 늦추는 것은 CSS가 한다 (.tip.on의 transition-delay). 타이머가 필요 없다.
  const place = (x, y) => {
    const r = tip.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let left = x + 14;
    let top = y + 18;
    if (left + r.width > vw - 6) left = Math.max(6, x - r.width - 10);
    if (top + r.height > vh - 6) top = Math.max(6, y - r.height - 12);
    tip.style.left = `${Math.round(left)}px`;
    tip.style.top = `${Math.round(top)}px`;
  };
  root.addEventListener('pointermove', (e) => {
    const t = e.target && e.target.closest ? e.target.closest('[data-tip]') : null;
    const text = t ? t.getAttribute('data-tip') : '';
    if (!t || !text) return hide();
    if (t !== anchor) {
      anchor = t;
      tip.classList.remove('on');
      tip.textContent = text;
      place(e.clientX, e.clientY);
      // 한 번 그린 뒤에 켜야 늦춤이 먹는다
      void tip.offsetWidth;
      tip.classList.add('on');
    }
  });
  root.addEventListener('pointerleave', hide);
  root.addEventListener('pointerdown', hide);
  return {
    hide,
    refresh: () => {
      if (anchor && anchor.isConnected) tip.textContent = anchor.getAttribute('data-tip') || '';
      else if (anchor) hide();
    },
  };
}

// ───────── 글꼴과 그림 미리 받기 ─────────

const FONTS = [
  ['Cinzel Decorative', 'CinzelDecorative-Bold', '700'],
  ['Cinzel', 'Cinzel-Bold', '700'],
  ['Alegreya Sans', 'AlegreyaSans-Medium', '500'],
  ['Alegreya Sans', 'AlegreyaSans-Bold', '700'],
  ['Alegreya Sans', 'AlegreyaSans-ExtraBold', '800'],
];
let fontsAdded = false;
/** 레이아웃의 style.css가 문서에 글꼴을 내놓지만, 다른 레이아웃에서도 mod가 제 글꼴을 쓰도록 한 번 더 더한다. */
export function addFonts(url) {
  if (fontsAdded || typeof FontFace !== 'function' || !document.fonts) return;
  fontsAdded = true;
  for (const [family, file, weight] of FONTS) {
    try {
      const face = new FontFace(family, `url("${url(`fonts/${file}.woff2`)}") format("woff2")`, { weight, style: 'normal', display: 'swap' });
      document.fonts.add(face);
      face.load().catch(() => {});
    } catch (_) {
      // 글꼴이 없으면 테마의 글꼴로 그린다
    }
  }
}

// 그림을 미리 받아 둔다. 받는 중인 그림을 쓰던 요소가 사라지면 WebKit이 받기를 멈추고 그 그림이 깨질 수 있다.
const kept = new Map();
export function preload(src, after) {
  if (kept.has(src)) return kept.get(src);
  const im = new Image();
  im.decoding = 'async';
  const ready = new Promise((resolve) => {
    let tries = 0;
    im.onload = () => resolve(true);
    im.onerror = () => {
      // 한 번 더 받아 본다 (앱이 막 켜질 때 파일 주소가 늦게 준비될 수 있다)
      if (tries++ < 1) after(400, () => (im.src = `${src}${src.includes('?') ? '&' : '?'}r=1`));
      else resolve(false);
    };
  });
  im.src = src;
  kept.set(src, ready);
  return ready;
}

// ───────── 영웅 ─────────

export function hash(s) {
  let h = 2166136261;
  for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  h ^= h >>> 16;
  h = Math.imul(h, 0x7feb352d);
  h ^= h >>> 15;
  h = Math.imul(h, 0x846ca68b);
  h ^= h >>> 16;
  return h >>> 0;
}

/** 엔진이 정하는 직업: Claude 마법사, Codex 기술자, Antigravity(Gemini) 사제, OpenCode 순찰자, pi 도적, 그 밖은 전사. */
export function classOf(engine) {
  const k = String(engine || '').toLowerCase();
  if (k.startsWith('claude')) return 'mage';
  if (k === 'codex') return 'artificer';
  if (k === 'agy' || k.includes('gemini') || k.includes('antigravity')) return 'priest';
  if (k.includes('opencode')) return 'ranger';
  if (k === 'pi') return 'rogue';
  return 'warrior';
}

/** 번호에서 정해지는 영웅: 종족과 이름. 이름이 겹치면 taken을 보고 다음 이름을 쓴다. */
export function heroOf(key, cls, taken = null) {
  const h = hash(key);
  const race = RACES[h % RACES.length];
  const list = NAMES[race];
  let i = (h >>> 5) % list.length;
  if (taken) for (let n = 0; n < list.length && taken.has(list[i]); n++) i = (i + 1) % list.length;
  if (taken) taken.add(list[i]);
  return { race, cls, name: list[i], sheet: `${race}-${cls}` };
}

export const heroDesc = (lang, hero) => tr(lang, 'hero', { race: raw(lang, 'race')[hero.race], cls: raw(lang, 'cls')[hero.cls] });
export const heroTitle = (lang, hero) => tr(lang, 'heroTitle', { name: hero.name, desc: heroDesc(lang, hero) });

/** 상태 순서: 사람이 볼 것부터. */
export const RANK = { blocked: 0, done: 1, working: 2, idle: 3, guard: 4 };

// ───────── 때 ─────────

const HOURS = [0, 5, 8, 12, 14, 18, 21];
export function hourName(lang, d) {
  const h = d.getHours();
  let n = 0;
  HOURS.forEach((from, i) => {
    if (h >= from) n = i;
  });
  return raw(lang, 'hours')[n];
}

/** 하늘: aube(새벽) · jour(낮) · crepuscule(해질녘) · nuit(밤). night = 밤 그림을 얼마나 덮는지. */
export function sky(d) {
  const h = d.getHours() + d.getMinutes() / 60;
  if (h >= 5 && h < 8) return { phase: 'aube', night: 0.55 };
  if (h >= 8 && h < 18) return { phase: 'jour', night: 0 };
  if (h >= 18 && h < 21) return { phase: 'crepuscule', night: 0.55 };
  return { phase: 'nuit', night: 1 };
}

export const hhmm = (d) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

/** "4d 12h" · "3h 05" · "12 min" (언어마다). */
export function until(lang, ms) {
  const d = ms - Date.now();
  if (!ms || d <= 0) return '';
  const m = Math.floor(d / 60e3);
  const h = Math.floor(m / 60);
  if (h >= 48) return tr(lang, 'dh', { d: Math.floor(h / 24), h: h % 24 });
  if (h >= 1) return tr(lang, 'hm', { h, m: m % 60, mm: String(m % 60).padStart(2, '0') });
  return tr(lang, 'mins', { m: Math.max(1, m) });
}

export const clip = (s, n) => {
  s = String(s ?? '');
  return s.length > n ? `${s.slice(0, Math.max(1, n - 1))}…` : s;
};

/** 시스템이 동작 줄이기를 바라는지. */
export const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** 명령을 돌리고, 실패하면 알린다. */
export function run(hub, command, args) {
  try {
    return Promise.resolve(hub.run(command, args)).catch((e) => hub.ui.toast(String(e && e.message ? e.message : e), { type: 'error' }));
  } catch (e) {
    hub.ui.toast(String(e && e.message ? e.message : e), { type: 'error' });
    return Promise.resolve(null);
  }
}
