// 퀘스트 게시판 (왼쪽 칸): 마을의 구역(프로젝트)을 한눈에. 금빛 모서리의 참나무 틀 안에 구역마다
// 쇠 테 카드(고른 구역은 금빛, 영웅이 도움을 청하면 붉은 옻칠)가 있고, 누르지 않아도 보인다:
// 깃발과 이름, 세션(터미널 칸)과 영웅(에이전트) 수, 상태마다 센 수(보석), 그 구역의 퀘스트(터미널 탭)
// 한 줄씩: 상태, 이름, 그 탭의 영웅 초상. 글자는 늘 무늬 없는 에나멜이나 양피지 위에 놓인다.
// 구역 머리를 누르면 그 프로젝트를 고르고, 퀘스트 줄을 누르면 그 탭을 본다.
import { el, piece, frame, frameT, bar, button, txt, gem, mark, banner, district, clip, P, RANK, portrait, run } from './kit.js';
import { tr, raw, plural } from './i18n.js';
import { realm } from './realm.js';
import { heading } from './panel.js';

const ORDER = ['blocked', 'done', 'working', 'idle'];

export class Board {
  mount(root, hub) {
    this.hub = hub;
    const T = frameT('cadre');
    this.head = el('div');
    this.list = el('div.quarters');
    this.box = el(
      'div.board',
      null,
      el('div.leather'),
      el('div.board-in', { style: { left: `${T}px`, right: `${T}px`, top: `${T}px`, bottom: `${T}px` } }, this.head, this.list),
      ...frame('cadre'),
    );
    root.append(this.box);
    this.off = realm.on((what) => (what === 'state' || what === 'all') && this.draw());
    this.draw();
  }

  unmount() {
    if (this.off) this.off();
  }

  draw() {
    const hub = this.hub;
    const lang = hub.lang();
    const projects = realm.projects;
    const recs = [...realm.recs.values()];
    const tabs = realm.tabs.filter((t) => t.id !== 'home');
    const sig = JSON.stringify([lang, projects.map((p) => [p.id, p.name]), realm.selectedProject, recs.map((r) => [r.key, r.state, r.paneId, r.projectId, r.hero.name]), tabs.map((t) => [t.id, t.title, t.active, (t.panes || []).map((p) => [p.id, p.projectId, p.activity, p.agentId])])]);
    if (sig === this.sig) return;
    this.sig = sig;

    // 탭이 어느 구역의 것인지: 첫 칸의 프로젝트
    const tabProject = (t) => {
      for (const p of t.panes || []) if (p.projectId != null) return p.projectId;
      return null;
    };
    const paneState = (p) => {
      if (p.agentId != null) {
        const r = realm.recs.get(`a${p.agentId}`);
        return r ? r.state : null;
      }
      return p.activity === 'attention' ? 'blocked' : p.activity === 'working' ? 'working' : null;
    };
    const sessions = tabs.reduce((n, t) => n + (t.panes || []).length, 0);
    this.head.replaceChildren(heading(raw(lang, 'districts')));
    this.head.firstChild.querySelector('.heading-in').append(txt(tr(lang, 'sessions', { n: sessions }, plural(sessions)), 'b14.c-muted.extra'));

    const scroll = this.list.scrollTop;
    const cards = projects.map((p, i) => {
      const d = district(p, i);
      const heroes = recs.filter((r) => r.kind === 'agent' && r.projectId === p.id);
      const mine = tabs.filter((t) => tabProject(t) === p.id);
      const nSess = mine.reduce((n, t) => n + (t.panes || []).length, 0);
      const counts = ORDER.map((st) => [st, heroes.filter((r) => r.state === st).length]).filter(([, n]) => n > 0);
      const blocked = heroes.some((r) => r.state === 'blocked');
      const selected = realm.selectedProject === p.id;
      const kind = blocked ? 'fin-rubis' : selected ? 'fin-or' : 'fin';
      const name = `${d.num} · ${d.name}`;

      const head = el(
        'div.q-head',
        {
          role: 'button',
          tabindex: '0',
          'data-tip': tr(lang, 'goThere', { name: tr(lang, 'district', { n: d.num, name: d.name }) }),
          onclick: () => this.selectProject(p.id),
        },
        el('div.q-banner', null, banner(d)),
        el('div.q-title', null, txt(name, `b18.ell${selected ? '.c-gold' : ''}`), txt(`${tr(lang, 'sessions', { n: nSess }, plural(nSess))} · ${tr(lang, 'heroes', { n: heroes.length }, plural(heroes.length))}`, 'b14.c-muted.ell')),
        el('div.medal', { 'data-tip': tr(lang, 'sessionsHere', { s: tr(lang, 'sessions', { n: nSess }, plural(nSess)) }) }, piece('medaillon'), el('span.medal-n', null, String(nSess))),
      );
      const kids = [head];
      if (counts.length) {
        const chips = raw(lang, 'chip');
        kids.push(el('div.chips', null, ...counts.map(([st, n]) => el(`div.chip.well${st === 'blocked' ? '.red' : ''}`, null, gem(st, true), txt(`${n} ${chips[st]}`, 'b14')))));
      }
      kids.push(
        el(
          'div.quests',
          null,
          ...mine.map((t) => {
            const states = (t.panes || []).map(paneState).filter(Boolean);
            const st = states.sort((a, b) => RANK[a] - RANK[b])[0] || null;
            const on = selected && t.active;
            const who = (t.panes || []).map((x) => (x.agentId != null ? realm.recs.get(`a${x.agentId}`) : null)).filter(Boolean);
            const n = (t.panes || []).length;
            return el(
              `div.quest${on ? '.on' : ''}${st === 'blocked' ? '.red' : ''}`,
              {
                role: 'button',
                tabindex: '0',
                'data-tip': tr(lang, 'questTip', { q: n > 1 ? `${t.title} (${tr(lang, 'questPanes', { n })})` : t.title }),
                onclick: () => this.openTab(p.id, t.id),
              },
              el('div.q-mark', null, mark(st) || (st ? gem(st, true) : el('i.q-dot'))),
              txt(clip(t.title, 40), `b15.ell.grow${on ? '.c-ink' : st === 'blocked' ? '.c-pink' : ''}`),
              n > 1 ? txt(`×${n}`, `b14${on ? '.c-inksoft' : '.c-dim'}`) : null,
              el('div.q-faces', null, ...who.slice(0, 3).map((r) => portrait(r.hero, 'p22'))),
              who.length > 3 ? txt(`+${who.length - 3}`, `b14${on ? '.c-inksoft' : '.c-dim'}`) : null,
            );
          }),
        ),
      );
      return el(`div.quarter${selected ? '.sel' : ''}${blocked ? '.alarm' : ''}`, null, el('div.quarter-in', null, ...kids), ...frame(kind));
    });

    const add = (label, tip, fn) => button([piece('ic-plus'), txt(label, 'b15')], fn, { tip, cls: 'grow' });
    this.list.replaceChildren(
      ...(cards.length ? cards : [el('div.empty', null, txt(raw(lang, 'noDistricts'), 'b15.c-muted'))]),
      el('div.adds', null, add(raw(lang, 'newQuest'), raw(lang, 'newQuestTip'), () => run(hub, 'tab.new')), add(raw(lang, 'newDistrict'), raw(lang, 'newDistrictTip'), () => run(hub, 'project.new'))),
    );
    this.list.scrollTop = scroll;
  }

  async selectProject(id) {
    const hub = this.hub;
    await run(hub, 'project.select', { id });
    if (realm.tabs.some((t) => t.id === 'home')) run(hub, 'tab.focus', { id: 'home' });
  }

  async openTab(projectId, tabId) {
    const hub = this.hub;
    if (realm.selectedProject !== projectId) await run(hub, 'project.select', { id: projectId });
    run(hub, 'tab.focus', { id: tabId });
  }
}
