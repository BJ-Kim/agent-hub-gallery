// 뽀모도로: 25분 일하고 5분 쉰다. 시각을 저장해 두므로 앱을 껐다 켜도 이어진다.

const WORK = 25 * 60;
const REST = 5 * 60;

const mmss = (seconds) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

export default {
  async mount(root, hub) {
    this.hub = hub;
    this.root = root;
    // { phase: 'work' | 'rest', endsAt: 유닉스 초 } 또는 null
    this.timer = await hub.storage.get('timer', null);
    this.draw();
    hub.every(1000, () => this.tick());
  },

  left() {
    return this.timer ? Math.max(0, Math.round(this.timer.endsAt - Date.now() / 1000)) : 0;
  },

  async start(phase) {
    this.timer = { phase, endsAt: Date.now() / 1000 + (phase === 'work' ? WORK : REST) };
    await this.hub.storage.set('timer', this.timer);
    this.draw();
  },

  async stop() {
    this.timer = null;
    await this.hub.storage.remove('timer');
    this.draw();
  },

  tick() {
    if (!this.timer) return;
    if (this.left() > 0) {
      this.draw();
      return;
    }
    if (this.timer.phase === 'work') {
      this.hub.notify('25분이 지났습니다', '5분 쉬세요.');
      this.start('rest');
    } else {
      this.hub.notify('쉬는 시간이 끝났습니다');
      this.stop();
    }
  },

  async command(name) {
    if (name !== 'toggle') throw `모르는 명령입니다: pomodoro.${name}`;
    if (this.timer) await this.stop();
    else await this.start('work');
    return { running: Boolean(this.timer) };
  },

  draw() {
    const { h } = this.hub.ui;
    const phase = this.timer ? this.timer.phase : 'idle';
    const text = this.timer ? mmss(this.left()) : mmss(WORK);
    const label = phase === 'work' ? '일하는 중' : phase === 'rest' ? '쉬는 중' : '뽀모도로';
    const button = h('button', { class: `timer is-${phase}`, type: 'button', title: this.timer ? '눌러서 멈추기' : '눌러서 25분 시작' }, h('i', { class: 'lamp', 'aria-hidden': 'true' }), h('span', null, label), h('b', null, text));
    button.addEventListener('click', () => this.command('toggle'));
    this.root.replaceChildren(button);
  },
};
