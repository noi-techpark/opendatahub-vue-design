#!/usr/bin/env bash
# SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
#
# SPDX-License-Identifier: AGPL-3.0-or-later

# Releases one package of this repository as a git tag that consumers install as a git dependency:
#   scripts/release.sh packages/ui        ->  tag ui-v<version>
# npm cannot install a package from a subdirectory of a repository, so the tag points at a commit whose
# tree is the package alone: its package.json (without scripts and devDependencies, so installing never
# builds), the files its "files" field lists, built first, and a REUSE.toml licensing the tree. The commit's parent is the package's
# previous release, so each package's releases form their own history. Pushing the tag is left to the
# caller: git push origin <tag>.
set -euo pipefail

dir=${1:?usage: scripts/release.sh packages/<name>}
root=$(git rev-parse --show-toplevel)
cd "$root"
[[ -f "$dir/package.json" ]] || { echo "$dir has no package.json" >&2; exit 1; }
[[ -z $(git status --porcelain) ]] || { echo "the working tree is not clean" >&2; exit 1; }

name=$(node -p "require('./$dir/package.json').name")
version=$(node -p "require('./$dir/package.json').version")
tag="$(basename "$dir")-v$version"
git rev-parse -q --verify "refs/tags/$tag" >/dev/null && { echo "$tag exists; raise the version" >&2; exit 1; }
files=$(node -p "(require('./$dir/package.json').files || []).join('\n')")
[[ -n $files ]] || { echo "$dir/package.json lists no files" >&2; exit 1; }

if node -e "process.exit(require('./$dir/package.json').scripts?.build ? 0 : 1)"; then
  npm run build -w "$dir"
fi

tree=$(mktemp -d)
index=$(mktemp -u)
trap 'rm -rf "$tree" "$index"' EXIT
while IFS= read -r entry; do
  [[ -e "$dir/$entry" ]] || { echo "$dir/$entry is listed in files but missing" >&2; exit 1; }
  mkdir -p "$tree/$(dirname "$entry")"
  cp -R "$dir/$entry" "$tree/$entry"
done <<<"$files"
node -e "
  const p = require('./$dir/package.json');
  delete p.scripts; delete p.devDependencies;
  require('fs').writeFileSync('$tree/package.json', JSON.stringify(p, null, 2) + '\n');
"
[[ -f "$dir/README.md" ]] && cp "$dir/README.md" "$tree/README.md"
# A file keeps the licence its header or .license sidecar names (CC0 stylesheets, OFL fonts); every
# other file of the tree is the package's AGPL code. The tree carries the texts of exactly those licences.
mkdir -p "$tree/LICENSES"
{ echo AGPL-3.0-or-later; grep -rhoa 'SPDX-License-Identifier: [A-Za-z0-9.+-]*' "$tree" | awk '{print $2}'; } |
  sort -u | while IFS= read -r id; do cp "LICENSES/$id.txt" "$tree/LICENSES/"; done
cat >"$tree/REUSE.toml" <<TOML
version = 1
SPDX-PackageName = "$name"
SPDX-PackageSupplier = "NOI Techpark <digital@noi.bz.it>"
SPDX-PackageDownloadLocation = "https://github.com/noi-techpark/opendatahub-vue-design"

[[annotations]]
path = "**"
precedence = "closest"
SPDX-FileCopyrightText = "(c) NOI Techpark <digital@noi.bz.it>"
SPDX-License-Identifier = "AGPL-3.0-or-later"
TOML

GIT_INDEX_FILE=$index git --work-tree="$tree" add -A -f .
written=$(GIT_INDEX_FILE=$index git write-tree)
source_commit=$(git rev-parse --short HEAD)
parent=()
previous=$(git tag --list "$(basename "$dir")-v*" --sort=-v:refname | head -n 1)
[[ -n $previous ]] && parent=(-p "$previous^{commit}")
commit=$(git commit-tree "$written" "${parent[@]}" -m "release: $name $version from $source_commit")
git tag -a "$tag" "$commit" -m "$name $version"
echo "$tag -> $commit ($name $version from $source_commit); push it with: git push origin $tag"
