#!/usr/bin/env bash
# 重新生成阅读页，并同步到公开站点仓库 longzu-notes-site（GitHub Pages）。
#
# 用法：
#   bash docs/publish.sh
#
# 前置：站点仓库已经 clone 到 NOTES_DIR 的同级目录（或用 SITE_DIR 指定）。
#   git clone https://github.com/RulinJuice/longzu-notes-site.git
#
# 只同步生成物（index.html、pNN.html、assets/、.nojekyll），
# 不带 build.py 与 order.txt —— 站点仓库里没有 Markdown 源文件。

set -euo pipefail

NOTES_DIR="$(cd "$(dirname "$0")/.." && pwd)"
SITE_DIR="${SITE_DIR:-$(dirname "$NOTES_DIR")/longzu-notes-site}"

python3 "$NOTES_DIR/docs/build.py"

if [ ! -d "$SITE_DIR/.git" ]; then
  echo "站点仓库不存在：$SITE_DIR" >&2
  echo "先执行：git clone https://github.com/RulinJuice/longzu-notes-site.git \"$SITE_DIR\"" >&2
  exit 1
fi

rsync -a --delete \
  --exclude '.git' --exclude 'build.py' --exclude 'order.txt' \
  "$NOTES_DIR/docs/" "$SITE_DIR/"

cd "$SITE_DIR"
git checkout -B main >/dev/null 2>&1 || true
git add -A

if git diff --cached --quiet; then
  echo "站点没有变化，未提交。"
  exit 0
fi

git commit -m "更新阅读页 $(date '+%Y-%m-%d %H:%M')"
git -c credential.helper='!gh auth git-credential' -c http.version=HTTP/1.1 push origin main
echo "已推送：$(git remote get-url origin)"
