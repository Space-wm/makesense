# Make sense — 원본 브랜치 (`dev`)

[English](README.md) · **한국어**

이 브랜치에는 Make sense(제품 영상용 시네마틱 프롬프트 스튜디오)의 **원본 코드, 테스트, 빌드 도구**가 들어 있습니다.

- **공개 사이트:** https://space-wm.github.io/makesense/ (`main` 브랜치에서 서비스)
- **이 브랜치(`dev`):** 수정용 원본입니다. GitHub Pages로 공개되지 않습니다.

> 도구 **사용법**이 궁금하다면 `main` 브랜치의 README를 보세요.
> 이 문서는 도구를 **고치는 사람**을 위한 안내서입니다.

---

## 브랜치를 왜 둘로 나눴나요?

| 브랜치 | 들어 있는 것 | 웹에 공개? |
|---|---|---|
| `main` | 빌드된 사이트만: 보안 정책(CSP)이 들어간 `index.html`, 내장 글꼴, 예시 미디어 | 예 (GitHub Pages) |
| `dev` | 원본 `index.html`(CSP 없음), 테스트, 빌드 스크립트, 검증 기록 | 아니요 |

원본에는 보안 정책이 없습니다. 사이트와 같은 주소에서 원본이 열리면, 같은 주소의 페이지가 방문자 브라우저에 저장된 API 키를 읽을 수 있습니다. 그래서 원본은 별도 브랜치에 두고, 보안 처리가 끝난 빌드만 온라인에 올립니다.

---

## 파일 하나, 쓰이는 곳 두 군데

`index.html`은 HTML·CSS·인라인 스크립트 하나로 된 단일 페이지입니다. 같은 파일이 두 곳에서 돌아갑니다.

1. **Claude 아티팩트.** `window.claude`가 있으므로 글쓰기에 Claude를 쓰고, 힉스필드 커넥터도 부를 수 있습니다.
2. **웹사이트.** `window.claude`가 없으므로(`const WEB = !window.claude`) **AI 연결** 상자가 나타납니다. 방문자는 OpenAI, Anthropic, Gemini, OpenRouter 중 자기 키를 넣거나, 키 없이 복사 모드를 씁니다.

수정할 때마다 **두 곳 모두** 반영하고, 원본은 이 브랜치에 백업합니다.

---

## 폴더 구성

```
index.html            원본 페이지 (아티팩트와 웹사이트가 함께 씀)
VERIFY.md             검증 기록: 무엇을 확인했는지, 발견한 실수 전부
Make_sense_GPT.md     ChatGPT 사용자용 규칙서 (자동 생성, 직접 수정 금지)
first_color.jpg/.mp4  내장 예시에 쓰는 샘플 미디어
first_mono.jpg/.mp4
first/                추가 샘플 스틸
web_assets/
  fonts/              내장 글꼴 Noto Sans KR (woff2 + noto.css, OFL 라이선스)
  README.md           `main`에 올라가는 README
tools/
  build_web.py        웹사이트를 site/ 폴더로 빌드
  build_md.js         index.html에서 Make_sense_GPT.md 재생성
  make_md.py          build_md.js가 부르는 보조 스크립트
tests/
  run.js              브라우저 테스트 모음 (Playwright + Chromium)
  otio_check.py       내보낸 편집 계획을 OpenTimelineIO로 검사
  media/ref.webm      테스트용 참고 영상
```

`site/`, `node_modules/`, 스크린샷, 테스트 결과물은 git에서 제외됩니다.

---

## 준비물

- **Node.js** 18 이상, **Playwright**와 Chromium (`npm i playwright && npx playwright install chromium`)
- 빌드 스크립트용 **Python 3.9 이상**
- 선택: `pip install opentimelineio` — 타임라인 내보내기 테스트가 실제 파서로 검사합니다(없으면 건너뜀)

---

## 수정 절차 (단계별)

### 1. 원본 수정
`index.html`을 고칩니다. 파일 하나, 인라인 `<script>`도 **하나**로 유지하세요. 빌드가 그 스크립트의 해시로 CSP를 만들기 때문에, 인라인 스크립트가 둘이면 웹사이트에서 차단됩니다.

참고: 스크립트 전체가 `{ … }` 블록 안에 있습니다. `const`, `let` 이름은 바깥(예: 테스트의 `page.evaluate`)에서 보이지 않습니다. 테스트에 필요한 보조 함수는 `function` 선언으로 쓰세요.

### 2. 테스트 실행
```bash
node tests/run.js
```
44개 테스트가 모두 통과해야 합니다. 요약은 `tests/last-report.txt`에 저장됩니다.

### 3. 테스트가 실패할 수 있는지 확인
테스트를 추가했다면, 일부러 기능을 망가뜨리고(한 줄 삭제) 그 테스트가 **실패하는지** 확인한 뒤 원래대로 되돌립니다. 절대 실패하지 않는 테스트는 아무것도 증명하지 못합니다. 결과는 `VERIFY.md`에 적습니다.

### 4. 웹사이트 빌드
```bash
python3 tools/build_web.py
```
`site/`에 다음을 만듭니다.
- Google Fonts 링크를 지우고 내장 `fonts/noto.css` 사용
- 인라인 스크립트의 SHA-256을 계산해 CSP `<meta>` 태그 작성
- `referrer: no-referrer` 추가
- 샘플 미디어, `Make_sense_GPT.md`, 글꼴, `.nojekyll`, `web_assets/README.md` 복사

미리 보기: `cd site && python3 -m http.server 8000` 후 http://localhost:8000 을 열고, 브라우저 콘솔에 **CSP 오류가 없는지** 확인합니다.

### 5. 웹사이트 배포
```bash
# main 브랜치를 따로 clone한 폴더에서
git rm -rq .
cp -r /path/to/dev/site/. .
git add -A && git commit -m "vX.Y: 바뀐 내용"
git push origin main
```
1~2분 뒤 GitHub Pages에 반영됩니다. **Actions**에서 배포를 확인하고, 실제 파일을 대조합니다.
```bash
curl -s https://space-wm.github.io/makesense/index.html | cmp - site/index.html && echo live-matches
```

### 6. Claude 아티팩트 반영
`site/` 빌드가 아니라 **원본** `index.html`을 아티팩트에 발행합니다.

### 7. 원본을 이 브랜치에 백업
`index.html`, `VERIFY.md`, 테스트, 도구를 `dev`에 커밋하고 푸시합니다.

### 8. 규칙표가 바뀌었다면
```bash
node tools/build_md.js
```
Chromium으로 페이지를 열어 규칙표와 예시의 영어 템플릿을 꺼낸 뒤 `Make_sense_GPT.md`를 다시 씁니다. 그래서 이 파일의 영어 문장은 도구가 쓰는 문장과 정확히 같습니다.

---

## 테스트가 확인하는 것

| 묶음 | 확인 내용 |
|---|---|
| S, P | 장면 설정, 프롬프트 생성, 고정 문장, 모델별 형식 |
| A, SH, F | 자동 검사, 샷 규칙, 입력칸 동작 |
| W1 | 웹 모드: AI 연결 상자, 가짜 OpenAI 호출, 상태 불빛, 오류 안내(잘못된 키, 크레딧 없음, 없는 모델, 한글 섞인 키), "기억" 체크 안 하면 키 저장 안 함 |
| LF | 내 폴더에 저장·다시 열기, `.zip` 저장·열기 |
| CLI | 힉스필드 CLI 스크립트: 셸 문법이 맞는지, 각 프롬프트가 따옴표·`$`·백틱·백슬래시까지 그대로 전달되는지 |
| C, X | 복사 버튼, 아티팩트 전용 기능 |
| R, D, E, V, L, N, U | 복원, 다운로드, 내보내기, 영상, 레이아웃, 메모, 업로드 |

아티팩트 기능이 필요한 테스트는 가짜 `window.claude`를 넣고 페이지를 엽니다. 네트워크는 Playwright 경로로 흉내 냅니다. 브라우저 CORS 실패는 `route.abort('failed')`로 재현합니다. `route.fulfill`은 CORS 검사를 건너뛰어 버그를 숨기기 때문입니다.

---

## 수정하는 사람을 위한 보안 규칙

- **코드에 API 키를 절대 넣지 마세요.** 키는 방문자가 직접 입력하고 그 사람의 브라우저에만 남습니다(sessionStorage, "기억"을 체크했을 때만 localStorage).
- 사이트는 CSP `connect-src`에 적힌 AI 회사 네 곳 말고는 **아무 곳에도 요청하지 않아야** 합니다. 분석 도구, CDN, 외부 웹 글꼴을 넣지 마세요.
- 새 외부 주소가 필요하면 `tools/build_web.py`의 CSP를 고치고, 이유를 `VERIFY.md`에 적습니다.
- 힉스필드는 웹사이트에서 직접 부를 수 없습니다. API가 자사 콘솔에서 오는 브라우저 호출만 허용합니다. Claude 커넥터나 **Higgsfield CLI 복사** 버튼을 쓰세요.
- `dev`를 GitHub Pages로 공개하지 마세요.

---

## 검증 기록

`VERIFY.md`에는 버전마다 다음을 적습니다.
- 바뀐 내용
- 실행한 테스트와 점검, 그 결과
- 변이 점검(기능을 일부러 망가뜨렸을 때 테스트가 실패했는지)
- 발견한 실수(번호를 매겨 무엇을 배웠는지)

큰 수정 전에 읽어 두면 예전 실수를 되풀이하지 않습니다.

---

## 라이선스

Noto Sans KR은 SIL Open Font License로 사용합니다. `web_assets/fonts/LICENSE.txt`를 보세요.
