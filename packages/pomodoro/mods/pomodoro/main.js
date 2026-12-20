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
      this.hub.notify(
        this.hub.pick({ en: '25 minutes are up', ko: '25분이 지났습니다', ja: '25分たちました', zh: '25 分钟到了', es: 'Han pasado 25 minutos', fr: '25 minutes écoulées', de: '25 Minuten sind um' }),
        this.hub.pick({ en: 'Take a 5-minute break.', ko: '5분 쉬세요.', ja: '5分休憩しましょう。', zh: '休息 5 分钟吧。', es: 'Tómate un descanso de 5 minutos.', fr: 'Faites une pause de 5 minutes.', de: 'Mach 5 Minuten Pause.' }),
      );
      this.start('rest');
    } else {
      this.hub.notify(this.hub.pick({ en: 'Break is over', ko: '쉬는 시간이 끝났습니다', ja: '休憩終了です', zh: '休息结束', es: 'Se acabó el descanso', fr: 'La pause est terminée', de: 'Die Pause ist vorbei' }));
      this.stop();
    }
  },

  async command(name) {
    if (name !== 'toggle') {
      const command = `pomodoro.${name}`;
      throw this.hub.pick({
        en: `Unknown command: ${command}`,
        ko: `모르는 명령입니다: ${command}`,
        ja: `不明なコマンドです: ${command}`,
        zh: `未知命令：${command}`,
        es: `Comando desconocido: ${command}`,
        fr: `Commande inconnue : ${command}`,
        de: `Unbekannter Befehl: ${command}`,
      });
    }
    if (this.timer) await this.stop();
    else await this.start('work');
    return { running: Boolean(this.timer) };
  },

  draw() {
    const { h } = this.hub.ui;
    const phase = this.timer ? this.timer.phase : 'idle';
    const text = this.timer ? mmss(this.left()) : mmss(WORK);
    const pick = (table) => this.hub.pick(table);
    const label =
      phase === 'work'
        ? pick({ en: 'Focus', ko: '일하는 중', ja: '作業中', zh: '专注中', es: 'Trabajando', fr: 'Concentration', de: 'Fokus' })
        : phase === 'rest'
          ? pick({ en: 'Break', ko: '쉬는 중', ja: '休憩中', zh: '休息中', es: 'Descanso', fr: 'Pause', de: 'Pause' })
          : pick({ en: 'Pomodoro', ko: '뽀모도로', ja: 'ポモドーロ', zh: '番茄钟', es: 'Pomodoro', fr: 'Pomodoro', de: 'Pomodoro' });
    const title = this.timer
      ? pick({ en: 'Click to stop', ko: '눌러서 멈추기', ja: 'クリックで停止', zh: '点击停止', es: 'Haz clic para detener', fr: 'Cliquez pour arrêter', de: 'Klicken zum Stoppen' })
      : pick({ en: 'Click to start 25 minutes', ko: '눌러서 25분 시작', ja: 'クリックで25分スタート', zh: '点击开始 25 分钟', es: 'Haz clic para empezar 25 minutos', fr: 'Cliquez pour lancer 25 minutes', de: 'Klicken, um 25 Minuten zu starten' });
    const button = h('button', { class: `timer is-${phase}`, type: 'button', title }, h('i', { class: 'lamp', 'aria-hidden': 'true' }), h('span', null, label), h('b', null, text));
    button.addEventListener('click', () => this.command('toggle'));
    this.root.replaceChildren(button);
  },
};
