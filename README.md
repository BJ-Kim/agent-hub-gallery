# 갤러리

Agent Hub의 화면을 바꾸는 것들(레이아웃 · mod · 테마)을 나누는 곳이다.

```
gallery/
├── packages/<이름>/     앱에 함께 들어가는 꾸러미 (설정 폴더와 같은 모양 + RECIPE.md + preview)
├── site/                갤러리 사이트 (index.html 하나, registry.json, previews/)
├── tools/build_registry.py   목록(registry.json)을 만드는 도구
├── tools/publish.sh          이 폴더를 공개 저장소로 내보내는 도구
└── deploy/gallery.yml.example   목록을 날마다 저절로 다시 만드는 작업의 본보기
```

## 어떻게 돌아가는가

1. 만든 사람이 공개 GitHub 저장소에 꾸러미를 올리고 주제(topic)를 단다:
   `agent-hub-mod` · `agent-hub-layout` · `agent-hub-theme`.
2. `build_registry.py`가 그 주제의 저장소를 찾아 `registry.json`을 만든다.
3. 사이트와 앱(꾸미기 › 갤러리)이 그 파일을 읽어 보여 준다.
4. 쓰는 사람은 카드의 한 줄을 복사해 에이전트에게 말한다:
   `~/.config/agent-hub/AGENTS.md 읽고 이 mod 추가해줘: https://github.com/<주인>/<저장소>`
5. 에이전트가 설명서(`AGENTS.md`)의 "남이 만든 것 넣기"대로 읽어 보고, 쓰는 힘을 알리고, 넣는다.

**아무도 검토하지 않는다.** mod는 앱 안에서 그대로 실행되는 코드다. 목록에는 mod가 쓰겠다고 적은 힘
(프로그램 실행 · 인터넷 접속 · 파일)을 함께 싣고, 넣을지는 넣는 사람과 그 에이전트가 코드를 읽고 정한다.

## 꾸러미 하나의 모양

```
<이름>/
├── RECIPE.md        제목, 한 문단 소개, 보이는 것 · 움직이는 방식 · 들어 있는 것 · 조심할 것 · 다 됐는지 보는 법
├── preview.svg      미리보기 (png · jpg도 된다. 16:9)
├── mods/<이름>/     mod.json, main.js, style.css
├── layouts/<이름>.json
└── themes/<이름>.json
```

`packages/` 아래의 꾸러미는 앱을 빌드할 때 함께 들어가서, 인터넷 없이도 갤러리에 보이고
`agent-hub ui add builtin:<이름>`으로 넣을 수 있다. 새로 넣거나 고친 뒤에는:

```sh
cargo test -p hub-mods                      # 모든 꾸러미가 검사를 경고 없이 통과하는지
uv run gallery/tools/build_registry.py      # site/registry.json과 site/previews/ 갱신
```

## 사이트를 띄워 보기

```sh
uv run gallery/tools/build_registry.py
python3 -m http.server -d gallery/site 8765   # http://localhost:8765
```

## 공개하기

갤러리는 이 폴더만 따로 공개 저장소에 올린다. 앱의 소스와 이 저장소의 커밋 기록은 올라가지 않는다.

- 저장소: https://github.com/BJ-Kim/agent-hub-gallery
- 사이트: https://bj-kim.github.io/agent-hub-gallery/
- 앱이 받는 목록: https://bj-kim.github.io/agent-hub-gallery/registry.json
  (`crates/hub-mods/src/gallery.rs`의 `DEFAULT_REGISTRY`. 쓰는 사람은 `ui.json`의 `"gallery"`로 바꾸거나 `"off"`로 끈다)

꾸러미나 사이트를 고친 뒤 다시 올리기:

```sh
gallery/tools/publish.sh BJ-Kim/agent-hub-gallery
```

`main` 브랜치에는 이 폴더와 같은 모양이, `gh-pages` 브랜치에는 `site/`의 내용이 올라간다.
목록은 올릴 때 다시 만든다. 그래서 남이 주제를 달아 올린 꾸러미는 **이 명령을 다시 돌려야** 갤러리에 보인다.
날마다 저절로 다시 만들게 하려면 `deploy/gallery.yml.example`을 쓴다.

처음 한 번 한 일 (다른 곳에 새로 올릴 때 참고):

```sh
gh repo create <주인>/<저장소> --public
gallery/tools/publish.sh <주인>/<저장소>
gh api -X POST repos/<주인>/<저장소>/pages -f 'source[branch]=gh-pages' -f 'source[path]=/'
```

앱은 바깥 목록을 믿지 않는다: https로만 받고, GitHub를 가리키는 항목만 남기고, 글자는 길이를 자르고,
넣을 때는 받은 것을 다시 검사한다 (`crates/hub-mods/src/gallery.rs`의 `Registry::parse`).
