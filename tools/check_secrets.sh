#!/usr/bin/env bash
# Fails if anything that looks like an API key, token or private key is in the files checked.
#   tools/check_secrets.sh            -> staged files (used by the pre-commit hook)
#   tools/check_secrets.sh --all      -> every tracked file (used by GitHub Actions)
set -u
PAT='sk-ant-[A-Za-z0-9_-]{20,}|sk-proj-[A-Za-z0-9_-]{20,}|sk-or-[A-Za-z0-9_-]{20,}|(^|[^A-Za-z0-9])sk-[A-Za-z0-9]{32,}|AIza[0-9A-Za-z_-]{35}|gh[pousr]_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{40,}|AKIA[0-9A-Z]{16}|xox[baprs]-[A-Za-z0-9-]{10,}|-----BEGIN [A-Z ]*PRIVATE KEY'
PAT2='(api[_-]?key|apikey|secret|token|password|client_secret)["'"'"' ]*[:=][ "'"'"']*[A-Za-z0-9_./+=-]{24,}'
BAD_NAMES='(^|/)(\.env(\..*)?|\.dev\.vars|.*\.pem|.*\.key|id_rsa.*|credentials\.json|secrets?\.(json|ya?ml|toml))$'
if [ "${1:-}" = "--all" ]; then files=$(git ls-files); else files=$(git diff --cached --name-only --diff-filter=ACM); fi
[ -z "$files" ] && exit 0
fail=0
names=$(printf '%s\n' "$files" | grep -E "$BAD_NAMES" | grep -v '\.example$' || true)
if [ -n "$names" ]; then echo "비밀 파일로 보이는 파일이 있어요:"; printf '  %s\n' $names; fail=1; fi
mode="${1:-}"
hits=$(printf '%s\n' "$files" | while IFS= read -r f; do [ -f "$f" ] || continue
  if [ "$mode" = "--all" ]; then cat -- "$f"; else git show ":$f" 2>/dev/null; fi \
    | grep -I -nE -i "$PAT|$PAT2" 2>/dev/null | cut -d: -f1 | sed "s|^|$f:|"; done)
if [ -n "$hits" ]; then echo "API 키나 토큰으로 보이는 값이 있어요 (값은 표시하지 않아요):"; printf '  %s\n' $hits; fail=1; fi
if [ $fail -ne 0 ]; then echo "→ 키를 지우고 다시 커밋하세요. 이미 올라간 키는 발급한 곳에서 폐기하고 새로 만드세요."; exit 1; fi
exit 0
