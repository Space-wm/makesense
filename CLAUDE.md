# Make sense — rules for working in this repository

This repository is **public** and `main` is served as-is by GitHub Pages. Anything committed is published.

## Secrets (API keys, tokens, passwords)

- Never put an API key, token, password or private key in any file, commit message, PR, issue, screenshot or log. Not even a "test" or "temporary" one.
- Users' AI keys live only in their own browser: the key field in index.html (`#ai_key`, `type="password"`) saves to localStorage only when "이 브라우저에 키 기억" is on, otherwise sessionStorage. Keys go straight from the browser to the AI provider. Keep it that way:
  - no server, analytics or logging that receives a key;
  - never prefill, echo or print a key in the UI, console or error messages;
  - a new host that needs the key must be added to CSP `connect-src` on purpose; never widen it to `*` or `https:`.
- A server-side secret (for example a Cloudflare Worker) is set with `wrangler secret put NAME`, never in `wrangler.toml` or code. Local values go in `.dev.vars`, which is git-ignored.
- Before every commit run `tools/check_secrets.sh` (staged files) and before a deploy `tools/check_secrets.sh --all`. The pre-commit hook runs it automatically once enabled with `git config core.hooksPath .githooks`. GitHub Actions (`secret-scan`) runs it on every push and PR.
- If a key was ever committed or pasted anywhere public: tell the user to revoke it at the provider and issue a new one first. Removing it from git history does not make it safe again.

## Deploying

- Work on a branch; push to `main` only when the user asks for that deploy.
- After any change to the inline `<script>`, recompute the CSP `script-src` sha256 hash.

## Video projects

- When making or organizing a video (new project, generating shots, sorting picks), follow `.claude/skills/video-project/SKILL.md`: SEQ folder template under `projects/`, file naming `SEQ03_SH020_v02_desc.ext`, and the step order there.
