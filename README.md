# Make sense — 원본(dev 브랜치)

이 브랜치는 **원본 코드·테스트·빌드 도구**입니다. 공개 사이트는 `main` 브랜치(GitHub Pages)에서 나갑니다.

## 고치는 순서
1. `index.html` 수정 (Claude 아티팩트와 웹사이트가 같은 파일을 씀)
2. `node tests/run.js` — 전체 통과 확인 (Playwright + Chromium 필요)
3. `python3 tools/build_web.py` → `site/` 생성 (글꼴 내장, CSP·스크립트 해시 자동)
4. `site/` 내용을 `main` 브랜치에 커밋·푸시 → 1~2분 뒤 사이트 반영
5. Claude 아티팩트도 같은 index.html로 다시 발행
6. 규칙이 바뀌었으면 `node tools/build_md.js`로 Make_sense_GPT.md 다시 생성

실수와 검증 기록은 `VERIFY.md`.
