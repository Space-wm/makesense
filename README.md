# Make sense

**A cinematic prompt studio for product films.**
Describe a scene in plain words. Make sense turns it into a production-ready English prompt for AI image and video models. Camera, lens, lighting, background, colour and negative rules stay locked, so every shot keeps the same look.

🔗 **Open the app:** https://space-wm.github.io/makesense/

No sign-up and no install: it runs entirely in your browser.

---

## Why Make sense?

AI image and video models give very different results for the same idea. A single product film needs many shots that look like they belong together. Make sense handles this with **rules, not luck**:

- **Locked sentences.** The project's genre, background, lighting, colour, lens, aperture, shutter, camera body and angle are written once as exact English sentences. Every scene's prompt carries them word for word.
- **Automatic check.** After an AI writes a prompt, Make sense checks it. If a locked sentence is missing or reworded, it puts the sentence back. The look stays consistent whichever AI you use.
- **Model-aware prompts.** Each scene targets a specific image or video model, for example Nano Banana, Seedream, Soul, Kling, Veo or Seedance. Reference images (product photo, key shot, start and end frames) are listed in the order that model expects.

## What you can do

| Step | What happens |
|---|---|
| ① Reference board | Add product photos, mood images and reference videos. The AI can read them and suggest the fixed settings. |
| ② Project settings | Choose a shooting genre (19 types), background (39), lighting (15 setups with a lighting diagram), colour or mono, and the video texture and tone. |
| ③ Product | Name, description and "must never change" details. These can be read from a photo. |
| ④ Character sheet | Optional. Keeps a person's face, hair and outfit consistent across shots. |
| ⑤ Scenes | Write each shot in your own language. Pick lens, angle, shutter and camera movement in the camera studio. Get the English prompt. |
| ⑥ Board | See which stills feed which videos, as arrows or as a table. |
| ⑦ Edit | Plan cut lengths and rhythm. Export to Premiere (XML / OTIO). Copy prompts for any AI or for the Higgsfield CLI. |

---

## Use it with your own AI

Make sense does not ship with an AI of its own. You bring yours. Open **"AI 연결" (AI connection)** at the top of the page.

### Option A: with an API key (writes prompts inside the app)

| Provider | Where to get a key |
|---|---|
| OpenAI (GPT) | https://platform.openai.com/api-keys |
| Anthropic (Claude) | https://console.anthropic.com/settings/keys |
| Google Gemini | https://aistudio.google.com/apikey (a free tier is often available) |
| OpenRouter (many models, one key) | https://openrouter.ai/keys |

1. Pick the provider and paste your key.
2. Press **"연결 확인" (Test connection)**. The light turns 🟢 green only after a real call succeeds. 🟠 Amber means a key is entered but not confirmed yet.
3. Use **"모델 불러오기" (Load models)** to pick from your account's actual model list.

> **A ChatGPT or Claude subscription is not an API key.** API usage is billed separately. For example, OpenAI needs prepaid credit under *Settings → Billing*. If the app says *"키는 맞지만 API 크레딧이 없어요"* (the key works but there is no API credit), add credit and try again after a few minutes.

### Option B: no key (copy mode)

1. Build your scenes and press **"영문 생성" (Generate)**. Locked sentences are filled in, and your scene description is kept for translation.
2. Press **"GPT용 복사" (Copy for GPT)** in step ⑦.
3. Paste it into ChatGPT, Gemini or Claude. The pasted request tells the AI to translate only the scene descriptions and keep every locked sentence exactly as it is.

---

## Generate with Higgsfield

| You have | How |
|---|---|
| A Higgsfield account (website) | Open **"AI 연결"**, enter the relay address and press **"Higgsfield 로그인"**. Sign in with your own Higgsfield account. Each scene then gets a **"Higgsfield 생성"** button that generates with your own credits, with every model Make sense lists. |
| Claude with the Higgsfield connector | Open the Claude artifact version. Each scene gets a **"Higgsfield 생성"** button that generates with your own credits. |
| A terminal | Press **"Higgsfield CLI 복사" (Copy for Higgsfield CLI)**. Paste the commands after a one-time setup: `npm install -g @higgsfield/cli`, then `higgsfield auth login`. |
| None of these | Copy each prompt and paste it into the Higgsfield website. |

Why a relay: Higgsfield's MCP server does not accept requests from other websites, and Make sense has no server. A tiny Cloudflare Worker in [`worker/`](worker/README.md) passes the requests through and keeps nothing. Deploy it once (free plan) and put its address in **"AI 연결"**, or in `HF_RELAY_DEFAULT` in `index.html` so visitors only sign in.

---|---|
| Claude with the Higgsfield connector | Open the Claude artifact version. Each scene gets a **"Higgsfield 생성"** button that generates with your own credits. |
| A terminal | Press **"Higgsfield CLI 복사" (Copy for Higgsfield CLI)**. Paste the commands after a one-time setup: `npm install -g @higgsfield/cli`, then `higgsfield auth login`. |
| Neither | Copy each prompt and paste it into the Higgsfield website. |

Why there is no "generate" button on this website: Higgsfield's API only accepts browser requests from Higgsfield's own console, and its documentation asks for keys to be kept on a server. Make sense has no server, so it uses the official CLI instead.

---

## Saving your work

- **Save to your own computer (recommended).** **"💾 내 폴더에 저장"** asks for a folder. Make sense then writes `프로젝트이름/makesense.json` with all settings, scenes and prompts, plus `images/` with your stills and product photos. **"📂 폴더에서 열기"** brings everything back, photos included. Put the folder in Google Drive or Dropbox to use it on another computer. This works in Chrome and Edge on desktop.
- **Other browsers** (Safari, Firefox, mobile) get **.zip** save and open instead. Open the .zip as downloaded; do not unzip and re-zip it.
- **"저장" (Save)** keeps a quick copy in this browser only. Photos are not included.

---

## Privacy and security

- **No server, no account, no tracking.** The site is static files on GitHub Pages. There are no analytics or ads and no third-party scripts. Fonts are served from this site, so your visit is not reported to Google.
- **Your API key stays in your browser.** The browser sends it straight to the AI company you chose, and never to this site. It is saved only if you tick **"이 브라우저에 키 기억" (Remember key)**. Untick it on shared computers.
- **Locked-down page.** A Content Security Policy allows only this page's own script, identified by its hash. It lets the page talk only to `api.openai.com`, `api.anthropic.com`, `generativelanguage.googleapis.com`, `openrouter.ai` and a Higgsfield relay on `*.workers.dev`, and allows images and video only from this site or from files you add yourself.
- **Higgsfield sign-in stays in your browser.** The relay passes your sign-in token to Higgsfield and stores nothing. The token is kept only if you tick **"이 브라우저에 로그인 기억"**; otherwise it lasts until you close the tab.
- **Your costs are your own.** AI and Higgsfield usage is billed to your own accounts.

---

## Repository layout

| Branch | Contents |
|---|---|
| `main` | The published website (served by GitHub Pages). |
| `dev` | Source, regression tests (Playwright), build tools and the verification log (`VERIFY.md`). |

Build and release (from the `dev` branch):

```bash
node tests/run.js            # full regression suite (Playwright + Chromium)
python3 tools/build_web.py   # builds site/: bundled fonts, CSP with the script hash
python3 tools/csp_hash.py index.html   # on main: recompute the CSP hash after editing the <script>
# copy site/ to the main branch and push; GitHub Pages updates in 1-2 minutes
```

## Licence notes

Noto Sans KR is used under the SIL Open Font License 1.1 (`fonts/LICENSE.txt`).
