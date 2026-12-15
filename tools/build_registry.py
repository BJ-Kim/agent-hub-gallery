#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = []
# ///
"""갤러리 목록(registry.json)을 만든다.

두 군데에서 모은다.

1. 이 저장소의 `gallery/packages/<이름>/` — 앱에도 들어 있는 꾸러미.
2. (`--topics`를 주면) GitHub에서 주제가 `agent-hub-mod` · `agent-hub-layout` · `agent-hub-theme`인
   공개 저장소. 저장소 안에서 `RECIPE.md`가 있고 `mods/` · `layouts/` · `themes/` 가운데 하나라도 있는
   폴더를 꾸러미로 본다.

만든 파일 하나를 갤러리 사이트(`gallery/site/index.html`)와 앱(꾸미기 › 갤러리)이 함께 읽는다.

    uv run gallery/tools/build_registry.py                      # 이 저장소의 꾸러미만
    uv run gallery/tools/build_registry.py --repo 주인/저장소 --topics

아무도 검토하지 않는다. 목록은 "이런 것이 있다"만 알려 주고, 넣을지는 넣는 사람과 그 에이전트가
코드를 읽고 정한다. 그래서 mod가 쓰는 힘(`uses`)을 목록에 함께 싣는다.
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import re
import shutil
import subprocess
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

TOPICS = {"agent-hub-mod": "mod", "agent-hub-layout": "layout", "agent-hub-theme": "theme"}
PREVIEWS = ("preview.png", "preview.jpg", "preview.svg", "preview.webp")
NAME = re.compile(r"^[a-z0-9][a-z0-9-]{0,39}$")
# 주소에 그대로 넣어도 되는 경로 (빈 것은 저장소의 맨 위).
SAFE_PATH = re.compile(r"^[A-Za-z0-9._/-]*$")
USES = ("exec", "fetch", "files")
REPOS_MAX = 300
PACKAGES_PER_REPO = 20


def clean(text: str, limit: int) -> str:
    """한 줄로, 정해진 길이까지."""
    return " ".join("".join(" " if ord(c) < 32 else c for c in text).split())[:limit]


def to_name(text: str) -> str | None:
    name = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")[:40].strip("-")
    return name if NAME.match(name) else None


def recipe_summary(text: str) -> tuple[str, str]:
    """설명서의 제목과 첫 문단 (앱의 `recipe_summary`와 같은 규칙)."""
    title, summary, started = "", [], False
    for raw in text.splitlines():
        line = raw.strip()
        if not title:
            if line.startswith("# "):
                title = line[2:].strip()
            continue
        if not line or line.startswith("#") or line.startswith("!["):
            if started:
                break
            continue
        started = True
        summary.append(line)
    return clean(title, 80), clean(" ".join(summary), 400)


def kind_of(mods: list[str], layouts: list[str], themes: list[str]) -> str:
    """레이아웃이 있으면 레이아웃, 아니면 mod, 그것도 없으면 테마."""
    return "layout" if layouts else "mod" if mods else "theme"


def uses_of(manifests: list[str]) -> list[str]:
    found: set[str] = set()
    for text in manifests:
        try:
            listed = json.loads(text).get("uses") or []
        except (ValueError, AttributeError):
            continue
        found.update(u for u in listed if u in USES)
    return [u for u in USES if u in found]


def entry(*, owner, name, mods, layouts, themes, manifests, recipe, source, preview, recipe_url, stars=0, updated=None):
    title, description = recipe_summary(recipe or "")
    out = {
        "id": f"{owner}/{name}",
        "kind": kind_of(mods, layouts, themes),
        "name": name,
        "title": title or name,
        "author": owner,
        "description": description,
        "source": source,
        "stars": stars,
    }
    if preview:
        out["preview"] = preview
    uses = uses_of(manifests)
    if uses:
        out["uses"] = uses
    out["contents"] = [f"mods/{m}" for m in mods] + [f"themes/{t}.json" for t in themes] + [f"layouts/{l}.json" for l in layouts]
    if recipe_url:
        out["recipe"] = recipe_url
    if updated:
        out["updated"] = updated
    return out


# ───────── 이 저장소의 꾸러미 ─────────


def repo_path(folder: Path) -> str:
    """저장소 맨 위에서 본 꾸러미 폴더의 경로. GitHub 주소에 쓴다."""
    try:
        top = subprocess.run(["git", "-C", str(folder), "rev-parse", "--show-toplevel"], capture_output=True, text=True, timeout=10)
        if top.returncode == 0:
            return folder.resolve().relative_to(Path(top.stdout.strip()).resolve()).as_posix()
    except (OSError, ValueError, subprocess.TimeoutExpired):
        pass
    return "gallery/packages"


def local_packages(root: Path, repo: str | None, branch: str, site: Path | None, base: str) -> list[dict]:
    out = []
    for folder in sorted(p for p in root.iterdir() if p.is_dir() and NAME.match(p.name)):
        mods = sorted(p.name for p in (folder / "mods").glob("*") if (p / "mod.json").is_file())
        layouts = sorted(p.stem for p in (folder / "layouts").glob("*.json"))
        themes = sorted(p.stem for p in (folder / "themes").glob("*.json"))
        recipe = folder / "RECIPE.md"
        if not recipe.is_file() or not (mods or layouts or themes):
            print(f"건너뜀: {folder.name} (RECIPE.md가 없거나 들어 있는 것이 없음)", file=sys.stderr)
            continue
        picture = next((p for p in PREVIEWS if (folder / p).is_file()), None)
        rel = f"{base}/{folder.name}"
        if repo:
            source = f"https://github.com/{repo}/tree/{branch}/{rel}"
            preview = f"https://raw.githubusercontent.com/{repo}/{branch}/{rel}/{picture}" if picture else None
            recipe_url = f"https://github.com/{repo}/blob/{branch}/{rel}/RECIPE.md"
        else:
            # 아직 올린 곳이 없다. 앱에 들어 있는 것을 가리킨다.
            source, preview, recipe_url = f"builtin:{folder.name}", None, None
        if site and picture:
            # 사이트는 제 옆의 그림을 쓴다. 올린 곳이 없어도 미리보기가 보인다.
            target = site / "previews" / f"{folder.name}{Path(picture).suffix}"
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(folder / picture, target)
            preview = preview or f"previews/{target.name}"
        out.append(
            entry(
                owner="agent-hub",
                name=folder.name,
                mods=mods,
                layouts=layouts,
                themes=themes,
                manifests=[(folder / "mods" / m / "mod.json").read_text(encoding="utf-8") for m in mods],
                recipe=recipe.read_text(encoding="utf-8"),
                source=source,
                preview=preview,
                recipe_url=recipe_url,
            )
        )
    return out


# ───────── GitHub ─────────


class GitHub:
    def __init__(self, api: str, raw: str, token: str | None):
        self.api, self.raw, self.token = api.rstrip("/"), raw.rstrip("/"), token

    def _get(self, url: str, accept: str) -> bytes:
        request = urllib.request.Request(url, headers={"Accept": accept, "User-Agent": "gallery-indexer"})
        if self.token and url.startswith(self.api):
            request.add_header("Authorization", f"Bearer {self.token}")
        with urllib.request.urlopen(request, timeout=30) as response:
            return response.read(4_000_000)

    def json(self, path: str):
        return json.loads(self._get(f"{self.api}{path}", "application/vnd.github+json"))

    def text(self, full: str, branch: str, path: str) -> str | None:
        quoted = "/".join(urllib.parse.quote(part) for part in path.split("/"))
        try:
            return self._get(f"{self.raw}/{full}/{urllib.parse.quote(branch)}/{quoted}", "text/plain").decode("utf-8", "replace")
        except (urllib.error.URLError, TimeoutError):
            return None


def package_roots(paths: set[str]) -> list[str]:
    """`RECIPE.md`가 있고 그 옆에 mods/ · layouts/ · themes/ 가운데 하나라도 있는 폴더."""
    roots = []
    for path in sorted(paths):
        if path != "RECIPE.md" and not path.endswith("/RECIPE.md"):
            continue
        root = path[: -len("RECIPE.md")].rstrip("/")
        prefix = f"{root}/" if root else ""
        if any(p.startswith((f"{prefix}mods/", f"{prefix}layouts/", f"{prefix}themes/")) for p in paths):
            roots.append(root)
    return roots[:PACKAGES_PER_REPO]


def remote_packages(hub: GitHub) -> list[dict]:
    repos: dict[str, dict] = {}
    for topic in TOPICS:
        try:
            found = hub.json(f"/search/repositories?q=topic:{topic}&sort=stars&order=desc&per_page=100")
        except (urllib.error.URLError, TimeoutError, ValueError) as e:
            print(f"주제 {topic}을 찾지 못함: {e}", file=sys.stderr)
            continue
        for repo in found.get("items", []):
            if repo.get("private") or repo.get("archived") or repo.get("disabled"):
                continue
            repos.setdefault(repo["full_name"], repo)
    out = []
    for full, repo in list(repos.items())[:REPOS_MAX]:
        branch = repo.get("default_branch") or "main"
        try:
            tree = hub.json(f"/repos/{full}/git/trees/{urllib.parse.quote(branch)}?recursive=1")
        except (urllib.error.URLError, TimeoutError, ValueError) as e:
            print(f"건너뜀: {full} ({e})", file=sys.stderr)
            continue
        paths = {item["path"] for item in tree.get("tree", []) if item.get("type") == "blob"}
        owner = repo["owner"]["login"]
        for root in package_roots(paths):
            if not SAFE_PATH.match(root) or not SAFE_PATH.match(branch):
                # 주소에 그대로 넣을 수 없는 이름(빈칸, 한글 …)이다. 앱도 이런 주소는 받지 않는다.
                print(f"건너뜀: {full} / {root or '(맨 위)'} (폴더나 가지 이름에 쓸 수 없는 글자)", file=sys.stderr)
                continue
            prefix = f"{root}/" if root else ""
            inside = lambda kind, tail: sorted({p[len(prefix) + len(kind) + 1 :].split("/")[0] for p in paths if p.startswith(f"{prefix}{kind}/") and p.endswith(tail)})
            mods = [m for m in inside("mods", "/mod.json") if NAME.match(m)]
            layouts = [l[:-5] for l in inside("layouts", ".json") if NAME.match(l[:-5])]
            themes = [t[:-5] for t in inside("themes", ".json") if NAME.match(t[:-5])]
            name = to_name(root.split("/")[-1] if root else repo["name"])
            if not name or not (mods or layouts or themes):
                continue
            picture = next((p for p in PREVIEWS if f"{prefix}{p}" in paths), None)
            web = f"https://github.com/{full}"
            out.append(
                entry(
                    owner=owner,
                    name=name,
                    mods=mods,
                    layouts=layouts,
                    themes=themes,
                    manifests=[t for t in (hub.text(full, branch, f"{prefix}mods/{m}/mod.json") for m in mods) if t],
                    recipe=hub.text(full, branch, f"{prefix}RECIPE.md"),
                    source=f"{web}/tree/{branch}/{root}" if root else web,
                    preview=f"https://raw.githubusercontent.com/{full}/{branch}/{prefix}{picture}" if picture else None,
                    recipe_url=f"{web}/blob/{branch}/{prefix}RECIPE.md",
                    stars=int(repo.get("stargazers_count") or 0),
                    updated=(repo.get("pushed_at") or "")[:10] or None,
                )
            )
    out.sort(key=lambda e: (-e["stars"], e["id"]))
    return out


def main() -> int:
    here = Path(__file__).resolve().parent.parent
    parser = argparse.ArgumentParser(description="갤러리 목록(registry.json)을 만든다.")
    parser.add_argument("--packages", type=Path, default=here / "packages", help="이 저장소의 꾸러미 폴더")
    parser.add_argument("--out", type=Path, default=here / "site" / "registry.json")
    parser.add_argument("--repo", help="이 저장소가 올라간 곳 (주인/저장소). 주면 꾸러미가 GitHub 주소를 가리킨다")
    parser.add_argument("--branch", default="main")
    parser.add_argument("--packages-path", help="저장소 맨 위에서 본 꾸러미 폴더의 경로 (주지 않으면 git에 물어본다)")
    parser.add_argument("--topics", action="store_true", help="GitHub에서 주제로 다른 사람의 꾸러미도 찾는다")
    parser.add_argument("--api", default="https://api.github.com")
    parser.add_argument("--raw", default="https://raw.githubusercontent.com")
    args = parser.parse_args()

    base = (args.packages_path or repo_path(args.packages)).strip("/")
    entries = local_packages(args.packages, args.repo, args.branch, args.out.parent, base)
    if args.topics:
        seen = {e["id"] for e in entries}
        own = f"{args.repo}/" if args.repo else None
        for found in remote_packages(GitHub(args.api, args.raw, os.environ.get("GITHUB_TOKEN"))):
            # 이 저장소의 것은 위에서 이미 넣었다.
            if found["id"] in seen or (own and found["source"].startswith(f"https://github.com/{own}")):
                continue
            seen.add(found["id"])
            entries.append(found)
    registry = {"updated": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%d"), "entries": entries}
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(registry, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{len(entries)}개를 {args.out}에 썼습니다.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
