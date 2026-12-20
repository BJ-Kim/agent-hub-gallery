// 사무실: 에이전트마다 자기 책상이 있는 픽셀 그림 직원이다.
// - 일하는 중: 책상에 앉아 타자를 친다. 30분을 넘기면 땀을 흘리고, 1시간이 넘으면 머그가 쌓인다.
// - 쉬는 중: 정수기로 가서 컵을 들고 잡담한다. 10분 넘게 쉬면 소파에서 낮잠(둘까지).
// - 사람을 기다림(attention): 책상에서 일어나 손을 흔든다. 5분이 지나면 화재 경보.
// - 끝냄: 20초 넘게 일하다 멈추면 그 사람의 터미널을 볼 때까지(또는 2분) 색종이 속에서 환호한다.
// 새 에이전트는 문으로 들어오고, 없어진 에이전트는 상자를 들고 나간다. 5분에 셋이 끝내면 피자가 온다.
// 고양이가 산다. 해가 지면 불이 낮아지고, 철마다 장식이 바뀐다.
// 사람 위에 올리면 누구인지 보이고, 누르면 그 에이전트의 터미널이 열린다.
//
// herdr-office(MIT, DustyPolk)를 Agent Hub의 DOM mod로 옮겼다. 인턴(하위 에이전트), 원격 화상 회의,
// 날씨(인터넷)는 뺐다.
import * as A from './art.js';
import * as D from './decor.js';
import { useH, el, div, loop, frames, frameAt } from './dom.js';
import { Scene } from './scene.js';

const WALK_SPEED = 0.16; // px/ms
const CAT_SPEED = 0.12;
const NAP_AFTER = 10 * 60 * 1000;
const ALARM_AFTER = 5 * 60 * 1000;
const SWEAT_AFTER = 30 * 60 * 1000;
const MUGS_AFTER = 60 * 60 * 1000;
const DONE_AFTER = 20 * 1000; // 이만큼 넘게 일하다 멈춰야 "끝냄"
const DONE_FOR = 2 * 60 * 1000;
const DONE_SEEN = 3000; // 보고 있던 터미널에서 끝나도 이만큼은 환호한다
const IDLE_GRACE = 6000; // 출력이 잠깐 멎은 것은 쉬는 것으로 치지 않는다
const PARTY_FINISHES = 3;
const PARTY_WINDOW = 5 * 60 * 1000;
const PARTY_LENGTH = 8 * 60 * 1000;
const COUCH_SEATS = 2;
const MIN_DESKS = 3;
const FRONT_ROW = 6;
const DAY = 86400000;
const CHAT = ['…', '☕', 'lgtm', 'standup?', '🍩', 'ship it', 'nice', 'brb', 'tabs > spaces', '🎉', 'coffee?', 'hmm'];
const PIZZA_CHAT = ['🍕', 'nom', 'pizza!', '🍕', 'best day', 'nom nom'];
const CODE = ['#7fd1b9', '#f2b866', '#9aa8ff', '#e88fb0'];
const CONFETTI = ['#e05252', '#e0b43d', '#58b368', '#3d8be0', '#9b6bdc', '#e05c8c'];
// 벽의 액자. 몇은 할 말이 있다.
const PICTURES = [['pic-boat', 'SHIP IT'], ['pic-cat'], ['pic-rocket', 'LGTM'], ['pic-rainbow'], ['pic-heart', 'BE KIND TO\nYOUR AGENTS'], ['pic-sun'], ['pic-duck', 'push --force?\nno.'], ['pic-pizza']];
// 칸이 넓으면 방 양옆 벽을 이 차례로 채운다.
const WALL_FURNITURE = ['bookshelf', 'fishtank', 'claw', 'vending', 'fridge', 'arcade', 'lemontree', 'printer', 'snackcart', 'coatrack', 'armchair', 'globe', 'bonsai', 'teatable', 'catbox', 'palm'];
const HANGING = ['hang-ivy', 'hang-pink'];
const DESK_TOP = 96; // 책상 상자가 바닥에서 얼마나 위까지 닿는지 (그림 픽셀)
const STATUS = { working: '#3d8be0', blocked: '#e05252', done: '#58c26b', idle: '#9aa0aa' };
const TILES = ['#22a99a', '#e3814f', '#5b8def', '#8b7cf6', '#3fae6a', '#d9649a'];

const T = {
  working: { en: 'WORKING', ko: '작업 중', ja: '作業中', zh: '工作中', es: 'TRABAJANDO', fr: 'AU TRAVAIL', de: 'ARBEITET' },
  done: { en: 'DONE', ko: '끝냄', ja: '完了', zh: '完成', es: 'LISTOS', fr: 'FINI', de: 'FERTIG' },
  waiting: { en: 'NEEDS YOU', ko: '확인 필요', ja: '要確認', zh: '待处理', es: 'TE ESPERAN', fr: 'VOUS ATTEND', de: 'WARTET' },
  rest: { en: 'ON BREAK', ko: '휴식', ja: '休憩', zh: '休息', es: 'DESCANSO', fr: 'EN PAUSE', de: 'PAUSE' },
  napping: { en: 'NAPPING', ko: '낮잠', ja: '昼寝', zh: '午睡', es: 'SIESTA', fr: 'SIESTE', de: 'NICKERCHEN' },
  pizza: { en: 'PIZZA!!', ko: '피자!!', ja: 'ピザ!!', zh: '披萨!!', es: '¡¡PIZZA!!', fr: 'PIZZA !!', de: 'PIZZA!!' },
  signAbove: { en: 'DAYS SINCE LAST', ko: '무사고', ja: '無事故', zh: '安全运行', es: 'DÍAS SIN', fr: 'JOURS SANS', de: 'TAGE OHNE' },
  signBelow: { en: 'INCIDENT', ko: '일째', ja: '日目', zh: '天', es: 'INCIDENTES', fr: 'INCIDENT', de: 'VORFALL' },
  month: { en: 'EMPLOYEE OF THE MONTH', ko: '이달의 직원', ja: '今月の社員', zh: '本月最佳员工', es: 'EMPLEADO DEL MES', fr: 'EMPLOYÉ DU MOIS', de: 'MITARBEITER DES MONATS' },
  vacant: { en: 'vacant', ko: '공석', ja: '空席', zh: '空缺', es: 'vacante', fr: 'vacant', de: 'unbesetzt' },
  empty: {
    en: "Nobody's in yet. Add an agent to a project and they'll show up.",
    ko: '아직 아무도 출근하지 않았어요. 프로젝트에 에이전트를 추가하면 들어옵니다.',
    ja: 'まだ誰も出社していません。プロジェクトにエージェントを追加すると現れます。',
    zh: '还没有人上班。给项目添加代理后，他们就会出现。',
    es: 'Aún no ha llegado nadie. Añade un agente a un proyecto y aparecerá.',
    fr: "Personne n'est encore arrivé. Ajoutez un agent à un projet et il apparaîtra.",
    de: 'Noch niemand da. Füge einem Projekt einen Agenten hinzu, dann taucht er auf.',
  },
  open: { en: 'Click to open the terminal', ko: '누르면 터미널이 열립니다', ja: 'クリックでターミナルを開く', zh: '点击打开终端', es: 'Haz clic para abrir la terminal', fr: 'Cliquez pour ouvrir le terminal', de: 'Klicken öffnet das Terminal' },
};
const DOING = {
  working: { en: 'Working', ko: '일하는 중', ja: '作業中', zh: '工作中', es: 'Trabajando', fr: 'Au travail', de: 'Arbeitet' },
  blocked: { en: 'Waiting for you', ko: '확인을 기다리는 중', ja: '確認待ち', zh: '等你处理', es: 'Esperándote', fr: 'Vous attend', de: 'Wartet auf dich' },
  done: { en: 'Just finished', ko: '방금 끝냄', ja: 'ちょうど完了', zh: '刚完成', es: 'Acaba de terminar', fr: 'Vient de finir', de: 'Gerade fertig' },
  idle: { en: 'On a break', ko: '쉬는 중', ja: '休憩中', zh: '休息中', es: 'En descanso', fr: 'En pause', de: 'Macht Pause' },
  napping: { en: 'Napping', ko: '낮잠 자는 중', ja: '昼寝中', zh: '在午睡', es: 'Echando la siesta', fr: 'Fait la sieste', de: 'Macht ein Nickerchen' },
};

function sky(hour) {
  if (hour < 5 || hour >= 21) return { top: '#141c38', bottom: '#2a3766', stars: true };
  if (hour < 7) return { top: '#9cc3e6', bottom: '#f4b98a' };
  if (hour < 17) return { top: '#7fc4f0', bottom: '#c4e6f8' };
  if (hour < 19) return { top: '#f7c98b', bottom: '#f29a6b' };
  return { top: '#3a3a6e', bottom: '#e07a5f' };
}
const lightsDown = (hour) => hour >= 20 || hour < 6;

function season(d) {
  const m = d.getMonth();
  const day = d.getDate();
  if ((m === 11 && day === 31) || (m === 0 && day <= 2)) return 'newyear';
  if (m === 11) return 'winter';
  if (m === 9 || (m === 10 && day <= 7)) return 'halloween';
  if (m === 1 && day === 14) return 'valentine';
  return null;
}

const rotate = (list, n) => list.map((_, i) => list[(i + n) % list.length]);
const clockText = (d) => `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
const monthOf = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
// 책상에서는 앉아서 친다. 소식이 있으면(끝냄, 기다림) 일어선다.
const sits = (status) => status !== 'done' && status !== 'blocked';
const it = (key, sig, make) => ({ key, sig, make });

export default class Office {
  async mount(root, hub) {
    this.hub = hub;
    this.root = root;
    // 사무실 레이아웃의 칸에 놓였을 때만 그린다. 레이아웃이 다른 것일 때는 뒤에서 돌지 않는다.
    if (hub.mod.place === 'none') {
      this.dead = true;
      return;
    }
    useH(hub.ui.h);
    A.useUrl(hub.mod && typeof hub.mod.url === 'function' ? (p) => hub.mod.url(p) : (p) => new URL(p, import.meta.url).href);
    A.preload();

    this.desk = {}; // 에이전트 -> 책상 번호. 살아 있는 동안 바뀌지 않는다
    this.who = {}; // 에이전트 -> 어느 직원인지
    this.at = {}; // 걷는 것 -> { spot, x, y, fromX, fromY, until, dur, face }
    this.seen = {}; // 에이전트 -> 지난번에 본 것
    this.lastWork = {};
    this.workSince = {};
    this.idleSince = {};
    this.blockedSince = {};
    this.done = {}; // 에이전트 -> 끝낸 때
    this.finishes = []; // 피자를 부를 끝냄들
    this.party = null;
    this.leaving = {}; // 에이전트 -> 직원: 상자를 들고 나가는 중
    this.away = [];
    this.hovered = null;
    this.started = false;
    this.cat = { goal: 'sit', desk: null, since: Date.now() };
    this.incident = Date.now();
    this.month = { month: monthOf(new Date()), by: {} };
    this.ticks = 0;

    this.stage = div('stage', null);
    this.box = div('office', null, this.stage);
    root.replaceChildren(this.box);
    this.scene = new Scene(this.stage);

    this.box.addEventListener('click', (e) => {
      const hit = e.target.closest && e.target.closest('[data-agent]');
      if (hit) this.open(hit.dataset.agent);
    });
    const hover = (e) => {
      const hit = e.target.closest && e.target.closest('[data-hover]');
      this.hover(hit ? hit.dataset.hover : null);
    };
    this.box.addEventListener('pointerover', hover);
    this.box.addEventListener('focusin', hover);
    this.box.addEventListener('pointerleave', () => this.hover(null));
    this.box.addEventListener('focusout', (e) => {
      if (!this.box.contains(e.relatedTarget)) this.hover(null);
    });

    // 크기가 바뀌면 다음 그림 때 다시 맞춘다 (관찰 콜백 안에서 크기를 또 바꾸면 브라우저가 경고한다).
    this.resize = new ResizeObserver(() => {
      if (this.frame) return;
      this.frame = requestAnimationFrame(() => {
        this.frame = 0;
        this.render();
      });
    });
    this.resize.observe(this.box);
    // 에이전트의 상태(activity)가 바뀌면 앱이 update()를 부른다.
    hub.on('tabs', () => this.render());
    hub.on('visible', () => this.render());
    hub.every(250, () => this.tick());
    hub.every(9000, () => {
      if (this.wanderCat()) this.render();
    });

    this.render();
    await this.load();
    this.render();
  }

  update() {
    this.render();
  }

  unmount() {
    this.dead = true;
    if (this.resize) this.resize.disconnect();
    if (this.frame) cancelAnimationFrame(this.frame);
    if (this.scene) this.scene.clear();
  }

  async load() {
    const store = this.hub.storage;
    try {
      const saved = Number(await store.get('incident', 0));
      if (saved > 0) this.incident = saved;
      else await store.set('incident', this.incident);
      const month = await store.get('month', null);
      if (month && month.month === monthOf(new Date()) && month.by) this.month = month;
    } catch (e) {
      console.warn('[office] storage', e);
    }
  }

  save(key, value) {
    Promise.resolve()
      .then(() => this.hub.storage.set(key, value))
      .catch((e) => console.warn('[office] storage', e));
  }

  // 250ms마다: 말풍선 글자를 넘기고, 1초마다 장면을 다시 맞춘다 (낮잠·경보·끝냄은 시간이 지나야 바뀐다).
  tick() {
    const now = Date.now();
    for (const node of this.stage.querySelectorAll('[data-frames]')) {
      const text = frameAt(JSON.parse(node.dataset.frames), Number(node.dataset.period), now);
      if (node.textContent !== text) node.textContent = text;
    }
    this.ticks += 1;
    if (this.ticks % 4 === 0) this.render();
  }

  hover(key) {
    if (key === this.hovered) return;
    this.hovered = key;
    this.render();
  }

  open(key) {
    const a = this.list && this.list.find((x) => x.key === key);
    if (!a) return;
    try {
      Promise.resolve(this.hub.run('agent.terminal', { id: a.id })).catch((e) => this.hub.ui.toast(String(e && e.message ? e.message : e), { type: 'error' }));
    } catch (e) {
      this.hub.ui.toast(String(e && e.message ? e.message : e), { type: 'error' });
    }
  }

  // 앱이 아는 에이전트. activity가 없는 옛 앱이면 status로 짐작한다.
  readAgents() {
    const all = typeof this.hub.agents === 'function' ? this.hub.agents() || [] : [];
    return all.map((a) => ({
      key: String(a.id),
      id: a.id,
      name: a.name || '',
      project: a.projectName || '',
      projectId: a.projectId,
      role: a.role || '',
      icon: a.icon || '',
      engine: a.engine || '',
      engineLabel: a.engineLabel || a.engine || '',
      raw: ['working', 'attention', 'idle'].includes(a.activity) ? a.activity : a.status === 'busy' ? 'working' : 'idle',
      status: 'idle',
    }));
  }

  // 지금 사람이 보고 있는 에이전트 터미널 (창이 보일 때만).
  focusedAgents() {
    const out = new Set();
    const hub = this.hub;
    if (typeof hub.tabs !== 'function' || (typeof hub.visible === 'function' && !hub.visible())) return out;
    for (const tab of hub.tabs() || []) {
      if (!tab.active) continue;
      const panes = tab.panes || [];
      for (const p of panes) if (p.agentId != null && (p.focused || panes.length === 1)) out.add(String(p.agentId));
    }
    return out;
  }

  // 언제부터 일했는지·쉬었는지·기다렸는지, 끝냄과 피자, 이달의 직원, 사고 표지판.
  track(list, now, focused) {
    for (const a of list) {
      const id = a.key;
      if (a.raw === 'working') {
        this.lastWork[id] = now;
        this.workSince[id] ??= now;
      }
      let eff = a.raw;
      if (eff === 'idle' && this.lastWork[id] && now - this.lastWork[id] < IDLE_GRACE) eff = 'working';
      const was = this.seen[id] && this.seen[id].eff;
      if (eff === 'working') delete this.done[id];
      else {
        if (was === 'working' && now - (this.workSince[id] ?? now) >= DONE_AFTER) this.finish(a, now);
        delete this.workSince[id];
      }
      const done = this.done[id];
      if (done && (now - done > DONE_FOR || (focused.has(id) && now - done > DONE_SEEN))) delete this.done[id];
      a.status = this.done[id] ? 'done' : eff === 'working' ? 'working' : eff === 'attention' ? 'blocked' : 'idle';
      if (a.status === 'idle') this.idleSince[id] ??= now;
      else delete this.idleSince[id];
      if (a.status === 'blocked') this.blockedSince[id] ??= now;
      else delete this.blockedSince[id];
      this.seen[id] = { eff };
    }
    this.finishes = this.finishes.filter((t) => now - t < PARTY_WINDOW);
    if (!this.party && this.finishes.length >= PARTY_FINISHES) {
      this.party = { start: now };
      this.finishes = [];
      this.hub.after(PARTY_LENGTH + 50, () => {
        this.party = null;
        this.render();
      });
    }
  }

  finish(a, now) {
    this.done[a.key] = now;
    this.finishes.push(now);
    const month = monthOf(new Date(now));
    if (this.month.month !== month) this.month = { month, by: {} };
    const row = this.month.by[a.key] || { n: 0 };
    this.month.by[a.key] = { n: row.n + 1, name: a.name, project: a.project, who: this.who[a.key] };
    this.save('month', this.month);
  }

  // 책상은 한 번 주면 바꾸지 않는다 (가장 낮은 빈 번호부터). 없어진 에이전트는 상자를 들고 나간다.
  seat(list) {
    const live = new Set(list.map((a) => a.key));
    const gone = [];
    for (const k of Object.keys(this.desk)) {
      if (live.has(k)) continue;
      if (this.started && this.at[k]) gone.push({ key: k, who: this.who[k], from: this.at[k] });
      for (const map of [this.desk, this.at, this.who, this.seen, this.lastWork, this.workSince, this.idleSince, this.blockedSince, this.done]) delete map[k];
    }
    const taken = new Set(Object.values(this.desk));
    for (const a of list) {
      if (a.key in this.desk) continue;
      let i = 0;
      while (taken.has(i)) i++;
      this.desk[a.key] = i;
      taken.add(i);
    }
    return gone;
  }

  // 누가 누구인지: 에이전트 번호로 직원을 고르고, 그 직원이 이미 와 있으면 다음 직원.
  cast(list) {
    const taken = new Set(Object.values(this.who));
    for (const a of list) {
      if (this.who[a.key]) continue;
      let i = A.hashOf(`agent-${a.key}`) % A.CAST.length;
      for (let n = 0; n < A.CAST.length && taken.has(A.CAST[i]); n++) i = (i + 1) % A.CAST.length;
      this.who[a.key] = A.CAST[i];
      taken.add(A.CAST[i]);
    }
  }

  // 걷기를 시작한다 (자리가 바뀌었을 때). start: 새로 온 것이 처음 서는 곳 (문).
  walk(key, spot, x, y, speed, start, force = false) {
    const now = Date.now();
    const fresh = !this.at[key] && Boolean(start);
    const at = this.at[key] ?? (start ? { ...start, spot: null } : null);
    if (!at) return (this.at[key] = { spot, x, y, fromX: x, fromY: y, until: 0, dur: 0 });
    if (at.spot === spot && at.x === x && at.y === y) return at;
    if (this.snap && !fresh && !force) return (this.at[key] = { spot, x, y, fromX: x, fromY: y, until: 0, dur: 0, face: at.face });
    const dur = Math.max(400, Math.hypot(x - at.x, y - at.y) / speed);
    this.at[key] = { spot, x, y, fromX: at.x, fromY: at.y, until: now + dur, dur, face: at.face, fresh };
    if (spot === 'door' || fresh) this.doorUntil = Math.max(this.doorUntil ?? 0, now + dur);
    this.hub.after(dur + 30, () => this.render());
    return this.at[key];
  }

  // 방을 왼쪽에서 오른쪽으로 늘어놓고 가운데 둔다. 좁으면 문 옆과 소파 옆의 것부터 뺀다.
  geometry(W, H, n, front, when) {
    const P = A.P;
    const S = A.S;
    const floorY = H - 30;
    const wallBottom = floorY - 14 * P;
    const slot = A.SLOT * P;
    const back = Math.max(0, n - front);
    const desksW = Math.max(front, back ? back + 0.5 : 0) * slot;
    const row = [
      ['door', A.w('door'), 6], ['umbrellas', A.w('umbrellas'), 6, 5], ['plantL', A.w('fig'), 4, 1],
      ['desks', desksW, 10], ['counter', A.w('counter'), 30], ['cooler', A.w('cooler'), 30],
      ['couch', A.w('couch-lavender'), 6], ['lamp', A.w('floorlamp'), 6, 4], ['tree', A.w('cattree'), 8, 3],
      ['plantR', A.w('monstera'), 0, 2],
    ].map(([key, w, gap, drop = 0]) => ({ key, w, gap: gap * S, drop }));
    const total = () => row.reduce((sum, p) => sum + p.w + p.gap, 0);
    for (let d = 5; d > 0 && total() > W - 24; d--) {
      const i = row.findIndex((p) => p.drop === d);
      if (i >= 0) row.splice(i, 1);
    }
    const fits = total() <= W - 24;
    const SW = fits ? W : Math.ceil(total() + 24);
    const at = {};
    let x = Math.max(12, Math.round((SW - total()) / 2));
    for (const p of row) {
      at[p.key] = x;
      x += p.w + p.gap;
    }
    const x0 = at.desks;
    const deskPos = (i) =>
      i < front ? { x: x0 + i * slot, y: floorY, back: false } : { x: x0 + (i - front) * slot + slot / 2, y: floorY - 10 * P, back: true };
    const wallBase = wallBottom + 2 * P; // 벽에 붙여 세우는 것의 바닥
    return {
      P, S, W: SW, H, fits, front, n, when, floorY, wallBottom, wallBase, slot, x0, deskPos, at,
      zoneX: at.counter, coolerX: at.cooler, couchX: at.couch, doorX: at.door, start: at.door, end: x,
      door: { x: at.door + A.w('door') / 2, y: wallBase + 2 * S },
    };
  }

  // 높이로 크기(P)를 정한다 (170–209: 3, 210–329: 4, 330~: 6). 방이 칸의 너비에 안 들어가면 차례로:
  // 한 단계 작게 → 책상 두 줄 (뒷줄은 앞줄에 가려서 미룬다) → 두 줄로 한 단계 작게 → 가장 작게(3).
  // 그래도 넘치면 옆으로 넘겨 본다.
  layout(W, H, n, when) {
    const base = H < 210 ? 3 : H < 330 ? 4 : 6;
    const one = Math.min(n, FRONT_ROW);
    const two = Math.max(2, Math.ceil(n / 2));
    const smaller = { 6: 4, 4: 3, 3: 3 };
    const tries = [[one, base], [one, smaller[base]], [two, base], [two, smaller[base]], [one, 3], [two, 3]];
    let g = null;
    const seen = new Set();
    for (const [front, p] of tries) {
      if (seen.has(`${front}@${p}`)) continue;
      seen.add(`${front}@${p}`);
      A.setScale(p);
      g = this.geometry(W, H, n, front, when);
      if (g.fits) return g;
    }
    return g;
  }

  // 고양이의 다음 자리: 빈 책상에서 낮잠, 아니면 바닥 어딘가에 앉는다.
  wanderCat() {
    const g = this.g;
    if (!g) return false;
    const c = this.cat;
    if (c.goal === 'sleep' && this.away.includes(c.desk) && Date.now() - c.since < 60000) return false;
    if (this.away.length && Math.random() < 0.45) {
      this.cat = { goal: 'sleep', desk: this.away[Math.floor(Math.random() * this.away.length)], since: Date.now() };
    } else {
      const span = g.couchX + A.w('couch-lavender') - g.x0;
      this.cat = { goal: 'sit', desk: null, x: Math.round(g.x0 + Math.random() * span), since: Date.now() };
    }
    return true;
  }

  render() {
    if (this.dead || !this.box) return;
    const hub = this.hub;
    const now = Date.now();
    const list = this.readAgents();
    this.list = list;
    const focused = this.focusedAgents();
    const gone = this.seat(list);
    this.cast(list);
    this.track(list, now, focused);
    if (this.started && typeof hub.visible === 'function' && !hub.visible()) return;

    const W = this.box.clientWidth;
    const H = this.box.clientHeight;
    if (W < 40 || H < 80) return;
    const today = new Date(now);
    const when = season(today);
    const n = Math.max(MIN_DESKS, list.length, ...Object.values(this.desk).map((i) => i + 1));
    const g = (this.g = this.layout(W, H, n, when));
    const S = g.S;
    const G = [g.W, H, g.P, g.front, n, g.x0, hub.lang ? hub.lang() : 'en'].join('|');
    this.snap = this.started && this.geo !== G;
    if (this.snap) this.wanderCat();
    this.geo = G;
    this.stage.style.width = `${g.W}px`;
    this.stage.style.height = `${H}px`;
    this.box.classList.toggle('is-wide', !g.fits);

    for (const leaver of gone) {
      this.leaving[leaver.key] = leaver.who;
      this.at[`leave:${leaver.key}`] = { ...leaver.from, spot: null, until: 0 };
      this.walk(`leave:${leaver.key}`, 'door', g.door.x, g.door.y, WALK_SPEED, null, true);
      this.at[`leave:${leaver.key}`].from = { x: leaver.from.x, y: leaver.from.y };
    }

    const byDesk = {};
    for (const a of list) byDesk[this.desk[a.key]] = a;

    // 피자: 배달원이 들고 들어와 조리대에 두고 나간다.
    const party = this.party;
    const counter = { x: g.zoneX - 10 * S, y: g.floorY };
    const trip = party ? Math.max(400, Math.hypot(counter.x - g.door.x, counter.y - g.door.y) / WALK_SPEED) : 0;
    const pizzaHere = Boolean(party) && now >= party.start + trip;

    // 저마다 갈 곳. 오래 쉰 사람은 자리가 있으면 소파로, 나머지는 정수기(피자)에 양쪽으로 번갈아 모인다.
    const idle = list.filter((a) => a.status === 'idle').sort((a, b) => this.idleSince[a.key] - this.idleSince[b.key]);
    const nappers = pizzaHere ? [] : idle.filter((a) => now - this.idleSince[a.key] > NAP_AFTER).slice(0, COUCH_SEATS);
    const chatters = idle.filter((a) => !nappers.includes(a));
    const place = {};
    nappers.forEach((a, k) => {
      place[a.key] = { spot: 'couch', x: g.couchX + (17 + k * 26) * S, y: g.floorY - 8 * S, face: 1 };
    });
    const gather = pizzaHere
      ? { left: g.zoneX - 12 * S, right: g.zoneX + A.w('counter') + 12 * S }
      : { left: g.coolerX - 13 * S, right: g.coolerX + A.w('cooler') + 13 * S };
    chatters.forEach((a, k) => {
      const left = k % 2 === 0;
      const ring = Math.floor(k / 2) * 20 * S;
      place[a.key] = { spot: pizzaHere ? 'pizza' : 'cooler', x: left ? gather.left - ring : gather.right + ring, y: g.floorY, face: left ? 1 : -1 };
    });
    for (const a of list) {
      const d = g.deskPos(this.desk[a.key]);
      place[a.key] ??= { spot: 'desk', x: d.x + A.CHAIR.seat * S, y: d.y, face: 1 };
    }
    const occupied = new Set(list.filter((a) => place[a.key].spot === 'desk').map((a) => this.desk[a.key]));
    this.away = Array.from({ length: n }, (_, i) => i).filter((i) => !occupied.has(i));
    if (this.cat.goal === 'sleep' && !this.away.includes(this.cat.desk)) this.wanderCat();

    const alarmed = list.filter((a) => a.status === 'blocked' && now - (this.blockedSince[a.key] ?? now) > ALARM_AFTER);
    if (alarmed.length && now - this.incident > 60000) {
      this.incident = now;
      this.save('incident', now);
    }
    const people = list.map((a) => {
      const p = place[a.key];
      const at = this.walk(a.key, p.spot, p.x, p.y, WALK_SPEED, this.started ? g.door : null);
      const seated = at.spot === 'desk' && now >= at.until;
      return { a, at, y: at.y, back: g.deskPos(this.desk[a.key]).back, seated, desk: this.desk[a.key], sitting: seated && sits(a.status), place: p };
    });
    const sitting = new Set(people.filter((p) => p.sitting).map((p) => p.desk));
    const personItems = new Map(people.map((p) => [p.a.key, this.person(p.a, p.at, g, p.place.face, alarmed.includes(p.a), now)]));

    const hour = today.getHours();
    const items = [
      ...this.room(g, sky(hour), list, now, when, alarmed.length > 0, today),
      ...[true, false].flatMap((back) => [
        ...Array.from({ length: n }, (_, i) => i)
          .filter((i) => g.deskPos(i).back === back)
          .map((i) => it(`chair:${i}`, G, () => A.still(A.CHAIRS[i % A.CHAIRS.length], g.deskPos(i).x, g.deskPos(i).y))),
        ...people.filter((p) => p.seated && p.back === back).map((p) => personItems.get(p.a.key)),
        ...Array.from({ length: n }, (_, i) => i)
          .filter((i) => g.deskPos(i).back === back)
          .map((i) => this.deskAt(i, g, byDesk[i], sitting.has(i), focused, now, G)),
      ]),
      ...this.lounge(g, pizzaHere, when, G),
      ...people.filter((p) => !p.seated).sort((a, b) => a.y - b.y).map((p) => personItems.get(p.a.key)),
      ...this.leavers(g, now),
      party ? this.courier(party, counter, trip, g, now) : null,
      this.kitty(g),
      lightsDown(hour) ? this.night(g, byDesk, n, when, G) : null,
      alarmed.length
        ? it('alarm', `${G}|${this.desk[alarmed[0].key]}`, () => D.alarm(g.W, H, g.deskPos(this.desk[alarmed[0].key]).x + (A.DESK.x + 30) * S))
        : null,
      this.thought(list, g),
      list.length ? null : it('empty', G, () => div('a center empty-sign', { left: g.W / 2 - 160, top: g.wallBottom - 36, width: 320 }, hub.pick(T.empty))),
    ];
    this.scene.sync(items);
    this.started = true;
  }

  // 벽과 바닥, 벽에 거는 것.
  room(g, s, list, now, when, alarmOn, today) {
    const { P, S, W, H, wallBottom, zoneX } = g;
    const G = this.geo;
    const pick = (t) => this.hub.pick(t);
    const rail = wallBottom - 9 * P;
    const items = [
      it('walls', G, () => {
        const kids = [
          div('a', { left: 0, top: rail, width: W, height: 9 * P, background: '#f0dcc2' }),
          div('a', { left: 0, top: rail - 3, width: W, height: 3, background: '#e0c7a6' }),
          div('a', { left: 0, top: wallBottom - 4, width: W, height: 4, background: '#b8906e' }),
          div('a', { left: 0, top: wallBottom, width: W, height: H - wallBottom, background: '#dcae7e' }),
        ];
        for (let x = 14; x < W; x += 28) kids.push(div('a', { left: x, top: rail + 4, width: 1, height: 9 * P - 10, background: '#e6cfb0' }));
        for (let y = wallBottom + 12; y < H; y += 14) kids.push(div('a', { left: 0, top: y, width: W, height: 1, background: '#cb9c6c' }));
        for (let i = 0, y = wallBottom; y < H; i++, y += 14)
          for (let x = (i % 2) * 60 + 20; x < W; x += 120) kids.push(div('a', { left: x, top: y, width: 1, height: 13, background: '#cb9c6c' }));
        return div('a', { left: 0, top: 0, width: W, height: H }, kids);
      }),
    ];

    // 벽을 따라: 방 위에는 창과 액자, 처음 몇 홀수 자리에 사고 표지판과 이달의 직원, 사이사이 매단 화분.
    // 칸이 넓으면 방 양옆에 가구와 창을 번갈아 둔다.
    const winH = Math.max(36, Math.min(96, rail - 44));
    // 벽이 아주 높으면 (방을 작게 그렸을 때) 벽에 거는 것을 조금 내려 빈 벽을 나눈다.
    const wy = Math.max(0, Math.round((rail - 160) / 2));
    const snow = when === 'winter';
    const skyKey = JSON.stringify(s);
    const days = Math.floor((now - this.incident) / DAY);
    const star = this.star();
    const specials = [
      (x) => it('incident', `${G}|${x}|${days}|${alarmOn}`, () => D.incidentSign(x + 12, wy + 16, winH, days, alarmOn, [pick(T.signAbove), pick(T.signBelow)])),
      (x) => it('month', `${G}|${x}|${JSON.stringify(star)}`, () => D.portrait(x + 18, wy + 10, winH + 6, star, [pick(T.month), pick(T.vacant)])),
    ];
    const clockX = zoneX - A.w('clock-cat') - 16;
    const busy = [
      [g.doorX - 14, g.doorX + A.w('door') + (g.at.umbrellas == null ? 14 : A.w('umbrellas') + 6 * S + 14)],
      [clockX - 14, zoneX + 164],
    ];
    const furniture = [...WALL_FURNITURE];
    const base = g.wallBase + 2 * S;
    const windowAt = (x, k) => it(`win:${k}`, `${G}|${x}|${skyKey}|${snow}`, () => D.windowPane(x, wy + 18, 120, winH, s, snow, k));
    let pictures = 0;
    let windows = 0;
    let wallN = 0;
    for (let x = 16, k = 0, side = 0; x < W - 40; ) {
      const hit = busy.find(([a, b]) => x + 120 > a && x < b);
      if (hit) {
        x = hit[1];
        continue;
      }
      const outside = x + 120 < g.start - 8 || x > g.end + 8;
      if (outside) {
        // 가구, 창, 가구, 창…
        const name = side++ % 2 === 0 ? furniture[0] : null;
        if (name && (x + A.w(name) < g.start - 8 || x > g.end + 8) && x + A.w(name) < W - 8) {
          furniture.shift();
          const fx = x;
          items.push(it(`wall:${wallN++}`, `${G}|${name}|${fx}`, () => D.against(name, fx, base)));
          x += A.w(name) + 16;
        } else if (x + 120 < W - 8) {
          items.push(windowAt(x, windows++));
          x += 136;
        } else break;
        continue;
      }
      if (x + 120 > W - 8) break;
      const sx = x;
      if (k % 2 === 1 && specials.length) items.push(specials.shift()(sx));
      else if (k % 5 === 4) {
        const pic = PICTURES[pictures++ % PICTURES.length];
        items.push(it(`pic:${pictures}`, `${G}|${sx}|${pic[0]}`, () => D.picture(sx + 60 - A.w(pic[0]) / 2, wy + 22, pic)));
      } else items.push(windowAt(sx, windows++));
      const gap = x + 170;
      const hang = HANGING[k % HANGING.length];
      if (!busy.some(([a, b]) => gap + 30 > a && gap - 30 < b) && gap + 30 < g.end)
        items.push(it(`hang:${k}`, `${G}|${gap}|${hang}`, () => D.hanging(hang, gap - A.w(hang) / 2)));
      k++;
      // 방 오른쪽 끝을 지나면 다시 촘촘하게.
      x = x + 220 > g.end - 60 ? Math.max(x + 136, g.end + 12) : x + 220;
    }
    const open = now < (this.doorUntil ?? 0);
    items.push(it('door', `${G}|${open}`, () => D.door(g.doorX, g.wallBase, open)));
    if (g.at.umbrellas != null) items.push(it('umbrellas', G, () => D.against('umbrellas', g.at.umbrellas, base)));
    const time = clockText(today);
    items.push(it('clock', `${G}|${time}`, () => D.clock(clockX, wy + 16, time)));
    const count = (st) => list.filter((a) => a.status === st).length;
    const napping = list.filter((a) => this.at[a.key] && this.at[a.key].spot === 'couch').length;
    const rows = [
      ['#4a90e0', pick(T.working), count('working')],
      ['#4faa68', pick(T.done), count('done')],
      ['#e86a6a', pick(T.waiting), count('blocked')],
      ['#9a93a8', pick(T.rest), count('idle') - napping],
      ['#8b78d6', pick(T.napping), napping, napping > 0],
      ['#e8604f', pick(T.pizza), null, Boolean(this.party)],
    ];
    items.push(it('board', `${G}|${wy}|${JSON.stringify(rows)}`, () => D.whiteboard(zoneX, wy + 14, rows, P <= 3)));
    // 걸레받이를 따라 도는 로봇 청소기.
    const lapA = g.x0;
    const lapB = Math.max(g.x0 + 60, g.zoneX - A.w('t-roomba') - 8);
    items.push(it('roomba', G, () => loop(A.still('t-roomba', lapA, wallBottom + 8 * S), 'sway', 0, lapB - lapA, Math.max(20000, (lapB - lapA) * 90), { easing: 'linear' })));
    if (when === 'winter' || when === 'newyear') items.push(it('lights', G, () => D.stringLights(W, 2)));
    if (when === 'newyear') items.push(it('banner', G, () => D.banner(W, rail - 30, 'HAPPY NEW YEAR', '#a98be8')));
    if (when === 'valentine') items.push(it('banner', G, () => D.banner(W, rail - 30, "♥  HAPPY VALENTINE'S  ♥", '#f08fa8')));
    return items;
  }

  // 이번 달에 가장 많이 끝낸 사람.
  star() {
    let best = null;
    for (const [key, row] of Object.entries(this.month.by || {})) if (!best || row.n > best.n) best = { key, ...row };
    if (!best || !best.n) return null;
    const who = this.who[best.key] || best.who || A.CAST[A.hashOf(best.key) % A.CAST.length];
    return { who, name: best.name || '?' };
  }

  // 부엌과 소파 쪽, 화분, 철마다 오는 것.
  lounge(g, pizzaHere, when, G) {
    const { S, at } = g;
    const f = g.floorY;
    const out = [
      it('rug', G, () => A.still('rug', g.coolerX + A.w('cooler') / 2 - A.w('rug') / 2, f + 10 * S)),
      it('counter', G, () => A.still('counter', at.counter, f)),
      pizzaHere ? it('pizza', G, () => A.still('pizza-open', at.counter + 15 * S, f - 26 * S)) : null,
      it('cooler', G, () => A.still('cooler', at.cooler, f)),
      it('couch', G, () => A.still('couch-lavender', at.couch, f)),
      at.lamp == null ? null : it('lamp', G, () => A.still('floorlamp', at.lamp, f)),
      at.tree == null
        ? null
        : it('cattree', G, () => div('a', { left: 0, top: 0 }, A.still('cattree', at.tree, f), A.still('t-catbowl', at.tree - 6 * S, f + 5 * S), A.still('t-yarn', at.tree + 30 * S, f + 6 * S))),
      at.plantR == null ? null : it('monstera', G, () => A.still('monstera', at.plantR, f)),
      at.plantL == null ? null : it('plantL', `${G}|${when}`, () => (when === 'winter' ? A.still('xmastree', at.plantL - 5 * S, f) : A.still('fig', at.plantL, f))),
    ];
    if (when === 'halloween') {
      const spots = [at.plantL == null ? null : at.plantL + 14 * S, at.plantR == null ? null : at.plantR - 16 * S, at.couch - 22 * S];
      spots.forEach((x, k) => x != null && out.push(it(`pumpkin:${k}`, G, () => A.still('pumpkin', x, f + 4 * S))));
    }
    return out;
  }

  // 책상: 모니터, 그 위의 종과 장난감, 키보드와 머그, 역할이 적힌 메모지, 앉은 사람의 명패.
  // 앉아 있으면 의자 팔걸이를 여기서 한 번 더 그려 사람 위에 덮는다.
  deskAt(i, g, a, sitting, focused, now, G) {
    const S = g.S;
    const pos = g.deskPos(i);
    const st = a ? a.status : null;
    const away = Boolean(a) && (!this.at[a.key] || this.at[a.key].spot !== 'desk');
    const done = st === 'done' && !away;
    const worked = a && st === 'working' && this.workSince[a.key] ? now - this.workSince[a.key] : 0;
    const overtime = worked > MUGS_AFTER;
    const isFocused = Boolean(a) && focused.has(a.key);
    const sig = [G, i, pos.back, sitting, a ? [a.key, a.name, a.project, a.icon, a.role, a.engine, st, away, overtime, isFocused] : null].join('|');
    return it(`desk:${i}`, sig, () => {
      const floor = DESK_TOP * S; // 이 상자 안의 바닥선
      const dx = A.DESK.x * S;
      const surf = floor - A.surface(i);
      const mx = dx + A.DESK.monitor * S;
      const top = surf - A.h(A.MONITORS[0]) + S; // 모니터 윗변에 살짝 걸친다
      const bellX = mx + S;
      const mug = (a && A.MUGS[a.engine]) || 't-mug';
      const hit = a ? 'hit' : null;
      const bell = A.still('t-bell', bellX, top);
      if (done) loop(bell, 'sway', -1.5, 1.5, 80);
      const ding = done ? loop(div('a bold ding', { left: bellX - 6 * S, top: top - 24 * S }, 'ding!'), 'fade', 0.45, 1, 320) : null;
      const kids = [
        sitting ? A.still(`${A.CHAIRS[i % A.CHAIRS.length]}-front`, 0, floor) : null,
        A.still(A.deskOf(i), dx, floor, S, hit),
        A.still(A.MONITORS[i % A.MONITORS.length], mx, surf, S, hit),
        this.screen(away ? 'idle' : st, away, mx, surf),
        A.still(A.TOYS[(i * 5 + 2) % A.TOYS.length], mx + 15 * S, top),
        bell,
        A.still('t-keyboard', dx + 2 * S, surf + S),
        A.still(mug, dx + 19 * S, surf + 2 * S),
        overtime ? A.still('t-mug', dx + 27 * S, surf + 3 * S) : null,
        overtime ? A.still(mug, dx + 23 * S, surf - 6 * S) : null,
        a && a.role ? div('a sticky', { left: dx + 8 * S, top: surf + 13 * S, width: 24 * S, height: 8 * S }, div('clip-text', null, a.role)) : null,
        // 뒷줄 명패는 모니터 위에 둔다. 칸이 낮으면 장면 위쪽 끝에 붙인다.
        a ? this.plate(a, isFocused, dx, pos.back ? Math.max(top - 16 * S - 18, 2 - (pos.y - floor)) : floor + 6, g) : null,
        ding,
        done ? this.confetti(a.key, floor) : null,
      ];
      const attrs = a ? { 'data-agent': a.key } : null;
      return el('div', 'a desk', { left: pos.x, top: pos.y - floor, width: A.SLOT * g.P, height: floor + 28 }, attrs, kids);
    });
  }

  // 모니터에 뜬 것. (mx, surf): 모니터 받침 왼쪽 끝과 책상 면.
  screen(st, screensaver, mx, surf) {
    const S = A.S;
    const [sx, sy, sw, sh] = A.DESK.screen;
    const box = { left: mx + sx * S, top: surf - sy * S, width: sw * S, height: sh * S };
    if (st === 'working')
      return div('a clip-box', box, CODE.map((c, k) =>
        loop(div('a', { left: S * (k % 2 === 0 ? 2 : 4), top: S * (1.5 + 3 * k), height: S * 1.5, width: 2 * S, borderRadius: S, background: c }),
          'grow', 2 * S, S * (17 - (k % 2) * 4), 700 + k * 260, { easing: 'linear' })));
    if (st === 'blocked')
      return loop(div('a center bold', { ...box, background: '#5a2233', fontSize: 7 * S, color: '#ff8a8a' }, '!'), 'fade', 0.4, 1, 350);
    if (st === 'done') return div('a center bold', { ...box, background: '#1f4a36', fontSize: 6.5 * S, color: '#8af0a8' }, '✓');
    return div('a clip-box', box,
      screensaver ? loop(div('a', { left: 0, top: S * 6, width: S * 2, height: S * 2, borderRadius: '50%', background: '#7fb8f0' }), 'sway', S * 2, S * 19, 2500) : null);
  }

  // 소식을 볼 때까지 책상 위로 떨어지는 색종이.
  confetti(seed, floor) {
    const S = A.S;
    const h = A.hashOf(seed);
    return Array.from({ length: 16 }, (_, k) => {
      const r = ((h >>> (k % 24)) ^ Math.imul(k + 1, 2654435761)) >>> 0;
      const x = (10 + (r % 70)) * S;
      const period = 1100 + ((r >>> 3) % 900);
      const fall = loop(div('a', { left: x, top: 0, width: 2 * S, height: k % 3 === 0 ? 4 * S : 2 * S }), 'fall',
        floor - 76 * S - (k % 5) * 8, floor - 2 * S, period, { delay: -((r >>> 7) % period) });
      fall.append(loop(div('a', { left: 0, top: 0, width: '100%', height: '100%', borderRadius: S / 2, background: CONFETTI[k % CONFETTI.length] }),
        'sway', -4, 4, 250 + ((r >>> 5) % 200)));
      return fall;
    });
  }

  // 명패: 상태 점, 역할 표시, "프로젝트 · 에이전트". 사람이 보고 있는 에이전트는 크림색.
  plate(a, focused, left, top, g) {
    const tile = TILES[A.hashOf(`project-${a.projectId}`) % TILES.length];
    const label = a.project ? `${a.project} · ${a.name}` : a.name;
    return el('button', `a hit plate${focused ? ' is-focused' : ''}`, { left, top, maxWidth: (A.SLOT - 8) * g.P },
      { type: 'button', 'data-agent': a.key, 'data-hover': a.key, 'aria-label': `${label} — ${this.hub.pick(DOING[a.status] || DOING.idle)}` },
      div('dot', { background: STATUS[a.status] || STATUS.idle }),
      div('tile center', { background: tile }, a.icon ? a.icon.slice(0, 2) : null),
      div('clip-text', null, label));
  }

  // 걷는 것의 겉상자: 두 발 사이가 (x, y).
  walkBox(at, w, h, extra = {}) {
    return {
      x: at.x, y: at.y, ax: w / 2, ay: h, w, h, dur: at.dur,
      from: at.fresh || at.from ? at.from || { x: at.fromX, y: at.fromY } : null,
      ...extra,
    };
  }

  // 가슴 앞에 든 것 (보는 쪽으로).
  carried(name, face) {
    const S = A.S;
    const mid = (A.BOX_W / 2) * S;
    return A.still(name, face > 0 ? mid + 3 * S : mid - 3 * S - A.w(name), (A.BOX_H - 10) * S);
  }

  // 없어진 에이전트가 상자를 들고 나간다.
  leavers(g, now) {
    const S = g.S;
    return Object.entries(this.leaving).map(([k, who]) => {
      const at = this.at[`leave:${k}`];
      if (!at || now >= at.until) {
        delete this.leaving[k];
        delete this.at[`leave:${k}`];
        return null;
      }
      const face = Math.sign(at.x - at.fromX) || -1;
      return {
        key: `leave:${k}`,
        sig: `${this.geo}|${face}|${who}`,
        walk: this.walkBox(at, A.BOX_W * S, A.BOX_H * S),
        make: () => [A.actor(who, face < 0 ? 'walk-l' : 'walk'), this.carried('t-plantbox', face)],
      };
    });
  }

  courier(party, counter, trip, g, now) {
    const S = g.S;
    const stay = 2500;
    const leaving = now >= party.start + trip + stay;
    if (now >= party.start + 2 * trip + stay + 100) return null;
    if (!leaving && this.partyTimer !== party.start) {
      this.partyTimer = party.start;
      this.hub.after(party.start + trip + stay - now + 20, () => this.render());
    }
    const goal = leaving ? g.door : counter;
    const at = this.walk('courier', leaving ? 'door' : 'counter', goal.x, goal.y, WALK_SPEED, g.door);
    const walking = now < at.until;
    const face = walking ? Math.sign(at.x - at.fromX) || 1 : 1;
    return {
      key: 'courier',
      sig: `${this.geo}|${walking}|${face}|${leaving}`,
      walk: this.walkBox(at, A.BOX_W * S, A.BOX_H * S),
      make: () => [
        A.actor('courier', walking ? (face < 0 ? 'walk-l' : 'walk') : 'stand'),
        leaving ? null : this.carried('t-pizzabox', face),
        walking ? null : div('a bubble', { left: (A.BOX_W * S) / 2 - 4, top: (A.BOX_H - A.HEAD) * S - 20, color: '#e8604f' }, 'pizza! 🍕'),
      ],
    };
  }

  // 사람 하나. 걷는 상자 안에 몸, 땀, 말풍선.
  person(a, at, g, placeFace, alarmed, now) {
    const S = g.S;
    const who = this.who[a.key];
    const napping = at.spot === 'couch';
    const walking = now < at.until;
    const face = walking ? Math.sign(at.x - at.fromX) || 1 : placeFace;
    at.face = face;
    const st = a.status;
    const side = face < 0 ? '-l' : '';
    const chatting = at.spot === 'cooler' || at.spot === 'pizza';
    const doing = walking ? `walk${side}` : chatting ? `drink${side}` : napping ? 'nap' : st === 'done' ? 'cheer' : st === 'blocked' ? 'help' : sits(st) ? 'type' : 'help';
    // 타자는 앉은 자세다: 의자 위로 올라가 발이 뜬다.
    const lift = doing === 'type' ? A.CHAIR.rise * S : 0;
    at.lift = lift;
    const sweaty = doing === 'type' && this.workSince[a.key] && now - this.workSince[a.key] > SWEAT_AFTER;
    const pal = A.hashOf(a.key);
    let bubble = null;
    if (walking) bubble = null;
    else if (at.spot === 'pizza') bubble = 'pizza';
    else if (at.spot === 'cooler') bubble = 'chat';
    else if (napping) bubble = 'nap';
    else if (alarmed) bubble = 'alarm';
    else if (st === 'blocked') bubble = 'blocked';
    else if (st === 'done') bubble = 'done';
    const BW = A.BOX_W * S;
    const BH = A.BOX_H * S;
    return {
      key: `p:${a.key}`,
      sig: [this.geo, who, doing, alarmed && !walking, sweaty, bubble].join('|'),
      walk: this.walkBox(at, BW, BH, {
        cls: 'hit',
        data: { agent: a.key, hover: a.key },
        label: `${a.project ? `${a.project} · ` : ''}${a.name}`,
      }),
      make: () => {
        let body = A.actor(who, doing);
        if (lift) body = div('a fill', { top: -lift }, body);
        if (alarmed && !walking) body = loop(div('a fill', null, body), 'bob', 0, -2 * S, 150);
        const sweat = sweaty
          ? [0, 1].map((k) =>
              loop(div('a', { left: (A.BOX_W / 2 + (k ? 9 : -12)) * S, top: 0, width: 2 * S, height: 3 * S, borderRadius: 2 * S, background: '#8fd0f5' }),
                'fall', (A.BOX_H - 46 + k * 2) * S - lift, (A.BOX_H - 36 + k * 2) * S - lift, 900 + k * 300, { easing: 'ease-in' }))
          : [];
        const top = (A.BOX_H - A.HEAD) * S - 20 - lift;
        const speech = (color, t = top) => div('a bubble', { left: BW / 2 - 4, top: t, color });
        let b = null;
        if (bubble === 'pizza') b = frames(speech('#e8604f'), rotate(PIZZA_CHAT, pal % PIZZA_CHAT.length), 1800 + (pal % 900));
        else if (bubble === 'chat') b = frames(speech('#5b4a5e'), rotate(CHAT, pal % CHAT.length), 2200 + (pal % 1500));
        else if (bubble === 'nap') b = frames(speech('#8b78d6'), ['z', 'zZ', 'zZz', 'zZ'], 900);
        else if (bubble === 'alarm') b = loop(speech('#e05252'), 'fade', 0.5, 1, 200);
        else if (bubble === 'blocked') b = loop(speech('#e05252'), 'fade', 0.5, 1, 350);
        else if (bubble === 'done') b = speech('#2f9a50', top - 4 * S);
        if (bubble === 'alarm') b.textContent = 'HELP!!';
        if (bubble === 'blocked') b.textContent = '!';
        if (bubble === 'done') b.textContent = '✓';
        return [body, ...sweat, b];
      },
    };
  }

  // 사람 위에 올리면: 누구인지 생각 구름에. 앱의 겉모습(테마 색)을 따른다.
  thought(list, g) {
    const a = this.hovered && list.find((x) => x.key === this.hovered);
    const at = a && this.at[a.key];
    if (!a || !at) return null;
    const S = g.S;
    const box = this.scene.get(`p:${a.key}`);
    const feetX = box ? box.offsetLeft + (A.BOX_W / 2) * S : at.x;
    const feetY = box ? box.offsetTop + A.BOX_H * S : at.y;
    const head = feetY - A.HEAD * S - (at.lift || 0);
    const status = at.spot === 'couch' ? 'napping' : a.status;
    const doing = this.hub.pick(DOING[status] || DOING.idle);
    const left = Math.max(4, Math.min(g.W - 264, feetX - 20));
    const top = Math.max(2, head - 64);
    const sig = [this.geo, a.key, a.name, a.role, a.project, a.engineLabel, status, Math.round(left), Math.round(top)].join('|');
    return it('thought', sig, () =>
      div('a thought', { left, top },
        div('thought-cloud', null,
          div('thought-name clip-text', null, `💭 ${a.name}`),
          div('thought-meta clip-text', null, [a.role, a.project, a.engineLabel].filter(Boolean).join(' · ')),
          div('thought-doing', null, div('dot', { background: STATUS[a.status] || STATUS.idle }), doing),
          div('thought-hint', null, this.hub.pick(T.open))),
        div('thought-puff', { left: 16, bottom: -9, width: 7, height: 7 }),
        div('thought-puff', { left: 22, bottom: -16, width: 4, height: 4 })));
  }

  kitty(g) {
    const S = g.S;
    const c = this.cat;
    const onDesk = c.goal === 'sleep' && c.desk != null && c.desk < g.n;
    const pos = onDesk ? g.deskPos(c.desk) : null;
    const x = onDesk ? pos.x + (A.DESK.x + 16) * S : (c.x ?? g.couchX - 20 * S);
    const y = onDesk ? pos.y - A.surface(c.desk) + 4 * S : g.floorY + 2 * S;
    const at = this.walk('cat', `${c.goal}-${c.desk}-${c.since}`, x, y, CAT_SPEED);
    const walking = Date.now() < at.until;
    if (walking) at.face = Math.sign(at.x - at.fromX) || 1;
    const side = (at.face ?? 1) < 0 ? '-l' : '';
    const doing = (walking ? 'walk' : onDesk ? 'sleep' : 'sit') + side;
    return {
      key: 'cat',
      sig: `${this.geo}|${doing}|${onDesk && !walking}`,
      walk: this.walkBox(at, A.CAT_W * S, A.CAT_H * S),
      make: () => [
        A.kitty(doing),
        onDesk && !walking ? frames(div('a bold', { left: (A.CAT_W / 2 + 12) * S, top: 0, fontSize: 9, color: '#8b78d6' }), ['z', 'zz', 'zzz', ''], 800) : null,
      ],
    };
  }

  // 해가 지면: 방이 어두워지고, 스탠드가 켜지고, 일하는 화면이 빛난다.
  night(g, byDesk, n, when, G) {
    const { S, W, H } = g;
    const [sx, sy, sw, sh] = A.DESK.screen;
    const glows = [];
    for (let i = 0; i < n; i++) {
      const a = byDesk[i];
      if (!a || !this.at[a.key] || this.at[a.key].spot !== 'desk' || a.status === 'idle') continue;
      glows.push([i, a.status]);
    }
    return it('night', `${G}|${JSON.stringify(glows)}|${when}|${g.at.lamp}`, () => {
      const kids = [div('a', { left: 0, top: 0, width: W, height: H, background: '#1c1440', opacity: 0.42 })];
      if (when === 'winter' || when === 'newyear') kids.push(D.stringLights(W, 2));
      if (g.at.lamp != null) {
        const lx = g.at.lamp + A.w('floorlamp') / 2;
        const ly = g.floorY - A.h('floorlamp') + 8 * S;
        kids.push(div('a', { left: lx - 34 * S, top: ly - 26 * S, width: 68 * S, height: 68 * S, borderRadius: '50%', background: '#ffd98a', opacity: 0.16 }));
        kids.push(div('a', { left: lx - 18 * S, top: ly - 12 * S, width: 36 * S, height: 36 * S, borderRadius: '50%', background: '#ffe2a0', opacity: 0.2 }));
      }
      for (const [i, st] of glows) {
        const pos = g.deskPos(i);
        const mx = pos.x + (A.DESK.x + A.DESK.monitor) * S;
        const surf = pos.y - A.surface(i);
        // 빛만: 단단한 것을 두면 책상 앞을 지나는 사람 위에 덮인다.
        kids.push(div('a', { left: mx + (sx - 8) * S, top: surf - (sy + 8) * S, width: (sw + 16) * S, height: (sh + 16) * S, borderRadius: 12 * S,
          background: { working: '#8fc0ff', blocked: '#ff8a8a', done: '#8af0a8' }[st] || '#8fc0ff', opacity: 0.26 }));
      }
      return div('a', { left: 0, top: 0, width: W, height: H }, kids);
    });
  }
}
