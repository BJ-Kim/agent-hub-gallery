// 터미널 칸의 머리: 쇠 꺾쇠 사이에 박음질한 가죽 띠 (키보드가 이 칸에 있으면 금빛과 토파즈).
// 그 칸에서 일하는 영웅(초상, 이름, 종족과 직업, 엔진), 퀘스트의 상태(보석), 탭 이름과 구역,
// 그리고 쇠 단추: 탭에 칸이 하나뿐이면 그 탭(퀘스트)을 닫는다. 셸 칸은 보초 서는 전사다.
// 원본의 나누기·크게 보기·칸 닫기 단추는 앱에 그 명령이 없어서 뺐다.
import { el, bar, txt, gem, mark, portrait, heroOf, heroTitle, iconButton, piece, P, TONE, run } from './kit.js';
import { tr, raw } from './i18n.js';
import { realm } from './realm.js';

export class PaneHead {
  mount(root, hub) {
    this.hub = hub;
    this.box = el('div.pane-head', {
      onclick: () => {
        const p = this.p;
        if (p && !p.focused) run(hub, 'pane.focus', { id: p.id });
      },
    });
    root.append(this.box);
    this.p = typeof hub.pane === 'function' ? hub.pane() : null;
    hub.on('pane', (p) => {
      this.p = p;
      this.draw();
    });
    this.off = realm.on((what) => what === 'state' && this.draw());
    this.draw();
  }

  unmount() {
    if (this.off) this.off();
  }

  draw() {
    const hub = this.hub;
    const p = this.p;
    const lang = hub.lang();
    if (!p) {
      if (this.sig !== 'none') {
        this.sig = 'none';
        this.box.replaceChildren(...bar('entete'));
      }
      return;
    }
    const rec = p.agentId != null ? realm.recs.get(`a${p.agentId}`) : realm.recs.get(`s${p.id}`);
    const hero = rec ? rec.hero : p.kind === 'shell' ? heroOf(`s${p.id}`, 'warrior') : null;
    const st = rec ? rec.state : p.kind === 'shell' ? 'guard' : null;
    const tab = realm.tabs.find((t) => (t.panes || []).some((x) => x.id === p.id));
    const lone = tab && (tab.panes || []).length === 1;
    const project = (realm.projects.find((x) => x.id === p.projectId) || {}).name || '';
    const sig = JSON.stringify([lang, p.id, p.focused, p.title, hero, st, rec && rec.prog, tab && tab.title, lone, project]);
    if (sig === this.sig) return;
    this.sig = sig;

    const kids = [];
    if (hero) kids.push(portrait(hero, 'p26'));
    kids.push(txt(hero ? heroTitle(lang, hero) : p.title || raw(lang, 'shell'), `b16.none${p.focused ? '.c-goldhi' : ''}`));
    if (rec) kids.push(txt(`· ${rec.prog}`, 'b14.c-muted.none'));
    if (st) {
      const word = raw(lang, 'word')[st] || '';
      kids.push(el('div.ph-state', null, mark(st) || gem(st, true), el('span.t.b14', { style: { color: TONE[st] || P.idle } }, word)));
    }
    const where = [tab && tab.title !== (hero && hero.name) ? tab.title : '', project].filter(Boolean).join('  ·  ');
    kids.push(txt(where, 'b14.c-dim.ell.grow'));
    if (lone && tab) {
      kids.push(iconButton(piece('ic-close'), () => run(hub, 'tab.close', { id: tab.id }), raw(lang, 'closeTab')));
    }
    this.box.classList.toggle('focus', Boolean(p.focused));
    this.box.replaceChildren(...bar(p.focused ? 'entete-focus' : 'entete'), el('div.ph-row', null, ...kids));
  }
}
