// 박공 (맨 위 띠, 창을 끄는 자리): 쇠띠와 금 구슬을 박은 참나무 들보.
// 왼쪽은 금 카르투슈 안의 문장과 이름. 그다음 장식 명판: 금 = Claude의 사용량(이번 주 남은 몫, 아래에 5시간 창),
// 나무 = 다른 엔진 하나, 영웅 = 일하는 에이전트 / 모든 에이전트, 장날 = Claude의 5시간 창이 다시 차기까지.
// 사용량을 읽지 못하면 금·나무·장날은 없다. 가운데는 구역의 깃발과 양피지 두루마리(구역과 퀘스트),
// 오른쪽은 기다리는 영웅 단추(누르면 그리로), 몰입 모드 단추, 메뉴(파일·변경·엔진·꾸미기·설정·모든 명령), 정시과 명판.
// 앱의 위 띠를 대신하므로 앱의 설정과 꾸미기는 메뉴와 ⌘⇧P로 연다.
import { el, piece, bar, button, txt, mark, banner, district, clip, heroTitle, hourName, hhmm, sky, until, VILLAGE, P, run } from './kit.js';
import { tr, raw, plural } from './i18n.js';
import { realm } from './realm.js';

// 좁아지면 이 차례로 뺀다.
const DROP = ['wood', 'fair', 'hourname', 'scroll', 'gold', 'heroes', 'sub', 'hour', 'mode'];

export class Header {
  mount(root, hub) {
    this.hub = hub;
    this.row = el('div.f-row');
    this.box = el('div.fronton', null, ...bar('poutre'), this.row);
    root.append(this.box);
    // macOS에서는 창 단추가 왼쪽 위에 있다 (traffic_lights [16, 23])
    this.mac = /Mac/.test(navigator.platform || navigator.userAgent || '');
    this.row.style.left = this.mac ? '84px' : '10px';
    this.off = realm.on((what) => what !== 'view' && what !== 'goto' && this.draw());
    hub.every(15000, () => this.draw());
    this.ro = new ResizeObserver(() => this.fit());
    this.ro.observe(this.box);
    this.draw();
  }

  unmount() {
    if (this.off) this.off();
    if (this.ro) this.ro.disconnect();
  }

  plaque(key, icon, main, sub, tip, warn = false) {
    return el(
      'div.plaque',
      { 'data-part': key, 'data-tip': tip },
      piece('plaque', {}, 'plaque-bg'),
      el('div.plaque-ic', null, icon),
      el('div.plaque-txt', null, txt(main, `b18.tight${warn ? '.c-red' : ''}`), sub ? txt(sub, 'b13.c-muted.tight.ell.sub') : null),
    );
  }

  /** 사용량 명판의 말풍선. */
  tipOf(lang, r) {
    const lines = [r.label];
    if (r.weekLeft != null) lines.push(`${tr(lang, 'left', { p: r.weekLeft })}${r.weekReset ? ` · ${tr(lang, 'resetsIn', { t: until(lang, r.weekReset) })}` : ''}`);
    if (r.fiveLeft != null) lines.push(`${tr(lang, 'h5', { p: r.fiveLeft })}${r.fiveReset ? ` · ${tr(lang, 'resetsIn', { t: until(lang, r.fiveReset) })}` : ''}`);
    if (r.stale) lines.push(raw(lang, 'usageStale'));
    return lines.join('\n');
  }

  draw() {
    const hub = this.hub;
    const lang = hub.lang();
    const now = new Date();
    const recs = [...realm.recs.values()].filter((r) => r.kind === 'agent');
    const busy = recs.filter((r) => r.state === 'working').length;
    const blocked = recs.filter((r) => r.state === 'blocked');
    const done = recs.filter((r) => r.state === 'done');
    const { gold, wood } = realm.resources();
    const night = sky(now).phase === 'nuit';
    const projects = realm.projects;
    const pi = projects.findIndex((p) => p.id === realm.selectedProject);
    const d = pi >= 0 ? district(projects[pi], pi) : null;
    const tab = realm.tabs.find((t) => t.active && t.id !== 'home');
    const imm = realm.immersive();
    const fair = gold && gold.fiveReset ? until(lang, gold.fiveReset) : '';
    const sig = JSON.stringify([lang, hhmm(now), night, busy, recs.length, blocked.map((r) => r.key), done.map((r) => r.key), gold, wood, d, tab && tab.title, imm, fair]);
    if (sig === this.sig) return;
    this.sig = sig;

    const items = [];
    items.push(
      el(
        'div.cartouche',
        { 'data-part': 'logo' },
        piece('cartouche', {}, 'cart-bg'),
        piece('blason', {}, 'cart-blason'),
        el('div.cart-txt', null, el('div.logo', null, 'World of Codecraft'), txt(tr(lang, 'village', { v: VILLAGE }), 'b13.c-muted.tight.sub')),
      ),
    );
    if (gold && gold.weekLeft != null) items.push(this.plaque('gold', piece('ic-or'), `${gold.weekLeft}%${gold.stale ? ' ?' : ''}`, gold.fiveLeft != null ? tr(lang, 'h5', { p: gold.fiveLeft }) : gold.label, this.tipOf(lang, gold), gold.weekLeft <= 20));
    if (wood && wood.weekLeft != null) items.push(this.plaque('wood', piece('ic-bois'), `${wood.weekLeft}%${wood.stale ? ' ?' : ''}`, wood.fiveLeft != null ? tr(lang, 'h5', { p: wood.fiveLeft }) : wood.label, this.tipOf(lang, wood), wood.weekLeft <= 20));
    items.push(this.plaque('heroes', piece('ic-heros'), `${busy} / ${recs.length}`, raw(lang, 'heroesAtWork'), tr(lang, 'heroesTip', { busy, all: recs.length })));
    if (gold && gold.fiveReset) items.push(this.plaque('fair', piece('ic-sablier'), fair || '—', raw(lang, 'untilFair'), tr(lang, 'fairTip', { label: gold.label })));

    // 구역의 깃발과 두루마리
    const mid = el('div.f-mid');
    if (d) {
      const tip = `${tr(lang, 'district', { n: d.num, name: d.name })}${tab ? `\n${tr(lang, 'questTab', { q: tab.title })}` : ''}`;
      mid.append(
        el(
          'div.scroll',
          { 'data-part': 'scroll', 'data-tip': tip },
          el('div.scroll-banner', null, banner(d)),
          el(
            'div.rouleau',
            null,
            ...bar('rouleau'),
            el(
              'div.rouleau-in',
              null,
              txt(tab ? d.num : `${d.num} · ${d.name}`, 'b16.c-ink.none'),
              tab ? txt('›', 'b16.c-inksoft.none') : null,
              tab ? txt(clip(tab.title, 44), 'b16.c-wax.ell') : null,
            ),
          ),
        ),
      );
    }
    items.push(mid);

    // 기다리는 영웅
    const waiting = blocked.length ? blocked : done;
    if (waiting.length) {
      const isB = blocked.length > 0;
      const first = waiting[0];
      const which = isB ? 0 : 1;
      items.push(
        button(
          [mark(isB ? 'blocked' : 'done'), txt(waiting.length > 1 ? tr(lang, 'waitingMany', { n: waiting.length }, which) : tr(lang, 'waitingOne', { name: first.hero.name }, which), `b16${isB ? '.c-goldhi' : ''}`)],
          () => realm.goTo(hub, first),
          { face: isB ? 'or' : '', tip: tr(lang, 'waitingTip', { hero: heroTitle(lang, first.hero) }, which), cls: 'alert' },
        ),
      );
    }
    const modeBtn = button(txt(raw(lang, imm ? 'workshop' : 'immersion'), 'b16'), () => realm.setMode(hub, !realm.immersive()), { tip: raw(lang, imm ? 'workshopTip' : 'immersionTip'), cls: 'mode' });
    modeBtn.dataset.part = 'mode';
    items.push(modeBtn);

    const menu = button(el('span.ic', null, hub.ui.icon('more', 16)), (e) => this.menu(e.currentTarget, lang), { tip: raw(lang, 'menuTip'), label: raw(lang, 'menu'), cls: 'menu' });
    items.push(menu);

    items.push(
      el(
        'div.hour',
        { 'data-part': 'hour', 'data-tip': tr(lang, 'hourTip', { hour: hourName(lang, now), when: raw(lang, night ? 'nightWord' : 'dayWord') }) },
        piece('plaque-l', {}, 'hour-bg'),
        el('div.hour-ic', null, piece(night ? 'ic-lune' : 'ic-soleil')),
        el('div.hour-txt', null, txt(hourName(lang, now), 'b16.c-parch.hourname'), txt(hhmm(now), 'b20.c-goldhi')),
      ),
    );
    this.row.replaceChildren(...items);
    this.fit();
  }

  /** 넘치면 덜 중요한 것부터 숨긴다. */
  fit() {
    const row = this.row;
    if (!row.isConnected || row.clientWidth <= 0) return;
    for (const n of row.querySelectorAll('[data-hide]')) n.removeAttribute('data-hide');
    row.classList.remove('no-sub', 'no-hourname');
    for (const part of DROP) {
      if (row.scrollWidth <= row.clientWidth + 1) break;
      if (part === 'sub' || part === 'hourname') row.classList.add(`no-${part}`);
      else for (const n of row.querySelectorAll(`[data-part="${part}"]`)) n.setAttribute('data-hide', '');
    }
  }

  menu(anchor, lang) {
    const hub = this.hub;
    const go = (command, args) => () => run(hub, command, args);
    hub.ui.menu(anchor, [
      { label: raw(lang, 'files'), icon: 'file', onSelect: go('inspector.toggle', { tab: 'files' }) },
      { label: raw(lang, 'changes'), icon: 'diff', onSelect: go('inspector.toggle', { tab: 'changes' }) },
      '-',
      { label: raw(lang, 'engines'), icon: 'chip', onSelect: go('engines.open') },
      { label: raw(lang, 'customize'), icon: 'layout', onSelect: go('customize.open') },
      { label: raw(lang, 'settings'), icon: 'sliders', onSelect: go('settings.open') },
      '-',
      { label: raw(lang, 'palette'), icon: 'search', onSelect: go('palette.open') },
    ]);
  }
}
