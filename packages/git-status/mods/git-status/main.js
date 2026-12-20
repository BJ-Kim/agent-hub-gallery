// Git 상태: 고른 프로젝트 폴더에서 `git status`를 실행해 브랜치와 바뀐 파일 수를 보여 준다.
// 프로그램을 실행하므로 mod.json의 "uses"에 "exec"를 적었다.

const EVERY_MS = 15 * 1000;

export default {
  mount(root, hub) {
    this.hub = hub;
    this.root = root;
    this.info = null;
    this.load();
    hub.every(EVERY_MS, () => hub.visible() && this.load());
    hub.on('select', () => this.load());
    hub.on('focus', () => this.load());
  },

  async load() {
    const project = this.hub.selected();
    if (!project || !project.pathExists) {
      this.info = null;
      this.draw();
      return;
    }
    const result = await this.hub.exec('git', ['status', '--porcelain=v1', '--branch'], { cwd: project.path, timeoutMs: 5000 });
    if (result.code === 0) {
      const lines = result.stdout.split('\n').filter(Boolean);
      const head = (lines[0] || '').replace(/^## /, '');
      this.info = { branch: head.replace(/^No commits yet on /, '').split('...')[0] || '?', changed: Math.max(0, lines.length - 1) };
    } else {
      // Git 저장소가 아니다.
      this.info = null;
    }
    this.draw();
  },

  draw() {
    const { h } = this.hub.ui;
    if (!this.info) {
      this.root.replaceChildren();
      return;
    }
    const { branch, changed } = this.info;
    const title = changed
      ? this.hub.pick({
          en: `${changed} changed ${changed === 1 ? 'file' : 'files'}. Click to view changes`,
          ko: `바뀐 파일 ${changed}개. 눌러서 변경 보기`,
          ja: `変更ファイル ${changed} 件。クリックで変更を表示`,
          zh: `${changed} 个文件已更改。点击查看更改`,
          es: `Archivos cambiados: ${changed}. Haz clic para ver los cambios`,
          fr: `Fichiers modifiés : ${changed}. Cliquez pour voir les modifications`,
          de: `Geänderte Dateien: ${changed}. Klicken, um die Änderungen zu sehen`,
        })
      : this.hub.pick({ en: 'No changed files', ko: '바뀐 파일 없음', ja: '変更なし', zh: '没有更改', es: 'Sin cambios', fr: 'Aucune modification', de: 'Keine Änderungen' });
    const button = h('button', { class: 'git', type: 'button', title }, h('span', { class: 'branch' }, branch), changed ? h('b', null, `±${changed}`) : null);
    button.addEventListener('click', () => this.hub.run('inspector.toggle', { tab: 'changes' }));
    this.root.replaceChildren(button);
  },
};
