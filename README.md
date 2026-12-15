# Agent Hub 갤러리

Agent Hub의 화면을 바꾸는 것들을 나누는 곳입니다: **레이아웃**(칸 배치) · **mod**(화면에 붙는 작은 기능) · **테마**(색).

**사이트: https://bj-kim.github.io/agent-hub-gallery/**

넣는 것도, 만드는 것도, 올리는 것도 에이전트(Claude Code, Codex 등)에게 한 줄로 말하면 됩니다.
앱이 설정 폴더에 설명서(`AGENTS.md`)를 깔아 두고, 에이전트가 그것을 읽고 일합니다.

## 남이 만든 것 넣기

1. [사이트](https://bj-kim.github.io/agent-hub-gallery/)나 앱의 **꾸미기 › 갤러리**에서 고릅니다.
2. 카드의 한 줄을 복사합니다. 이렇게 생겼습니다:

   ```
   ~/.config/agent-hub/AGENTS.md 읽고 이 mod 추가해줘: https://github.com/BJ-Kim/agent-hub-gallery/tree/main/packages/pomodoro
   ```
3. 에이전트에게 붙여 넣습니다. 앱은 켜 둔 채로 둡니다.

에이전트가 코드를 읽어 보고, 프로그램 실행 · 인터넷 접속 · 파일 접근이 있으면 먼저 알려 준 뒤 넣습니다.
넣은 것은 앱에 바로 나타나고, **꾸미기** 창에서 끄거나 지울 수 있습니다.

## 직접 만들기

코드를 몰라도 됩니다. 원하는 것을 말로 설명하면 됩니다. 앞부분은 그대로 두고 뒷부분만 바꾸세요.

```
~/.config/agent-hub/AGENTS.md 읽고 오른쪽에 오늘 한 일을 적는 메모 mod를 만들어줘
~/.config/agent-hub/AGENTS.md 읽고 터미널을 크게, 프로젝트 목록은 좁게 보는 레이아웃을 만들어서 적용해줘
~/.config/agent-hub/AGENTS.md 읽고 지금 쓰는 터미널 색에 맞춘 테마를 만들어서 적용해줘
```

- mod는 화면의 왼쪽 · 오른쪽 · 위 · 아래 칸, 아래 상태 표시줄, 또는 따로 뜨는 창에 섭니다. 프로젝트와 에이전트의 상태를 읽고,
  값을 저장하고, 알림을 띄우고, 명령 팔레트에 명령과 단축키를 더할 수 있습니다.
- 마음에 안 들면 그대로 말하면 됩니다 ("글자를 더 크게", "왼쪽으로 옮겨줘", "지워줘"). 파일이 바뀌면 앱이 바로 다시 띄웁니다.
- 만든 것은 설정 폴더(`~/.config/agent-hub/`)에 파일로 있습니다. 앱의 **꾸미기** 창에 내 컴퓨터에 맞는 한 줄이 적혀 있습니다.

이 저장소의 [`packages/`](packages)에 있는 것들이 본보기입니다. 어떻게 생겼는지 보려면 하나 열어 보세요.

## 내가 만든 것 갤러리에 올리기

신청하는 곳도, 기다릴 심사도 없습니다. **공개 GitHub 저장소에 올리고 주제(topic)를 달면** 갤러리가 찾아서 싣습니다.

가장 쉬운 길은 에이전트에게 맡기는 것입니다. 나눌 수 있는 모양으로 꾸리고, 올려도 되는지 물어본 뒤 올려 줍니다.

```
~/.config/agent-hub/AGENTS.md 읽고 내 notes mod를 갤러리에 올려줘
```

손으로 하려면:

1. 폴더를 하나 만들고 설정 폴더와 같은 모양으로 넣습니다.

   ```
   <이름>/
   ├── RECIPE.md            설명서
   ├── preview.png          화면 그림 (16:9, 1280×720 권장. svg·jpg도 됩니다)
   ├── mods/<이름>/         mod.json, main.js, style.css
   ├── layouts/<이름>.json  레이아웃을 나눌 때 (그 레이아웃이 쓰는 mod도 mods/에 함께)
   └── themes/<이름>.json   테마를 나눌 때
   ```
2. `RECIPE.md`는 이 차례로 씁니다. 넣는 쪽의 에이전트가 이 글을 읽고 판단합니다.

   ```markdown
   # 제목

   ![미리보기](preview.png)

   한두 문장으로 무엇인지. (갤러리 목록에 이 문단이 나옵니다)

   ## 보이는 것
   ## 움직이는 방식
   ## 들어 있는 것
   ## 조심할 것        (프로그램 실행 · 인터넷 접속 · 파일. 없으면 없다고)
   ## 다 됐는지 보는 법
   ```
3. GitHub에 **공개(Public)** 저장소로 올립니다.
4. 저장소 첫 화면 오른쪽 "About" 옆의 톱니바퀴를 눌러 Topics에 맞는 주제를 적습니다.
   mod는 `agent-hub-mod`, 레이아웃은 `agent-hub-layout`, 테마는 `agent-hub-theme`. **주제가 없으면 갤러리가 찾지 못합니다.**

알아 둘 것:

- **올린 즉시 나눌 수 있습니다.** 목록에 실리기를 기다릴 필요 없이 이 한 줄을 건네면 됩니다:
  `~/.config/agent-hub/AGENTS.md 읽고 이 mod 추가해줘: https://github.com/<내 계정>/<저장소>`
- **목록에는 하루 안에 나타납니다.** 목록은 하루에 한 번 다시 만듭니다. 마지막으로 만든 날짜는 사이트 맨 아래에 있습니다.
- **고치거나 내리기.** 고친 것을 저장소에 다시 올리면 다음에 목록을 만들 때 바뀝니다. 내리려면 주제를 떼거나 저장소를 비공개로 바꿉니다.
- **올리기 전에** 토큰 · 비밀번호 · 내 이름 · 컴퓨터의 경로가 들어 있지 않은지 보세요. 올리면 누구나 봅니다.
- 저장소 하나에 꾸러미를 여럿 둘 수도 있습니다. 폴더마다 위의 모양으로 두면 `RECIPE.md`가 있는 폴더가 하나씩 실립니다 (이 저장소가 그렇게 생겼습니다).

## 믿고 쓰기 전에

**mod는 믿는 코드입니다.** 앱 안에서 그대로 실행되고, 적어 둔 경우 프로그램을 실행하거나 인터넷에 접속할 수 있습니다.
**이 목록은 아무도 검토하지 않습니다.** 목록에는 mod가 쓰겠다고 적은 힘(프로그램 실행 · 인터넷 접속 · 파일)을 함께 싣고,
넣을지는 넣는 사람과 그 에이전트가 코드를 읽고 정합니다. 적지 않은 힘은 앱이 막습니다.

앱도 목록을 그대로 믿지 않습니다: https로만 받고, GitHub를 가리키는 항목만 남기고, 넣을 때는 받은 것을 다시 검사합니다.

## 갤러리를 관리하는 사람에게

```
packages/<이름>/         앱에 함께 들어가는 꾸러미 (위와 같은 모양)
site/                    갤러리 사이트 (index.html 하나, registry.json, previews/)
tools/build_registry.py  목록(registry.json)을 만드는 도구. 이 저장소의 꾸러미 + 주제가 달린 남의 저장소
tools/publish.sh         이 폴더를 공개 저장소로 내보내는 도구
deploy/gallery.yml       목록을 날마다 저절로 다시 만드는 작업 (GitHub Actions)
```

이 폴더는 Agent Hub 저장소의 `gallery/`에서 관리하고, 공개 저장소에는 이 폴더만 올립니다. 앱의 소스와 커밋 기록은 올라가지 않습니다.

```sh
uv run gallery/tools/build_registry.py                # 이 컴퓨터에서 목록 만들기 (꾸러미는 builtin:을 가리킨다)
python3 -m http.server -d gallery/site 8765           # 사이트를 띄워 보기: http://localhost:8765
cargo test -p hub-mods                                # 꾸러미가 모두 검사를 통과하는지
gallery/tools/publish.sh BJ-Kim/agent-hub-gallery     # 공개 저장소에 올리기
```

`publish.sh`는 `main` 브랜치에 이 폴더와 같은 모양을, `gh-pages` 브랜치에 `site/`의 내용을 올립니다. GitHub Pages가
`gh-pages`를 사이트로 보여 줍니다.

**목록은 날마다 저절로 다시 만듭니다.** `deploy/gallery.yml`(공개 저장소에서는 `.github/workflows/gallery.yml`)이 하루에 한 번
(03:17 UTC), 그리고 `main`이 바뀔 때마다 목록을 다시 만들어 `gh-pages`에 올립니다. 남이 주제를 달아 올린 꾸러미는 이때 실립니다.
기다리지 않고 바로 돌리려면 `gh workflow run gallery.yml -R BJ-Kim/agent-hub-gallery`.
GitHub는 작업 파일을 올릴 때 권한을 따로 요구합니다 (`gh auth refresh -h github.com -s workflow`). 그 권한이 없는 컴퓨터에서
`publish.sh`를 돌리면 작업 파일은 건드리지 않고 나머지만 올립니다.

앱이 받는 목록의 주소는 `https://bj-kim.github.io/agent-hub-gallery/registry.json`입니다. 쓰는 사람은 설정 폴더의 `ui.json`에
`"gallery": "<주소>"`를 적어 다른 목록으로 바꾸거나 `"gallery": "off"`로 끌 수 있습니다.

처음 한 번 한 일 (다른 곳에 새로 올릴 때 참고):

```sh
gh repo create <주인>/<저장소> --public
gallery/tools/publish.sh <주인>/<저장소>      # gh-pages 브랜치가 올라가면 GitHub가 Pages를 켠다
```
