#!/bin/sh
# 갤러리를 공개 저장소로 내보낸다.
#
#   gallery/tools/publish.sh <주인/저장소> [브랜치]
#
# 이 폴더(gallery/)의 파일만 올라간다. 앱의 소스와 이 저장소의 커밋 기록은 올라가지 않는다.
#   <브랜치>(기본 main)  gallery/와 같은 모양 (packages/ · site/ · tools/)
#   gh-pages            site/의 내용. GitHub Pages가 이 브랜치를 사이트로 보여 준다
#
# 목록(registry.json)은 올리기 전에 여기서 다시 만든다. 꾸러미는 GitHub 주소를 가리키고,
# 주제(agent-hub-mod · agent-hub-layout · agent-hub-theme)를 단 남의 저장소도 함께 싣는다.
#
# 목록을 날마다 저절로 다시 만드는 작업(deploy/gallery.yml)도 함께 올린다. GitHub가 작업 파일에는
# 권한(workflow)을 따로 요구하므로, 권한이 없으면 건너뛴다: gh auth refresh -h github.com -s workflow
#
# 필요한 것: git, gh(로그인된 상태), uv. 저장소는 미리 만들어 둔다 (README의 끝).
set -eu

repo=${1:?"쓰기: publish.sh <주인/저장소> [브랜치]"}
branch=${2:-main}
case "$repo" in
  */*/* | /* | */ | *[!A-Za-z0-9._/-]*) echo "저장소는 <주인/저장소> 꼴이어야 합니다: $repo" >&2; exit 2 ;;
  */*) ;;
  *) echo "저장소는 <주인/저장소> 꼴이어야 합니다: $repo" >&2; exit 2 ;;
esac

here=$(cd "$(dirname "$0")/.." && pwd)
url="https://github.com/$repo.git"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

# 커밋에 적힐 이름. 공개되는 곳이라 메일 주소 대신 GitHub의 가림 주소를 쓴다.
login=$(gh api user --jq .login)
email="$(gh api user --jq .id)+$login@users.noreply.github.com"

# 1. 올릴 파일을 모은다: git이 아는 파일과 새 파일 (무시하는 파일은 뺀다).
mkdir "$work/tree"
(cd "$here" && git ls-files -co --exclude-standard -z . | tar --null -T - -cf -) | tar -C "$work/tree" -xf -

# 작업 파일을 올릴 권한이 있는가.
scopes=$(gh api -i user 2>/dev/null | tr -d '\r' | sed -n 's/^[Xx]-[Oo][Aa]uth-[Ss]copes: *//p')
case ", $scopes," in
  *", workflow,"*)
    workflow=yes
    mkdir -p "$work/tree/.github/workflows"
    cp "$work/tree/deploy/gallery.yml" "$work/tree/.github/workflows/gallery.yml"
    ;;
  *)
    workflow=no
    echo "작업 파일은 건너뜁니다 (권한 없음). 날마다 저절로 갱신하려면: gh auth refresh -h github.com -s workflow" >&2
    ;;
esac

# 2. 목록을 다시 만든다.
uv run "$work/tree/tools/build_registry.py" \
  --packages "$work/tree/packages" --packages-path packages \
  --out "$work/tree/site/registry.json" \
  --repo "$repo" --branch "$branch" --topics

# 3. 브랜치 하나에 폴더 하나를 새 커밋으로 올린다.
push() { # push <브랜치> <폴더>
  out="$work/git-$1"
  if git clone --quiet --depth 1 --branch "$1" "$url" "$out" 2>/dev/null; then
    git -C "$out" rm -r --quiet --ignore-unmatch .
    # 권한이 없으면 이미 올라가 있는 작업 파일은 그대로 둔다 (지우는 것도 권한이 필요하다).
    [ "$workflow" = yes ] || git -C "$out" checkout --quiet HEAD -- .github 2>/dev/null || true
  else
    git init --quiet --initial-branch "$1" "$out"
    git -C "$out" remote add origin "$url"
  fi
  cp -R "$2"/. "$out"/
  git -C "$out" add --all
  if git -C "$out" diff --cached --quiet; then
    echo "$1: 바뀐 것이 없습니다."
    return 0
  fi
  git -C "$out" -c user.name="$login" -c user.email="$email" commit --quiet -m "갤러리 갱신 ($(date -u +%Y-%m-%d))"
  git -C "$out" -c credential.helper= -c credential.helper='!gh auth git-credential' push --quiet origin "HEAD:$1"
  echo "$1: 올렸습니다."
}

push "$branch" "$work/tree"

# Pages가 파일을 손대지 않고 그대로 보여 주게 한다.
mkdir "$work/pages"
cp -R "$work/tree/site"/. "$work/pages"/
: > "$work/pages/.nojekyll"
push gh-pages "$work/pages"

echo "사이트: https://$(printf %s "${repo%%/*}" | tr '[:upper:]' '[:lower:]').github.io/${repo#*/}/"
