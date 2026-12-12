# Make sense — source branch (`dev`)

This branch holds the **source code, tests and build tools** for Make sense, a cinematic prompt studio for product films.

- **Live site:** https://space-wm.github.io/makesense/ (served from the `main` branch)
- **This branch (`dev`):** the editable source. GitHub Pages does not serve it.

> Looking for how to *use* the tool? Read the README on the `main` branch.
> This document is for people who *change* the tool.

---

## Why two branches?

| Branch | What it holds | Served to the web? |
|---|---|---|
| `main` | The built site only: `index.html` with a Content-Security-Policy, self-hosted fonts, sample media | Yes, by GitHub Pages |
| `dev` | Source `index.html` (no CSP), tests, build scripts, the verification log | No |

The source copy has no security policy. It must never be served from the same address as the live site, because a page on the same origin could read the API keys that visitors store in their browser. Keeping the source on a separate branch means only the hardened build is ever online.

---

## One file, two places

`index.html` is a single self-contained page (HTML, CSS and one inline script). The same file runs in two places:

1. **Claude artifact.** `window.claude` exists, so the page uses Claude for writing and can call the Higgsfield connector.
2. **Website.** `window.claude` is missing (`const WEB = !window.claude`), so the page shows the **AI 연결** (Connect AI) box. Visitors bring their own key for OpenAI, Anthropic, Gemini or OpenRouter, or use copy mode with no key.

Every change goes to **both** places, and the source is backed up here.

---

## Repository layout

```
index.html            Source page (artifact + website share it)
VERIFY.md             Verification log: what was checked, and every mistake found
Make_sense_GPT.md     Rule book for ChatGPT users (generated, do not edit by hand)
first_color.jpg/.mp4  Sample media used by the built-in example
first_mono.jpg/.mp4
first/                More sample stills
web_assets/
  fonts/              Self-hosted Noto Sans KR (woff2 + noto.css, OFL licence)
  README.md           The README that ships to `main`
tools/
  build_web.py        Builds the website into site/
  build_md.js         Regenerates Make_sense_GPT.md from index.html
  make_md.py          Helper called by build_md.js
tests/
  run.js              Browser test suite (Playwright + Chromium)
  otio_check.py       Checks exported edit plans with OpenTimelineIO
  media/ref.webm      Reference clip used by tests
```

`site/`, `node_modules/`, screenshots and test output are ignored by git.

---

## Requirements

- **Node.js** 18 or later, with **Playwright** and Chromium (`npm i playwright && npx playwright install chromium`)
- **Python 3.9+** for the build scripts
- Optional: `pip install opentimelineio` so the timeline-export test can use the real parser (it is skipped otherwise)

---

## Making a change: step by step

### 1. Edit the source
Change `index.html`. Keep it one file with **one** inline `<script>`. The build hashes that script for the CSP, so a second inline script would be blocked on the website.

Note: the whole script body sits inside a `{ … }` block. `const` and `let` names are not visible from outside (for example from `page.evaluate` in tests). If a test needs a helper, write it as a `function` declaration.

### 2. Run the tests
```bash
node tests/run.js            # all tests
node tests/run.js W1 CLI     # only the named tests
```
All 44 tests must pass. A short report is written to `tests/last-report.txt`.

### 3. Check that the tests can fail
After adding a test, break the feature on purpose (remove a line), run that test, and confirm it **fails**. Then restore the file. A test that never fails proves nothing. Record the result in `VERIFY.md`.

### 4. Build the website
```bash
python3 tools/build_web.py
```
This writes `site/`:
- removes Google Fonts links and uses the local `fonts/noto.css`
- computes the SHA-256 of the inline script and writes the CSP `<meta>` tag
- adds `referrer: no-referrer`
- copies sample media, `Make_sense_GPT.md`, fonts, `.nojekyll` and `web_assets/README.md`

To preview it: `cd site && python3 -m http.server 8000`, then open http://localhost:8000. Open the browser console and check there are **no CSP errors**.

### 5. Publish the website
```bash
# in a separate clone of the main branch
git rm -rq .
cp -r /path/to/dev/site/. .
git add -A && git commit -m "vX.Y: what changed"
git push origin main
```
GitHub Pages updates in 1–2 minutes. Check the deployment under **Actions**, then compare the live file:
```bash
curl -s https://space-wm.github.io/makesense/index.html | cmp - site/index.html && echo live-matches
```

### 6. Update the Claude artifact
Publish the same source `index.html` (not the `site/` build) to the artifact.

### 7. Back up the source here
Commit `index.html`, `VERIFY.md`, tests and tools to `dev`, and push.

### 8. If rule tables changed
```bash
node tools/build_md.js
```
This loads the page in Chromium, exports the rule tables and the example's English templates, and rewrites `Make_sense_GPT.md`. Every English sentence in that file is then identical to the one the tool uses.

---

## What the tests cover

| Group | Covers |
|---|---|
| S, P | Scene setup, prompt building, locked sentences, per-model formats |
| A, SH, F | Automatic checks, shot rules, field behaviour |
| W1 | Web mode: AI box, mocked OpenAI call, status light, error messages (bad key, no credit, missing model, non-ASCII key), key not saved unless "remember" is ticked |
| LF | Save to a local folder and open it again; `.zip` save and open |
| CLI | Higgsfield CLI script: valid shell syntax, and each prompt reaches the command unchanged (quotes, `$`, backticks, backslashes) |
| C, X | Copy buttons, artifact-only features |
| R, D, E, V, L, N, U | Restore, downloads, export, video, layout, notes, uploads |

Tests that need the artifact runtime open the page with a stub `window.claude`. Network calls are mocked with Playwright routes. To simulate a browser CORS failure, tests use `route.abort('failed')`, because `route.fulfill` skips CORS checks and would hide the bug.

---

## Security rules for contributors

- **Never put an API key in the code.** Keys are typed by each visitor and stay in their browser (sessionStorage, or localStorage only when they tick "remember").
- The site must make **no requests** except to the four AI providers listed in the CSP `connect-src`. Do not add analytics, CDNs or web fonts from other hosts.
- Any new outside host needs a CSP change in `tools/build_web.py`, and a reason written in `VERIFY.md`.
- Higgsfield cannot be called from the website: its API allows browser calls only from its own console. Use the Claude connector or the **Higgsfield CLI 복사** button instead.
- Do not publish `dev` with GitHub Pages.

---

## Verification log

`VERIFY.md` records, for every version:
- what changed
- which tests and checks were run, with results
- mutation checks (the feature broken on purpose, and the test failing)
- mistakes found, numbered, with what was learned

Read it before a large change, so old mistakes are not repeated.

---

## Licence notes

Noto Sans KR is used under the SIL Open Font License; see `web_assets/fonts/LICENSE.txt`.
