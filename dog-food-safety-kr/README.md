# 강아지 음식 안전 1초 검색기 (한국어판) — 배포 메모

한국 식탁 178종(안전 47 · 주의 86 · 위험 45)을 이름·초성으로 검색하는 정적 웹앱입니다.
외부 라이브러리·외부 글꼴·네트워크 요청 없이 4개 파일만으로 동작합니다.

## 파일

| 파일 | 설명 |
|---|---|
| `index.html` | 화면 구조 · 면책 배너/푸터 · 애드센스 자리 주석 · 제휴 placeholder |
| `style.css` | 크림/그린 톤 디자인, 390px 모바일 우선 + PC 3열 반응형 |
| `data.js` | 음식 178종 데이터 + 체중별 계산기 기준 열량(USDA 참고치) + 면책 문구 |
| `app.js` | 초성 검색, 위험도 필터, 상세 모달, 제휴 노출 분리, 체중별 간식량 계산기 |

## GitHub Pages 배포 (만수르피클 측)

1. 이 폴더의 `index.html`, `style.css`, `app.js`, `data.js` 4개 파일을 새 저장소(예: `dog-food-safety-kr`) 루트에 올립니다.
2. 저장소 `Settings → Pages → Build and deployment → Deploy from a branch`에서 `main / (root)`를 선택합니다.
3. 배포 URL이 나오면 아래 슬롯과 콘텐츠팩의 `[WEB_URL]`을 치환합니다.

## 배포 시 치환할 슬롯

### 1) 쿠팡 파트너스 링크 3종 — `index.html` 하단 `#partnerConfig`

```html
<div id="partnerConfig" hidden
     data-snack="[COUPANG_LINK_DOG_SNACK]"
     data-supplement="[COUPANG_LINK_DOG_SUPPLEMENT]"
     data-food="[COUPANG_LINK_DOG_FOOD]"></div>
```

- `data-snack`: 무염 강아지 간식
- `data-supplement`: 반려견 영양제
- `data-food`: 반려견 사료

`[` 대괄호로 시작하는 값(또는 `https://`로 시작하지 않는 값)은 **미치환**으로 판단되어 해당 슬롯을 렌더링하지 않습니다. 유효한 링크가 하나도 없으면 제휴 영역(`#commerceSection`)과 공정위 문구(`.affiliate-note`)까지 통째로 숨겨집니다. `https://` 로 시작하는 실제 링크가 생기면 그 슬롯만 새 창(`rel="sponsored nofollow"`) 링크 카드로 표시됩니다. 임의의 쿠팡 URL을 만들지 않습니다.

### 2) 애드센스 자리 3곳 — `index.html` 안 주석

- `<!-- ADSENSE_SLOT_TOP -->` — 상단 면책 배너 아래
- `<!-- ADSENSE_SLOT_MID -->` — 검색 결과·응급 패널 아래, 제휴 영역 위
- `<!-- ADSENSE_SLOT_BOTTOM -->` — 푸터 위

### 3) 콘텐츠팩 URL — `deliverables/36-dog-food-safety-kr-content-pack.md`

- `[WEB_URL]` → 배포된 검색기 주소

## 광고·제휴 분리 동작

- **위험(절대 금지)** 필터, 위험 음식만 나오는 검색(예: `포도`, `초콜릿`), 위험 음식 상세 모달에서는 제휴 영역(`#commerceSection`)이 **숨겨지고** 응급 정보 패널(`#emergencyPanel`, 모달의 `#modalEmergency`)만 표시됩니다.
- **안전/주의** 필터·검색 결과 하단에서만 추천 간식·영양제·사료 영역과 공정위 대가성 문구가 보입니다(실제 제휴 링크가 설정된 경우에 한함).
- 위험 상세 모달에는 쿠팡 링크·제휴 요소가 0건입니다.

## 검증

```bash
python3 tools/verify_dog_food_safety_kr.py
```

정적 검사 + 헤드리스 Chromium 동작 검사(초성 검색, 필터, 모달, 계산기, 제휴 분리, 390/360/1280 가로 넘침)를 실행하고 `tools/verify_dog_food_safety_kr_result.json`과 `screenshots/`를 갱신합니다.
