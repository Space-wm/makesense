# Make sense · 검증 기록 (VERIFY)

Claude는 세션 사이에 기억이 이어지지 않는다. 이 파일이 그 기억이다.
**코드를 고치기 전에 이 파일을 먼저 읽고, 배포 전에 `node tests/run.js`를 돌린다.**

## 배포 전 체크리스트

1. `node tests/run.js` → 전부 통과해야 배포. 결과는 `tests/last-report.txt`에 남는다.
2. 새 기능을 넣었으면 그 기능의 테스트를 `tests/run.js`에 추가한다.
3. **새 테스트는 반드시 '실패하는 것'을 확인한다.** 버그가 있던 이전 버전에 돌려서 ❌가 나와야 진짜 테스트다.
   처음부터 ✅만 나온 테스트는 아무것도 증명하지 못한다 (아래 #6 참고).
4. 버그를 고쳤으면 아래 '실수 기록'에 한 줄 추가하고, 그 버그를 잡는 테스트 번호를 적는다.

## 아티팩트 플랫폼 규칙 (자주 잊는 것)

| 규칙 | 결과 | 대응 |
|---|---|---|
| 외부 주소 이미지·영상은 화면에 안 뜸 (CSP: img/media는 data:, blob:만) | 깨진 그림 | 커넥터가 준 이미지 데이터 → Blob → assets 업로드. 없으면 '원본 열기' 링크 + Attach 안내 |
| 외부 주소로 fetch 불가 | 다운로드 실패 | 위와 같음 |
| confirm / alert / prompt 차단 | 버튼이 아무 반응 없음 | 페이지 안 `ask()` 대화상자 |
| 페이지가 시작하는 다운로드 차단 | 내보내기 실패 | 복사 버튼, 또는 커넥터(Drive 등)로 저장 |
| 새 버전 배포 시 이전 화면 상태가 복원됨 (hot snapshot) | 초기화가 안 된 것처럼 보임 | 사용자가 직접 고친 저장 안 된 작업(_dirty)만 복원 |

## 실수 기록

| # | 버전 | 증상 | 원인 | 막는 테스트 |
|---|---|---|---|---|
| 1 | v5.0 | '예시로 둘러보기'가 반응 없음 | confirm()이 프레임에서 차단됨 | S1 |
| 2 | v5.4 | 모바일에서 타이틀 영역이 옆으로 밀림 | grid-area를 모바일에도 적용 | P1 (가로 넘침) |
| 3 | v6.0 | 접기만 해도 '저장 안 된 변경' 표시 | 레이아웃 갱신이 dirty를 켬 → QUIET 플래그 | P4 |
| 4 | v6.1 | 초기화했는데 예시 스틸·씬이 남음 | hot restore가 깨끗한 예시 상태까지 복원, '저장 안 된 작업' 선택이 아무것도 비우지 않음 | P3c, P3d |
| 5 | v6.3 | 제품을 비웠는데 가방이 생성됨 | 대상 기본값 '제품' + "the attached product" 문구가 그대로 들어감 | P5 |
| 6 | v6.5 | Higgsfield 결과 이미지가 깨짐 | 외부 URL을 img src로 사용 (CSP 차단). 당시 테스트는 다운로드 차단만 흉내 내고 '표시' 차단은 확인하지 않아 통과했음 | P10, S2 |
| 7 | v6.7 | (예방) 렌즈·조리개·화면비·움직임 조합 충돌 | 규칙 검사 없음 → 프롬프트 린트 추가 | P7, P9 |
| 8 | v6.9 | 새 Attach 테이크가 이전 테이크의 '통과'를 물려받음 | 씬의 검수 값을 새 테이크에서 비우지 않음 (A2가 처음 실행에서 잡음) | A2 |
| 9 | v7.0 | 편집 길이 '00:04:13'이 4분처럼 읽힘 (실제 4초 13프레임) | 분:초:프레임 표기를 설명 없이 씀 → 초 단위로 바꿈 (스크린샷 검수에서 발견) | 화면 확인 |
| 10 | v7.1 | 레퍼런스 읽기 제안의 체크박스가 화면 전체 폭을 차지해 글자가 세로로 찌그러짐 | 전역 label{display:grid} + input 폭 100%가 새 목록에도 적용됨. 기능 테스트는 통과했지만 화면이 깨짐 (스크린샷 검수에서 발견) | R2 (체크박스·입력칸 폭 검사, 깨진 CSS에서 실패 확인) |
| 11 | v7.2 | 제품을 등록하지 않았는데도 '마지막 컷에 제품이 없어요' 경고가 뜸 | 경고 조건에 '제품 정보가 있을 때만'을 빠뜨림 | D3 (제품 없으면 경고 없음, 조건을 되돌리면 실패 확인) |
| 12 | v7.3 | 영상 링크를 바꾸면 '노드가 이미 없음' 오류로 멈춤 | 입력칸이 포커스를 가진 채 칸 전체를 다시 그려, blur에서 change가 한 번 더 불려 그리기가 겹침 | V1 (수정 전 실패 확인) |
| 13 | v7.3 | 링크를 넣고 바로 '영상 파일 넣기'를 누르면 고른 파일이 사라짐 | 링크 change 뒤 칸을 다시 그려, 열려 있던 파일 입력이 화면에서 떨어져 나가 이벤트가 섹션까지 안 올라감 | V4 (수정 전 실패 확인). 입력마다 직접 onchange를 붙여 해결 |
| 14 | v7.4 | 처음 안내와 '다음 할 일'이 ① 장르부터 시키는데 실제 흐름은 ⓪ 레퍼런스(제품 사진)부터 | v7.1에서 흐름을 바꾸고 안내 문구를 안 고침 | N1 (수정 전 실패 확인) |
| 15 | v7.4 | 보드 소단계 ①②③④와 큰 단계 ①~⑥ 번호가 겹쳐 '③으로'가 어느 것인지 헷갈림 | 같은 기호를 두 수준에 씀 | N1 (소단계는 가나다라) |
| 16 | v7.5 | 조용한 테마에서 입력칸 `outline:none` → 키보드로 이동하면 어디 있는지 안 보임 | 테마 덮어쓸 때 접근성 규칙을 다시 안 봄 | U1 |
| 17 | v7.5 | 회색 글자 #8a8a8a 대비 3.45:1, 글자 10.4~11.5px 28곳, 폰 버튼 28px | 미니멀 레퍼런스를 따라가며 크기·대비 기준을 안 잼 | U1 |
| 18 | v7.5 | (점검 도구 실수) oklab 배경을 검정으로 읽어 대비 1.00 오탐 3건 | 색 파서가 rgb만 처리 | 원인 확인 후 제외, 기록만 |
| 19 | v8.0 | 한글 제목이 단어 중간에서 줄바꿈('처음부/터') | 영문 레퍼런스를 따라 줄바꿈 규칙을 안 넣음 | word-break:keep-all, 스크린샷 확인 |
| 20 | v8.0 | '도구 열기'가 도구 위 154px에서 멈춤 | 기존 scroll-padding 86px에 새 scroll-margin 68px이 더해짐 | W1 (수정 전 실패 확인) |
| 21 | v8.0 | 도구 카드 큰 숫자 '6'이 작게 나옴 | `.ws-dcard p`가 `.ws-big`보다 우선 | 스크린샷 확인 |
| 22 | v8.1 | 앵글 카드 SVG 글자가 깨져 보임 | `.cic svg`의 stroke가 `<text>`에도 적용됨 → 카드 안 글자 제거, 범례 한 줄로 이동 | 스크린샷 확인 |
| 23 | v8.1 | 탑뷰·버즈아이·후면 카메라가 그림 위쪽에서 잘림 | 카메라 반지름이 패널 높이보다 큼 → 위치 범위 제한 | 확대 스크린샷 확인 |
| 24 | v8.1 | 새 그리드 규칙이 폰 2열 규칙을 덮어 1열로 커짐 | 나중에 붙인 규칙이 미디어쿼리보다 뒤 → 폰 규칙 다시 추가 | 390px 스크린샷 |
| 25 | v8.2 | 셔터 4열 규칙이 폰 화면까지 덮어 카드가 한 줄에 1개씩만 보임 | 새 규칙을 `min-width:900px` 안으로 | 390px 스크린샷 |
| 26 | v8.2 | 360° 셔터 아이콘이 빈 원 | 359.9° 호의 시작·끝점이 같아 안 그려짐 → 꽉 찬 원으로 | 스크린샷 |

## 프롬프트 린트 규칙 (index.html `lint()`)

- 참조 이미지가 모델 한도를 넘어 일부가 빠짐
- 렌즈 고유 조리개(예: Laowa Probe f/14) ↔ 선택한 조리개 충돌
- 아나모픽 렌즈 + 16:9가 아닌 화면비
- 후면·측면·3/4 앵글인데 캐릭터 시트에 그 방향이 없음
- 제품 없는 씬인데 영문에 'product'가 남음
- (영상) 빠른 움직임·줌 ↔ 고정값 '움직임 질감'의 "no sudden movements" 충돌
- (영상) 카메라 패키지와 다른 카메라·렌즈 계열 (룩 이탈)

## 테스트 목록 (tests/run.js)

S1–S3 정적 검사 · P1 부팅/가로 넘침 · P2 기본값 · P3/P3b/P3c/P3d 초기화 · P4 dirty · P5 제품 없음 · P6 레퍼런스 ·
P7 렌즈 린트 · P8 카메라 패키지 · P9 영상 룩/움직임 · P10 Higgsfield(가짜 커넥터) · P11 스튜디오 탭 ·
A1 테이크 생성·Attach 연결 · A2 테이크 채택(스틸·검수 복원) · A3 아카이브 트리·상세·Markdown·삭제 · A4 초기화 시 테이크 비움 ·
R1 레퍼런스 보드 5칸·데이터 공유·초기화 · R2 레퍼런스 읽기(사진 순서·충돌·선택 적용·레이아웃) · R3 기준컷 따르기(룩/구도/끔) · R4 zip 저장(파이썬 zipfile로 검증) ·
D3 컷 리듬(첫 컷·영상 길이·CTA·막대 수) · D4 점프컷 경고와 해소 · E1 크레딧 예상(생성 호출 0, 견적만) ·
V1 영상 레퍼런스(인스타 안내·컷·단계·고정값·씬 만들기) · V2 편집 스타일(컷·BPM·가이드·리듬 맞추기·내보내기·초기화) · V3 영상 아님·Claude 없음 · V4 링크 직후 파일 · L1 이미지 크게 보기 · N1 처음 화면 안내·다음 할 일 · U1 접근성(대비·12px·포커스·폰 44px) · W1 웹사이트 층(이야기 카드 제거·섹션 순서·도구 열기·스크롤 등장·움직임 줄이기·스크립트 꺼도 보임·폰 가로 넘침) ·
X1 편집 계획(프레임 환산·빈 자리) + **실제 OpenTimelineIO 파서로 XML/OTIO 읽어서 비교** (tests/otio_check.py) · X2 fps 변경·저장소 없을 때 안내

OTIO 검증 준비: `pip install opentimelineio otio-fcp-adapter`. 없으면 X1이 파서 검증만 건너뛰었다고 알림.
변이 확인(v7.0): XML 첫 클립 시작을 3프레임 밀거나 OTIO에서 클립 하나를 빼면 otio_check가 실패함을 확인.

변이 확인(v6.9): A1–A4는 v6.8에서 모두 실패, 현재 21/21 통과.

## 아카이브 구조 (v6.9)

프로젝트 › 씬 › 테이크. 테이크 = Higgsfield 생성 1회 또는 Attach 1회. 그때의 영문·모델·샷/렌즈/카메라/조리개/앵글(움직임)·고정값·화면비를 함께 보관.
Higgsfield 이미지 뒤에 바로 Attach하면 새 테이크가 아니라 그 테이크에 사진이 붙음. 이 브라우저에만 있는 사진(로컬)은 저장되지 않음.

## 편집 계획 내보내기 (v7.0)

- 채택 테이크 → 파일 이름 `ms_씬번호_take번호.확장자`. 이 이름으로 원본을 한 폴더에 저장하면 프리미어 '미디어 연결'이 한 번에 됨.
- Premiere XML = FCP7 xmeml v4 (프리미어 '가져오기'). 미디어 없는 씬은 빈 자리. 시퀀스 마커 = 씬 번호 + 한글 장면.
- OTIO = Timeline.1 / Clip.2 / Gap.1. 원본 링크가 있으면 target_url = 링크.
- Claude로 보내기 = 계정 저장소 `data/users/<id>/editplan` 문서. Claude가 db로 읽고 pr_import_media(urls) → pr_assemble_edit로 조립.

## 레퍼런스 우선 흐름 (v7.1)

- ⓪ 레퍼런스 보드: 제품(필수) · 무드 2 · 공간(=① 배경 레퍼런스) · 빛(=① 조명 레퍼런스). 무드는 Claude 읽기 전용, 생성 참조에 안 들어감.
- 레퍼런스 읽기: sample(images)로 사진을 순서대로 보내고 고정값 6개 문장 + 충돌 목록을 받음. 사람이 고르고 고쳐서 적용.
- 기준컷 = 첫 이미지 씬. 검수 '통과' + 스틸이 있으면 확정. 다른 이미지 씬은 따르기(룩/룩+구도/끔).
- 파일 저장: downloads는 xml·otio 확장자를 허용하지 않아 zip(무압축, 직접 생성)으로 묶음.
- 교훈: 기능 테스트가 통과해도 새 UI는 반드시 스크린샷으로 볼 것. 전역 CSS(label, input)가 새 요소에 그대로 먹는다.

## 컷 리듬 점검 · 크레딧 예상 (v7.2)

- ⑥ 편집 맨 위 '컷 리듬 점검': 막대 길이 = 사용 길이, 높이 = 샷 크기(가까울수록 낮음), 보라 = 스틸, 주황 = 영상.
- 경고 규칙: 첫 컷 1.5초 초과(훅) · 같은 샷+앵글 연속(점프컷) · 같은 샷 크기 3컷 연속 · 4컷 이상 모두 같은 길이 · 영상 사용 길이 > 생성 길이 · 마지막 컷에 제품 없음(제품 등록 시만) · 한 컷이 전체의 50% 초과. 바이블 프리셋은 길이 관련 규칙 제외.
- ④ 씬 '크레딧 예상'(Higgsfield 켜짐일 때만): 아직 안 만든 씬을 모델·길이·화면비별로 estimate_*_cost에 물어 합계. 생성은 하지 않음. 같은 조합은 캐시.
- 견적 응답 형식(직접 호출로 확인): `{cost:{credits, credits_exact}, quote_ref}` — nano_banana_pro 9:16 = 2, kling3_0 5초 9:16 = 8.75.
- 삭제: 스토리보드(PPT)와 콘셉트→씬 초안은 사용자 요청으로 코드·CSS·테스트까지 모두 제거 (이미 레퍼런스 보드가 있음).

## 영상 레퍼런스 (v7.3)

- 인스타그램·틱톡 링크는 페이지가 열 수 없음(CSP + 플랫폼 차단). Higgsfield 영상 분석도 유튜브 링크나 업로드 파일만 받음. 그래서 링크는 기록용, 분석은 저장한 영상 파일로.
- 컷 찾기: 영상 파일을 브라우저에서 1/8초 간격으로 16x16 축소 비교 → 큰 변화 지점을 이분 탐색으로 약 1/100초까지 좁힘. 컷마다 가운데 프레임 1장(최대 12장)을 Claude(sample, images)에 보냄.
- 음악: OfflineAudioContext로 소리를 풀어 에너지 증가(온셋) → 자기상관으로 BPM → 온셋에 맞춰 회귀로 보정. '컷의 몇 %가 비트 위'(±0.09초).
- ⓪ ② 영상 레퍼런스: 장면 요약 · 지금 디벨롭할 수 있는 단계(Claude 판단 + 제품 사진/Higgsfield 상태 직접 점검) · 고정값 제안(③으로) · 컷 구성으로 씬 만들기(고른 컷, 빈 프로젝트면 바꾸고 아니면 추가/바꾸기 선택) · 편집 레퍼런스로도 쓰기.
- ⑥ 편집 스타일 레퍼런스: 컷·평균·첫 컷·BPM · 스타일 카드(요약·속도감·전환·자막·색·속도 변화·모션·프리미어 순서) · 레퍼런스 리듬에 맞추기(반 박자 단위, 영상 씬은 생성 길이 이하) · 리듬 점검에 레퍼런스 막대와 평균 컷 비교 경고 · 편집 계획에 style, zip에 편집가이드.txt.
- 실제 뷰어(보안 정책 적용)에서 영상 파일 열기·컷 4개·120 BPM 확인. 시험 영상: tests/media/ref.webm (컷 1.0/1.5/3.0초, 0.5초 간격 클릭음).

## 쓰기 쉬움 점검 (v7.4)

- 이미지 크게 보기: 씬 스틸·보드 카드·레퍼런스·영상 컷·아카이브 등 모든 이미지를 누르면 크게 열림. ←→ 같은 단계 안 이미지 넘기기, Esc·배경·✕로 닫기. 테이크 버튼(고르기 기능) 안 이미지는 제외.
- 레퍼런스 사진: 처음엔 제품 칸만. '+ 공간 · + 빛 · + 무드' 버튼(설명 포함)으로 한 칸씩 열고 바로 파일 선택. 빈 칸은 닫기. 무드 2는 무드 1을 연 뒤에만.
- 문구: Attach → 사진 넣기 / 직접 올림. ② 제품의 파일 선택도 같은 버튼 모양 + "⓪ 제품 칸과 같은 사진" 안내.
- 디자인(참고: poncedeleon.studio): 흰 바탕, 상자 대신 가는 선, 제목 400 굵기·좁은 자간, 회색 설명 문단, STEP 0 라벨 + ↳ 설명, 각진 버튼. 다크 모드도 같은 변수로 동작 확인.

## 참고 스킬 (기준: GitHub ⭐50,000 이상, 2026-12-12 GitHub API로 확인)

| 저장소 | ⭐ | 라이선스 | 용도 | 상태 |
|---|---|---|---|---|
| mattpocock/skills | 345,047 | MIT | 버그 진단·TDD·프로토타입·코드 구조 | 이 세션에 설치됨 |
| anthropics/skills | 207,106 | (표기 없음) | 문서·PPT·PDF·엑셀, 아티팩트 화면 점검 | 이 세션에 설치됨(일부 내부판) |
| obra/superpowers | 336,446 | MIT | 계획→테스트→검토 개발 방법론 | **설치됨** 14개 (2026-12-12, 522986d) · `using-superpowers`는 뺌: 모든 응답 전에 스킬 호출을 강제해 느려지고 비용이 늘어남 |
| nextlevelbuilder/ui-ux-pro-max-skill | 162,609 | MIT | UI/UX 디자인 규칙 | **설치됨** (2026-12-12, 커밋 95b29e8 · 코드 검토: 표준 라이브러리만, 네트워크 호출 없음 · ~/.claude/skills + 프로젝트 .claude/skills) |
| Nutlope/hallmark | 69,521 | MIT | AI 티 나는 디자인 피하기 | **설치됨** (04977e1) · sloplint로 v8.0 점검 |
| coreyhaines31/marketingskills | 65,815 | MIT | 마케팅 카피·전환·SEO | **설치됨** 54개 (64d38bd) · 네트워크 쓰는 것은 사용자가 준 URL을 읽는 분석 도구 2개뿐 |
| OpenMontageInc/OpenMontage | 87,055 | AGPL-3.0 | 에이전트 영상 제작 파이프라인 | 참고만 (AGPL: 앱에 코드 넣으면 공개 의무) |
| anthropics/knowledge-work-plugins | 37,906 | - | data 플러그인 출처로 추정 | 기준 미달 |

설치 전 규칙: 별 수만 믿지 말고 SKILL.md와 스크립트를 먼저 읽는다(최근 생성인데 별이 급증한 저장소 주의).

## ui-ux-pro-max 점검 (v7.5, 2026-12-12)
- 규칙: quick-reference §1 접근성 · §2 터치 · §5 레이아웃 · §6 글자/색 · §8 입력
- 통과(원래부터): viewport·줌 허용, 가로 스크롤 0, 이미지 alt, 입력칸 label, 버튼 이름, 제목 순서, prefers-reduced-motion
- 고침: 회색 #8a8a8a→#5f5f5f(6.4:1) · 12px 미만 → 12px 이상 · 입력칸 포커스 2px 테두리 · 링크 버튼 23→28px · 터치 화면(pointer:coarse)에서 버튼·선택·요약 44px · touch-action:manipulation
- 남김: 버튼 안 미리보기의 컬러/흑백 토글 40px(이미지 위 작은 오버레이), 차트 SVG 글자 11px, 체크박스 자체 13px(라벨 전체가 눌림)

## 작업 기준 (2026-12-12 결정)
- **앞으로 고치는 것은 아티팩트 버전 하나뿐**: claude.ai/artifact/CuANKsQbmWEEkQCctjyk64 (slug 605cf96e-1fce-4963-bfa1-081ad5ed31b1), 소스 index.html (v7.5에서 이어감)
- 웹사이트 버전 v8.0: 사용자 요청으로 원래 주소(slug 9b0226b9…) 아티팩트를 삭제함(그 저장소의 TEST_01 프로젝트도 함께 삭제, 사용자 확인). 소스만 website-v80/index.html에 보관

## 웹사이트 층 (v8.0, 2026-12-12 · 보관, 더 고치지 않음)
- 참고: poncedeleon.studio/brand-os 의 구성과 분위기만 따름. 그 사이트의 글·로고·이미지·이름은 쓰지 않음
- 순서: 히어로(흑백 첫 편집본 배경 영상) → 작동 방식 3단 → 문장 + 19·39·15 → 첫 결과물 PURPLISH(컬러/흑백, 스틸 흐름) → 구성 7단계 → 전달물 표 → FAQ → 시작 → 도구
- 뺀 것: 'Make sense 이야기' 01~06 카드(요청). 후기·가격 섹션은 실제 자료가 없어 만들지 않음(지어낸 후기·숫자 금지)
- 스크롤: 등장(한 번), 진행 막대, 히어로 영상 패럴랙스, 문장 단어 밝히기, 스틸 가로 흐름. transform·opacity만. 움직임 줄이기면 모두 정지, 스크립트 꺼도 내용 보임
- 글은 임시: 사용자가 나중에 고침. 숫자는 도구에서 실제로 센 값(장르 19, 배경 39, 조명 15, 7단계)과 PURPLISH 실제 기록만
- 전달물 표의 파일 이름은 예시 이름

## 아티팩트 버전 변경 (v7.6–v8.1, 2026-12-12)
- v7.6 이야기 섹션 01–06 카드 삭제 · v7.7 제목 "Make sense · Prompt-making for your ideas", 인용구 교체 · v7.8 설명 문단 교체, 한국어 줄바꿈(keep-all)
- v7.9 첫 편집본: 영상 확대·스틸 3×2 하단 정렬(`contain:size`), 컬러/흑백 글래스 토글 가운데, 라벨 "Cinematic prompt agent"
- v8.1 카메라 스튜디오: 앵글 카드 = 왼쪽 카메라 위치(옆/위에서 본 모습, 노란 카메라) + 오른쪽 찍히는 화면(제품 상자 3D 투영, 파란 면=정면, 바닥선·기울기 반영) + 한 줄 설명. 대화상자·메뉴·카드·버튼 전부 글래스(오목 트레이 + 선택은 흰 유리), 첫 편집본 글래스 투명도 상향. 테스트 A1(앵글 카드) 추가, 예전 아이콘으로 되돌리면 실패 확인.
- v8.2 셔터: 이미지 씬 Setup에 SHUTTER 열(Auto·1/8000·1/1000·1/60·1/8·장노출), 영상 씬 Movement에 셔터 앵글(Auto·180°·90°·45°·360°). 모델에 셔터 값 칸이 없어 영문 문장으로만 반영(이미지는 조리개 문장 뒤, 영상은 움직임 문장 뒤). 시작 프레임의 셔터는 영상으로 이어받지 않음. 카메라 패키지에는 없음. 테스트 SH1 추가(영문에서 셔터 문장을 빼면 실패 확인). 실제 생성 효과(특히 45°)는 미검증.
- v8.3 이야기 설명 문단을 1안으로 교체("규칙으로 프롬프트를 설계하는 … 말이 되는 한 컷으로 바꿔 줍니다"). 글 영역 뒤에 first/s7.jpg를 흐리게(blur 9px) 깔고, 위→아래로 옅어지는 덮개로 글자 대비 유지. 투명도 줄이기 설정에선 사진 숨김. 카메라 스튜디오 아이콘 한 단계 축소(목록 40→32px, 움직임 76→60px, 앵글 그림 최대 200→164px).
- v8.4 단계: 각 단계를 그룹색 그라데이션 칸으로 분리, 접기 버튼을 글래스 원형 +/−(라벨 펼치기/접기)로, 단계 머리 칸을 눌러도 펼치기·접기(입력칸·버튼 클릭은 제외). 테스트 F1 추가(머리 클릭 토글을 되돌리면 실패 확인). 이야기 영역 배경 사진을 영역 전체로 확장. '크레딧 예상' → '예상 크레딧', 금색 버튼·금색 결과 문구. v8.5 +/− 버튼 38→30px(폰은 보이는 원 30px, 누르는 영역 44px 유지). v8.6 +/− 22px(STEP 글자 크기), 첫 결과물 캡션을 영상 왼쪽 끝부터 한 줄로(900~1280px는 12.5px), 테스트 C1.

## GPT·Gemini 공용 규칙 파일 (Make_sense_GPT.md, 2026-12-12)
- `node tools/build_md.js`로 index.html에서 규칙표와 예시 틀을 뽑아 `Make_sense_GPT.md`를 만든다. 영문 문장은 손으로 옮기지 않는다. 규칙을 바꾸면 다시 실행.
- 구성: 1부 에이전트 지침(약 1,000자, 커스텀 GPT 지침 칸용) · 2부 조립 규칙 · 3부 고정 문장 · 4부 선택표 · 5부 모델 메모 · 6부 검수 · 7부 PURPLISH 예시.
- 확인: 선택표·고정 문장의 영문이 코드와 글자 하나 다르지 않음(누락 0). 실제 GPT·Gemini에서 같은 결과가 나오는지는 미검증.

## 아직 검증하지 못하는 것


- 실제 인스타 릴스(H.264 mp4) 파일로 컷·BPM 정확도 (시험은 합성 webm). 디졸브·빠른 플래시 전환은 컷으로 못 잡거나 더 잡을 수 있음.
- 실제 Claude가 영상 프레임을 읽은 결과 품질 (테스트는 가짜 응답).


- 페이지 안에서 실제 커넥터로 부른 크레딧 예상 (테스트는 가짜 커넥터, 응답 형식은 직접 호출로만 확인).


- 실제 Claude가 레퍼런스를 읽은 결과 품질 (테스트는 가짜 응답).

- 실제 프리미어에서의 XML 가져오기·Bridge 조립 (이번 작업 시점에 프리미어 미연결). 첫 연결 때 pr_get_active_sequence로 길이·순서를 확인하고 결과를 여기 기록할 것.

- 실제 Higgsfield 응답 형식 (가짜 커넥터로만 테스트). 실제 응답은 씬의 '응답 보기 (테스트용)'로 확인.
- 생성 결과물의 품질·일관성 (CLIP 유사도 등은 모델 파일 다운로드 허용이 필요).
- Claude로 영문을 다시 쓸 때의 결과 (테스트는 Claude 없는 틀 생성 경로만 확인).

## v9.0 웹 버전 (GitHub Pages · 각자 AI 키)
- 같은 index.html이 두 곳에서 동작: window.claude가 있으면 아티팩트(기존 그대로), 없으면 웹(AI 연결 상자).
- 웹: OpenAI·Anthropic·Gemini·OpenRouter를 브라우저에서 직접 호출. 키는 localStorage('키 기억' 켤 때만) 또는 sessionStorage. 서버 없음.
- 키 없음 = 복사 모드: 'GPT용 복사' = 요청문(한글만 영어로, 고정 문장 그대로) + 모든 씬 틀.
- tools/build_web.py → site/ (CSP: connect-src를 AI 4곳으로 제한) → Space-wm/makesense main에 push.
- 실수 #27: 스크립트 전체가 { } 블록 안이라 const는 page.evaluate에서 안 보임 → 테스트용 함수 선언(gptText, lockedOf)으로 노출.
- 실수 #28: 웹 모드에서 기존 X2(Claude로 보내기)가 숨겨진 버튼을 눌러 실패 → X2는 아티팩트 환경(art:true)으로 실행.
- 검사: 42/42 · 돌연변이(코드펜스 제거 삭제) → W1 실패 0/1, 복구 후 1/1 · 실제 http 서버+CSP에서 영상 로드·가짜 OpenAI 연결 OK, CSP 위반 0.
- 미검증: 실제 키로 4개 회사 호출(CORS 포함), GitHub Pages 실제 주소.

## v9.1 웹 보안 보강 · 원본 백업
- 글꼴 자체 내장(web_assets/fonts, OFL) → 방문자 요청이 Google로 가지 않음. 실제 주소에서 외부 요청 0건 확인.
- CSP: script-src = 인라인 스크립트 sha256만(빌드 때 자동 계산) · img/media = self·blob·data만 · font = self.
- 검증: 주입한 스크립트 실행 안 됨(pwn=0), 외부 이미지·fetch 차단(위반 4건 기록), 정상 기능(예시·스틸 올리기·가짜 OpenAI 생성) 그대로.
- 원본은 dev 브랜치(GitHub Pages가 내보내지 않음). 같은 폴더(dev/)로 두면 CSP 없는 사본이 같은 주소에서 열려 키 저장소를 공유하므로 브랜치로 분리.
- 아티팩트도 같은 index.html로 발행: 1797073660-818a (아티팩트에서는 WEB=false라 기존 동작 그대로).

## v9.2 GPT 키가 "작동 안 함" 문제
- 원인: OpenAI chat/completions는 오류 응답(틀린 키·크레딧 없음·모델 권한 없음)에 CORS 헤더를 안 붙임 → 브라우저는 '네트워크 실패'로만 봄 → 사이트가 "AI 서버에 연결하지 못했어요"라고 잘못 안내. (프리플라이트·/v1/models는 CORS 헤더 있음 — 실제 서버로 확인)
- 수정: 네트워크 실패 시 /v1/models/{모델}로 다시 물어 401→키 오류, 404→모델 없음, 200→키는 맞음·결제(크레딧) 확인 안내. 키에 한글·공백 섞임 검사 추가.
- 실수 #29: Playwright route.fulfill 응답은 CORS 검사를 거치지 않아 가짜 테스트가 실제 브라우저 동작을 못 보여 줌 → 오류는 abort('failed')로 흉내 + 실제 OpenAI에 가짜 키로 확인.
- 검사: 42/42 · 돌연변이(진단 제거) W1 0/1 → 복구 1/1 · 실제 OpenAI(가짜 키): "API 키가 맞지 않거나…" 표시.

## v9.3 크레딧 없음 안내 · 초록 불
- 받는 사람 화면: "요청이 많거나 사용 한도…" + 초록 불. 원인: OpenAI 429 insufficient_quota(API 잔액 없음)를 일반 '요청 많음'으로 안내, 초록 불은 '키 입력됨'일 뿐이었음.
- 수정: 오류 본문의 code/type/message로 크레딧 없음(no_credit) 구분 → 회사별 결제 위치 안내. 불: 키 입력=주황, 실제 호출 성공=초록, 키·크레딧·모델 오류=다시 주황.
- 검사: 42/42 · 돌연변이(no_credit 구분 제거) W1 0/1 → 복구 후 통과.
- 실사용 확인: 받는 사람이 OpenAI 키 + 크레딧 충전 후 연결 성공(사용자 보고, 2026-12-12). 진짜 키 경로 첫 확인.

## v9.4 글자 리듬
- 행간 1.6(제목 1.3), keep-all 줄바꿈, STEP 라벨 13px·600·자간 .08em·제목 기준선 맞춤. 42/42. 전후 v94_before/after.png.

## v9.5 내 컴퓨터 저장
- 크롬·엣지: 폴더를 고르면 프로젝트이름/makesense.json + images/ 저장, "폴더에서 열기"로 사진까지 복원. 그 외·아티팩트: .zip 저장/열기(무압축, 자체 파서).
- 테스트 LF(가짜 폴더 핸들 + 실제 zip 다운로드·업로드) · 돌연변이(사진 복원 제거) 0/1 → 복구 · 43/43.
- 미검증: 헤드리스 크롬은 한글 파일명을 download로 바꿈(환경 문제로 추정, 실제 브라우저 확인 필요).

## Higgsfield 웹 연동 조사 (2026-12-12)
- 공개 API: api.higgsfield.ai, Authorization: Key KEY_ID:SECRET, 비동기(request_id→status_url), 업로드는 /files/generate-upload-url 사전서명 PUT. 문서: "브라우저에서 직접 호출 금지, 서버 측 키".
- CORS 실측: console.higgsfield.ai만 허용, space-wm.github.io·higgsfield.ai·localhost는 400 "Disallowed CORS origin" → 웹사이트 직접 연동 불가.
- 공식 CLI(@higgsfield/cli)는 계정 OAuth(clerk)로 fnf-api-gw 사용 — 사이트가 흉내 내면 안 됨.
- 대안: 아티팩트+Higgsfield 커넥터(이미 동작), CLI 명령 복사(제안), 중계 서버(비추천).

## v9.6 Higgsfield CLI 복사
- ⑥ "Higgsfield CLI 복사": 설치·로그인 안내 + 씬마다 higgsfield generate create <모델> --prompt ... --aspect_ratio --duration --wait. 이미지 넣는 자리는 주석으로 안내. 모델 이름 매핑(nano_banana_pro→nano_banana_2, soul_2→text2image_soul_v2), 나머지는 같은 이름(CLI 1.2.2 MODELS.md 기준).
- 테스트 CLI: sh -n 문법 + 가짜 higgsfield 함수로 실제 셸이 받은 인자 = 영문 프롬프트 그대로(작은따옴표·$·백틱·역슬래시 포함). 돌연변이(따옴표 이스케이프 제거) 0/1 → 복구 · 44/44.
- 미검증: 실제 CLI 실행(계정 필요), 최신 CLI의 모델 이름.

## dev README (English, contributor guide)
- `dev:README.md` rewritten in English: branch roles, one-file/two-places, layout, requirements, 8-step release flow, test groups, security rules.
- Self-check against the code: the draft said `node tests/run.js W1 CLI` runs chosen tests. `run.js` reads no arguments, so that line was removed (mistake #30: describe only what the code does — check by grep before documenting).

## v9.7 lead text
- Subtitle under "Make sense" rewritten as one sentence + 3 points (Korean scene → model-ready English; fixed sentences in every scene; auto-repair). Size 19–26px display → 13px body.
- 44/44 tests pass (U1 accessibility: contrast, no text under 12px). Screenshots lead_before.png / lead_after.png.

## v9.8 tooltip + lead wording
- "근거 보기" ? tooltip (hover/keyboard focus/tap; role=tooltip, aria-describedby). Lead: "모든 씬이 일관성 있게 이어지는 영문 프롬프트".
- Found while checking: at 390px the brand row broke "제안서"/"근거 보기" mid-word. Fixed (nowrap, title on its own line). Tooltip measured inside screen: desktop 352–612/1280, phone 16–374/390.
- Circled numbers (⓪①…⑥) in visible text rendered from a fallback font (thin, mis-sized, odd spacing). Replaced with "N단계" in all 19 visible places (meta search text left). Test R1 pattern updated. Mistake #31: check glyph coverage of the self-hosted font subset before using symbol characters.

## v9.9 copy-editing pass (skill: copy-editing, mode B — keep the author's voice)
- Extracted all visible text (every step unfolded, details open): 520 lines.
- Voice: UI help mixed "~합니다" and "~해요" (often in adjacent lines). Unified to 해요체 in ~55 places; brand manifesto ("Make sense는 … 에이전트입니다") kept as a statement.
- Grammar: "9:16는" → particle now follows the last digit (2·4·5·9 → 는, else 은). "기준컷" → "기준 컷" (9 places).
- Clarity: "한글을 남긴 틀" → "한글 장면이 남은 초안"; light-diagram note made concrete; mood-photo note no longer repeats the card above.
- Removed English "(Do not clutter)" from the Korean checklist.
- 44/44 pass after each step.
- § (section sign) → "N-N항" in all 10 places (tooltip, 근거 tags, EDIT BIBLE preset list), one common form. 44/44 pass.

## v10.0 audit fixes (high + medium)
Measured first (desktop 1280, phone 390, dark; example loaded): 0 console errors, load 0.2 s.
- Quick guide numbered 1–4 while pointing at steps 0/4/6 → step tags "0단계/4단계/6단계", list numbers removed.
- AI status line repeated the copy-mode box → status only ("AI 키 없음 · 복사 모드로 쓰는 중").
- Artifact title "Make sense (도구 v7.5)" → "Make sense". claude:search meta rewritten for current features (was v4 + circled numbers).
- Phone: scene buttons wrapped one to a second line → deliberate 2×2 grid, label "펼치기·접기". ⋯ menu overflowed 5 px (right 395/390) → now 26–246 px.
- Lens diagram SVG text 11 → 12 px. Example now has a product photo (first/s1.jpg) so step 0 is not "사진 없음". aria-label on 5 use-length inputs and the pitch concept field.
- 44/44 pass.

## v10.1 CSS cleanup (no visual change)
- tools/prune_css.js (postcss): removes a declaration only when a LATER rule with the same selector, in the same @media/@supports context, sets the same property (and is !important if the earlier one was). Such a declaration can never apply. Custom properties, same-rule duplicates and fallbacks (color-mix, light-dark, oklab, dvh, -webkit-, :has) are left alone.
- Result: 156 dead declarations + 22 empty rules removed; CSS 71.4 KB → 68.0 KB; file 342 KB → 337 KB.
- Proof: computed style of every element (+ ::before/::after/::marker/::placeholder), sorted, before vs after in 21 states (1280/820/390 × light/dark × touch on phone × start/example/all open): 39,888 elements, 0 real differences. The 15 flagged once (⋯ 더보기 width 77.75 vs 71.5 px) were web-font load timing; re-run 4× gave 77.75 both. Pixel diff of the first screen: identical. 44/44 tests pass.
- !important stays 31: those are the overrides that win; removing them needs a manual reorder (not done, would risk visual change).
