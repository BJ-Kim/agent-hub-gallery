#!/bin/sh
# Export the gallery to its public repository.
#
#   gallery/tools/publish.sh <owner/repo> [branch]
#
# Only the files in this folder (gallery/) are published. The app's source and this repository's history are not.
#   <branch> (default main)  same layout as gallery/ (packages/ · site/ · tools/)
#   gh-pages                 the contents of site/. GitHub Pages serves this branch as the site
#
# The list (registry.json) is rebuilt here before publishing. Packages point to GitHub URLs, and other
# repositories with a topic (agent-hub-mod · agent-hub-layout · agent-hub-theme) are listed too.
#
# The job that rebuilds the list every day (deploy/gallery.yml) is published too. GitHub needs a separate
# permission (workflow) for workflow files; without it, that file is skipped: gh auth refresh -h github.com -s workflow
#
# Requires: git, gh (logged in), uv. Create the repository first (see the end of the README).
set -eu

repo=${1:?"usage: publish.sh <owner/repo> [branch]"}
branch=${2:-main}
case "$repo" in
  */*/* | /* | */ | *[!A-Za-z0-9._/-]*) echo "Repository must look like <owner/repo>: $repo" >&2; exit 2 ;;
  */*) ;;
  *) echo "Repository must look like <owner/repo>: $repo" >&2; exit 2 ;;
esac

here=$(cd "$(dirname "$0")/.." && pwd)
url="https://github.com/$repo.git"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

# Name on the commits. This is public, so use GitHub's noreply address instead of a real email.
login=$(gh api user --jq .login)
email="$(gh api user --jq .id)+$login@users.noreply.github.com"

# 1. Collect the files to publish: tracked files and new files (ignored files are left out).
mkdir "$work/tree"
(cd "$here" && git ls-files -co --exclude-standard -z . | tar --null -T - -cf -) | tar -C "$work/tree" -xf -

# Do we have permission to push workflow files?
scopes=$(gh api -i user 2>/dev/null | tr -d '\r' | sed -n 's/^[Xx]-[Oo][Aa]uth-[Ss]copes: *//p')
case ", $scopes," in
  *", workflow,"*)
    workflow=yes
    mkdir -p "$work/tree/.github/workflows"
    cp "$work/tree/deploy/gallery.yml" "$work/tree/.github/workflows/gallery.yml"
    ;;
  *)
    workflow=no
    echo "Skipping the workflow file (no permission). For automatic daily updates: gh auth refresh -h github.com -s workflow" >&2
    ;;
esac

# 2. Rebuild the list.
uv run "$work/tree/tools/build_registry.py" \
  --packages "$work/tree/packages" --packages-path packages \
  --out "$work/tree/site/registry.json" \
  --repo "$repo" --branch "$branch" --topics

# 3. Push one folder to one branch as a new commit.
push() { # push <branch> <folder>
  out="$work/git-$1"
  if git clone --quiet --depth 1 --branch "$1" "$url" "$out" 2>/dev/null; then
    git -C "$out" rm -r --quiet --ignore-unmatch .
    # Without permission, keep the workflow file that is already there (deleting it needs permission too).
    [ "$workflow" = yes ] || git -C "$out" checkout --quiet HEAD -- .github 2>/dev/null || true
  else
    git init --quiet --initial-branch "$1" "$out"
    git -C "$out" remote add origin "$url"
  fi
  cp -R "$2"/. "$out"/
  git -C "$out" add --all
  if git -C "$out" diff --cached --quiet; then
    echo "$1: nothing changed."
    return 0
  fi
  git -C "$out" -c user.name="$login" -c user.email="$email" commit --quiet -m "Update gallery ($(date -u +%Y-%m-%d))"
  git -C "$out" -c credential.helper= -c credential.helper='!gh auth git-credential' push --quiet origin "HEAD:$1"
  echo "$1: pushed."
}

push "$branch" "$work/tree"

# Make Pages serve the files as they are.
mkdir "$work/pages"
cp -R "$work/tree/site"/. "$work/pages"/
: > "$work/pages/.nojekyll"
push gh-pages "$work/pages"

echo "Site: https://$(printf %s "${repo%%/*}" | tr '[:upper:]' '[:lower:]').github.io/${repo#*/}/"
