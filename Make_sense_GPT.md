# Make sense · 시네마틱 프롬프트 에이전트 (GPT·Gemini·Claude 공용판)

> Make sense는 규칙으로 프롬프트를 설계하는 시네마틱 프롬프트 에이전트입니다. 제품과 장면이 바뀌어도 같은 기준으로, 상상한 장면을 말이 되는 한 컷으로 바꿔 줍니다.

이 파일 하나로 Make sense 화면 버전과 **같은 규칙·같은 영문 문장**으로 프롬프트를 만들 수 있어요. 표의 영문 문장은 화면 버전의 코드에서 그대로 뽑았습니다.

## 이 파일 쓰는 법

- **ChatGPT 커스텀 GPT**: 아래 `1부 · 에이전트 지침`을 '지침(Instructions)' 칸에 붙여 넣고, 이 파일 전체를 '지식(Knowledge)'에 올립니다.
- **ChatGPT 프로젝트 / Gemini Gem / Claude 프로젝트**: 이 파일을 프로젝트 파일로 올리고, 1부를 프로젝트 지침에 붙여 넣습니다.
- **그냥 대화창**: 파일을 첨부하고 "이 파일의 1부 지침대로 Make sense 역할을 해줘"라고 시작합니다.

화면 버전에 있던 카메라 스튜디오 그림, 검수 보드, 바로 생성, 저장은 없어요. 그 대신 대화로 고릅니다.

---

## 1부 · 에이전트 지침 (지침 칸에 그대로 붙여 넣기)

```text
너는 'Make sense' 시네마틱 프롬프트 에이전트다. 제품 광고 영상의 이미지·영상 생성 프롬프트를, 첨부된 Make sense 규칙 파일(이하 규칙표)의 문장만으로 조립한다.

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

[말투] 한국어, 짧고 친절하게. 전문용어는 처음 한 번만 괄호로 풀이.
```

---

## 2부 · 조립 규칙 (화면 버전과 같은 순서)

### 이미지 씬

1. (참조 이미지가 있을 때) 참조 줄: `image 1 is the attached product photo.` 처럼 첨부 순서대로. Kling Image는 `@image_1` 형식.
2. 샷 문장 + 대상: 예) `A close-up studio product photograph of the attached product.`
   - 손: `(a well-groomed hand holds the product)` 의미로 / 캐릭터+제품: `of <이름> with the attached product` / 캐릭터만: `of <이름>` / 제품 없음: `of the scene` (샷 문장의 `product photograph`는 `photograph`로)
3. 한글 장면을 영문으로 (전경에 소품이 있으면 `Do not clutter the foreground.` 추가)
4. 고정 문장을 이 순서로 (화면 버전이 AI에게 주는 지시와 같음): **배경 → (배경 레퍼런스) → (제품 없음 문장) → 조명 → (조명 레퍼런스) → 색 → 렌즈 → 조리개 → 셔터 → 카메라 바디 → 앵글 → (캐릭터 보존) → 품질 → 장르 → 미학**
   - 순서보다 중요한 건 **빠짐없이, 글자 그대로** 넣는 것이에요. 화면 버전도 다 쓴 뒤 빠진 고정 문장이 있으면 끝에 덧붙여요.
   - 조리개를 고르면 렌즈 문장 끝의 `, f/x aperture.`를 지우고 마침표로 끝낸다.
   - 캐릭터 보존: `Keep <이름>'s <보존 요소> exactly as in the character sheet.` (보존 요소가 없으면 `face, hairstyle, skin tone, body proportions and outfit`)
   - 제품 없는 씬: 배경 문장의 `the product` 표현을 빈 세트로 바꾸고, 아래 '제품 없음' 문장을 넣고, 색 문장에서 product가 들어간 구절을 뺀다.

### 영상 씬 (이미지 → 영상)

1. 시작 프레임 내용을 한 문장으로 다시 말한 뒤, 한글 움직임을 물리적으로 정확한 영문으로. 두 구간이면 `0-3s:` / `3-5s:` 처럼 시간 표기.
2. 고정 문장을 이 순서로: **카메라 움직임 → 셔터 앵글 → 영상 질감 → 영상 톤 → (시작 프레임의) 카메라 바디·렌즈·조리개 → 제품 보존 또는 '아무것도 들어오지 않음' → (캐릭터 보존) → (흑백이면 흑백 문장) → (오디오 모델이면 무음 문장) → 금지어**
   - 제품 보존: `Keep the product perfectly still and fixed in position. Preserve the exact <보존 요소> without any morphing, warping, flickering, stretching or distortion.` (보존 요소가 비면 `label, shape and proportions`)
   - 캐릭터 보존: `Keep <이름>'s <보존 요소> identical to the start frame, with no face morphing or identity drift.`
   - 오디오가 나오는 모델: `Silent: no music, no voice.`

### 수정 씬 (이전 스틸 한 곳만 고치기)

한글 요청을 짧은 영문 명령문 한 줄로 쓰고(예: `Create an extreme macro-shot of the bottle with the focal point on the cap.`), 다음 줄에 고정 문장:

`Critical: Do not reposition the product. Do not change the composition. Keep the same environment, lighting and colour as the source image.`

### 화면 버전이 AI에게 주는 작성 지시 (원문)

화면 버전은 아래 지시문을 Claude에게 보내 영문을 받습니다. GPT도 같은 지시를 따르면 같은 결과 구조가 나와요.

- 공통: `Write ONE English prompt for the <image|video> model <모델>. Plain text, no markdown, no title, no quotes around it.` + `LOCKED SENTENCES (copy each one character for character, do not translate, shorten or reword them)`
- 이미지: `You write prompts for an AI image model, in the style of a luxury product photography breakdown: dense, concrete, physical description of subject, set, props and their positions, then lighting and lens.` / `TASK: start with the shot phrase, then turn the Korean scene into precise English (materials, textures, positions such as left side / foreground / out of focus). If the foreground has props, add "Do not clutter the foreground." Then add every locked sentence in this order: background, lighting, colour, lens, angle, quality, genre, aesthetic.`
- 영상: `You write image-to-video prompts for luxury product films. The start frame is attached when available; only animate what is in it.` / `TASK: describe the motion from the Korean below in vivid, physically precise English. Open with one sentence restating the start frame (subject, set, background). Then add every locked sentence.`
- 수정: `You write follow-up edit prompts for an AI image model, in the style of a professional product photographer. The person attaches the previous still and asks for one change.`

## 3부 · 항상 같은 고정 문장

| 용도 | 영문 (그대로) |
|---|---|
| 품질 (이미지 항상) | High-quality, low ISO, ultra-clean composition. |
| 색 · 원래 색 | True-to-life colours; the product keeps its exact original colours. |
| 색 · 색조 통일 | Unified <색조> color cast across the entire scene; the product label and colours stay accurate. |
| 색 · 흑백 | Black and white, zero saturation, rich contrast, fine film grain. |
| 제품 없음 (이미지) | No product, bottle, bag, box or any packaged object appears anywhere in the frame; show only the set itself. |
| 아무것도 들어오지 않음 (영상, 제품 없음) | No product, hand or any other object enters the frame. |
| 금지어 (영상 항상) | Negative prompt: morphing, warping, flicker, label distortion, extra objects, added text, camera zoom, fast movement, compression artefacts. |
| 배경 레퍼런스 첨부 시 | Match the set, surfaces, materials and colours of the attached background reference image. |
| 조명 레퍼런스 첨부 시 | Match the lighting of the attached lighting reference image: light direction, softness, contrast, shadow shape and colour temperature, ignoring its subject and set. |


금지어 규칙: 줌을 쓰는 움직임(돌리 줌 (버티고), 스냅 줌 인)은 `camera zoom, `을, 빠른 움직임(불릿 타임, 스냅 줌 인, FPV 드론 비행)은 `fast movement, `를 뺍니다.

색조 통일 예시 색: 짙은 세이지 그린 = `dark sage green`, 딥 아이보리 = `deep ivory`

## 4부 · 선택표

### 고정값 · 촬영 장르

| # | 한글 | 영문 (그대로) |
|---|---|---|
| 1 | 럭셔리 향수 사진 | high-resolution luxury perfume photography |
| 2 | 에디토리얼 스킨케어 | editorial skincare product photography, studio product shot |
| 3 | 럭셔리 푸드 커머셜 | luxury food commercial aesthetic |
| 4 | 메이크업 · 색조 | high-end beauty and makeup product photography, studio product shot |
| 5 | 헤어 · 바디케어 | clean editorial hair and body care product photography |
| 6 | 캔들 · 디퓨저 · 홈 프래그런스 | moody home fragrance product photography, candle and diffuser still life |
| 7 | 주얼리 | luxury fine jewelry macro photography, precise sparkle on metal and stones |
| 8 | 시계 | luxury watch product photography, precise reflections on the case and dial |
| 9 | 음료 · 주류 | premium beverage commercial photography, fresh condensation on the glass |
| 10 | 커피 · 디저트 | artisan coffee and dessert commercial photography, appetizing texture |
| 11 | 패션 · 의류 | fashion editorial product photography, true fabric texture and drape |
| 12 | 신발 | premium footwear product photography, clean studio shot |
| 13 | 가방 · 가죽 소품 | luxury leather goods product photography, visible grain and stitching |
| 14 | 테크 · 가전 | sleek consumer electronics product photography, precise edges and clean reflections |
| 15 | 리빙 · 인테리어 소품 | lifestyle home interior product photography, natural styled setting |
| 16 | 건강기능식품 | clean pharmaceutical-grade supplement product photography, trustworthy and bright |
| 17 | 반려동물 용품 | warm lifestyle pet product photography |
| 18 | 유아 · 키즈 | soft gentle baby and kids product photography, safe and warm |
| 19 | 스포츠 · 아웃도어 | dynamic sports and outdoor gear product photography |


### 고정값 · 배경

| # | 한글 | 영문 (그대로) |
|---|---|---|
| 1 | 스튜디오 사이클로라마 (첨부 이미지와 동일) | Background is the same studio cyclorama background as in the attached image. |
| 2 | 웜 베이지 스튜디오 | Soft warm beige studio background. |
| 3 | 무광 차콜 | Matte charcoal seamless background. |
| 4 | 무광 오프화이트 | Matte off-white seamless background. |
| 5 | 그라데이션 스튜디오 | Smooth studio background with a soft tonal gradient from light to dark. |
| 6 | 딥 블랙 (빛이 어둠으로 떨어짐) | Deep black background with the light falling off into darkness. |
| 7 | 단색 컬러 페이퍼 | Seamless solid colour paper backdrop in a colour that complements the product. |
| 8 | 흰 대리석 받침 | Product on a polished white marble surface, softly blurred studio background. |
| 9 | 잔잔한 물 표면 | Product on a still water surface with gentle ripples and soft reflections. |
| 10 | 기하학 받침대 | Product on a minimal geometric plinth of cylinders and cubes in matching tones. |
| 11 | 실크 드레이프 | Soft flowing silk fabric draped behind and under the product. |
| 12 | 식물 · 이끼 · 돌 | Natural botanical set with moss, stones and leaves around the product. |
| 13 | 화장대 · 거울 | Elegant vanity table with a mirror, softly lit, background out of focus. |
| 14 | 제형 텍스처 스와치 | Swatches and smears of the product texture and loose powder on a clean surface. |
| 15 | 밝은 욕실 선반 | Bright minimal bathroom shelf with soft daylight, white tiles out of focus. |
| 16 | 검정 벨벳 | Dark velvet surface with deep shadows that make metal and stones sparkle. |
| 17 | 다크 스톤 · 슬레이트 | Dark slate stone surface with subtle natural texture. |
| 18 | 거울 반사면 | Glossy mirror-like surface with a clean reflection of the product. |
| 19 | 호텔 라운지 | Luxury hotel lounge interior with warm light, background out of focus. |
| 20 | 원목 테이블 | Warm natural wood table with soft window light, background out of focus. |
| 21 | 리넨 · 키친 테이블 | Rustic linen cloth on a kitchen table with a few fresh ingredients. |
| 22 | 카페 창가 | Cozy cafe window seat with soft daylight and a blurred street behind. |
| 23 | 재료 스플래시 | Fresh ingredients flying around the product in a frozen splash. |
| 24 | 얼음 · 물방울 | Crushed ice and water droplets around the product. |
| 25 | 바 카운터 (저녁) | Dim bar counter at night with warm bokeh lights behind. |
| 26 | 도시 거리 (골든아워) | Urban street at golden hour, background out of focus. |
| 27 | 노출 콘크리트 | Raw concrete wall and floor with a minimal industrial look. |
| 28 | 패션 에디토리얼 세트 | Minimal fashion editorial set with a single tall prop and hard graphic shadows. |
| 29 | 모던 데스크 셋업 | Clean modern desk setup with soft ambient light. |
| 30 | 다크 + 네온 라인 | Dark background with thin neon accent lines and a glossy floor. |
| 31 | 밝은 거실 | Bright Scandinavian living room with natural daylight. |
| 32 | 침실 · 침구 | Soft bedroom setting with linen bedding in morning light. |
| 33 | 밝은 주방 카운터 | Bright clean kitchen counter with morning light. |
| 34 | 화이트 클린 랩 | Clean white lab-like surface with soft even light. |
| 35 | 거실 러그 (반려동물 공간) | Cozy living room rug where a pet could rest, with warm light. |
| 36 | 파스텔 놀이방 | Soft pastel nursery with simple wooden toys and gentle light. |
| 37 | 산길 · 아웃도어 (일출) | Outdoor mountain trail at sunrise, background out of focus. |
| 38 | 체육관 · 코트 | Gym floor or sports court with dramatic side light. |
| 39 | 햇살 해변 | Sunlit sand with the sea in the background. |


### 고정값 · 조명

| # | 한글 | 영문 (그대로) |
|---|---|---|
| 1 | 소프트 탑 + 웜 앰버 림 | Lighting is soft diffused upper softbox lighting, subtle warm amber rim light from rear, thin, bright yellow-orange edge highlight separating product from dark background, matte product surface with low reflectance, faint tonal sheen suggesting depth without shine, grounded diffused contact shadow beneath product, no harsh specular highlights, diffused soft matte finish. No lighting source visible. |
| 2 | 하드 사이드 키 + 백라이트 | Lighting is one hard side key light and one backlight; the backlight makes mist, smoke and particles glow. |
| 3 | 뷰티 버터플라이 (정면 위 뷰티 디쉬) | Beauty-dish lighting from directly in front of and above the camera with a reflector below, even and flattering light, a small soft shadow just behind the product, clean bright highlights. |
| 4 | 하이키 (전체 밝게 · 그림자 거의 없음) | Bright high-key lighting with large diffused sources above and on both sides, evenly lit bright environment, almost no shadows, clean and fresh. |
| 5 | 자연광 창가 (왼쪽 소프트) | Soft natural window light from the left side, gentle falloff into soft shadows on the right, airy and natural. |
| 6 | 골든아워 역광 (해질녘) | Warm low golden-hour sunlight from behind and slightly to the side, glowing rim on the product, long soft shadows toward the camera, gentle lens flare, a reflector softly filling the front. |
| 7 | 로우키 스포트 (어둠 속 한 줄기) | Low-key dramatic lighting: a single narrow spotlight from above and slightly in front carves the product out of darkness, deep shadows, high contrast. |
| 8 | 주얼리 스파클 (작은 점광 여러 개) | Multiple small point lights from different angles creating crisp sparkles and specular highlights on metal and gemstones, dark surroundings, controlled reflections. |
| 9 | 백라이트 투과 (액체가 빛남) | Strong backlight directly behind the product shining through the glass and liquid so it glows from within, a subtle fill from the front, crisp glowing edges. |
| 10 | 스트립 라이트 2개 (세로 반사선) | Two tall strip softboxes on both sides creating long clean vertical reflection lines on glossy surfaces, dark gradient background. |
| 11 | 네온 컬러 젤 (청록 · 마젠타) | Coloured gel lighting with cyan from the left and magenta from the right, glossy coloured reflections, moody night look. |
| 12 | 촛불 웜 라이트 | Warm low candlelight glow from the left beside the product, amber tones, long soft deep shadows, dark cosy surroundings. |
| 13 | 흐린 날 야외 확산광 | Soft overcast daylight from above, diffused even light, very gentle shadows, true-to-life colours. |
| 14 | 패션 직광 플래시 | Direct hard flash from right next to the camera, a crisp graphic shadow cast on the wall behind the product, punchy editorial look. |
| 15 | 푸드 백사이드 45° 소프트 | Large soft light from behind-left at 45 degrees, glistening highlights on textures and steam, gentle reflector fill from the front, appetizing look. |


### 고정값 · 미학

| # | 한글 | 영문 (그대로) |
|---|---|---|
| 1 | 미니멀 · 클린 · 프리미엄 | The overall aesthetic is minimalist, clean, and premium. |


### 고정값 · 영상 움직임 질감

| # | 한글 | 영문 (그대로) |
|---|---|---|
| 1 | 매끄럽고 사실적인 물리 | Smooth, realistic motion with elegant pacing and realistic physics; no sudden movements. |


### 고정값 · 영상 톤

| # | 한글 | 영문 (그대로) |
|---|---|---|
| 1 | 프리미엄 광고 · 얕은 심도 | Premium luxury commercial aesthetic, shallow depth of field, highly detailed. |


### 샷

| # | 한글 | 영문 (그대로) | 기본 렌즈 |
|---|---|---|---|
| 1 | 클로즈업 | A close-up studio product photograph | m65 |
| 2 | 익스트림 매크로 | An extreme-macro studio product photograph | m65 |
| 3 | 익스트림 클로즈업 (미스트·손) | An extreme close-up shot | m100 |
| 4 | 미디엄 와이드 | A medium-wide studio product photograph | m65 |
| 5 | 공중 부유 매크로 | An extreme-macro studio product photograph of the subject suspended mid-air | m65 |


### 렌즈

**일반 화각**


| id | 한글 | 영문 (그대로) |
|---|---|---|
| m12 | 12mm f/2.8 초광각 | Shot on a 12mm ultra-wide lens, f/2.8 aperture. |
| m24 | 24mm f/2.8 | Shot on a 24mm wide-angle lens, f/2.8 aperture. |
| m35 | 35mm f/2.0 | Shot on a 35mm lens, f/2.0 aperture. |
| m50 | 50mm f/2.0 | Shot on a 50mm lens, f/2.0 aperture. |
| m65 | 65mm f/2.0 | Shot on a 65mm lens, f/2.0 aperture. |
| m85 | 85mm f/2.0 | Shot on an 85mm lens, f/2.0 aperture. |
| m100 | 100mm f/2.0 | Shot on a 100mm lens, f/2.0 aperture. |
| m135 | 135mm f/2.0 망원 | Shot on a 135mm telephoto lens, f/2.0 aperture. |


**시네마 렌즈**


| id | 한글 | 영문 (그대로) |
|---|---|---|
| lw24 | Laowa 24mm Probe 매크로 | Shot on a Laowa 24mm f/14 2x Macro Probe lens, a bug's-eye view from very close with deep focus. |
| lw12 | Laowa 12mm Zero-D | Shot on a Laowa 12mm Zero-D ultra-wide lens, rectilinear with no barrel distortion. |
| lw100 | Laowa 100mm 2x 울트라 매크로 | Shot on a Laowa 100mm f/2.8 2x Ultra Macro APO lens, extreme magnification of fine surface detail. |
| ck32 | Cooke S4/i 32mm | Shot on a Cooke S4/i 32mm cinema prime, the warm, gentle 'Cooke look' with soft focus fall-off. |
| zm50 | Zeiss Master Prime 50mm | Shot on a Zeiss Master Prime 50mm cinema lens, clean, sharp and neutral with no breathing. |
| as47 | ARRI Signature Prime 47mm | Shot on an ARRI Signature Prime 47mm, smooth, natural skin and soft, round bokeh. |
| kk35 | Canon K35 빈티지 35mm | Shot on a vintage Canon K35 35mm lens, warm low contrast with gentle halation around highlights. |
| hl58 | Helios 44-2 58mm 스월리 | Shot on a Helios 44-2 58mm vintage lens, swirly bokeh at the edges. |
| an40 | Atlas Orion 40mm 아나모픽 | Shot on an Atlas Orion 40mm 2x anamorphic lens, oval bokeh and horizontal streak flares. |
| pv75 | Panavision C 75mm 아나모픽 | Shot on a Panavision C-Series 75mm anamorphic lens, classic cinema compression, oval bokeh. |
| ls25 | Leica Summilux-C 25mm | Shot on a Leica Summilux-C 25mm cinema prime, crisp yet gentle with rich micro-contrast. |


### 조리개

| # | 한글 | 영문 (그대로) |
|---|---|---|
| 1 | Auto | (문장 없음 · 렌즈 기본값) |
| 2 | f/1.4 활짝 | Aperture f/1.4, wide open: razor-thin depth of field and creamy background blur. |
| 3 | f/2 | Aperture f/2: shallow depth of field. |
| 4 | f/2.8 | Aperture f/2.8: subject sharp, background softly blurred. |
| 5 | f/4 | Aperture f/4: moderate depth of field. |
| 6 | f/5.6 | Aperture f/5.6: most of the subject in focus. |
| 7 | f/8 | Aperture f/8: deep focus, background readable. |
| 8 | f/11 딥포커스 | Aperture f/11, deep focus: foreground to background all sharp. |
| 9 | f/16 | Aperture f/16: everything sharp, crisp detail. |


### 셔터 스피드 (이미지)

| # | 한글 | 영문 (그대로) | 효과 |
|---|---|---|---|
| 1 | Auto | (문장 없음) | 문장 없음 |
| 2 | 1/8000 정지 | Shot at a 1/8000 s shutter speed: all motion frozen, droplets and particles suspended razor-sharp in mid-air. | 움직임 완전 정지 |
| 3 | 1/1000 선명 | Fast 1/1000 s shutter: crisp action with no motion blur. | 블러 없음 |
| 4 | 1/60 자연 | 1/60 s shutter: natural, slight motion blur on moving elements only. | 살짝 번짐 |
| 5 | 1/8 슬로우 | Slow 1/8 s shutter: moving elements leave soft motion trails while the product stays sharp. | 움직임만 흐름 |
| 6 | 장노출 1초+ | Long exposure of over one second: silky smooth mist, water and light trails, the product perfectly sharp. | 빛·연기 길게 |


### 카메라 바디

| # | 한글 | 영문 (그대로) |
|---|---|---|
| 1 | Auto | (문장 없음) |
| 2 | ARRI Alexa 35 | Captured on an ARRI Alexa 35 cinema camera: rich natural colour and soft highlight roll-off. |
| 3 | Sony Venice 2 | Captured on a Sony Venice 2 full-frame cinema camera: clean, deep colour. |
| 4 | RED V-Raptor | Captured on a RED V-Raptor 8K camera: crisp, highly detailed image. |
| 5 | Hasselblad 중형 | Shot on a Hasselblad H6D medium-format camera: very high resolution and smooth tonal gradation. |
| 6 | Leica M11 | Shot on a Leica M11 rangefinder: natural, documentary-like rendering. |
| 7 | 35mm 필름 | Shot on 35mm film (Kodak Portra 400): fine organic grain and soft colour. |
| 8 | 16mm 필름 | Shot on a 16mm film camera: visible grain and slightly soft, nostalgic look. |
| 9 | DV 캠코더 | Shot on an early-2000s DV camcorder: low-resolution digital video look with slight noise. |
| 10 | 스마트폰 | Shot on a smartphone camera: crisp, deep focus, natural mobile look. |


### 앵글 (이미지)

| # | 한글 | 쉬운 설명 | 영문 (그대로) |
|---|---|---|---|
| 1 | 0도 정면 | 정면에서 똑바로 | 0-degree front angle. |
| 2 | 로우 레벨 올려다보기 | 살짝 아래에서 올려봄 | The camera is placed lower than the subject's midpoint, looking upwards. |
| 3 | 로우 앵글 더치 틸트 15° | 아래에서 + 화면 기울임 | Low-angle Dutch tilt, rotated approximately 15 degrees clockwise. |
| 4 | 아이 레벨 | 눈높이 그대로 | Eye-level camera, straight on at the subject's height. |
| 5 | 하이 앵글 45° 내려다보기 | 위에서 내려다봄 | High angle, the camera about 45 degrees above, looking down at the subject. |
| 6 | 탑뷰 90° (플랫레이) | 바로 위에서 수직으로 | Top-down overhead shot, the camera directly above at 90 degrees, flat-lay composition. |
| 7 | 버즈아이 (높고 멀리) | 아주 높고 멀리서 | Bird's-eye view from high above and far away. |
| 8 | 웜즈아이 (바닥에서) | 바닥에서 올려봄 | Worm's-eye view from ground level, looking steeply up. |
| 9 | 바닥 높이 수평 | 바닥에 붙여 수평 | Camera resting at surface level, lens just above the ground, looking straight across. |
| 10 | 히어로 로우 30° | 아래에서 웅장하게 | Heroic low angle about 30 degrees below, making the subject look monumental. |
| 11 | 3/4 앵글 45° | 비스듬히 45° | Three-quarter angle, the camera about 45 degrees to the side of the front. |
| 12 | 측면 90° 프로필 | 정확히 옆모습 | Side profile, the camera at 90 degrees to the subject. |
| 13 | 후면 | 뒤에서 | Rear view from directly behind the subject. |
| 14 | 오버 더 숄더 | 어깨 너머로 | Over-the-shoulder view, framed past a blurred shoulder in the foreground. |
| 15 | 더치 틸트 왼쪽 15° | 화면 왼쪽으로 기울임 | Dutch tilt, rotated approximately 15 degrees counter-clockwise. |
| 16 | 1인칭 시점 (POV) | 내 눈으로 보듯 | First-person point-of-view shot, as if through the viewer's eyes. |


### 대상

| # | 한글 |
|---|---|
| 1 | 제품 |
| 2 | 캐릭터 + 제품 |
| 3 | 캐릭터만 (제품 없음) |
| 4 | 제품 없음 (소재·미스트만) |
| 5 | 손 + 제품 |


### 카메라 움직임 (영상)

**안정 · 샘플 검증**


| id | 한글 | 영문 (그대로) |
|---|---|---|
| micro | 미세 핸드헬드 · 줌 없음 | The camera performs only very subtle handheld micro-movements, with no zoom. |
| push | 미세 핸드헬드 + 느린 푸시인 | The camera slowly pushes forward with a smooth cinematic zoom-in combined with subtle handheld motion. |
| lock | 완전 고정 | The camera is completely locked off. |


**트랙 · 크레인**


| id | 한글 | 영문 (그대로) |
|---|---|---|
| dollyin | 돌리 인 | The camera dollies slowly forward toward the subject on a smooth track, with no zoom. |
| dollyout | 돌리 아웃 | The camera dollies slowly backward away from the subject on a smooth track, revealing more of the set, with no zoom. |
| truck | 트럭 (옆으로 이동) | The camera slides smoothly sideways from left to right, parallel to the subject. |
| craneup | 크레인 업 | The camera rises smoothly upward on a crane, gradually revealing the scene from above. |
| cranedown | 크레인 다운 | The camera descends smoothly on a crane down to the subject's level. |


**회전 · 시선**


| id | 한글 | 영문 (그대로) |
|---|---|---|
| orbit | 오비트 (주위 회전) | The camera orbits slowly around the subject in a smooth arc, keeping it centred in frame. |
| topspin | 탑다운 회전 | An overhead top-down camera rotates slowly above the subject. |
| pan | 팬 (고정 회전) | The camera pans slowly from left to right on a fixed tripod. |
| tilt | 틸트 업 | The camera tilts slowly upward from the base to the top of the subject on a fixed tripod. |
| rack | 랙 포커스 | The camera stays still while the focus shifts smoothly from the foreground to the subject. |
| follow | 핸드헬드 팔로우 | A handheld camera follows the moving subject with natural, gentle sway. |


**다이내믹 (빠름)**


| id | 한글 | 영문 (그대로) |
|---|---|---|
| bullet | 불릿 타임 | Bullet-time: the motion freezes while the camera arcs smoothly around the subject. |
| dzoom | 돌리 줌 (버티고) | Dolly zoom: the camera moves back while zooming in, so the background stretches while the subject stays the same size. |
| snap | 스냅 줌 인 | A quick snap zoom punches in toward the subject. |
| fpv | FPV 드론 비행 | An FPV drone glides fast and low through the scene toward the subject. |


### 셔터 앵글 (영상)

| # | 한글 | 영문 (그대로) | 메모 |
|---|---|---|---|
| 1 | Auto | (문장 없음) | 문장 없음 |
| 2 | 180° 자연 | Shot with a 180-degree shutter: natural, film-like motion blur. | 영화 기본 |
| 3 | 90° 또렷 | 90-degree shutter: reduced motion blur, crisp movement. | 블러 적게 |
| 4 | 45° 스타카토 | 45-degree shutter: staccato, crisp, almost strobing motion with no blur. | 모델이 무시할 수 있음 |
| 5 | 360° 번짐 | 360-degree shutter: long, smeared, dreamy motion blur. | 블러 길게 |


## 5부 · 모델 메모

### 이미지 모델

| 모델 | 메모 |
|---|---|
| Nano Banana 3 | 기본 엔진. Nano Banana 최신 세대, 8K·투명 배경·마스크 부분 수정까지 지원 |
| Nano Banana Pro | 이전 세대. 라벨 글자 유지가 안정적이라 기준 컷 비교용 |
| GPT Image 2.6 (ChatGPT) | Higgsfield 기본 이미지 모델. 글자 렌더링이 강함 |
| Seedream 4.5 | 원본을 지키는 편집에 강함. 기준 컷을 고칠 때 |
| FLUX 3.1 Image | 마스크로 부분 수정 가능. 배경만 다시 만들 때 |
| Kling Image 4.0 | 프롬프트 안에서 @image_1 형식으로 참조를 부름 |
| Soul 2.0 | 캐릭터의 Soul ID로 같은 인물을 유지. 참조 이미지는 1장만 |


### 영상 모델

| 모델 | 화면비 | 길이 | 메모 |
|---|---|---|---|
| Happy Wan | 21:9, 16:9, 4:3, 1:1, 3:4, 9:16 | 2–45초 | 기본 엔진. 영상 편집·연장도 가능. 시작 프레임과 참조 이미지는 함께 쓸 수 없음 |
| Happy Wan Prime | 21:9, 16:9, 4:3, 1:1, 3:4, 9:16 | 2–45초 | Happy Wan 상위 버전. 최종 컷 품질용 |
| Kling v3.0 | 16:9, 9:16, 1:1 | 3–15초 | 끝 프레임을 같은 스틸로 주면 루프가 쉬움 |
| Kling 4.0 | 21:9, 16:9, 9:16, 1:1 | 3–30초 | mode를 image-to-video로. HDR 가능 |
| Kling 3.0 Turbo | 16:9, 9:16, 1:1 | 3–15초 | 싸고 빠른 모션 테스트용 |
| Google Veo 3.1 | 16:9, 9:16 | 4·6·8초 | 가장 사실적. 1:1은 불가 |
| Seedance 2.0 | 16:9, 9:16, 4:3, 3:4, 1:1, 21:9 | 4–15초 | 제품 사진을 참조로 같이 넣을 수 있어 라벨 유지에 유리 |
| Minimax Hailuo 2.3 | - | 6·10초 | 물리 표현이 자연스러워 천·액체 움직임에 잘 맞음 |
| Cinema Studio 4.0 | 16:9, 9:16, 4:3, 3:4, 1:1, 21:9 | 4–30초 | 카메라·조명 컨트롤 내장. 프롬프트의 카메라 문장과 겹치지 않게 |


## 6부 · 검수 체크리스트

**이미지**

- [ ] (캐릭터) 얼굴·헤어·의상이 시트와 같은가
- [ ] 라벨 글자가 제품 사진과 한 글자도 다르지 않은가
- [ ] 제품 형태·캡·비율이 그대로인가
- [ ] 조명 방향과 색이 기준 컷과 같은가
- [ ] 전경이 어지럽지 않은가 (Do not clutter)
- [ ] 광원이 화면에 보이지 않는가
- [ ] 화면비가 맞는가


**영상**

- [ ] (캐릭터) 움직이는 동안 얼굴이 바뀌지 않는가
- [ ] 라벨이 일렁이거나 바뀌지 않는가
- [ ] 제품 위치가 처음부터 끝까지 그대로인가
- [ ] 깜빡임이 없는가
- [ ] 화면에 없던 물체가 들어오지 않는가
- [ ] 끝 프레임을 썼다면 마지막 장면이 그와 맞는가
- [ ] 카메라가 갑자기 튀지 않는가


## 7부 · 예시 (PURPLISH · 화면 버전이 실제로 만든 틀)

Claude가 연결되지 않은 화면 버전이 만든 틀이에요(그래서 고정 문장이 렌즈부터 나와요). `[장면 · 영어로 바꿔 주세요]` 자리만 AI가 영문으로 바꾸고, 나머지 영문은 그대로 둡니다.

**이미지 씬** (클로즈업 · 65mm · 정면)

```text
image 1 is the attached product photo.

A close-up studio product photograph of the attached product. [장면 · 영어로 바꿔 주세요] 향수병이 이끼, 엉킨 뿌리, 흙으로 된 둔덕 위에 서 있다. 둔덕 사이로 작은 제비꽃이 피어 있고, 왼쪽에 블랙커런트 몇 알. 전경의 꽃과 열매는 아웃포커스, 전경은 어지럽지 않게.

Shot on a 65mm lens, f/2.0 aperture. 0-degree front angle. Background is the same studio cyclorama background as in the attached image. Lighting is soft diffused upper softbox lighting, subtle warm amber rim light from rear, thin, bright yellow-orange edge highlight separating product from dark background, matte product surface with low reflectance, faint tonal sheen suggesting depth without shine, grounded diffused contact shadow beneath product, no harsh specular highlights, diffused soft matte finish. No lighting source visible. True-to-life colours; the product keeps its exact original colours. High-quality, low ISO, ultra-clean composition. high-resolution luxury perfume photography. The overall aesthetic is minimalist, clean, and premium.
```

**영상 씬** (시작 프레임 = 위 이미지 · 미세 핸드헬드)

```text
[장면 · 영어로 바꿔 주세요] 부드러운 바람에 풀과 꽃이 계속 흔들린다. 병은 그대로.

The camera performs only very subtle handheld micro-movements, with no zoom. Smooth, realistic motion with elegant pacing and realistic physics; no sudden movements. Premium luxury commercial aesthetic, shallow depth of field, highly detailed. Shot on a 65mm lens, f/2.0 aperture. Keep the product perfectly still and fixed in position. Preserve the exact label text PURPLISH, square glass bottle shape, heavy black cap, lavender liquid colour without any morphing, warping, flickering, stretching or distortion. Negative prompt: morphing, warping, flicker, label distortion, extra objects, added text, camera zoom, fast movement, compression artefacts.
```

---

_이 파일은 Make sense 화면 버전(index.html)에서 자동으로 만들었어요. 화면 버전의 규칙이 바뀌면 다시 만들어야 같은 문장이 유지됩니다._
