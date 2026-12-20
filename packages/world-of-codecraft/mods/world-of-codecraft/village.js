// 마을 발브륌(Valbrume): 위에서 내려다본 픽셀 그림 마을. 아래 띠에서는 왼쪽에 지휘 칸이 붙고,
// 몰입 모드(role place + immersion)에서는 큰 칸을 채우고 마을 둘레의 땅까지 보인다.
//
// 땅·건물·소품·그림자·밤의 불빛은 미리 구운 큰 그림(낮과 밤)이고, 살아 있는 것은 영웅, 그들의 표시,
// 앞 조각(건물 앞을 지나는 영웅을 가리는 부분), 불빛, 연기, 마을 사람과 짐승뿐이다.
//
// 에이전트는 엔진이 정하는 직업의 영웅이다. 일함 = 제 직업의 건물에서 일한다 (한 구간마다 장면 하나:
// 일, 짐승과 싸움, 허수아비 훈련, 숲 가장자리 정찰) · 쉼 = 모닥불 곁에서 쉰다 · 도움 = 깜박이는 "!",
// 붉은 고리, 말풍선 · 끝냄 = 사람이 그 터미널을 볼 때까지 금빛 "?"와 빛. 자리가 바뀌면 길을 따라 걸어간다.
// 프레임은 CSS 애니메이션(steps)이고, 걷기는 CSS transition이다. 칸이 안 보이면 멈춘다.
import { ART } from './art-data.js';
import { realm } from './realm.js';
import { el, piece, hash, sky, hhmm, until, heroTitle, P, TONE, VILLAGE, preload } from './kit.js';
import { tr, raw, plural } from './i18n.js';
import * as L from './places.js';
import { Panel } from './panel.js';

const PANEL = 262;
const BLOWS = 5; // 짐승 하나를 쓰러뜨리는 일격 수
const BLOW = 2500; // 일격 하나의 길이 (ms)
const GLIDE = 650;
const SUMMON = { tour: 'mage', atelier: 'artificer', temple: 'priest', grange: 'ranger' };

// ───────── 길 ─────────

const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const ROAD_S = L.ROAD.reduce((acc, p, i) => (acc.push(i ? acc[i - 1] + dist(L.ROAD[i - 1], p) : 0), acc), []);

/** 길에서 p에 가장 가까운 점: { p, s (길 따라 거리), i (마디) }. */
function onRoad(p) {
  let best = null;
  for (let i = 0; i < L.ROAD.length - 1; i++) {
    const a = L.ROAD[i];
    const b = L.ROAD[i + 1];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const L2 = dx * dx + dy * dy;
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2));
    const q = [a[0] + t * dx, a[1] + t * dy];
    const d = dist(p, q);
    if (!best || d < best.d) best = { d, p: q, s: ROAD_S[i] + t * Math.sqrt(L2), i };
  }
  return best;
}

/** a에서 b까지 지나는 점: 가까우면 곧장, 멀면 길로 올라가 길을 따라 걷고 내려온다. */
function route(a, b) {
  if (dist(a, b) < 170) return [a, b];
  const ra = onRoad(a);
  const rb = onRoad(b);
  const pts = [a, ra.p];
  if (ra.s < rb.s) for (let i = ra.i + 1; i <= rb.i; i++) pts.push(L.ROAD[i]);
  else for (let i = ra.i; i > rb.i; i--) pts.push(L.ROAD[i]);
  pts.push(rb.p, b);
  return pts.filter((p, i) => i === 0 || dist(p, pts[i - 1]) > 2);
}

/** 걸음의 방향: 보는 사람 쪽이면 walk_dl(뒤집으면 walk_dr), 멀어지면 walk_ur(walk_ul). */
const walkRow = (dx, dy) => (dy > 0 || (dy === 0 && dx < 0) ? (dx <= 0 ? 'walk_dl' : 'walk_dr') : dx >= 0 ? 'walk_ur' : 'walk_ul');

/** 영웅 시트의 한 줄. 뒤집은 걸음은 원래 줄을 거울에 비춰 쓴다. */
function heroRow(sheet, name) {
  const S = ART.heroes[sheet];
  if (!S) return null;
  if (name === 'walk_dr' || name === 'walk_ul') {
    const r = S[name === 'walk_dr' ? 'walk_dl' : 'walk_ur'];
    return { y: r[0], w: r[1], h: r[2], ax: S[name], ay: r[4], n: r[5], fps: r[6], flip: true, W: S.W, H: S.H };
  }
  const r = S[name] || S.stand;
  return { y: r[0], w: r[1], h: r[2], ax: r[3], ay: r[4], n: r[5], fps: r[6], flip: false, W: S.W, H: S.H };
}

const px = (n) => `${Math.round(n)}px`;
const move = (x, y) => `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;

export class Village {
  mount(root, hub) {
    this.hub = hub;
    this.imm = Boolean(hub.mod.props && hub.mod.props.immersion);
    this.url = (p) => hub.mod.url(p);
    this.units = new Map();
    this.extras = new Map(); // 짐승 · 허수아비 · 마을 사람 · 짐승들 (열쇠 -> { el, sig })
    this.walkers = new Map();
    this.camX = null;
    this.camY = null;
    this.manual = false;
    this.lastSel = null;
    this.w = 0;
    this.h = 0;
    this.shown = false;
    this.sig = {};
    this.seenGoto = realm.target ? realm.target.at : 0;

    for (const p of ['art/ui.webp', 'art/world/jour.webp', 'art/world/nuit.webp', 'art/world/fronts-jour.webp', 'art/world/fronts-nuit.webp', 'art/world/minimap.webp']) preload(this.url(p), hub.after);

    this.view = el('div.view');
    this.world = el('div.world', { style: { width: px(L.WORLD.w), height: px(L.WORLD.h) } });
    this.bands = el('div.layer');
    this.ground = el('div.layer', null, this.img('art/world/jour.webp', 0, 0, L.WORLD.w, L.WORLD.h), (this.groundN = this.img('art/world/nuit.webp', 0, 0, L.WORLD.w, L.WORLD.h)));
    this.glowL = el('div.layer.glows');
    this.hitL = el('div.layer');
    this.stage = el('div.layer.stage');
    this.smokeL = el('div.layer.smoke');
    this.world.append(this.bands, this.ground, this.glowL, this.hitL, this.stage, this.smokeL);
    this.chron = el('div.chron');
    this.view.append(this.world, this.chron);
    this.box = el(`div.village${this.imm ? '.imm' : ''}`);
    if (!this.imm) {
      this.panel = new Panel(hub, (x) => this.look(x, null, true));
      this.box.append(this.panel.el);
    }
    this.box.append(this.view);
    root.append(this.box);

    this.buildFronts();
    this.buildGlows();
    this.buildSmoke();
    this.buildHits();
    this.input();

    this.ro = new ResizeObserver((list) => {
      const r = list[0].contentRect;
      this.resize(Math.round(r.width), Math.round(r.height));
    });
    this.ro.observe(this.view);

    this.off = realm.on((what) => {
      if (what === 'goto') return this.onGoto();
      if (what === 'view') return;
      this.render();
    });
    hub.on('visible', () => this.render());
    hub.every(1000, () => {
      if (!this.shown || !hub.visible()) return;
      realm.sync(hub);
      this.render();
    });
    this.render();
  }

  unmount() {
    this.dead = true;
    if (this.ro) this.ro.disconnect();
    if (this.off) this.off();
    for (const u of this.units.values()) if (u.cancel) u.cancel();
    realm.village(this, null);
  }

  img(src, x, y, w, h, cls = '') {
    return el(`div.img${cls ? '.' + cls : ''}`, {
      style: { left: px(x), top: px(y), width: px(w), height: px(h), backgroundImage: `url("${this.url(src)}")`, backgroundSize: `${w}px ${h}px` },
    });
  }

  // ───────── 크기와 시야 ─────────

  resize(w, h) {
    const shown = w > 0 && h > 0;
    const changed = shown !== this.shown || w !== this.w || h !== this.h;
    this.w = w;
    this.h = h;
    this.shown = shown;
    this.box.classList.toggle('paused', !shown);
    realm.village(this, { shown, imm: this.imm });
    if (!changed || !shown) return;
    this.sig.bands = null;
    this.render();
    this.camera(0);
  }

  /** 마을 그림이 보이는 너비 (아래 띠에서는 지휘 칸을 뺀다). */
  vw() {
    return Math.max(200, this.w);
  }

  camLeft() {
    const max = Math.max(0, L.WORLD.w - this.vw());
    const c = this.camX == null ? L.WORLD.w / 2 - this.vw() / 2 : this.camX;
    return Math.max(0, Math.min(max, c));
  }

  /** 세계의 y 가운데 칸 맨 위에 오는 곳. 몰입 모드에서는 마을 둘레의 땅 안에서 움직인다. */
  camTop() {
    const h = this.h || L.WORLD.h;
    if (!this.imm) return (L.WORLD.h - h) / 2;
    const top = -L.EXT.nord;
    const bottom = L.WORLD.h + L.EXT.sud;
    if (h >= bottom - top) return (top + bottom - h) / 2;
    const c = this.camY == null ? L.WORLD.h / 2 - 40 - h / 2 : this.camY;
    return Math.max(top, Math.min(bottom - h, c));
  }

  /** 시야를 옮긴다. ms = 0이면 곧장, 아니면 미끄러지듯이. */
  camera(ms = GLIDE, ease = 'ease-in-out') {
    if (!this.shown) return;
    if (this.camX != null) this.camX = this.camLeft();
    if (this.imm && this.camY != null) this.camY = this.camTop();
    const x = this.camLeft();
    const y = this.camTop();
    this.world.style.transition = ms > 0 && realm.live() ? `transform ${Math.round(ms)}ms ${ease}` : 'none';
    this.world.style.transform = move(-x, -y);
    this.publish();
  }

  look(x, y = null, manual = false) {
    this.camX = x - this.vw() / 2;
    if (y != null && this.imm) this.camY = y - (this.h || L.WORLD.h) / 2;
    this.manual = manual;
    this.camera();
  }

  onGoto() {
    const t = realm.target;
    if (!t || t.at === this.seenGoto) return;
    this.seenGoto = t.at;
    if (this.shown && this.imm) this.look(t.x, t.y, true);
  }

  /** 작은 지도가 쓸 것: 시야와 영웅의 점. */
  publish() {
    const dots = [...this.units.values()].map((u) => [Math.round(u.goal[0] / 8) * 8, Math.round(u.goal[1] / 8) * 8, u.rec.state]);
    const v = { cam: Math.round(this.camLeft()), vw: Math.round(this.vw()), dots };
    if (this.imm) realm.setView(v);
    else if (this.panel) this.panel.update(PANEL, v, realm.selected());
  }

  input() {
    const v = this.view;
    let drag = null;
    v.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || (e.target.closest && e.target.closest('[data-click]'))) return;
      drag = { x0: e.clientX, y0: e.clientY, cam0: this.camLeft(), camY0: this.camTop(), moved: false, id: e.pointerId };
    });
    v.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x0;
      const dy = e.clientY - drag.y0;
      if (!drag.moved && Math.hypot(dx, dy) < 4) return;
      if (!drag.moved) {
        drag.moved = true;
        v.classList.add('dragging');
        try {
          v.setPointerCapture(e.pointerId);
        } catch (_) {
          // 붙잡지 못해도 칸 안에서는 끌린다
        }
      }
      this.camX = drag.cam0 - dx;
      if (this.imm) this.camY = drag.camY0 - dy;
      this.manual = true;
      this.camera(0);
    });
    const end = () => {
      if (drag && drag.moved) v.classList.remove('dragging');
      drag = null;
    };
    v.addEventListener('pointerup', end);
    v.addEventListener('pointercancel', end);
    v.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        if (this.imm) {
          this.camX = this.camLeft() + e.deltaX;
          this.camY = this.camTop() + e.deltaY;
        } else this.camX = this.camLeft() + (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY);
        this.manual = true;
        this.camera(0);
      },
      { passive: false },
    );
  }

  // ───────── 한 번만 만드는 것 ─────────

  buildFronts() {
    const F = ART.fronts;
    this.fronts = [];
    for (const f of ART.frontList) {
      const a = F.at[f.key];
      if (!a) continue;
      const piece2 = (src) =>
        el('i.front-img', { style: { backgroundImage: `url("${this.url(src)}")`, backgroundSize: `${F.W}px ${F.H}px`, backgroundPosition: `${-a[0]}px ${-a[1]}px` } });
      const night = piece2('art/world/fronts-nuit.webp');
      const box = el('div.front', { style: { left: px(f.x), top: px(f.y), width: px(f.w), height: px(f.h), zIndex: String(f.z) } }, piece2('art/world/fronts-jour.webp'), night);
      this.fronts.push(night);
      this.stage.append(box);
    }
  }

  buildGlows() {
    for (const g of L.GLOWS) {
      const s = g.size;
      this.glowL.append(
        el(
          'div.glow-at',
          { style: { left: px(g.at[0] - s / 2), top: px(g.at[1] - s / 2), width: px(s), height: px(s) } },
          el('i.glow', { style: { background: `radial-gradient(circle, ${g.color}66 0%, ${g.color}2a 42%, transparent 70%)`, animationDuration: `${g.period}ms` } }),
        ),
      );
    }
  }

  buildSmoke() {
    L.SMOKE.forEach(([sx, sy], n) => {
      for (let k = 0; k < 3; k++) {
        const p = 2800 + k * 520 + n * 130;
        const s = 7 + k * 2;
        this.smokeL.append(
          el('i.puff', {
            style: {
              left: px(sx - 4),
              top: px(sy - 8),
              width: px(s),
              height: px(s),
              background: k === 1 ? 'rgba(185,180,191,0.73)' : 'rgba(216,212,220,0.73)',
              animationDuration: `${p}ms`,
              animationDelay: `${-((k * 937 + n * 401) % p)}ms`,
              '--dx': px(10 + k * 6),
              '--dy': px(-44 - k * 10),
            },
          }),
        );
      }
    });
  }

  buildHits() {
    this.hits = {};
    for (const [k, b] of Object.entries(L.BUILDINGS)) {
      const box = el('div.bld', {
        style: { left: px(b[0]), top: px(b[1]), width: px(b[2]), height: px(b[3]) },
        ondblclick: (e) => {
          e.stopPropagation();
          if (k === 'caserne') this.hub.run('tab.new').catch((err) => this.hub.ui.toast(String(err), { type: 'error' }));
          else if (SUMMON[k]) {
            const r = realm.ordered().find((x) => x.kind === 'agent' && x.hero.cls === SUMMON[k]);
            if (r) realm.goTo(this.hub, r);
          }
        },
      });
      this.hits[k] = box;
      this.hitL.append(box);
    }
  }

  // ───────── 그리기 ─────────

  render() {
    if (this.dead || !this.shown) return;
    const hub = this.hub;
    const lang = hub.lang();
    const now = Date.now();
    const d = new Date(now);
    const sk = sky(d);
    const nightK = sk.night;
    const nightHeroes = sk.phase === 'nuit';
    const live = realm.live();
    this.box.classList.toggle('still', !live);
    this.box.classList.toggle('paused', !hub.visible());

    // 땅 (몰입 모드이거나 칸이 마을보다 높으면 둘레의 땅도)
    const bandsOn = this.imm || this.h > L.WORLD.h;
    const bands = `${bandsOn}|${nightK}`;
    if (this.sig.bands !== bands) {
      this.sig.bands = bands;
      this.bands.replaceChildren();
      if (bandsOn) {
        this.bands.append(this.img('art/world/nord-jour.webp', 0, -L.EXT.nord, L.WORLD.w, L.EXT.nord), this.img('art/world/sud-jour.webp', 0, L.WORLD.h, L.WORLD.w, L.EXT.sud));
        if (nightK > 0) {
          const n1 = this.img('art/world/nord-nuit.webp', 0, -L.EXT.nord, L.WORLD.w, L.EXT.nord);
          const n2 = this.img('art/world/sud-nuit.webp', 0, L.WORLD.h, L.WORLD.w, L.EXT.sud);
          n1.style.opacity = n2.style.opacity = String(nightK);
          this.bands.append(n1, n2);
        }
      }
      this.groundN.style.opacity = String(nightK);
      this.groundN.hidden = nightK <= 0;
      for (const f of this.fronts) {
        f.style.opacity = String(nightK);
        f.hidden = nightK <= 0;
      }
      this.glowL.style.opacity = String(nightK);
      this.glowL.hidden = nightK <= 0;
    }

    this.renderUnits(lang, now, nightHeroes, live);
    this.renderExtras(lang, now, nightHeroes, live, sk.phase);
    this.renderHits(lang);
    this.renderChronicle(lang);

    // 사람이 다른 영웅을 보면 시야가 그리로 간다
    const sel = realm.selected();
    if (sel && sel.key !== this.lastSel) {
      this.lastSel = sel.key;
      const u = this.units.get(sel.key);
      if (u) this.look(u.goal[0], u.goal[1] - 60, false);
    } else if (!sel) this.lastSel = null;
    if (this.camX == null && !this.sig.cam) {
      this.sig.cam = true;
      this.camera(0);
    }
    this.publish();
  }

  /** 영웅들: 자리를 정하고, 걸음을 시작하고, 모습을 바꾼다. */
  renderUnits(lang, now, night, live) {
    const recs = realm.ordered();
    const want = recs.map((r) => {
      const sc = realm.scene(r, now);
      const bld = L.WORK[r.hero.cls] || 'caserne';
      const scout = sc && sc.scene === 'scout' && L.SCOUT[bld];
      const group = r.state === 'idle' ? 'rest' : scout ? `scout-${bld}` : bld;
      return { r, sc, group, spots: group === 'rest' ? L.REST : scout ? L.SCOUT[bld] : L.SPOTS[bld] };
    });
    // 같은 무리에 남는 영웅은 제자리를 지킨다 (자리를 섞지 않는다)
    const taken = new Set();
    const goals = new Map();
    for (const w of want) {
      const u = this.units.get(w.r.key);
      if (u && u.group === w.group && !taken.has(u.goal.join())) {
        taken.add(u.goal.join());
        goals.set(w.r.key, u.goal);
      }
    }
    for (const w of want) {
      if (goals.has(w.r.key)) continue;
      let g = w.spots.find((p) => !taken.has(p.join()));
      if (!g) {
        const k = taken.size;
        const base = w.spots[k % w.spots.length];
        g = [base[0] + 18 * (1 + Math.floor(k / w.spots.length)), base[1] + 6];
      }
      taken.add(g.join());
      goals.set(w.r.key, g);
    }

    const alive = new Set();
    const sel = realm.selected();
    for (const w of want) {
      const key = w.r.key;
      alive.add(key);
      const goal = goals.get(key);
      let u = this.units.get(key);
      if (!u) {
        u = { key, el: el('div.unit'), inner: null, x: goal[0], y: goal[1], goal, group: w.group, legs: [], leg: null, sig: '' };
        u.el.style.transform = move(goal[0], goal[1]);
        u.el.style.zIndex = String(Math.round(goal[1]) + 3);
        this.stage.append(u.el);
        this.units.set(key, u);
      }
      u.rec = w.r;
      u.sc = w.sc;
      u.group = w.group;
      if (u.goal.join() !== goal.join()) {
        if (live && this.shown) this.walk(u, goal, now, sel && sel.key === key);
        else this.place(u, goal);
      }
      u.selected = Boolean(sel && sel.key === key);
      this.paint(u, lang, night, live);
    }
    for (const [k, u] of this.units) {
      if (alive.has(k)) continue;
      if (u.cancel) u.cancel();
      u.el.remove();
      this.units.delete(k);
    }
  }

  place(u, goal) {
    if (u.cancel) u.cancel();
    u.cancel = null;
    u.legs = [];
    u.leg = null;
    u.goal = goal;
    u.x = goal[0];
    u.y = goal[1];
    u.el.style.transition = 'none';
    u.el.style.transform = move(u.x, u.y);
    u.el.style.zIndex = String(Math.round(u.y) + 3);
  }

  /** 지금 서 있는 곳 (걷는 중이면 그 마디 위의 점). */
  here(u, t) {
    const l = u.leg;
    if (!l) return [u.x, u.y];
    const k = Math.max(0, Math.min(1, (t - l.t0) / Math.max(1, l.t1 - l.t0)));
    return [l.a[0] + (l.b[0] - l.a[0]) * k, l.a[1] + (l.b[1] - l.a[1]) * k];
  }

  walk(u, goal, now, follow) {
    const from = this.here(u, now);
    const speed = (ART.heroes[u.rec.hero.sheet] || {}).speed || 42;
    const pts = route(from, goal);
    u.legs = [];
    let t0 = now;
    for (let i = 1; i < pts.length; i++) {
      const t1 = t0 + (dist(pts[i - 1], pts[i]) / speed) * 1000;
      u.legs.push({ a: pts[i - 1], b: pts[i], t0, t1 });
      t0 = t1;
    }
    u.goal = goal;
    // 고른 영웅이 걸으면 시야가 함께 간다 (사람이 시야를 옮기지 않았을 때)
    if (follow && !this.manual) {
      this.camX = goal[0] - this.vw() / 2;
      this.camera(Math.max(GLIDE, t0 - now), 'ease-in-out');
    }
    this.leg(u, 0);
  }

  leg(u, i) {
    if (u.cancel) u.cancel();
    u.cancel = null;
    const l = u.legs[i];
    if (!l || this.dead) {
      u.legs = [];
      u.leg = null;
      u.x = u.goal[0];
      u.y = u.goal[1];
      u.el.style.zIndex = String(Math.round(u.y) + 3);
      if (!this.dead) this.paint(u, this.hub.lang(), sky(new Date()).phase === 'nuit', realm.live());
      return;
    }
    u.leg = l;
    const left = Math.max(16, l.t1 - Date.now());
    u.el.style.transition = `transform ${Math.round(left)}ms linear`;
    u.el.style.transform = move(l.b[0], l.b[1]);
    u.el.style.zIndex = String(Math.round(Math.max(l.a[1], l.b[1])) + 3);
    this.paint(u, this.hub.lang(), sky(new Date()).phase === 'nuit', realm.live());
    u.cancel = this.hub.after(left, () => this.leg(u, i + 1));
  }

  /** 지금 보일 줄: 걸음, 일, 쉼, 서 있음. */
  rowOf(u) {
    if (u.leg) return walkRow(u.leg.b[0] - u.leg.a[0], u.leg.b[1] - u.leg.a[1]);
    const st = u.rec.state;
    if (st === 'working') return u.sc && u.sc.scene === 'scout' ? 'idle' : 'work';
    if (st === 'idle') return 'rest';
    return 'idle';
  }

  /** 영웅 하나의 모습. 바뀐 것이 있을 때만 다시 만든다. */
  paint(u, lang, night, live) {
    const r = u.rec;
    const row = this.rowOf(u);
    const walking = Boolean(u.leg);
    const scout = !walking && u.sc && u.sc.scene === 'scout';
    const sig = JSON.stringify([row, night, r.state, u.selected, live, scout, lang, r.hero.name, r.hero.sheet, r.quest, r.projectName, r.prog, r.name]);
    if (sig === u.sig) return;
    u.sig = sig;
    const R = heroRow(r.hero.sheet, row);
    if (!R) return;
    const st = r.state;
    const head = -R.ay;
    const sheet = this.url(`art/heroes/${r.hero.sheet}${night ? '-n' : ''}.webp`);
    preload(sheet, this.hub.after);
    const kids = [];

    if (u.selected) kids.push(piece('ring-selected', { left: '-30px', top: '-17px' }, 'ring'));
    if (!walking && st === 'blocked') kids.push(piece('ring-blocked', { left: '-30px', top: '-17px' }, 'ring flash'));
    if (!walking && st === 'done') kids.push(piece('ring-done', { left: '-30px', top: '-17px' }, 'ring breathe'));

    const anim = R.n > 1 ? `wocc-strip ${(R.n / Math.max(1, R.fps)).toFixed(3)}s steps(${R.n}) infinite` : 'none';
    const strip = el('i.strip', {
      style: {
        width: px(R.n * R.w),
        height: px(R.h),
        backgroundImage: `url("${sheet}")`,
        backgroundSize: `${R.W}px ${R.H}px`,
        backgroundPosition: `0 ${-R.y}px`,
        animation: anim,
        animationDelay: `${-(hash(u.key) % 997)}ms`,
      },
    });
    kids.push(el('div.spr', { style: { left: px(-R.ax), top: px(head), width: px(R.w), height: px(R.h), transform: R.flip ? 'scaleX(-1)' : '' } }, strip));

    const where = [r.projectName, r.quest].filter(Boolean).join(' › ');
    const word = raw(lang, 'word')[st] || '';
    kids.push(
      el('div.hit', {
        'data-click': '',
        'data-tip': tr(lang, 'unitTip', { hero: heroTitle(lang, r.hero), agent: r.name || '', prog: r.prog, where: where || '—', word }),
        style: { left: px(-R.ax), top: px(head), width: px(R.w), height: px(R.h) },
        onclick: (e) => {
          e.stopPropagation();
          realm.goTo(this.hub, r);
        },
      }),
    );

    if (!walking && st === 'blocked') {
      kids.push(piece('m-blocked', { left: '-12px', top: px(head - 42) }, 'mark-over bounce flash'));
      const lines = raw(lang, 'help');
      kids.push(el('div.say', { style: { left: '18px', top: px(head - 4) } }, ...lines.map((s, i) => el('span', { style: { animationDelay: `${-i * 900}ms` } }, s))));
    }
    if (!walking && st === 'done') {
      kids.push(piece('m-done', { left: '-14px', top: px(head - 42) }, 'mark-over float'));
      kids.push(el('i.spark', { style: { left: '-22px', top: px(head + 30), animationDuration: '1000ms' } }));
      kids.push(el('i.spark.s2', { style: { left: '20px', top: px(head + 40), animationDuration: '1300ms' } }));
    }
    if (!walking && st === 'idle') {
      kids.push(el('i.zz', { style: { left: '14px', top: px(head + 10), backgroundImage: `url("${this.url('art/z.svg')}")` } }));
    }
    if (u.selected) {
      kids.push(el('div.hp', { style: { left: '-15px', top: px(head - 9) } }, el('i', { style: { width: st === 'blocked' ? '8px' : '28px', background: st === 'blocked' ? '#e5685a' : '#7dff6a' } })));
    }
    if (scout && live) kids.push(...this.ravens(head, night));
    u.el.replaceChildren(...kids);
  }

  /** 정찰하는 영웅 위를 도는 까마귀 둘. */
  ravens(head, night) {
    const C = ART.creatures.corbeau;
    if (!C) return [];
    const out = [];
    for (let k = 0; k < 2; k++) {
      const per = 5200 + k * 1700;
      const cx0 = -40 + k * 30;
      const cy0 = head - 34 - k * 14;
      out.push(
        el(
          'div.orbit-x',
          { style: { left: px(cx0 - 30), top: px(cy0), animationDuration: `${per}ms`, '--ox': '90px' } },
          el('div.orbit-y', { style: { animationDuration: `${Math.round(per / 2.3)}ms` } }, this.wings('corbeau', 'vol0', 'vol2', night, 260 + k * 40, true)),
        ),
      );
    }
    return out;
  }

  /** 날갯짓: 두 자세를 번갈아 (가운데 기준). */
  wings(kind, a, b, night, period, center = false, flip = false) {
    return el(
      'div.alt',
      { style: { animationDuration: `${period}ms` } },
      this.sprite(kind, a, night, { flip, center, cls: 'alt-a' }),
      this.sprite(kind, b, night, { flip, center, cls: 'alt-b' }),
    );
  }

  /** 생물 시트의 한 자세. 그림은 왼쪽을 본다; flip이면 오른쪽. center면 가운데가 기준점. */
  sprite(kind, pose, night, { flip = false, center = false, cls = '', dy = 0 } = {}) {
    const C = ART.creatures[kind];
    const p = C && C[pose];
    if (!p) return null;
    const [y, w, h, ax, ay] = p;
    const src = this.url(`art/creatures/${kind}${night ? '-n' : ''}.webp`);
    preload(src, this.hub.after);
    const left = center ? -w / 2 : flip ? -(w - ax) : -ax;
    const top = center ? -h / 2 : -ay + dy;
    return el(`i.cs${cls ? '.' + cls : ''}`, {
      style: {
        left: `${left}px`,
        top: `${top}px`,
        width: `${w}px`,
        height: `${h}px`,
        backgroundImage: `url("${src}")`,
        backgroundSize: `${C.W}px ${C.H}px`,
        backgroundPosition: `0 ${-y}px`,
        transform: flip ? 'scaleX(-1)' : '',
      },
    });
  }

  // ───────── 장면의 짐승, 마을 사람, 짐승들 ─────────

  /** 열쇠마다 하나씩 두고, sig가 바뀌면 다시 만든다. make() = { el, z }. */
  keep(seen, key, sig, make) {
    seen.add(key);
    const cur = this.extras.get(key);
    if (cur && cur.sig === sig) return cur;
    const made = make();
    if (!made) {
      if (cur) cur.el.remove();
      this.extras.delete(key);
      return null;
    }
    made.el.style.zIndex = String(Math.round(made.z));
    if (cur) cur.el.replaceWith(made.el);
    else this.stage.append(made.el);
    const rec = { el: made.el, sig };
    this.extras.set(key, rec);
    return rec;
  }

  renderExtras(lang, now, night, live, phase) {
    const seen = new Set();
    if (live) {
      for (const u of this.units.values()) {
        const sc = u.sc;
        if (!sc || u.leg) continue;
        if (sc.scene === 'combat') this.fight(seen, u, sc, now, night);
        else if (sc.scene === 'dummy') this.dummy(seen, u, sc, now, night);
      }
      this.life(seen, lang, now, night, phase);
    }
    for (const [k, x] of this.extras) {
      if (seen.has(k)) continue;
      x.el.remove();
      this.extras.delete(k);
    }
  }

  /** 짐승과 싸우는 장면: 짐승은 영웅의 오른쪽(세계 오른쪽 끝에서는 왼쪽)에서 영웅을 본다. */
  fight(seen, u, sc, now, night) {
    const side = u.goal[0] > 2700 ? -1 : 1;
    const coups = Math.floor((now - sc.since) / BLOW);
    const n = Math.floor(coups / BLOWS);
    const kind = realm.beast(u.rec, sc.i, n);
    const prev = n > 0 ? realm.beast(u.rec, sc.i, n - 1) : null;
    const off = kind === 'troll' ? 78 : 44;
    const x = Math.round(u.goal[0] + side * off);
    const y = Math.round(u.goal[1] + 16);
    const leftBlows = BLOWS - (coups % BLOWS);
    const C = ART.creatures[kind];
    if (!C) return;
    // 한 마리가 쓰러질 때만 다시 만든다. 남은 일격 표시는 제자리에서 바꾼다.
    const rec = this.keep(seen, `c:${u.key}`, JSON.stringify([kind, n, side, night, x, y, sc.i]), () => {
      const delay = `${-((now - sc.since) % BLOW)}ms`;
      const flip = side < 0;
      const kids = [
        this.sprite(kind, 'touche', night, { flip, cls: 'blow-hit', dy: 4 }),
        this.sprite(kind, 'pret', night, { flip, cls: 'blow-ready', dy: 4 }),
        this.sprite(kind, 'attaque', night, { flip, cls: 'blow-atk', dy: 4 }),
        el('i.flash-hit', { style: { left: '-6px', top: px(-C.pret[2] / 2 - 4) } }),
      ];
      for (const k of kids) if (k && k.classList.contains('cs')) k.style.animationDelay = delay;
      kids[3].style.animationDelay = delay;
      if (prev && ART.creatures[prev]) {
        const fell = this.sprite(prev, 'touche', night, { flip, cls: 'felled' });
        if (fell) {
          fell.style.left = `${parseFloat(fell.style.left) + side * 14}px`;
          kids.push(fell, el('i.poof', { style: { left: px(side * 14 - 12), top: '-20px' } }));
        }
      }
      const pips = el('div.pips', { style: { left: px(-2.5 * BLOWS), top: px(-C.pret[2] - 6) } });
      for (let i = 0; i < BLOWS; i++) pips.append(el('i'));
      kids.push(pips);
      return { el: el('div.thing', { style: { transform: move(x, y) } }, ...kids.filter(Boolean)), z: y + 3 };
    });
    if (rec) {
      const pips = rec.el.querySelector('.pips');
      if (pips) [...pips.children].forEach((p, i) => p.classList.toggle('on', i < leftBlows));
    }
  }

  /** 허수아비 훈련: 구간 내내 치고, 마지막 8초에는 쓰러진다. */
  dummy(seen, u, sc, now, night) {
    const side = u.goal[0] > 2700 ? -1 : 1;
    const x = Math.round(u.goal[0] + side * 44);
    const y = Math.round(u.goal[1] + 16);
    const down = now > sc.until - 8000;
    const flip = side < 0;
    this.keep(seen, `c:${u.key}`, JSON.stringify(['dummy', down, side, night, x, y, sc.i]), () => {
      const kids = down
        ? [this.sprite('mannequin', 'abattu', night, { flip, dy: 4 })]
        : [
            el(
              'div.alt',
              { style: { animationDuration: `${900 + (hash(u.key) % 300)}ms` } },
              this.sprite('mannequin', 'pret', night, { flip, dy: 4, cls: 'alt-a' }),
              this.sprite('mannequin', 'touche', night, { flip, dy: 4, cls: 'alt-b' }),
            ),
          ];
      return { el: el('div.thing', { style: { transform: move(x, y) } }, ...kids.filter(Boolean)), z: y + 3 };
    });
  }

  /** 마을의 삶: 걷는 마을 사람, 닭, 참새, 고양이, 사슴, 물고기, 금고, 장날의 깃발. */
  life(seen, lang, now, night, phase) {
    const day = phase !== 'nuit';
    const working = [...this.units.values()].filter((u) => u.rec.state === 'working').length;

    for (const w of L.WALKERS) {
      if (!w.when(phase, working) || !ART.creatures[w.id]) {
        this.walkers.delete(w.id);
        continue;
      }
      let m = this.walkers.get(w.id);
      if (!m) {
        const i = Math.floor(w.route.length / 2);
        m = { i, dir: 1, face: false, paused: true, leg: { a: w.route[i], b: w.route[i], t0: now, t1: now + 1500 } };
        this.walkers.set(w.id, m);
      }
      if (now >= m.leg.t1) this.nextLeg(w, m, now);
      const moving = m.leg.a !== m.leg.b && now < m.leg.t1;
      const rec = this.keep(seen, `w:${w.id}`, JSON.stringify([moving, m.face, night, w.lantern && !day]), () => {
        const body = moving
          ? el('div.bob', null, el('div.alt', { style: { animationDuration: '700ms' } }, this.sprite(w.id, 'debout', night, { flip: m.face, cls: 'alt-a' }), this.sprite(w.id, 'pas', night, { flip: m.face, cls: 'alt-b' })))
          : this.sprite(w.id, 'debout', night, { flip: m.face });
        const kids = [el('i.shadow'), body];
        if (w.lantern) kids.push(el('i.lantern', { style: { left: px((m.face ? 15 : -15) - 16) } }));
        const at = moving ? m.leg.a : m.leg.b;
        return { el: el('div.thing.walker', { style: { transform: move(at[0], at[1]) } }, ...kids), z: Math.max(m.leg.a[1], m.leg.b[1]) + 3 };
      });
      if (rec && rec.legAt !== m.leg.t0) {
        rec.legAt = m.leg.t0;
        const [bx, by] = m.leg.b;
        const ms = Math.max(0, m.leg.t1 - now);
        // 한 번 그린 뒤에 목적지를 주어야 미끄러진다
        void rec.el.offsetWidth;
        rec.el.style.transition = moving ? `transform ${Math.round(ms)}ms linear` : 'none';
        rec.el.style.transform = move(bx, by);
        rec.el.style.zIndex = String(Math.round(Math.max(m.leg.a[1], by)) + 3);
      }
    }

    if (day) {
      L.HENS.forEach(([hx, hy, per], i) => {
        this.keep(seen, `hen:${i}`, String(night), () => ({
          el: el('div.thing', { style: { transform: move(hx, hy) } }, el('div.alt', { style: { animationDuration: `${per}ms` } }, this.sprite('poule', 'debout', night, { flip: hx % 2 === 1, cls: 'alt-a' }), this.sprite('poule', 'picore', night, { flip: hx % 2 === 1, cls: 'alt-b' }))),
          z: hy + 3,
        }));
      });
      for (let k = 0; k < 3; k++) {
        const per = 6000 + k * 1300;
        const cx0 = 180 + k * 40;
        const cy0 = 150 + k * 18;
        this.keep(seen, `sparrow:${k}`, String(night), () => ({
          el: el(
            'div.thing',
            { style: { transform: move(cx0 - 70, cy0 - 16) } },
            el('div.orbit-x', { style: { animationDuration: `${per}ms`, '--ox': '160px' } }, el('div.orbit-y', { style: { animationDuration: `${Math.round(per / 2.2)}ms`, '--oy': '30px' } }, this.wings('moineau', 'vol1', 'vol0', night, 300 + k * 30, true, k % 2 === 1))),
          ),
          z: 1,
        }));
      }
    }
    this.keep(seen, 'cat', String(night), () => ({ el: el('div.thing', { style: { transform: move(L.CAT[0], L.CAT[1]) } }, this.sprite('chat', 'assis', night)), z: L.CAT[1] + 3 }));
    if (phase === 'aube' || phase === 'crepuscule') {
      this.keep(seen, 'stag', String(night), () => ({
        el: el('div.thing', { style: { transform: move(L.STAG[0], L.STAG[1]) } }, el('div.alt', { style: { animationDuration: '9000ms' } }, this.sprite('cerf', 'broute', night, { cls: 'alt-a' }), this.sprite('cerf', 'alerte', night, { cls: 'alt-b' }))),
        z: L.STAG[1] + 3,
      }));
    }
    L.FISH.forEach(([fx, fy, per], i) => {
      this.keep(seen, `fish:${i}`, String(night), () => ({
        el: el('div.thing', { style: { transform: move(fx, fy) } }, el('i.ripple', { style: { animationDuration: `${per}ms` } }), el('div.leap', { style: { animationDuration: `${per}ms` } }, this.sprite('poisson', 'saut', night))),
        z: fy,
      }));
    });

    // 금고: Claude의 주간 한도에서 남은 몫 20%마다 동전 하나 (다섯까지)
    const { gold } = realm.resources();
    if (gold && gold.weekLeft != null) {
      const coins = Math.max(0, Math.min(5, Math.ceil(gold.weekLeft / 20)));
      const [tx, ty] = L.TREASURY;
      this.keep(seen, 'treasury', JSON.stringify([coins, lang, gold.weekLeft, gold.label]), () => {
        const box = el('div.thing.tres', {
          'data-click': '',
          'data-tip': tr(lang, 'treasury', { v: VILLAGE, p: gold.weekLeft, label: gold.label }),
          style: { transform: move(tx - 14, ty - 12 - coins * 3), width: '28px', height: px(14 + coins * 3) },
        });
        for (let i = 0; i < coins; i++) box.append(el('i.coin', { style: { left: px(i % 2 ? 9 : 5), top: px(coins * 3 - i * 3), backgroundImage: `url("${this.url('art/res-or.svg')}")` } }));
        return { el: box, z: ty + 3 };
      });
    }
    // 장날: 5시간 한도가 한 시간 안에 다시 차면 광장 위에 깃발이 걸린다
    if (gold && gold.fiveReset && gold.fiveReset - now > 0 && gold.fiveReset - now < 3600e3) {
      const t = until(lang, gold.fiveReset);
      this.keep(seen, 'fair', JSON.stringify([lang, t, gold.label]), () => {
        const [[ax, ay], [bx, by]] = L.FAIR;
        const cols = ['#c8323a', '#e8c35a', '#3a6fc8', '#5aa04a'];
        const box = el('div.thing.fair', { style: { transform: move(0, 0) } });
        box.append(el('div.string', { 'data-click': '', 'data-tip': tr(lang, 'fair', { label: gold.label, t }), style: { left: px(ax), top: px(ay - 3), width: px(bx - ax), height: '22px' } }));
        for (let i = 0; i < 9; i++) {
          const k = i / 8;
          const x = ax + (bx - ax) * k;
          const yy = ay + (by - ay) * k + Math.sin(Math.PI * k) * 14;
          box.append(el('i.pennant', { style: { left: px(x - 5), top: px(yy), background: cols[i % 4], animationDuration: `${1600 + i * 90}ms` } }));
        }
        return { el: box, z: 2 };
      });
    }
  }

  /** 마을 사람의 다음 걸음: 멈춰 서서 2–7초, 그다음 이웃한 곳으로 (끝에서는 돌아선다). */
  nextLeg(w, m, now) {
    const here = m.leg.b;
    if (!m.paused) {
      m.paused = true;
      const wait = 2000 + (hash(`${w.id}:${Math.floor(now / 1000)}`) % 5000);
      m.leg = { a: here, b: here, t0: now, t1: now + wait };
      return;
    }
    m.paused = false;
    if (m.i + m.dir < 0 || m.i + m.dir >= w.route.length) m.dir = -m.dir;
    m.i += m.dir;
    const b = w.route[m.i];
    m.face = b[0] > here[0];
    m.leg = { a: here, b, t0: now, t1: now + (dist(here, b) / w.speed) * 1000 };
  }

  // ───────── 건물의 말풍선 ─────────

  renderHits(lang) {
    const names = raw(lang, 'building');
    const recs = realm.ordered();
    const sig = JSON.stringify([lang, recs.map((r) => [r.key, r.hero.name, r.hero.cls, r.kind])]);
    if (this.sig.hits === sig) return;
    this.sig.hits = sig;
    for (const [k, box] of Object.entries(this.hits)) {
      const name = names[k] || k;
      let tip = name;
      if (k === 'caserne') tip = tr(lang, 'recruitTip', { place: name });
      else if (SUMMON[k]) {
        const r = recs.find((x) => x.kind === 'agent' && x.hero.cls === SUMMON[k]);
        if (r) tip = tr(lang, 'summonTip', { place: name, hero: heroTitle(lang, r.hero) });
      }
      box.setAttribute('data-tip', tip);
    }
  }

  // ───────── 연대기 ─────────

  renderChronicle(lang) {
    const list = realm.log.slice(0, 4);
    const sig = JSON.stringify([lang, list.map((e) => e.at)]);
    if (this.sig.chron === sig) return;
    this.sig.chron = sig;
    const tone = { blocked: P.blocked, done: P.gold, working: '#8fd16a', idle: '#cfc8da' };
    this.chron.replaceChildren(
      ...list.map((e, i) => {
        const [tag, text] = line(lang, e);
        const target = e.ref != null ? realm.ordered().find((r) => r.kind === 'agent' && r.id === e.ref) : null;
        return el(
          `div.ev${target ? '.link' : ''}`,
          {
            'data-click': target ? '' : null,
            style: { opacity: String(i === 0 ? 1 : 0.9 - i * 0.15) },
            onclick: target
              ? (ev) => {
                  ev.stopPropagation();
                  realm.goTo(this.hub, target);
                }
              : null,
          },
          el('span.ev-t', null, hhmm(new Date(e.at))),
          el('span.ev-tag', { style: { color: tone[e.kind] || P.gold } }, `[${tag}]`),
          el('span.ev-x', null, text),
        );
      }),
    );
  }
}

/** 연대기 한 줄: [장소, 글]. 남길 때가 아니라 그릴 때 언어를 고른다. */
export function line(lang, e) {
  const b = raw(lang, 'building');
  const where = e.where === 'campfire' ? raw(lang, 'campfire') : e.where === 'gate' ? raw(lang, 'gate') : e.where === 'crier' ? raw(lang, 'crier') : e.where === 'board' ? raw(lang, 'board') : b[e.where] || '';
  const hero = e.hero ? heroTitle(lang, e.hero) : '';
  const quote = (q) => (q ? ` ${tr(lang, 'quoted', { s: q.length > 34 ? `${q.slice(0, 33)}…` : q })}` : '');
  switch (e.ev) {
    case 'arrives':
      return [where, tr(lang, 'arrives', { hero, prog: e.prog })];
    case 'state':
      return [where, `${hero} (${e.prog}) ${raw(lang, 'verb')[e.kind] || ''}${quote(e.quest)}`];
    case 'leaves':
      return [where, tr(lang, 'leaves', { hero, v: VILLAGE })];
    case 'hearYe':
      return [where, `${tr(lang, 'hearYe', { n: e.n }, plural(e.n))}${e.b ? tr(lang, 'awaiting', { n: e.b }, plural(e.b)) : ''}`];
    case 'posted':
      return [where, tr(lang, 'posted', { q: e.quest })];
    case 'closed':
      return [where, tr(lang, 'closed', { q: e.quest })];
    default:
      return [where, ''];
  }
}
