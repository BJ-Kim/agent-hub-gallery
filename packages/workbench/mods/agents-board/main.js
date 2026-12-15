// 에이전트 현황: 프로젝트마다 에이전트와 상태를 보여 준다.
// 자리는 레이아웃(`layouts/workbench.json`)이 정한다. 그래서 mod.json의 place는 none이다.

const STATUS = { idle: '쉬는 중', busy: '일하는 중', terminal: '터미널에서 쓰는 중' };

export default {
  mount(root, hub) {
    this.root = root;
    this.update(hub);
  },

  // 앱의 상태가 바뀔 때마다 불린다.
  update(hub) {
    const { h } = hub.ui;
    const projects = hub.projects();
    const selected = hub.selected();
    if (!projects.length) {
      this.root.replaceChildren(h('p', { class: 'muted pad' }, '아직 프로젝트가 없습니다.'));
      return;
    }
    const busy = hub.agents().filter((a) => a.status === 'busy').length;
    this.root.replaceChildren(
      h(
        'div',
        { class: 'col board' },
        h('div', { class: 'row head' }, h('p', { class: 'title grow' }, '에이전트 현황'), busy ? h('span', { class: 'badge badge-accent' }, `${busy}명 일하는 중`) : null),
        h(
          'div',
          { class: 'scroll grow' },
          projects.map((p) =>
            h(
              'section',
              { class: `group${selected && selected.id === p.id ? ' is-selected' : ''}` },
              h('button', { class: 'project clip', type: 'button', title: p.path, onclick: () => hub.run('project.select', { id: p.id }) }, p.name),
              p.agents.map((a) =>
                h(
                  'button',
                  { class: 'agent', type: 'button', onclick: () => hub.run('agent.open', { id: a.id }) },
                  h('i', { class: `lamp is-${a.status}`, 'aria-hidden': 'true' }),
                  h('span', { class: 'grow clip' }, a.name),
                  h('span', { class: 'muted small' }, STATUS[a.status] || a.status),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  },
};
