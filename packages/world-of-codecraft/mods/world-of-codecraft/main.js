// World of Codecraft (발브륌 마을): 터미널을 둘러싼 픽셀 그림 판타지 마을. mod 하나가 레이아웃의 여러 자리를 맡는다
// (레이아웃이 주는 props.role):
//   fronton   맨 위 들보: 문장, 자원(사용량), 구역과 퀘스트, 기다리는 영웅, 몰입 모드, 메뉴, 정시과
//   tableau   왼쪽 칸: 구역(프로젝트)과 퀘스트(터미널 탭) 게시판
//   place     아래 띠의 마을과 지휘 칸 (props.immersion이면 몰입 모드의 큰 마을, 지휘 칸 없이)
//   commande  몰입 모드에서 게시판 아래에 서는 지휘 칸
//   pane      터미널 칸의 머리 (레이아웃의 pane.header)
//   rail      터미널 둘레의 조각 틀 한 변 (props.side: top · bottom · left · right)
// 역할 없이 다른 자리(떠 있는 창 등)에 놓이면 지휘 칸이 붙은 마을을 그린다.
//
// kevinpardo/world-of-codecraft(Herdr 레이아웃, MIT)를 Agent Hub의 DOM mod로 옮겼다.
// 활동 훅(파일을 읽어 장면을 고르던 것)은 없다: 일하는 동안의 장면은 시간으로 고른다.
import { ART } from './art-data.js';
import { useH, addFonts, tooltips, el, piece } from './kit.js';
import { realm } from './realm.js';
import { Village } from './village.js';
import { Command } from './panel.js';
import { Board } from './board.js';
import { Header } from './header.js';
import { PaneHead } from './pane.js';

/** 터미널 둘레 조각 틀의 한 변: 길게 그린 띠를 잘라 쓴다 (모서리는 위·아래 변에). */
class Rail {
  mount(root, hub) {
    const side = String((hub.mod.props && hub.mod.props.side) || 'top');
    const box = el(`div.rail.rail-${side}`);
    if (side === 'left' || side === 'right') box.append(piece(`baguette-${side[0]}`, { left: 0, top: 0 }, 'fr'));
    else {
      const e = side === 'bottom' ? 'b' : 't';
      box.append(el('div.rail-mid', null, piece(`baguette-${e}`, { left: 0, top: 0 }, 'fr')), piece(`baguette-${e}l`, { left: 0, top: 0 }, 'fr'), piece(`baguette-${e}r`, { right: 0, top: 0 }, 'fr'));
    }
    root.append(box);
  }
}

const ROLES = { fronton: Header, tableau: Board, place: Village, commande: Command, pane: PaneHead, rail: Rail };

export default class WorldOfCodecraft {
  async mount(root, hub) {
    this.hub = hub;
    // 레이아웃 밖에서 자리 없이 돌 때는 아무것도 하지 않는다 (명령만 받는다).
    if (hub.mod.place === 'none') {
      this.dead = true;
      return;
    }
    useH(hub.ui.h);
    const role = (hub.mod.props && hub.mod.props.role) || (hub.mod.place === 'pane' ? 'pane' : 'place');
    const R = ROLES[role] || Village;
    root.classList.add('wocc', `role-${role}`);
    root.style.setProperty('--ui-size', `${ART.ui.W}px ${ART.ui.H}px`);
    if (role !== 'rail') {
      addFonts((p) => hub.mod.url(p));
      this.tips = tooltips(root);
      realm.load(hub);
      realm.sync(hub, true);
      hub.on('state', () => realm.sync(hub));
      hub.on('tabs', () => realm.sync(hub));
      hub.on('select', () => realm.sync(hub, true));
      hub.on('focus', () => realm.sync(hub, true));
      hub.on('layout', () => realm.emit('mode'));
    }
    this.role = new R();
    await this.role.mount(root, hub);
  }

  update(hub) {
    if (this.dead || !this.role || this.role instanceof Rail) return;
    realm.sync(hub);
    if (this.tips) this.tips.refresh();
  }

  /** `world-of-codecraft.mode` (ctrl-shift-i) · `world-of-codecraft.animations`. 어느 자리의 것이 받아도 같다. */
  command(name, args, hub) {
    const a = args || {};
    if (name === 'mode') {
      const on = 'on' in a ? Boolean(a.on) : !realm.immersive();
      return realm.setMode(hub, on).then(() => ({ immersive: on }));
    }
    if (name === 'animations') {
      const on = 'on' in a ? Boolean(a.on) : !realm.anim;
      realm.setAnim(hub, on);
      return { on };
    }
    if (name === 'village') {
      // 지금 모드의 마을만 숨기거나 보인다 (몰입이면 위의 큰 마을, 작업장이면 아래 띠).
      return hub.run('layout.toggle', { id: realm.immersive() ? 'place-immersion' : 'place' });
    }
    throw new Error(`world-of-codecraft: unknown command "${name}" (mode, animations, village)`);
  }

  unmount(hub) {
    this.dead = true;
    if (this.role && this.role.unmount) this.role.unmount(hub);
  }
}

