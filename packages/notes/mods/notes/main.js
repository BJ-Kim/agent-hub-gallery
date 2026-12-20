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
      this.root.replaceChildren(
        h(
          'p',
          { class: 'muted pad' },
          this.hub.pick({
            en: 'Select a project to take notes.',
            ko: '프로젝트를 고르면 메모를 적을 수 있습니다.',
            ja: 'プロジェクトを選ぶとメモを書けます。',
            zh: '选择一个项目即可记笔记。',
            es: 'Elige un proyecto para tomar notas.',
            fr: 'Choisissez un projet pour prendre des notes.',
            de: 'Wähle ein Projekt, um Notizen zu machen.',
          }),
        ),
      );
      return;
    }
    const pick = (table) => this.hub.pick(table);
    const name = project.name;
    const saved = h('span', { class: 'muted small' }, pick({ en: 'Saved as you type', ko: '쓰는 대로 저장됩니다', ja: '入力すると保存されます', zh: '输入时自动保存', es: 'Se guarda mientras escribes', fr: 'Enregistré pendant la saisie', de: 'Wird beim Tippen gespeichert' }));
    const placeholder = pick({
      en: `Notes about ${name}`,
      ko: `${name}에 대해 적어 두세요`,
      ja: `${name} についてのメモ`,
      zh: `记下关于 ${name} 的内容`,
      es: `Notas sobre ${name}`,
      fr: `Notes sur ${name}`,
      de: `Notizen zu ${name}`,
    });
    const area = h('textarea', { class: 'input area', placeholder, spellcheck: 'false' });
    area.value = this.notes[project.id] || '';
    area.addEventListener('input', () => {
      this.notes[project.id] = area.value;
      saved.textContent = pick({ en: 'Saving…', ko: '저장하는 중…', ja: '保存中…', zh: '正在保存…', es: 'Guardando…', fr: 'Enregistrement…', de: 'Wird gespeichert…' });
      // 글자마다 쓰지 않고, 잠깐 멈췄을 때 한 번 쓴다.
      if (this.cancel) this.cancel();
      this.cancel = this.hub.after(400, async () => {
        await this.hub.storage.set('notes', this.notes);
        saved.textContent = pick({ en: 'Saved', ko: '저장했습니다', ja: '保存しました', zh: '已保存', es: 'Guardado', fr: 'Enregistré', de: 'Gespeichert' });
      });
    });
    this.root.replaceChildren(h('div', { class: 'col pad sheet' }, h('div', { class: 'row' }, h('p', { class: 'title grow' }, pick({ en: 'Notes', ko: '메모', ja: 'メモ', zh: '笔记', es: 'Notas', fr: 'Notes', de: 'Notizen' })), h('span', { class: 'badge clip' }, project.name)), area, saved));
  },
};
