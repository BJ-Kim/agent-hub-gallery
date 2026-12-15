// 메모: 프로젝트마다 한 장씩. 쓰는 대로 저장한다.

export default {
  async mount(root, hub) {
    this.hub = hub;
    this.root = root;
    // { [프로젝트 id]: 글 }
    this.notes = await hub.storage.get('notes', {});
    this.cancel = null;
    this.draw();
    hub.on('select', () => this.draw());
  },

  draw() {
    const { h } = this.hub.ui;
    const project = this.hub.selected();
    if (!project) {
      this.root.replaceChildren(h('p', { class: 'muted pad' }, '프로젝트를 고르면 메모를 적을 수 있습니다.'));
      return;
    }
    const saved = h('span', { class: 'muted small' }, '쓰는 대로 저장됩니다');
    const area = h('textarea', { class: 'input area', placeholder: `${project.name}에 대해 적어 두세요`, spellcheck: 'false' });
    area.value = this.notes[project.id] || '';
    area.addEventListener('input', () => {
      this.notes[project.id] = area.value;
      saved.textContent = '저장하는 중…';
      // 글자마다 쓰지 않고, 잠깐 멈췄을 때 한 번 쓴다.
      if (this.cancel) this.cancel();
      this.cancel = this.hub.after(400, async () => {
        await this.hub.storage.set('notes', this.notes);
        saved.textContent = '저장했습니다';
      });
    });
    this.root.replaceChildren(h('div', { class: 'col pad sheet' }, h('div', { class: 'row' }, h('p', { class: 'title grow' }, '메모'), h('span', { class: 'badge clip' }, project.name)), area, saved));
  },
};
