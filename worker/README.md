# Higgsfield 중계 서버 (Cloudflare Worker)

## 이게 뭔가요?

Make sense 웹사이트는 서버 없이 브라우저에서만 돌아가요. 그런데 Higgsfield의 MCP 서버(`https://mcp.higgsfield.ai/mcp`)는 다른 웹사이트에서 직접 오는 요청을 막아요(CORS). 그래서 브라우저와 Higgsfield 사이에 **요청을 그대로 넘겨 주기만 하는 작은 중계 서버**가 필요해요.

- 각 사용자는 **자기 Higgsfield 계정으로 로그인**하고, 생성 비용도 **자기 크레딧**에서 나가요.
- 중계 서버는 토큰·사진·로그를 **아무것도 저장하지 않아요**. 코드는 `higgsfield-relay.js` 한 파일이 전부예요.
- MCP 방식이라 Claude 아티팩트판과 똑같이 Nano Banana, GPT Image, Seedream, Kling, Seedance 등 **Make sense의 모든 모델**을 쓸 수 있어요.

## 배포하기 (한 번만, 약 5분)

Cloudflare 무료 플랜으로 충분해요. Workers 무료 한도는 하루 10만 요청이에요.

### 방법 A: 터미널 (권장)

```bash
npm install -g wrangler        # Cloudflare 공식 CLI
wrangler login                 # 브라우저에서 Cloudflare 로그인
cd worker
wrangler deploy                # 끝나면 https://makesense-higgsfield.<내계정>.workers.dev 주소가 나와요
```

### 방법 B: 웹 화면

1. https://dash.cloudflare.com 에 로그인 → **Workers & Pages** → **Create** → **Create Worker**
2. 이름을 `makesense-higgsfield`로 하고 **Deploy**
3. **Edit code**를 눌러 기본 코드를 지우고 `higgsfield-relay.js` 내용을 통째로 붙여 넣은 뒤 **Deploy**
4. **Settings → Variables**에서 `ALLOWED_ORIGINS` = `https://space-wm.github.io` 추가 (넣지 않아도 이 값이 기본이에요)

## 사이트에 연결하기

1. Make sense를 열고 오른쪽 위 **AI 연결**을 펼쳐요.
2. **Higgsfield 바로 생성**의 중계 주소 칸에 위에서 받은 `https://…workers.dev` 주소를 넣어요.
3. **Higgsfield 로그인** → 뜨는 창에서 Higgsfield 계정으로 로그인 → 창이 닫히면 끝이에요.
4. 씬마다 **Higgsfield 생성** 버튼이 생겨요.

방문자가 주소를 넣지 않아도 되게 하려면, `index.html`의 `const HF_RELAY_DEFAULT="";`에 Worker 주소를 넣으세요. 그 뒤에는 `<script>` 내용이 바뀌었으니 CSP 해시를 다시 계산해야 해요(`python3 tools/csp_hash.py index.html`).

## 설정

| 변수 | 뜻 | 기본값 |
|---|---|---|
| `ALLOWED_ORIGINS` | 이 중계 서버를 쓸 수 있는 사이트(쉼표로 여러 개) | `https://space-wm.github.io` |

로컬에서 시험할 때는 `ALLOWED_ORIGINS`에 `http://localhost:8080`을 더하세요. 단, 사이트의 보안 정책(CSP)은 `https://*.workers.dev` 주소만 허용해요. 내 도메인을 쓰려면 `index.html`의 `connect-src`에 그 주소를 추가하세요.

## 중계 서버가 하는 일

| 경로 | 넘겨주는 곳 | 용도 |
|---|---|---|
| `POST /oauth/register` | `mcp.higgsfield.ai/oauth2/register` | Make sense를 Higgsfield 로그인 앱으로 등록 (브라우저마다 한 번) |
| `POST /oauth/token` | `mcp.higgsfield.ai/oauth2/token` | 로그인 코드·갱신 토큰을 접속 토큰으로 교환 |
| `POST /mcp` | `mcp.higgsfield.ai/mcp` | 생성·상태 확인 같은 도구 호출 (사용자 토큰을 그대로 전달) |
| `GET /file?url=` | Higgsfield 결과 파일 | 만든 스틸을 화면에 미리 보기 |
| `PUT /upload?url=` | Higgsfield 업로드 주소 | 제품 사진·스틸을 참조 이미지로 올리기 |

`/file`과 `/upload`는 Higgsfield 저장소 주소(`*.higgsfield.ai`, `*.cloudfront.net`, `*.amazonaws.com`, Cloudflare R2)만 받아요.
