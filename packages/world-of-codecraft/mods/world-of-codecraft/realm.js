// 마을 전체가 함께 보는 것. 머리 띠, 게시판, 마을, 칸 머리는 같은 mod의 다른 자리라서 모듈을 함께 쓴다.
// - 영웅: 에이전트마다 하나 (+ 셸 칸은 보초 서는 전사). 상태는 working · blocked · done · idle · guard
// - 끝냄(done): 20초 넘게 일하다 멈추면, 사람이 그 터미널을 볼 때까지 금빛 "?"
// - 연대기: 도착 · 떠남 · 상태가 바뀜 · 퀘스트(탭)가 붙고 닫힘. hub.storage에 40줄까지 남긴다
// - 일하는 장면: 활동을 알려 주는 연결이 없으니, 일하는 동안 한 구간(80–130초)마다 장면 하나를 고른다
// - 움직임 켜고 끄기, 몰입 모드, 마을의 시야(작은 지도와 나눈다), 사용량
import { hash, heroOf, classOf, RANK, reducedMotion, run } from './kit.js';
import { WORK } from './places.js';

const IDLE_GRACE = 6000; // 출력이 잠깐 멎은 것은 쉬는 것으로 치지 않는다
const DONE_AFTER = 20000; // 이만큼 넘게 일하다 멈춰야 "끝냄"
const DONE_SEEN = 3000; // 보고 있던 터미널에서 끝나도 이만큼은 "?"를 보인다
const LOG_MAX = 40;
const GUARDS_MAX = 6;
const USAGE_EVERY = 60000;

// 구역(건물)마다 나오는 짐승. 마법사의 탑과 병영은 아무 짐승이나.
const BEASTS = ['diablotin', 'loup', 'gobelin', 'sanglier', 'golem', 'spectre'];
const LOCAL = { atelier: ['golem', 'gobelin'], grange: ['loup', 'sanglier'], temple: ['spectre', 'diablotin'], etal1: ['gobelin', 'loup'] };

class Realm {
  constructor() {
    this.listeners = new Set();
    this.recs = new Map();
    this.track = new Map();
    this.names = new Map();
    this.prev = null;
    this.prevTabs = null;
    this.log = [];
    this.loaded = false;
    this.loading = null;
    this.anim = true;
    this.usage = [];
    this.usageAt = 0;
    this.sig = '';
    this.villages = new Map();
    this.view = null;
    this.modePref = false;
    this.tabs = [];
    this.projects = [];
    this.selectedProject = null;
    this.dirty = false;
    this.savedAt = 0;
    this.syncAt = 0;
    this.trailing = 0;
  }

  on(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit(what) {
    for (const fn of [...this.listeners]) {
      try {
        fn(what);
      } catch (e) {
        console.warn('[world-of-codecraft]', e);
      }
    }
  }

  /** 남겨 둔 것을 한 번 읽는다: 움직임, 연대기, 몰입 모드. */
  load(hub) {
    if (this.loading) return this.loading;
    this.loading = (async () => {
      try {
        this.anim = (await hub.storage.get('anim', true)) !== false;
        this.modePref = Boolean(await hub.storage.get('immersive', false));
        const saved = await hub.storage.get('chronicle', []);
        if (Array.isArray(saved)) {
          const seen = new Set(this.log.map((e) => `${e.at}|${e.ev}`));
          this.log = [...this.log, ...saved.filter((e) => e && typeof e.at === 'number' && !seen.has(`${e.at}|${e.ev}`))].sort((a, b) => b.at - a.at).slice(0, LOG_MAX);
        }
      } catch (e) {
        console.warn('[world-of-codecraft] storage', e);
      }
      this.loaded = true;
      this.sync(hub, true);
      this.emit('all');
    })();
    return this.loading;
  }

  /** 움직이는지: 켜 두었고 시스템이 동작 줄이기를 바라지 않을 때. */
  live() {
    return this.anim && !reducedMotion();
  }

  setAnim(hub, on) {
    this.anim = Boolean(on);
    hub.storage.set('anim', this.anim).catch(() => {});
    this.emit('anim');
  }

  // ───────── 앱이 아는 것에서 마을을 다시 맞춘다 ─────────

  sync(hub, force = false) {
    const now = Date.now();
    // 자리마다 같은 일을 듣는다. 몰려 오면 한 번만 맞추고, 끝에 한 번 더 맞춘다.
    if (!force && now - this.syncAt < 150) {
      if (!this.trailing || now - this.trailing > 1000) {
        this.trailing = now;
        hub.after(160, () => {
          this.trailing = 0;
          this.sync(hub, true);
        });
      }
      return;
    }
    this.syncAt = now;
    this.hub = hub;
    const agents = (typeof hub.agents === 'function' && hub.agents()) || [];
    const tabs = (typeof hub.tabs === 'function' && hub.tabs()) || [];
    const visible = typeof hub.visible !== 'function' || hub.visible();
    this.tabs = tabs;
    this.projects = (typeof hub.projects === 'function' && hub.projects()) || [];
    const sel = typeof hub.selected === 'function' ? hub.selected() : null;
    this.selectedProject = sel ? sel.id : null;

    // 사람이 지금 보는 칸: 보이는 탭의 초점 칸 (칸이 하나면 그 칸)
    const active = tabs.find((t) => t.active);
    let focusPane = null;
    if (active && active.id !== 'home') {
      const ps = active.panes || [];
      focusPane = ps.find((p) => p.focused) || (ps.length === 1 ? ps[0] : null);
    }
    const looking = visible && focusPane && focusPane.agentId != null ? focusPane.agentId : null;

    // 에이전트의 칸 (보이는 탭의 것을 먼저)
    const paneOf = new Map();
    for (const t of tabs) {
      for (const p of t.panes || []) {
        if (p.agentId == null || p.ended) continue;
        const cur = paneOf.get(p.agentId);
        if (!cur || (t.active && !cur.tab.active)) paneOf.set(p.agentId, { pane: p, tab: t });
      }
    }

    const recs = new Map();
    const taken = new Set();
    for (const a of [...agents].sort((x, y) => x.id - y.id)) {
      const key = `a${a.id}`;
      const cls = classOf(a.engine);
      let hero = this.names.get(key);
      if (!hero || hero.cls !== cls || taken.has(hero.name)) {
        hero = heroOf(key, cls, taken);
        this.names.set(key, hero);
      } else taken.add(hero.name);
      const raw = ['working', 'attention', 'idle'].includes(a.activity) ? a.activity : a.status === 'busy' ? 'working' : 'idle';
      const tr = this.track.get(a.id) || {};
      this.track.set(a.id, tr);
      if (raw === 'working') {
        tr.lastWork = now;
        tr.workSince ??= now;
      }
      let eff = raw;
      if (eff === 'idle' && tr.lastWork && now - tr.lastWork < IDLE_GRACE) eff = 'working';
      if (eff === 'working') tr.done = null;
      else {
        if (tr.eff === 'working' && now - (tr.workSince ?? now) >= DONE_AFTER) tr.done = now;
        tr.workSince = null;
      }
      if (tr.done && looking === a.id && now - tr.done > DONE_SEEN) tr.done = null;
      tr.eff = eff;
      const state = eff === 'attention' ? 'blocked' : tr.done ? 'done' : eff === 'working' ? 'working' : 'idle';
      const at = paneOf.get(a.id);
      recs.set(key, {
        key,
        kind: 'agent',
        id: a.id,
        name: a.name || '',
        role: a.role || '',
        prog: a.engineLabel || a.engine || '',
        engine: a.engine || '',
        projectId: a.projectId,
        projectName: a.projectName || '',
        state,
        hero,
        paneId: at ? at.pane.id : null,
        tabId: at ? at.tab.id : null,
        quest: at ? at.tab.title : '',
        focused: Boolean(focusPane && focusPane.agentId === a.id),
        workSince: tr.workSince,
        done: tr.done,
      });
    }
    for (const id of [...this.track.keys()]) if (!recs.has(`a${id}`)) this.track.delete(id);

    // 셸 칸은 병영에서 보초 서는 전사
    let guards = 0;
    for (const t of tabs) {
      for (const p of t.panes || []) {
        if (p.kind !== 'shell' || p.ended || guards >= GUARDS_MAX) continue;
        guards++;
        const key = `s${p.id}`;
        let hero = this.names.get(key);
        if (!hero) {
          hero = heroOf(key, 'warrior', taken);
          this.names.set(key, hero);
        }
        recs.set(key, {
          key,
          kind: 'shell',
          id: null,
          name: p.title || t.title || '',
          role: '',
          prog: 'shell',
          engine: 'shell',
          projectId: p.projectId,
          projectName: (this.projects.find((x) => x.id === p.projectId) || {}).name || '',
          state: 'guard',
          activity: p.activity,
          hero,
          paneId: p.id,
          tabId: t.id,
          quest: t.title,
          focused: Boolean(focusPane && focusPane.id === p.id),
        });
      }
    }
    for (const k of [...this.names.keys()]) if (!recs.has(k)) this.names.delete(k);
    this.recs = recs;

    this.chronicle(recs, tabs, now);
    this.save(hub, now);

    const sig = JSON.stringify([
      [...recs.values()].map((r) => [r.key, r.state, r.paneId, r.tabId, r.quest, r.focused, r.projectId, r.hero.name]),
      tabs.map((t) => [t.id, t.title, t.active, t.attention, (t.panes || []).map((p) => [p.id, p.activity, p.focused, p.agentId, p.projectId, p.ended])]),
      this.projects.map((p) => [p.id, p.name]),
      this.selectedProject,
      this.log.length && this.log[0].at,
      visible,
    ]);
    if (sig !== this.sig || force) {
      this.sig = sig;
      this.emit('state');
    }
    this.refreshUsage(hub, now);
  }

  refreshUsage(hub, now = Date.now()) {
    if (typeof hub.usage !== 'function' || now - this.usageAt < USAGE_EVERY) return;
    this.usageAt = now;
    Promise.resolve(hub.usage())
      .then((list) => {
        const next = Array.isArray(list) ? list : [];
        if (JSON.stringify(next) !== JSON.stringify(this.usage)) {
          this.usage = next;
          this.emit('usage');
        }
      })
      .catch(() => {});
  }

  // ───────── 연대기 ─────────

  say(entry) {
    this.log.unshift({ at: Date.now(), ...entry });
    this.log = this.log.slice(0, LOG_MAX);
    this.dirty = true;
  }

  /** 연대기를 남긴다. 줄이 몰려 들어와도 2초에 한 번만 쓴다. */
  save(hub, now) {
    if (!this.dirty || now - this.savedAt < 2000) return;
    this.dirty = false;
    this.savedAt = now;
    hub.storage.set('chronicle', this.log).catch(() => {});
  }

  chronicle(recs, tabs, now) {
    const agents = [...recs.values()].filter((r) => r.kind === 'agent');
    const tabMap = new Map(tabs.filter((t) => t.id !== 'home').map((t) => [String(t.id), t.title]));
    if (!this.loaded) return;
    const who = (r) => ({ name: r.hero.name, race: r.hero.race, cls: r.hero.cls });
    if (this.prev) {
      for (const r of agents) {
        const was = this.prev.get(r.key);
        const where = r.state === 'idle' ? 'campfire' : WORK[r.hero.cls];
        if (!was) this.say({ ev: 'arrives', kind: r.state, hero: who(r), prog: r.prog, where, ref: r.id });
        else if (was.state !== r.state) {
          if (r.state === 'idle' && was.state === 'done') continue;
          this.say({ ev: 'state', kind: r.state, hero: who(r), prog: r.prog, where, quest: r.state === 'working' || r.state === 'done' ? r.quest : '', ref: r.id });
        }
      }
      for (const [k, was] of this.prev) if (!recs.has(k)) this.say({ ev: 'leaves', kind: 'idle', hero: was.hero, where: 'gate' });
      for (const [id, title] of tabMap) if (!this.prevTabs.has(id)) this.say({ ev: 'posted', kind: 'working', quest: title, where: 'board', tab: id });
      for (const [id, title] of this.prevTabs) if (!tabMap.has(id)) this.say({ ev: 'closed', kind: 'idle', quest: title, where: 'board' });
    } else if (!this.log.length) {
      this.say({ ev: 'hearYe', kind: 'idle', n: agents.length, b: agents.filter((r) => r.state === 'blocked').length, where: 'crier' });
    }
    this.prev = new Map(agents.map((r) => [r.key, { state: r.state, hero: who(r) }]));
    this.prevTabs = tabMap;
  }

  // ───────── 영웅 ─────────

  /** 사람이 볼 순서: 도움 → 끝냄 → 일함 → 쉼 → 보초. */
  ordered() {
    return [...this.recs.values()].sort((a, b) => RANK[a.state] - RANK[b.state] || String(a.key).localeCompare(String(b.key)));
  }

  selected() {
    for (const r of this.recs.values()) if (r.focused) return r;
    return null;
  }

  /** 그 영웅의 터미널로 간다. 열려 있으면 그 칸, 아니면 에이전트의 터미널을 연다. */
  goTo(hub, rec) {
    if (!rec) return;
    if (rec.paneId != null) run(hub, 'pane.focus', { id: rec.paneId });
    else if (rec.kind === 'agent') run(hub, 'agent.terminal', { id: rec.id });
  }

  next(hub) {
    const list = this.ordered();
    if (!list.length) return;
    const cur = this.selected();
    const i = cur ? list.findIndex((r) => r.key === cur.key) : -1;
    this.goTo(hub, list[(i + 1) % list.length]);
  }

  /**
   * 일하는 영웅이 지금 하는 장면: work(제 건물에서 일함) · combat(짐승과 싸움) · dummy(허수아비 훈련) · scout(숲 가장자리 정찰).
   * 한 구간 동안은 바뀌지 않는다. { scene, since, i } 또는 null.
   */
  scene(rec, now = Date.now()) {
    if (!rec || rec.state !== 'working' || !rec.workSince || !this.live()) return null;
    const h = hash(rec.key);
    const L = 80000 + (h % 50000);
    const i = Math.floor((now - rec.workSince) / L);
    const pool = ['combat', 'work', 'dummy', 'scout', 'combat', 'work', 'scout'];
    const scene = i === 0 ? (h & 1 ? 'combat' : 'work') : pool[hash(`${rec.key}:${i}`) % pool.length];
    return { scene, since: rec.workSince + i * L, i, until: rec.workSince + (i + 1) * L };
  }

  /** 싸움 n번째 짐승. 가끔은 숲의 트롤. */
  beast(rec, i, n) {
    const k = hash(`${rec.key}:${i}:${n}`);
    if (k % 11 === 0) return 'troll';
    const pool = LOCAL[WORK[rec.hero.cls]] || BEASTS;
    return pool[k % pool.length];
  }

  // ───────── 자원 (사용량) ─────────

  /**
   * 금 = Claude(없으면 첫 엔진), 나무 = 그 밖의 엔진 하나. 각각 { label, weekLeft, weekReset, fiveLeft, fiveReset, stale }.
   * 읽은 값이 없으면 null.
   */
  resources() {
    const ok = this.usage.filter((u) => u && u.state === 'ok' && Array.isArray(u.windows) && u.windows.length);
    const gold = ok.find((u) => String(u.engine).startsWith('claude')) || ok[0] || null;
    const wood = ok.find((u) => u !== gold) || null;
    return { gold: gold && res(gold), wood: wood && res(wood) };
  }

  // ───────── 시야 (몰입 모드에서 지휘 칸의 작은 지도와 나눈다) ─────────

  setView(v) {
    const sig = JSON.stringify(v);
    if (sig === this.viewSig) return;
    this.viewSig = sig;
    this.view = v;
    this.emit('view');
  }

  /** 작은 지도를 눌렀다: 마을이 그 자리(세계 x, y)를 보게 한다. */
  goto(x, y = null) {
    this.target = { x, y, at: Date.now() };
    this.emit('goto');
  }

  // ───────── 몰입 모드 ─────────

  /** 보이는 마을이 몰입 마을인지. 둘 다 숨었으면 마지막으로 고른 것. */
  immersive() {
    for (const v of this.villages.values()) if (v.shown) return v.imm;
    return this.modePref;
  }

  async setMode(hub, on) {
    this.modePref = Boolean(on);
    hub.storage.set('immersive', this.modePref).catch(() => {});
    this.emit('mode');
    const steps = on
      ? [['layout.show', 'place-immersion'], ['layout.show', 'commande'], ['layout.hide', 'place']]
      : [['layout.hide', 'place-immersion'], ['layout.hide', 'commande'], ['layout.show', 'place']];
    for (const [command, id] of steps) {
      try {
        await hub.run(command, { id });
      } catch (e) {
        hub.ui.toast(String(e && e.message ? e.message : e), { type: 'error' });
        break;
      }
    }
    this.emit('mode');
  }

  village(inst, info) {
    if (info) this.villages.set(inst, info);
    else this.villages.delete(inst);
    this.emit('mode');
  }
}

const ms = (t) => (t == null ? null : t < 1e12 ? t * 1000 : t);
const left = (w) => Math.max(0, Math.round(100 - (Number(w.usedPercent) || 0)));

function res(u) {
  const ws = u.windows;
  const week = ws.find((w) => w.key === 'weekly') || [...ws].sort((a, b) => (b.windowMinutes || 0) - (a.windowMinutes || 0))[0];
  const five = ws.find((w) => w.key === 'session') || ws.find((w) => w.windowMinutes === 300) || null;
  return {
    label: u.label || u.engine,
    weekLeft: week ? left(week) : null,
    weekReset: week ? ms(week.resetsAt) : null,
    fiveLeft: five && five !== week ? left(five) : null,
    fiveReset: five && five !== week ? ms(five.resetsAt) : null,
    stale: Boolean(u.stale),
  };
}

export const realm = new Realm();
