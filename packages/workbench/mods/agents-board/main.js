// 에이전트 현황: 프로젝트마다 에이전트와 상태를 보여 준다.
// 자리는 레이아웃(`layouts/workbench.json`)이 정한다. 그래서 mod.json의 place는 none이다.

const STATUS = {
  idle: { en: 'Idle', ko: '쉬는 중', ja: '待機中', zh: '空闲', es: 'Inactivo', fr: 'Inactif', de: 'Bereit' },
  busy: { en: 'Working', ko: '일하는 중', ja: '作業中', zh: '工作中', es: 'Trabajando', fr: 'Au travail', de: 'Arbeitet' },
  terminal: { en: 'In use in terminal', ko: '터미널에서 쓰는 중', ja: 'ターミナルで使用中', zh: '正在终端中使用', es: 'En uso en la terminal', fr: 'Utilisé dans le terminal', de: 'Im Terminal aktiv' },
};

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
      this.root.replaceChildren(
        h(
          'p',
          { class: 'muted pad' },
          hub.pick({ en: 'No projects yet.', ko: '아직 프로젝트가 없습니다.', ja: 'まだプロジェクトがありません。', zh: '还没有项目。', es: 'Aún no hay proyectos.', fr: "Aucun projet pour l'instant.", de: 'Noch keine Projekte.' }),
        ),
      );
      return;
    }
    const busy = hub.agents().filter((a) => a.status === 'busy').length;
    this.root.replaceChildren(
      h(
        'div',
        { class: 'col board' },
        h(
          'div',
          { class: 'row head' },
          h('p', { class: 'title grow' }, hub.pick({ en: 'Agent board', ko: '에이전트 현황', ja: 'エージェント一覧', zh: '代理状态', es: 'Panel de agentes', fr: 'Tableau des agents', de: 'Agenten-Übersicht' })),
          busy
            ? h(
                'span',
                { class: 'badge badge-accent' },
                hub.pick({ en: `${busy} working`, ko: `${busy}명 일하는 중`, ja: `${busy} 件作業中`, zh: `${busy} 个工作中`, es: `${busy} trabajando`, fr: `${busy} au travail`, de: `${busy} aktiv` }),
              )
            : null,
        ),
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
                  h('span', { class: 'muted small' }, STATUS[a.status] ? hub.pick(STATUS[a.status]) : a.status),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  },
};
