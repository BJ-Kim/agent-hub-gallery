// 지휘 칸: 조각한 참나무 틀 안에 "Map of Valbrume"(작은 지도, 누르거나 끌면 마을의 시야가 그리로 간다),
// 움직임 켜고 끄기, "Selected unit"(사람이 보고 있는 영웅의 전신 초상, 이름, 직업, 상태, 퀘스트, 가기·다음 단추).
// 보통은 마을 칸의 왼쪽에 붙고, 몰입 모드에서는 게시판 아래의 제 칸(role: commande)에 선다.
import { el, piece, frame, frameT, bar, button, txt, gem, mark, heroDesc, P, TONE, VILLAGE, reducedMotion, clip } from './kit.js';
import { tr, raw } from './i18n.js';
import { realm } from './realm.js';
import { WORLD } from './places.js';

/** 작은 지도는 칸 너비에서 이만큼 좁다 (참나무 틀 14 × 2 + 쇠 틀 5 × 2). */
export const MINI_INSET = 38;
const DOT = { blocked: P.blocked, done: P.gold, working: '#7dff6a', idle: '#cfc8da', guard: '#9aa4b1' };

export function heading(text) {
  return el('div.heading', null, ...bar('bandeau'), el('div.heading-in', null, el('span.ttl', null, text)));
}

export class Panel {
  /** goto(x): 작은 지도의 세계 x를 마을이 보게 한다. */
  constructor(hub, goto) {
    this.hub = hub;
    this.goto = goto;
    this.width = 262;
    this.sig = {};
    const T = frameT('cadre');
    this.mapHead = el('div');
    this.mini = el('div.mini', { 'data-no-drag': '' });
    this.dots = el('div.mini-dots');
    this.rect = el('div.mini-view');
    this.mini.append(el('div.mini-img'), this.dots, this.rect);
    this.miniWrap = el('div.mini-wrap', null, this.mini, ...frame('fin'));
    this.toggleBox = el('div.toggle-box');
    this.selHead = el('div');
    this.card = el('div.card-box');
    this.el = el(
      'div.panel',
      null,
      el('div.leather'),
      el('div.panel-in', { style: { left: `${T}px`, right: `${T}px`, top: `${T}px`, bottom: `${T}px` } }, this.mapHead, this.miniWrap, this.toggleBox, this.selHead, this.card),
      ...frame('cadre'),
    );

    // 작은 지도: 누르거나 끌면 그 자리를 본다
    let down = false;
    const pick = (e) => {
      const r = this.mini.getBoundingClientRect();
      if (r.width <= 0) return;
      this.goto(((e.clientX - r.left) / r.width) * WORLD.w);
    };
    this.mini.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      down = true;
      try {
        this.mini.setPointerCapture(e.pointerId);
      } catch (_) {
        // 붙잡지 못해도 누른 자리로는 간다
      }
      pick(e);
    });
    this.mini.addEventListener('pointermove', (e) => down && pick(e));
    const up = () => (down = false);
    this.mini.addEventListener('pointerup', up);
    this.mini.addEventListener('pointercancel', up);
  }

  /** width: 칸 너비 · view: { cam, vw, dots: [[x, y, st]] } · sel: 고른 영웅(rec) 또는 null. */
  update(width, view, sel) {
    const lang = this.hub.lang();
    this.width = width;
    const mw = Math.max(80, width - MINI_INSET);
    const mh = Math.round((WORLD.h * mw) / WORLD.w);
    const k = mw / WORLD.w;

    const head = `${lang}|${width}`;
    if (this.sig.head !== head) {
      this.sig.head = head;
      this.mapHead.replaceChildren(heading(tr(lang, 'map', { v: VILLAGE })));
      this.selHead.replaceChildren(heading(raw(lang, 'selected')));
      this.mini.style.width = `${mw}px`;
      this.mini.style.height = `${mh}px`;
      this.mini.setAttribute('data-tip', raw(lang, 'mapTip'));
    }

    const dots = JSON.stringify([mw, view.dots]);
    if (this.sig.dots !== dots) {
      this.sig.dots = dots;
      this.dots.replaceChildren(
        ...view.dots.map(([x, y, st]) =>
          el(`i.dot${st === 'blocked' ? '.flash' : ''}`, {
            style: { left: `${Math.round(x * k - 2)}px`, top: `${Math.round(Math.min(WORLD.h, Math.max(0, y)) * k - 3)}px`, background: DOT[st] || '#ffffff' },
          }),
        ),
      );
    }
    this.rect.style.left = `${Math.round(view.cam * k)}px`;
    this.rect.style.width = `${Math.max(4, Math.round(view.vw * k))}px`;

    const on = realm.anim;
    const reduced = reducedMotion();
    const tog = `${lang}|${on}|${reduced}`;
    if (this.sig.tog !== tog) {
      this.sig.tog = tog;
      const live = on && !reduced;
      this.toggleBox.replaceChildren(
        button(
          [gem(live ? 'working' : 'idle', true), txt(raw(lang, 'animations'), 'b15'), txt(raw(lang, live ? 'on' : 'off'), live ? 'b15.c-ok' : 'b15.c-muted')],
          () => realm.setAnim(this.hub, !on),
          { tip: reduced ? `${raw(lang, 'reduced')}\n${raw(lang, on ? 'animOnTip' : 'animOffTip')}` : raw(lang, on ? 'animOnTip' : 'animOffTip'), cls: 'wide' },
        ),
      );
    }

    const card = sel ? JSON.stringify([lang, sel.key, sel.state, sel.hero, sel.prog, sel.quest]) : `${lang}|none`;
    if (this.sig.card !== card) {
      this.sig.card = card;
      this.card.replaceChildren(this.cardOf(lang, sel));
    }
  }

  cardOf(lang, sel) {
    if (!sel) return el('div.card-empty', null, txt(raw(lang, 'noUnit'), 'b16.c-muted'), txt(raw(lang, 'clickHero'), 'b14.c-dim'));
    const h = sel.hero;
    const st = sel.state;
    const word = raw(lang, 'word')[st] || '';
    return el(
      'div.card',
      null,
      piece(`p/${h.race}-${h.cls}-carte`, {}, 'carte'),
      el(
        'div.card-txt',
        null,
        el('div.card-name', null, h.name),
        txt(heroDesc(lang, h), 'b15.ell'),
        txt(sel.prog, 'b14.c-muted.ell'),
        el('div.card-st', null, mark(st) || gem(st, true), el('span.t.b15', { style: { color: TONE[st] || P.idle } }, word)),
        sel.quest ? el('div.well.card-q', null, txt(tr(lang, 'questTab', { q: clip(sel.quest, 40) }), 'b14.c-parch.ell')) : null,
        el(
          'div.card-btns',
          null,
          button(txt(raw(lang, 'go'), 'b15'), () => realm.goTo(this.hub, sel), { tip: raw(lang, 'goTip') }),
          button([txt(raw(lang, 'next'), 'b15'), piece('ic-suivant')], () => realm.next(this.hub), { tip: raw(lang, 'nextTip') }),
        ),
      ),
    );
  }
}

/** 지휘 칸이 제 칸에 설 때 (몰입 모드). 마을은 다른 칸이라서 시야는 realm을 거쳐 주고받는다. */
export class Command {
  mount(root, hub) {
    this.hub = hub;
    this.panel = new Panel(hub, (x) => realm.goto(x));
    this.box = el('div.command-box', null, this.panel.el);
    root.append(this.box);
    this.w = 262;
    this.ro = new ResizeObserver((list) => {
      const w = Math.round(list[0].contentRect.width);
      if (w > 0 && Math.abs(w - this.w) > 1) {
        this.w = w;
        this.draw();
      }
    });
    this.ro.observe(this.box);
    this.off = realm.on((what) => what !== 'usage' && this.draw());
    this.draw();
  }

  draw() {
    const v = realm.view || { cam: 0, vw: 1200, dots: [] };
    this.panel.update(this.w, v, realm.selected());
  }

  unmount() {
    if (this.ro) this.ro.disconnect();
    if (this.off) this.off();
  }
}
