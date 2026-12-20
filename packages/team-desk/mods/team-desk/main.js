// Only fixed role and engine codes can leave the workspace in a template URL.
const roles = new Map([
  ['developer','developer'],['개발자','developer'],['dev','developer'],
  ['designer','designer'],['디자이너','designer'],
  ['reviewer','reviewer'],['리뷰어','reviewer'],['검토자','reviewer'],
  ['planner','planner'],['기획자','planner'],['pm','planner'],
  ['marketer','marketer'],['마케터','marketer'],
]);
const engines = new Set(['claude','codex']);
const states = {
  working:{en:'Working',ko:'작업 중'},
  idle:{en:'Idle',ko:'대기 중'},
  attention:{en:'Needs you',ko:'확인 필요'},
};

function pair(agent) {
  const role = roles.get(agent.role.toLowerCase());
  return role && engines.has(agent.engine) ? role + '.' + agent.engine : null;
}

export default {
  mount(root, hub) {
    this.root = root;
    this.update(hub);
  },
  update(hub) {
    const { h } = hub.ui;
    const project = hub.selected();
    const team = project ? hub.agents().filter(a=>a.projectId===project.id) : [];
    const signature = JSON.stringify([hub.lang(),project?.id,project?.name,
      team.map(a=>[a.id,a.isDefault,a.name,a.role,a.engine,a.activity])]);
    if (this.signature===signature) return;
    this.signature = signature;
    if (project?.id !== this.projectId) {
      this.picks = [];
      this.projectId = project?.id;
    }
    const t = (en,ko)=>hub.pick({en,ko});
    const allowed = team.filter(a=>!a.isDefault && pair(a));
    const choices = allowed.map(a=>a.id);
    this.picks = (this.picks || []).filter(id=>choices.includes(id));
    const controls = [];
    const share = h('div',{class:'share-team'});
    const refresh = () => {
      const picked = this.picks.map(id=>allowed.find(a=>a.id===id)).map(pair);
      controls.forEach(([id,input])=>{input.disabled = picked.length===2 && !this.picks.includes(id);});
      if (picked.length<2) {
        share.replaceChildren(h('p',{},t('Select two built-in roles using Codex or Claude Code to share a setup.','Codex 또는 Claude Code를 쓰는 기본 역할 두 명을 선택해 구성을 공유하세요.')));
        return;
      }
      const base = 'https://bj-kim.github.io/agent-hub-releases/' + (hub.lang()==='ko'?'ko/':'');
      const link = base + '?team=shop-api&config=' + picked.join('.') + '#teams';
      const input = h('textarea', { readOnly:true, rows:4, value:link, 'aria-label':t('Team link','팀 링크'), onclick:e=>e.currentTarget.select() });
      const copy = h('button',{type:'button',class:'btn',onclick:async()=>{
        try {
          await navigator.clipboard.writeText(link);
          copy.textContent = t('Copied','복사 완료');
        } catch {
          input.focus();
          input.select();
          copy.textContent = t('Press ⌘C','⌘C로 복사하세요');
        }
      }},t('Copy team link','팀 링크 복사'));
      share.replaceChildren(h('p',{},t('Only roles and engines. Names are replaced with sample names.','역할과 엔진만 들어갑니다. 이름은 예시로 바뀝니다.')),input,copy);
    };
    const cards = team.map((agent,i)=>{
      const selectable = choices.includes(agent.id);
      const input = selectable && h('input',{type:'checkbox',checked:this.picks.includes(agent.id),
        'aria-label':t('Include ','선택 ')+agent.name,onchange:()=>{
          this.picks = input.checked ? [...this.picks,agent.id] : this.picks.filter(id=>id!==agent.id);
          refresh();
        }});
      if (input) controls.push([agent.id,input]);
      const state = states[agent.activity] || states.idle;
      const pic = agent.isDefault ? 0 : 1 + (i+1)%2;
      return h('div',{class:'member'},
        h('button',{type:'button',class:'open',onclick:()=>hub.run('agent.open',{id:agent.id})},
          h('img',{src:hub.mod.url('bot'+pic+'.png'),alt:''}),
          h('span',{class:'who'},h('strong',{},'@'+agent.name),h('small',{},agent.role+' · '+agent.engine),
            h('small',{class:agent.activity},hub.pick(state)))),
        input || null);
    });
    refresh();
    this.root.replaceChildren(h('div',{class:'desk'},
      h('h3',{},project ? project.name : t('Select a project','프로젝트를 선택하세요')),
      cards,project ? share : null));
  },
};
