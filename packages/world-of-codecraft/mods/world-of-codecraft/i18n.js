// 보이는 글자 모두. 영어가 바탕이고 앱의 일곱 언어를 다 갖췄다.
// 값은 글자이거나 {이름} 자리를 가진 틀. 배열은 [하나일 때, 여럿일 때] 또는 돌려 쓰는 목록이다.

const S = {
  // ── 종족과 직업 ──
  race: {
    en: { elf: 'Elf', orc: 'Orc', human: 'Human', undead: 'Undead', dwarf: 'Dwarf' },
    ko: { elf: '엘프', orc: '오크', human: '인간', undead: '언데드', dwarf: '드워프' },
    ja: { elf: 'エルフ', orc: 'オーク', human: '人間', undead: 'アンデッド', dwarf: 'ドワーフ' },
    zh: { elf: '精灵', orc: '兽人', human: '人类', undead: '亡灵', dwarf: '矮人' },
    es: { elf: 'elfo', orc: 'orco', human: 'humano', undead: 'no muerto', dwarf: 'enano' },
    fr: { elf: 'elfe', orc: 'orque', human: 'humain', undead: 'mort-vivant', dwarf: 'nain' },
    de: { elf: 'Elfen', orc: 'Ork', human: 'Menschen', undead: 'Untoten', dwarf: 'Zwergen' },
  },
  cls: {
    en: { mage: 'mage', artificer: 'artificer', warrior: 'warrior', priest: 'priest', ranger: 'ranger', rogue: 'rogue' },
    ko: { mage: '마법사', artificer: '기술자', warrior: '전사', priest: '사제', ranger: '순찰자', rogue: '도적' },
    ja: { mage: '魔法使い', artificer: '機工士', warrior: '戦士', priest: '僧侶', ranger: 'レンジャー', rogue: '盗賊' },
    zh: { mage: '法师', artificer: '工匠', warrior: '战士', priest: '牧师', ranger: '游侠', rogue: '盗贼' },
    es: { mage: 'mago', artificer: 'artífice', warrior: 'guerrero', priest: 'sacerdote', ranger: 'explorador', rogue: 'pícaro' },
    fr: { mage: 'mage', artificer: 'artificier', warrior: 'guerrier', priest: 'prêtre', ranger: 'rôdeur', rogue: 'voleur' },
    de: { mage: 'Magier', artificer: 'Tüftler', warrior: 'Krieger', priest: 'Priester', ranger: 'Waldläufer', rogue: 'Schurke' },
  },
  hero: { en: '{race} {cls}', ko: '{race} {cls}', ja: '{race}の{cls}', zh: '{race}{cls}', es: '{cls} {race}', fr: '{cls} {race}', de: '{race}-{cls}' },
  heroTitle: { en: '{name}, {desc}', ko: '{name}, {desc}', ja: '{name}（{desc}）', zh: '{name}，{desc}', es: '{name}, {desc}', fr: '{name}, {desc}', de: '{name}, {desc}' },

  // ── 상태 ──
  word: {
    en: { working: 'On a quest', blocked: 'Help needed!', done: 'Quest to turn in', idle: 'Resting', guard: 'On guard' },
    ko: { working: '퀘스트 중', blocked: '도움 필요!', done: '보고할 퀘스트', idle: '쉬는 중', guard: '보초 중' },
    ja: { working: 'クエスト中', blocked: '助けが必要！', done: '報告待ちのクエスト', idle: '休憩中', guard: '見張り中' },
    zh: { working: '执行任务', blocked: '需要帮助！', done: '任务待交付', idle: '休息中', guard: '站岗中' },
    es: { working: 'En una misión', blocked: '¡Necesita ayuda!', done: 'Misión por entregar', idle: 'Descansando', guard: 'De guardia' },
    fr: { working: 'En quête', blocked: 'Aide requise !', done: 'Quête à rendre', idle: 'Au repos', guard: 'De garde' },
    de: { working: 'Auf Quest', blocked: 'Braucht Hilfe!', done: 'Quest abzugeben', idle: 'Rastet', guard: 'Auf Wache' },
  },
  chip: {
    en: { blocked: 'need help', done: 'to turn in', working: 'on a quest', idle: 'resting' },
    ko: { blocked: '도움 필요', done: '보고 대기', working: '퀘스트 중', idle: '쉬는 중' },
    ja: { blocked: '要救援', done: '報告待ち', working: 'クエスト中', idle: '休憩中' },
    zh: { blocked: '需帮助', done: '待交付', working: '任务中', idle: '休息' },
    es: { blocked: 'piden ayuda', done: 'por entregar', working: 'en misión', idle: 'descansan' },
    fr: { blocked: 'aide', done: 'à rendre', working: 'en quête', idle: 'repos' },
    de: { blocked: 'brauchen Hilfe', done: 'abzugeben', working: 'auf Quest', idle: 'rasten' },
  },
  verb: {
    en: { working: 'sets out on a quest', blocked: 'needs help', done: 'has finished the quest', idle: 'rests by the campfire' },
    ko: { working: '퀘스트를 떠난다', blocked: '도움을 청한다', done: '퀘스트를 마쳤다', idle: '모닥불 곁에서 쉰다' },
    ja: { working: 'クエストに出発した', blocked: '助けを求めている', done: 'クエストを終えた', idle: '焚き火のそばで休む' },
    zh: { working: '踏上了任务', blocked: '请求帮助', done: '完成了任务', idle: '在篝火旁休息' },
    es: { working: 'parte en una misión', blocked: 'pide ayuda', done: 'ha terminado la misión', idle: 'descansa junto a la hoguera' },
    fr: { working: 'part en quête', blocked: "a besoin d'aide", done: 'a terminé sa quête', idle: 'se repose au feu de camp' },
    de: { working: 'zieht auf eine Quest', blocked: 'braucht Hilfe', done: 'hat die Quest beendet', idle: 'rastet am Lagerfeuer' },
  },
  hours: {
    en: ['Matins', 'Lauds', 'Terce', 'Sext', 'Nones', 'Vespers', 'Compline'],
    ko: ['조과', '찬과', '삼시경', '육시경', '구시경', '만과', '종과'],
    ja: ['朝課', '賛課', '三時課', '六時課', '九時課', '晩課', '終課'],
    zh: ['晨祷', '赞美经', '三时经', '六时经', '九时经', '晚祷', '夜祷'],
    es: ['Maitines', 'Laudes', 'Tercia', 'Sexta', 'Nona', 'Vísperas', 'Completas'],
    fr: ['Matines', 'Laudes', 'Tierce', 'Sexte', 'None', 'Vêpres', 'Complies'],
    de: ['Matutin', 'Laudes', 'Terz', 'Sext', 'Non', 'Vesper', 'Komplet'],
  },
  dh: { en: '{d}d {h}h', ko: '{d}일 {h}시간', ja: '{d}日{h}時間', zh: '{d}天{h}小时', es: '{d} d {h} h', fr: '{d} j {h} h', de: '{d} T. {h} Std.' },
  hm: { en: '{h}h {mm}', ko: '{h}시간 {m}분', ja: '{h}時間{m}分', zh: '{h}小时{m}分', es: '{h} h {mm}', fr: '{h} h {mm}', de: '{h} Std. {mm}' },
  mins: { en: '{m} min', ko: '{m}분', ja: '{m}分', zh: '{m}分钟', es: '{m} min', fr: '{m} min', de: '{m} Min.' },

  // ── 장소 ──
  building: {
    en: { grange: 'Barn and fields', tour: 'Mage Tower', atelier: 'Forge Workshop', hotel: 'Town Hall', taverne: 'Tavern', temple: 'Temple of Dawn', caserne: 'Barracks', etal1: 'Market' },
    ko: { grange: '헛간과 밭', tour: '마법사의 탑', atelier: '대장간 공방', hotel: '시청', taverne: '선술집', temple: '새벽의 신전', caserne: '병영', etal1: '장터' },
    ja: { grange: '納屋と畑', tour: '魔法使いの塔', atelier: '鍛冶工房', hotel: '町役場', taverne: '酒場', temple: '暁の神殿', caserne: '兵舎', etal1: '市場' },
    zh: { grange: '谷仓与田野', tour: '法师塔', atelier: '锻造工坊', hotel: '市政厅', taverne: '酒馆', temple: '黎明神殿', caserne: '兵营', etal1: '集市' },
    es: { grange: 'Granero y campos', tour: 'Torre de los magos', atelier: 'Taller-forja', hotel: 'Ayuntamiento', taverne: 'Taberna', temple: 'Templo del Alba', caserne: 'Cuartel', etal1: 'Mercado' },
    fr: { grange: 'Grange et champs', tour: 'Tour des mages', atelier: 'Atelier-forge', hotel: 'Hôtel de ville', taverne: 'Taverne', temple: "Temple de l'Aube", caserne: 'Caserne', etal1: 'Marché' },
    de: { grange: 'Scheune und Felder', tour: 'Magierturm', atelier: 'Schmiedewerkstatt', hotel: 'Rathaus', taverne: 'Taverne', temple: 'Tempel der Morgenröte', caserne: 'Kaserne', etal1: 'Markt' },
  },
  campfire: { en: 'Campfire', ko: '모닥불', ja: '焚き火', zh: '篝火', es: 'Hoguera', fr: 'Feu de camp', de: 'Lagerfeuer' },
  gate: { en: 'Gate', ko: '성문', ja: '門', zh: '城门', es: 'Puerta', fr: 'Porte', de: 'Tor' },
  crier: { en: 'Town Crier', ko: '포고관', ja: '触れ役', zh: '传令官', es: 'Pregonero', fr: 'Crieur', de: 'Ausrufer' },
  board: { en: 'Quest Board', ko: '퀘스트 게시판', ja: 'クエスト掲示板', zh: '任务公告板', es: 'Tablón de misiones', fr: 'Tableau des quêtes', de: 'Questbrett' },
  village: { en: 'village of {v}', ko: '{v} 마을', ja: '{v}の村', zh: '{v}村', es: 'aldea de {v}', fr: 'village de {v}', de: 'Dorf {v}' },

  // ── 연대기 ──
  arrives: {
    en: '{hero} ({prog}) arrives in the village', ko: '{hero}({prog}) 마을에 도착했다', ja: '{hero}（{prog}）が村に着いた', zh: '{hero}（{prog}）来到了村子',
    es: '{hero} ({prog}) llega a la aldea', fr: '{hero} ({prog}) arrive au village', de: '{hero} ({prog}) kommt ins Dorf',
  },
  leaves: {
    en: '{hero} leaves {v}', ko: '{hero}, {v}을 떠났다', ja: '{hero}が{v}を去った', zh: '{hero}离开了{v}',
    es: '{hero} deja {v}', fr: '{hero} quitte {v}', de: '{hero} verlässt {v}',
  },
  hearYe: {
    en: ['Hear ye! {n} hero in the village', 'Hear ye! {n} heroes in the village'],
    ko: ['들으시오! 마을에 영웅 {n}명', '들으시오! 마을에 영웅 {n}명'],
    ja: ['聞け！村に英雄が{n}人', '聞け！村に英雄が{n}人'],
    zh: ['听着！村里有{n}位英雄', '听着！村里有{n}位英雄'],
    es: ['¡Oíd! {n} héroe en la aldea', '¡Oíd! {n} héroes en la aldea'],
    fr: ['Oyez ! {n} héros au village', 'Oyez ! {n} héros au village'],
    de: ['Hört her! {n} Held im Dorf', 'Hört her! {n} Helden im Dorf'],
  },
  awaiting: {
    en: [', {n} awaiting your orders', ', {n} awaiting your orders'], ko: [', {n}명이 명령을 기다린다', ', {n}명이 명령을 기다린다'], ja: ['、{n}人が命令を待つ', '、{n}人が命令を待つ'], zh: ['，{n}位在等你的命令', '，{n}位在等你的命令'],
    es: [', {n} espera tus órdenes', ', {n} esperan tus órdenes'], fr: [', {n} attend tes ordres', ', {n} attendent tes ordres'], de: [', {n} wartet auf Befehle', ', {n} warten auf Befehle'],
  },
  posted: { en: 'A new quest is posted: {q}', ko: '새 퀘스트가 붙었다: {q}', ja: '新しいクエストが貼り出された：{q}', zh: '贴出了新任务：{q}', es: 'Se publica una misión: {q}', fr: 'Nouvelle quête affichée : {q}', de: 'Neue Quest ausgehängt: {q}' },
  closed: { en: 'The quest {q} is closed', ko: '퀘스트 {q}를 닫았다', ja: 'クエスト {q} を閉じた', zh: '任务 {q} 已关闭', es: 'La misión {q} se cierra', fr: 'La quête {q} est close', de: 'Die Quest {q} ist geschlossen' },
  quoted: { en: '“{s}”', ko: '“{s}”', ja: '「{s}」', zh: '“{s}”', es: '«{s}»', fr: '« {s} »', de: '„{s}“' },

  // ── 머리 띠 ──
  heroesAtWork: { en: 'heroes at work', ko: '일하는 영웅', ja: '働く英雄', zh: '工作中的英雄', es: 'héroes en marcha', fr: "héros à l'œuvre", de: 'Helden am Werk' },
  heroesTip: {
    en: '{busy} heroes at work, {all} agents in the village', ko: '영웅 {all}명 가운데 {busy}명이 일한다', ja: '英雄{all}人のうち{busy}人が働いている', zh: '{all}位英雄中有{busy}位在工作',
    es: '{busy} héroes trabajan, {all} agentes en la aldea', fr: '{busy} héros travaillent, {all} agents au village', de: '{busy} Helden arbeiten, {all} Agenten im Dorf',
  },
  untilFair: { en: 'until the fair', ko: '장날까지', ja: '市の日まで', zh: '距集市', es: 'hasta la feria', fr: 'avant la foire', de: 'bis zum Markttag' },
  fairTip: {
    en: 'The fair: when the 5-hour window of {label} starts again', ko: '장날: {label}의 5시간 한도가 다시 차는 때', ja: '市の日：{label}の5時間枠が戻るとき', zh: '集市：{label} 的 5 小时额度重置之时',
    es: 'La feria: cuando se reinicia la ventana de 5 horas de {label}', fr: 'La foire : quand la fenêtre de 5 heures de {label} repart', de: 'Markttag: wenn das 5-Stunden-Fenster von {label} neu beginnt',
  },
  left: { en: '{p}% left', ko: '{p}% 남음', ja: '残り{p}%', zh: '剩余{p}%', es: 'quedan {p}%', fr: 'reste {p} %', de: '{p}% übrig' },
  h5: { en: '5h {p}%', ko: '5시간 {p}%', ja: '5時間 {p}%', zh: '5小时 {p}%', es: '5 h {p}%', fr: '5 h {p} %', de: '5 Std. {p}%' },
  resetsIn: { en: 'resets in {t}', ko: '{t} 뒤에 다시 참', ja: 'あと{t}で戻る', zh: '{t}后重置', es: 'se reinicia en {t}', fr: 'repart dans {t}', de: 'neu in {t}' },
  usageStale: { en: 'Last reading could not be refreshed', ko: '마지막으로 읽은 값이다', ja: '前回読んだ値です', zh: '这是上次读取的值', es: 'Es la última lectura', fr: 'Dernier relevé', de: 'Letzter gelesener Wert' },
  immersion: { en: 'Immersion', ko: '몰입', ja: '没入', zh: '沉浸', es: 'Inmersión', fr: 'Immersion', de: 'Immersion' },
  workshop: { en: 'Workshop', ko: '작업장', ja: '工房', zh: '工坊', es: 'Taller', fr: 'Atelier', de: 'Werkstatt' },
  immersionTip: {
    en: 'Immersive mode: the village fills the window, the terminal goes below (ctrl-shift-i)', ko: '몰입 모드: 마을이 창을 채우고 터미널은 아래로 (ctrl-shift-i)',
    ja: '没入モード：村がウィンドウを満たし、ターミナルは下へ (ctrl-shift-i)', zh: '沉浸模式：村庄铺满窗口，终端移到下方 (ctrl-shift-i)',
    es: 'Modo inmersivo: la aldea llena la ventana y el terminal baja (ctrl-shift-i)', fr: 'Mode immersif : le village occupe la fenêtre, le terminal passe en bas (ctrl-shift-i)',
    de: 'Immersiver Modus: das Dorf füllt das Fenster, das Terminal rückt nach unten (ctrl-shift-i)',
  },
  workshopTip: {
    en: 'Back to the workshop: the terminal fills the window, the village goes below (ctrl-shift-i)', ko: '작업장으로: 터미널이 창을 채우고 마을은 아래로 (ctrl-shift-i)',
    ja: '工房へ戻る：ターミナルがウィンドウを満たし、村は下へ (ctrl-shift-i)', zh: '回到工坊：终端铺满窗口，村庄移到下方 (ctrl-shift-i)',
    es: 'Volver al taller: el terminal llena la ventana y la aldea baja (ctrl-shift-i)', fr: "Retour à l'atelier : le terminal occupe la fenêtre, le village passe en bas (ctrl-shift-i)",
    de: 'Zurück in die Werkstatt: das Terminal füllt das Fenster, das Dorf rückt nach unten (ctrl-shift-i)',
  },
  waitingMany: {
    en: ['{n} waiting', '{n} quests to turn in'], ko: ['{n}명 대기', '보고할 퀘스트 {n}'], ja: ['{n}人が待機', '報告待ち{n}件'], zh: ['{n}位在等', '{n}个任务待交付'],
    es: ['{n} esperan', '{n} misiones por entregar'], fr: ['{n} attendent', '{n} quêtes à rendre'], de: ['{n} warten', '{n} Quests abzugeben'],
  },
  waitingOne: {
    en: ['{name} is waiting', '{name} is done'], ko: ['{name} 대기 중', '{name} 완료'], ja: ['{name}が待機中', '{name}が完了'], zh: ['{name}在等待', '{name}已完成'],
    es: ['{name} espera', '{name} terminó'], fr: ['{name} attend', '{name} a fini'], de: ['{name} wartet', '{name} ist fertig'],
  },
  waitingTip: {
    en: ['{hero} awaits your orders (click: go there)', '{hero} is back from a quest (click: go there)'],
    ko: ['{hero}이(가) 명령을 기다린다 (누르면 그리로)', '{hero}이(가) 퀘스트에서 돌아왔다 (누르면 그리로)'],
    ja: ['{hero}が命令を待っている（クリックで移動）', '{hero}がクエストから戻った（クリックで移動）'],
    zh: ['{hero}在等你的命令（点击前往）', '{hero}完成任务归来（点击前往）'],
    es: ['{hero} espera tus órdenes (clic: ir)', '{hero} vuelve de una misión (clic: ir)'],
    fr: ['{hero} attend tes ordres (clic : y aller)', '{hero} revient de quête (clic : y aller)'],
    de: ['{hero} wartet auf Befehle (Klick: hingehen)', '{hero} ist von einer Quest zurück (Klick: hingehen)'],
  },
  hourTip: { en: '{hour} (canonical hour) · {when}', ko: '{hour} (정시과) · {when}', ja: '{hour}（定時課）· {when}', zh: '{hour}（时辰祈祷）· {when}', es: '{hour} (hora canónica) · {when}', fr: '{hour} (heure canoniale) · {when}', de: '{hour} (Stundengebet) · {when}' },
  dayWord: { en: 'day', ko: '낮', ja: '昼', zh: '白天', es: 'día', fr: 'jour', de: 'Tag' },
  nightWord: { en: 'night', ko: '밤', ja: '夜', zh: '夜晚', es: 'noche', fr: 'nuit', de: 'Nacht' },
  questTab: { en: 'Quest: {q}', ko: '퀘스트: {q}', ja: 'クエスト：{q}', zh: '任务：{q}', es: 'Misión: {q}', fr: 'Quête : {q}', de: 'Quest: {q}' },
  district: { en: 'District {n} · {name}', ko: '{n} 구역 · {name}', ja: '第{n}地区 · {name}', zh: '第{n}区 · {name}', es: 'Distrito {n} · {name}', fr: 'Quartier {n} · {name}', de: 'Viertel {n} · {name}' },
  menuTip: { en: 'Files, changes, engines, customize, settings (⌘⇧P: all commands)', ko: '파일 · 변경 · 엔진 · 꾸미기 · 설정 (⌘⇧P: 모든 명령)', ja: 'ファイル · 変更 · エンジン · カスタマイズ · 設定（⌘⇧P：すべてのコマンド）', zh: '文件 · 更改 · 引擎 · 自定义 · 设置（⌘⇧P：全部命令）', es: 'Archivos, cambios, motores, personalizar, ajustes (⌘⇧P: todas las órdenes)', fr: 'Fichiers, modifications, moteurs, personnaliser, réglages (⌘⇧P : toutes les commandes)', de: 'Dateien, Änderungen, Engines, Anpassen, Einstellungen (⌘⇧P: alle Befehle)' },
  files: { en: 'Files', ko: '파일', ja: 'ファイル', zh: '文件', es: 'Archivos', fr: 'Fichiers', de: 'Dateien' },
  changes: { en: 'Changes', ko: '변경', ja: '変更', zh: '更改', es: 'Cambios', fr: 'Modifications', de: 'Änderungen' },
  engines: { en: 'Engines', ko: '엔진', ja: 'エンジン', zh: '引擎', es: 'Motores', fr: 'Moteurs', de: 'Engines' },
  customize: { en: 'Customize', ko: '꾸미기', ja: 'カスタマイズ', zh: '自定义', es: 'Personalizar', fr: 'Personnaliser', de: 'Anpassen' },
  settings: { en: 'Settings', ko: '설정', ja: '設定', zh: '设置', es: 'Ajustes', fr: 'Réglages', de: 'Einstellungen' },
  palette: { en: 'All commands  ⌘⇧P', ko: '모든 명령  ⌘⇧P', ja: 'すべてのコマンド  ⌘⇧P', zh: '全部命令  ⌘⇧P', es: 'Todas las órdenes  ⌘⇧P', fr: 'Toutes les commandes  ⌘⇧P', de: 'Alle Befehle  ⌘⇧P' },
  menu: { en: 'Menu', ko: '메뉴', ja: 'メニュー', zh: '菜单', es: 'Menú', fr: 'Menu', de: 'Menü' },

  // ── 게시판 (왼쪽 칸) ──
  districts: { en: 'Districts', ko: '구역', ja: '地区', zh: '城区', es: 'Distritos', fr: 'Quartiers', de: 'Viertel' },
  sessions: { en: ['{n} session', '{n} sessions'], ko: ['세션 {n}', '세션 {n}'], ja: ['セッション{n}', 'セッション{n}'], zh: ['{n}个会话', '{n}个会话'], es: ['{n} sesión', '{n} sesiones'], fr: ['{n} session', '{n} sessions'], de: ['{n} Sitzung', '{n} Sitzungen'] },
  heroes: { en: ['{n} hero', '{n} heroes'], ko: ['영웅 {n}', '영웅 {n}'], ja: ['英雄{n}', '英雄{n}'], zh: ['{n}位英雄', '{n}位英雄'], es: ['{n} héroe', '{n} héroes'], fr: ['{n} héros', '{n} héros'], de: ['{n} Held', '{n} Helden'] },
  sessionsHere: { en: '{s} in this district', ko: '이 구역에 {s}', ja: 'この地区に{s}', zh: '本区有{s}', es: '{s} en este distrito', fr: '{s} dans ce quartier', de: '{s} in diesem Viertel' },
  goThere: { en: '{name} (click: show its notice board)', ko: '{name} (누르면 게시판을 본다)', ja: '{name}（クリックで掲示板を表示）', zh: '{name}（点击查看公告板）', es: '{name} (clic: ver su tablón)', fr: '{name} (clic : voir son tableau)', de: '{name} (Klick: Aushang zeigen)' },
  questTip: { en: '{q} (click: show it)', ko: '{q} (누르면 본다)', ja: '{q}（クリックで表示）', zh: '{q}（点击显示）', es: '{q} (clic: mostrar)', fr: '{q} (clic : afficher)', de: '{q} (Klick: zeigen)' },
  questPanes: { en: '{n} sessions', ko: '세션 {n}개', ja: 'セッション{n}個', zh: '{n}个会话', es: '{n} sesiones', fr: '{n} sessions', de: '{n} Sitzungen' },
  newQuest: { en: 'Quest', ko: '퀘스트', ja: 'クエスト', zh: '任务', es: 'Misión', fr: 'Quête', de: 'Quest' },
  newQuestTip: { en: 'Open a new shell in the selected district', ko: '고른 구역에 새 셸을 연다', ja: '選んだ地区で新しいシェルを開く', zh: '在所选城区打开新的 Shell', es: 'Abrir un shell nuevo en el distrito elegido', fr: 'Ouvrir un nouveau shell dans le quartier choisi', de: 'Neue Shell im gewählten Viertel öffnen' },
  newDistrict: { en: 'District', ko: '구역', ja: '地区', zh: '城区', es: 'Distrito', fr: 'Quartier', de: 'Viertel' },
  newDistrictTip: { en: 'Found a new district (a new project)', ko: '새 구역(새 프로젝트)을 세운다', ja: '新しい地区（新しいプロジェクト）を作る', zh: '建立新城区（新项目）', es: 'Fundar un distrito nuevo (un proyecto nuevo)', fr: 'Fonder un nouveau quartier (un nouveau projet)', de: 'Neues Viertel gründen (ein neues Projekt)' },
  noDistricts: { en: 'No district yet. Found one with “+ District”.', ko: '아직 구역이 없다. “+ 구역”으로 세운다.', ja: 'まだ地区がない。「+ 地区」で作る。', zh: '还没有城区。用“+ 城区”建立。', es: 'Aún no hay distritos. Funda uno con «+ Distrito».', fr: 'Pas encore de quartier. Fondez-en un avec « + Quartier ».', de: 'Noch kein Viertel. Gründe eines mit „+ Viertel“.' },

  // ── 지휘 칸 ──
  map: { en: 'Map of {v}', ko: '{v} 지도', ja: '{v}の地図', zh: '{v}地图', es: 'Mapa de {v}', fr: 'Carte de {v}', de: 'Karte von {v}' },
  mapTip: { en: 'Village map (click: move the view there)', ko: '마을 지도 (누르면 그쪽을 본다)', ja: '村の地図（クリックでそこを見る）', zh: '村庄地图（点击移动视野）', es: 'Mapa de la aldea (clic: mover la vista)', fr: 'Carte du village (clic : y déplacer la vue)', de: 'Dorfkarte (Klick: Ansicht dorthin)' },
  animations: { en: 'Animations', ko: '움직임', ja: 'アニメーション', zh: '动画', es: 'Animaciones', fr: 'Animations', de: 'Animationen' },
  on: { en: 'on', ko: '켬', ja: 'オン', zh: '开', es: 'sí', fr: 'oui', de: 'an' },
  off: { en: 'off', ko: '끔', ja: 'オフ', zh: '关', es: 'no', fr: 'non', de: 'aus' },
  animOnTip: { en: 'Animations, scenes and village life: on. Click: still images (saves CPU)', ko: '움직임·장면·마을 풍경: 켬. 누르면 멈춘 그림 (CPU 절약)', ja: 'アニメーション・場面・村の暮らし：オン。クリックで静止画（CPU節約）', zh: '动画、场景与村庄生活：开。点击：静止画面（节省 CPU）', es: 'Animaciones, escenas y vida de la aldea: sí. Clic: imágenes fijas (ahorra CPU)', fr: 'Animations, scènes et vie du village : oui. Clic : images fixes (économise le processeur)', de: 'Animationen, Szenen und Dorfleben: an. Klick: Standbilder (spart CPU)' },
  animOffTip: { en: 'Still images. Click: bring the village to life', ko: '멈춘 그림. 누르면 마을이 움직인다', ja: '静止画。クリックで村が動き出す', zh: '静止画面。点击：让村庄动起来', es: 'Imágenes fijas. Clic: dar vida a la aldea', fr: 'Images fixes. Clic : animer le village', de: 'Standbilder. Klick: das Dorf beleben' },
  reduced: { en: 'The system asks for reduced motion', ko: '시스템에서 동작 줄이기를 켰다', ja: 'システムで視差効果を減らす設定になっている', zh: '系统开启了减弱动态效果', es: 'El sistema pide reducir el movimiento', fr: 'Le système demande de réduire les animations', de: 'Das System verlangt reduzierte Bewegung' },
  selected: { en: 'Selected unit', ko: '고른 유닛', ja: '選択中のユニット', zh: '选中单位', es: 'Unidad elegida', fr: 'Unité choisie', de: 'Gewählte Einheit' },
  noUnit: { en: 'No unit selected', ko: '고른 유닛이 없다', ja: 'ユニット未選択', zh: '未选中单位', es: 'Ninguna unidad elegida', fr: 'Aucune unité choisie', de: 'Keine Einheit gewählt' },
  clickHero: { en: 'Click a hero in the village', ko: '마을의 영웅을 누른다', ja: '村の英雄をクリック', zh: '点击村里的英雄', es: 'Haz clic en un héroe de la aldea', fr: 'Cliquez sur un héros du village', de: 'Klicke auf einen Helden im Dorf' },
  go: { en: 'Go', ko: '가기', ja: '行く', zh: '前往', es: 'Ir', fr: 'Aller', de: 'Los' },
  goTip: { en: "Open this hero's terminal", ko: '이 영웅의 터미널을 연다', ja: 'この英雄のターミナルを開く', zh: '打开这位英雄的终端', es: 'Abrir el terminal de este héroe', fr: 'Ouvrir le terminal de ce héros', de: 'Terminal dieses Helden öffnen' },
  next: { en: 'Next', ko: '다음', ja: '次', zh: '下一位', es: 'Siguiente', fr: 'Suivant', de: 'Weiter' },
  nextTip: { en: 'Next hero (those who need you first)', ko: '다음 영웅 (나를 기다리는 영웅부터)', ja: '次の英雄（待っている英雄から）', zh: '下一位英雄（先看等你的）', es: 'Siguiente héroe (primero los que te necesitan)', fr: 'Héros suivant (ceux qui vous attendent d’abord)', de: 'Nächster Held (wer dich braucht zuerst)' },

  // ── 칸 머리 ──
  shell: { en: 'Scroll', ko: '두루마리', ja: '巻物', zh: '卷轴', es: 'Pergamino', fr: 'Parchemin', de: 'Schriftrolle' },
  closeTab: { en: 'Close this quest (its tab)', ko: '이 퀘스트(탭)를 닫는다', ja: 'このクエスト（タブ）を閉じる', zh: '关闭此任务（标签页）', es: 'Cerrar esta misión (su pestaña)', fr: 'Fermer cette quête (son onglet)', de: 'Diese Quest (ihren Tab) schließen' },

  // ── 마을 ──
  unitTip: {
    en: '{hero}\n{agent} · {prog}\n{where}\n{word} (click: open its terminal)', ko: '{hero}\n{agent} · {prog}\n{where}\n{word} (누르면 터미널을 연다)', ja: '{hero}\n{agent} · {prog}\n{where}\n{word}（クリックでターミナルを開く）', zh: '{hero}\n{agent} · {prog}\n{where}\n{word}（点击打开终端）',
    es: '{hero}\n{agent} · {prog}\n{where}\n{word} (clic: abrir su terminal)', fr: '{hero}\n{agent} · {prog}\n{where}\n{word} (clic : ouvrir son terminal)', de: '{hero}\n{agent} · {prog}\n{where}\n{word} (Klick: Terminal öffnen)',
  },
  summonTip: { en: '{place}\nDouble-click: open the terminal of {hero}', ko: '{place}\n두 번 누르면 {hero}의 터미널을 연다', ja: '{place}\nダブルクリックで{hero}のターミナルを開く', zh: '{place}\n双击：打开{hero}的终端', es: '{place}\nDoble clic: abrir el terminal de {hero}', fr: '{place}\nDouble-clic : ouvrir le terminal de {hero}', de: '{place}\nDoppelklick: Terminal von {hero} öffnen' },
  recruitTip: { en: '{place}\nDouble-click: open a shell (a warrior on guard)', ko: '{place}\n두 번 누르면 셸을 연다 (보초 서는 전사)', ja: '{place}\nダブルクリックでシェルを開く（見張りの戦士）', zh: '{place}\n双击：打开 Shell（站岗的战士）', es: '{place}\nDoble clic: abrir un shell (un guerrero de guardia)', fr: '{place}\nDouble-clic : ouvrir un shell (un guerrier de garde)', de: '{place}\nDoppelklick: Shell öffnen (ein Krieger auf Wache)' },
  help: {
    en: ['Help!', 'Orders?', 'Over here!'], ko: ['도와줘!', '명령은?', '여기요!'], ja: ['助けて！', '命令は？', 'こっちだ！'], zh: ['救命！', '有何吩咐？', '这边！'],
    es: ['¡Ayuda!', '¿Órdenes?', '¡Aquí!'], fr: ["À l'aide !", 'Tes ordres ?', 'Par ici !'], de: ['Hilfe!', 'Befehle?', 'Hierher!'],
  },
  treasury: { en: 'Treasury of {v}: {p}% of the {label} week left', ko: '{v}의 금고: {label} 주간 한도 {p}% 남음', ja: '{v}の宝物庫：{label}の週間枠が{p}%残る', zh: '{v}金库：{label} 本周额度剩余{p}%', es: 'Tesoro de {v}: queda {p}% de la semana de {label}', fr: 'Trésor de {v} : reste {p} % de la semaine de {label}', de: 'Schatz von {v}: {p}% der {label}-Woche übrig' },
  fair: { en: 'The fair: {label} starts again in {t}', ko: '장날: {t} 뒤에 {label} 한도가 다시 찬다', ja: '市の日：あと{t}で{label}の枠が戻る', zh: '集市：{t}后 {label} 额度重置', es: 'La feria: {label} se reinicia en {t}', fr: 'La foire : {label} repart dans {t}', de: 'Markttag: {label} beginnt in {t} neu' },
  felled: { en: 'Felled!', ko: '쓰러뜨렸다!', ja: '倒した！', zh: '击倒了！', es: '¡Derribado!', fr: 'Abattu !', de: 'Gefällt!' },
};

/** 그 언어의 값. 없으면 영어. */
export function raw(lang, key) {
  const row = S[key];
  if (!row) return key;
  return row[lang] ?? row.en;
}

/** {이름} 자리를 채운 글자. 값이 배열이면 `index`번째 (수: plural(n), 기다림/끝냄: 0/1). */
export function tr(lang, key, vars = {}, index = 0) {
  let v = raw(lang, key);
  if (Array.isArray(v)) v = v[Math.min(index, v.length - 1)];
  return String(v).replace(/\{(\w+)\}/g, (_, k) => (vars[k] == null ? '' : String(vars[k])));
}

/** 하나면 0, 여럿이면 1. */
export const plural = (n) => (n === 1 ? 0 : 1);
