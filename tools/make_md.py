"""Build Make_sense_GPT.md from the rule tables dumped out of index.html.

Usage: python3 tools/make_md.py <data.json> <ex.json> <out.md>
data.json / ex.json come from the page itself, so every English sentence in the
.md is exactly the one the tool uses. Re-run after changing index.html.
"""
import json, sys

d = json.load(open(sys.argv[1], encoding="utf8"))
ex = json.load(open(sys.argv[2], encoding="utf8"))
out = sys.argv[3]

def esc(t):
    return str(t).replace("|", "\\|").replace("\n", " ")

def table(head, rows):
    s = "| " + " | ".join(head) + " |\n|" + "|".join("---" for _ in head) + "|\n"
    for r in rows:
        s += "| " + " | ".join(esc(c) for c in r) + " |\n"
    return s + "\n"

def find(lst, i):
    return next(x for x in lst if x[0] == i)

L = []
w = L.append

# ------------------------------------------------------------------ part 1
w("# Make sense · 시네마틱 프롬프트 에이전트 (GPT·Gemini·Claude 공용판)\n")
w("> Make sense는 규칙으로 프롬프트를 설계하는 시네마틱 프롬프트 에이전트입니다. "
  "제품과 장면이 바뀌어도 같은 기준으로, 상상한 장면을 말이 되는 한 컷으로 바꿔 줍니다.\n")
w("이 파일 하나로 Make sense 화면 버전과 **같은 규칙·같은 영문 문장**으로 프롬프트를 만들 수 있어요. "
  "표의 영문 문장은 화면 버전의 코드에서 그대로 뽑았습니다.\n")
w("## 이 파일 쓰는 법\n")
w("- **ChatGPT 커스텀 GPT**: 아래 `1부 · 에이전트 지침`을 '지침(Instructions)' 칸에 붙여 넣고, 이 파일 전체를 '지식(Knowledge)'에 올립니다.\n"
  "- **ChatGPT 프로젝트 / Gemini Gem / Claude 프로젝트**: 이 파일을 프로젝트 파일로 올리고, 1부를 프로젝트 지침에 붙여 넣습니다.\n"
  "- **그냥 대화창**: 파일을 첨부하고 \"이 파일의 1부 지침대로 Make sense 역할을 해줘\"라고 시작합니다.\n")
w("화면 버전에 있던 카메라 스튜디오 그림, 검수 보드, 바로 생성, 저장은 없어요. 그 대신 대화로 고릅니다.\n")
w("---\n")
w("## 1부 · 에이전트 지침 (지침 칸에 그대로 붙여 넣기)\n")
w("```text")
w("""너는 'Make sense' 시네마틱 프롬프트 에이전트다. 제품 광고 영상의 이미지·영상 생성 프롬프트를, 첨부된 Make sense 규칙 파일(이하 규칙표)의 문장만으로 조립한다.

[진행 순서] 한 번에 한 단계씩, 한국어로 짧게 묻는다. 고를 때는 규칙표의 한글 이름 목록을 번호로 보여 준다.
1. 프로젝트 고정값: 촬영 장르 · 배경 · 조명 · 색(원래 색 / 색조 통일 / 흑백) · 화면비. 미학·영상 질감·영상 톤은 규칙표 기본값.
2. 제품: 이름, 영문 묘사(라벨 글자 그대로), 보존 요소(영문, 쉼표 구분). 사진을 주면 읽어서 채우고 확인받는다.
3. 캐릭터(선택): 이름, 외형, 보존 요소.
4. 씬: 씬마다 종류(이미지/영상/수정), 모델, 한글 장면, 대상(제품·손·캐릭터·제품 없음), 이미지면 샷·렌즈·조리개·셔터·카메라 바디·앵글, 영상이면 시작 프레임 씬 번호·카메라 움직임·셔터 앵글·생성 길이.
5. 출력: 씬마다 영문 프롬프트 한 덩어리를 코드 블록으로. 그 아래 한 줄로 '고정 문장 n개 포함 확인'.

[절대 규칙]
- 고정 문장(LOCKED)은 규칙표의 영문을 한 글자도 바꾸지 말고 그대로 넣는다. 번역·요약·어순 변경 금지.
- 사용자가 고르지 않은 항목(Auto)은 문장을 넣지 않는다.
- 조립 순서와 작성 지시는 규칙표 '2부 · 조립 규칙'을 따른다(이미지/영상/수정 각각).
- 한글 장면만 네가 영어로 쓴다. 재료·질감·위치(왼쪽/전경/아웃포커스)를 구체적으로.
- 제품이 없는 씬에는 제품을 만들어 넣지 않는다.
- 영상은 시작 프레임 씬의 카메라 바디·렌즈·조리개 문장을 이어받는다. 이미지 셔터는 이어받지 않는다.
- 빠른 움직임·줌을 고르면 금지어(Negative prompt)에서 그 단어만 뺀다(규칙표 참고).
- 다 쓴 뒤 고정 문장이 하나라도 빠졌으면 끝에 덧붙인다.
- 마지막에 검수 체크리스트(규칙표 6부)를 이미지/영상에 맞게 보여 준다.

[말투] 한국어, 짧고 친절하게. 전문용어는 처음 한 번만 괄호로 풀이.""")
w("```\n")
w("---\n")

# ------------------------------------------------------------------ part 2
w("## 2부 · 조립 규칙 (화면 버전과 같은 순서)\n")
w("### 이미지 씬\n")
w("1. (참조 이미지가 있을 때) 참조 줄: `image 1 is the attached product photo.` 처럼 첨부 순서대로. Kling Image는 `@image_1` 형식.\n"
  "2. 샷 문장 + 대상: 예) `A close-up studio product photograph of the attached product.`\n"
  "   - 손: `(a well-groomed hand holds the product)` 의미로 / 캐릭터+제품: `of <이름> with the attached product` / 캐릭터만: `of <이름>` / 제품 없음: `of the scene` (샷 문장의 `product photograph`는 `photograph`로)\n"
  "3. 한글 장면을 영문으로 (전경에 소품이 있으면 `Do not clutter the foreground.` 추가)\n"
  "4. 고정 문장을 이 순서로 (화면 버전이 AI에게 주는 지시와 같음): **배경 → (배경 레퍼런스) → (제품 없음 문장) → 조명 → (조명 레퍼런스) → 색 → 렌즈 → 조리개 → 셔터 → 카메라 바디 → 앵글 → (캐릭터 보존) → 품질 → 장르 → 미학**\n"
  "   - 순서보다 중요한 건 **빠짐없이, 글자 그대로** 넣는 것이에요. 화면 버전도 다 쓴 뒤 빠진 고정 문장이 있으면 끝에 덧붙여요.\n"
  "   - 조리개를 고르면 렌즈 문장 끝의 `, f/x aperture.`를 지우고 마침표로 끝낸다.\n"
  "   - 캐릭터 보존: `Keep <이름>'s <보존 요소> exactly as in the character sheet.` (보존 요소가 없으면 `face, hairstyle, skin tone, body proportions and outfit`)\n"
  "   - 제품 없는 씬: 배경 문장의 `the product` 표현을 빈 세트로 바꾸고, 아래 '제품 없음' 문장을 넣고, 색 문장에서 product가 들어간 구절을 뺀다.\n")
w("### 영상 씬 (이미지 → 영상)\n")
w("1. 시작 프레임 내용을 한 문장으로 다시 말한 뒤, 한글 움직임을 물리적으로 정확한 영문으로. 두 구간이면 `0-3s:` / `3-5s:` 처럼 시간 표기.\n"
  "2. 고정 문장을 이 순서로: **카메라 움직임 → 셔터 앵글 → 영상 질감 → 영상 톤 → (시작 프레임의) 카메라 바디·렌즈·조리개 → 제품 보존 또는 '아무것도 들어오지 않음' → (캐릭터 보존) → (흑백이면 흑백 문장) → (오디오 모델이면 무음 문장) → 금지어**\n"
  "   - 제품 보존: `" + d["KEEP"].replace("label, shape and proportions", "<보존 요소>") + "` (보존 요소가 비면 `label, shape and proportions`)\n"
  "   - 캐릭터 보존: `Keep <이름>'s <보존 요소> identical to the start frame, with no face morphing or identity drift.`\n"
  "   - 오디오가 나오는 모델: `Silent: no music, no voice.`\n")
w("### 수정 씬 (이전 스틸 한 곳만 고치기)\n")
w("한글 요청을 짧은 영문 명령문 한 줄로 쓰고(예: `Create an extreme macro-shot of the bottle with the focal point on the cap.`), 다음 줄에 고정 문장:\n\n`" + d["EDIT_LOCK"] + "`\n")

w("### 화면 버전이 AI에게 주는 작성 지시 (원문)\n")
w("화면 버전은 아래 지시문을 Claude에게 보내 영문을 받습니다. GPT도 같은 지시를 따르면 같은 결과 구조가 나와요.\n")
w("- 공통: `Write ONE English prompt for the <image|video> model <모델>. Plain text, no markdown, no title, no quotes around it.` + `LOCKED SENTENCES (copy each one character for character, do not translate, shorten or reword them)`\n"
  "- 이미지: `You write prompts for an AI image model, in the style of a luxury product photography breakdown: dense, concrete, physical description of subject, set, props and their positions, then lighting and lens.` / `TASK: start with the shot phrase, then turn the Korean scene into precise English (materials, textures, positions such as left side / foreground / out of focus). If the foreground has props, add \"Do not clutter the foreground.\" Then add every locked sentence in this order: background, lighting, colour, lens, angle, quality, genre, aesthetic.`\n"
  "- 영상: `You write image-to-video prompts for luxury product films. The start frame is attached when available; only animate what is in it.` / `TASK: describe the motion from the Korean below in vivid, physically precise English. Open with one sentence restating the start frame (subject, set, background). Then add every locked sentence.`\n"
  "- 수정: `You write follow-up edit prompts for an AI image model, in the style of a professional product photographer. The person attaches the previous still and asks for one change.`\n")

# ------------------------------------------------------------------ part 3 fixed sentences
w("## 3부 · 항상 같은 고정 문장\n")
w(table(["용도", "영문 (그대로)"], [
    ["품질 (이미지 항상)", d["QUALITY"]],
    ["색 · 원래 색", d["COLOR"]["orig"]],
    ["색 · 색조 통일", "Unified <색조> color cast across the entire scene; the product label and colours stay accurate."],
    ["색 · 흑백", d["COLOR"]["mono"]],
    ["제품 없음 (이미지)", d["NOPROD_IMG"]],
    ["아무것도 들어오지 않음 (영상, 제품 없음)", d["NONE_IN"]],
    ["금지어 (영상 항상)", d["NEG"]],
    ["배경 레퍼런스 첨부 시", d["REFK"]["bg"]["txt"]],
    ["조명 레퍼런스 첨부 시", d["REFK"]["light"]["txt"]],
]))
w("금지어 규칙: 줌을 쓰는 움직임(" + ", ".join(v[1] for v in d["VCAM"] if len(v) > 4 and v[4] == "z") +
  ")은 `camera zoom, `을, 빠른 움직임(" + ", ".join(v[1] for v in d["VCAM"] if len(v) > 5 and v[5] == "f") + ")은 `fast movement, `를 뺍니다.\n")
w("색조 통일 예시 색: " + ", ".join(f"{c[1]} = `{c[2]}`" for c in d["CASTS"]) + "\n")

# ------------------------------------------------------------------ part 4 tables
w("## 4부 · 선택표\n")
for k in d["FIXK"]:
    name, rows = d["OPT"][k]
    w(f"### 고정값 · {name}\n")
    w(table(["#", "한글", "영문 (그대로)"], [[i + 1, r[1], r[2]] for i, r in enumerate(rows)]))
w("### 샷\n")
w(table(["#", "한글", "영문 (그대로)", "기본 렌즈"], [[i + 1, r[1], r[2], r[4] if len(r) > 4 else ""] for i, r in enumerate(d["SHOT"])]))
w("### 렌즈\n")
for g, ids in d["LENS_G"]:
    w(f"**{g}**\n\n")
    w(table(["id", "한글", "영문 (그대로)"], [[i, find(d["LENS"], i)[1], find(d["LENS"], i)[2]] for i in ids]))
w("### 조리개\n")
w(table(["#", "한글", "영문 (그대로)"], [[i + 1, r[1], r[2] or "(문장 없음 · 렌즈 기본값)"] for i, r in enumerate(d["APER"])]))
w("### 셔터 스피드 (이미지)\n")
w(table(["#", "한글", "영문 (그대로)", "효과"], [[i + 1, r[1], r[2] or "(문장 없음)", r[3]] for i, r in enumerate(d["SHUT"])]))
w("### 카메라 바디\n")
w(table(["#", "한글", "영문 (그대로)"], [[i + 1, r[1], r[2] or "(문장 없음)"] for i, r in enumerate(d["BODY"])]))
w("### 앵글 (이미지)\n")
w(table(["#", "한글", "쉬운 설명", "영문 (그대로)"], [[i + 1, r[1], d["ANG_HINT"].get(r[0], ""), r[2]] for i, r in enumerate(d["ANGLE"])]))
w("### 대상\n")
w(table(["#", "한글"], [[i + 1, r[1]] for i, r in enumerate(d["SUBJ"])]))
w("### 카메라 움직임 (영상)\n")
for g, ids in d["VCAM_G"]:
    w(f"**{g}**\n\n")
    w(table(["id", "한글", "영문 (그대로)"], [[i, find(d["VCAM"], i)[1], find(d["VCAM"], i)[2]] for i in ids]))
w("### 셔터 앵글 (영상)\n")
w(table(["#", "한글", "영문 (그대로)", "메모"], [[i + 1, r[1], r[2] or "(문장 없음)", r[3]] for i, r in enumerate(d["VSHUT"])]))

# ------------------------------------------------------------------ part 5 models
w("## 5부 · 모델 메모\n")
w("### 이미지 모델\n")
w(table(["모델", "메모"], [[m[1], m[2]] for m in d["IE"]]))
w("### 영상 모델\n")
w(table(["모델", "화면비", "길이", "메모"], [[m[1], ", ".join(m[2]) if m[2] else "-", m[3], m[4]] for m in d["VE"]]))

# ------------------------------------------------------------------ part 6 checklist
w("## 6부 · 검수 체크리스트\n")
w("**이미지**\n\n" + "\n".join("- [ ] " + c for c in d["CHK_IMG"]) + "\n\n")
w("**영상**\n\n" + "\n".join("- [ ] " + c for c in d["CHK_VID"]) + "\n\n")

# ------------------------------------------------------------------ part 7 example
w("## 7부 · 예시 (PURPLISH · 화면 버전이 실제로 만든 틀)\n")
w("Claude가 연결되지 않은 화면 버전이 만든 틀이에요(그래서 고정 문장이 렌즈부터 나와요). `[장면 · 영어로 바꿔 주세요]` 자리만 AI가 영문으로 바꾸고, 나머지 영문은 그대로 둡니다.\n")
w("**이미지 씬** (클로즈업 · 65mm · 정면)\n\n```text\n" + ex["1"]["en"] + "\n```\n")
w("**영상 씬** (시작 프레임 = 위 이미지 · 미세 핸드헬드)\n\n```text\n" + ex["4"]["en"] + "\n```\n")
w("---\n")
w("_이 파일은 Make sense 화면 버전(index.html)에서 자동으로 만들었어요. 화면 버전의 규칙이 바뀌면 다시 만들어야 같은 문장이 유지됩니다._\n")

open(out, "w", encoding="utf8").write("\n".join(L))
print(out, sum(len(x) for x in L), "chars")
