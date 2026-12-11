#!/usr/bin/env bash
# Fails if any commit in the given range, or the PR title/body, carries AI-assistant
# attribution (Co-Authored-By trailers, "Generated with ..." lines). Commits and PRs in
# this repo are published as Bytestream's work.
#
# Usage: scripts/check-attribution.sh <base-sha> <head-sha>
#   PR_TITLE / PR_BODY env vars are checked too when set (pull requests).
set -euo pipefail

PATTERN='co-authored-by:.*(claude|anthropic)|noreply@anthropic\.com|generated (with|by) \[?claude|claude\.com/claude-code|claude\.ai/code'

base="${1:?base sha required}"
head="${2:?head sha required}"

# A new branch has no "before": compare against main instead.
if [[ "$base" =~ ^0+$ ]] || ! git cat-file -e "$base^{commit}" 2>/dev/null; then
  base="$(git merge-base origin/main "$head" 2>/dev/null || git rev-list --max-parents=0 "$head" | tail -1)"
fi

failed=0
while read -r sha; do
  [ -z "$sha" ] && continue
  if git log -1 --format=%B "$sha" | grep -Eiq "$PATTERN"; then
    echo "::error::Commit $(git log -1 --format='%h %s' "$sha") carries AI attribution. Reword it (git rebase -i, or git commit --amend) and push again."
    failed=1
  fi
done < <(git rev-list "$base..$head")

for field in PR_TITLE PR_BODY; do
  if [ -n "${!field:-}" ] && printf '%s' "${!field}" | grep -Eiq "$PATTERN"; then
    echo "::error::The pull request ${field#PR_} carries AI attribution. Edit it and re-run the check."
    failed=1
  fi
done

if [ "$failed" -eq 0 ]; then echo "No AI attribution in $(git rev-list --count "$base..$head") commit(s)."; fi
exit "$failed"
