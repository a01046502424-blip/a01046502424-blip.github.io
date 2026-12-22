# 강아지 음식 안전 1초 검색기 (한국어판) — 배포 메모

한국 식탁 178종(안전 47 · 주의 86 · 위험 45)을 이름·초성으로 검색하는 정적 웹앱입니다.
외부 라이브러리·외부 글꼴·네트워크 요청 없이 4개 파일만으로 동작합니다.

## 파일

| 파일 | 설명 |
|---|---|
| `index.html` | 화면 구조 · 면책 배너/푸터 · 애드센스 자리 주석 · 네이버 쇼핑 커넥트 링크 설정 |
| `style.css` | 크림/그린 톤 디자인, 390px 모바일 우선 + PC 3열 반응형 |
| `data.js` | 음식 178종 데이터 + 체중별 계산기 기준 열량(USDA 참고치) + 면책 문구 |
| `app.js` | 초성 검색, 위험도 필터, 상세 모달, 제휴 노출 분리, 체중별 간식량 계산기 |

## GitHub Pages 배포 (만수르피클 측)

1. 이 폴더의 `index.html`, `style.css`, `app.js`, `data.js` 4개 파일을 새 저장소(예: `dog-food-safety-kr`) 루트에 올립니다.
2. 저장소 `Settings → Pages → Build and deployment → Deploy from a branch`에서 `main / (root)`를 선택합니다.
3. 배포 URL이 나오면 아래 슬롯과 콘텐츠팩의 `[WEB_URL]`을 치환합니다.

## 배포 시 치환할 슬롯

### 1) 네이버 쇼핑 커넥트 링크 3종 — `index.html` 하단 `#partnerConfig`

```html
<div id="partnerConfig" hidden
     data-snack="https://naver.me/5JqhECBX"
     data-supplement="https://naver.me/GYDQJ7g2"
     data-food="https://naver.me/FVFInqyA"></div>
```

- `data-snack`: 뛰뛰앤까까 강아지 북어포 150g 무염 황태채 수제간식 — 일상 간식 참고용(보호자 참고용). `https://naver.me/5JqhECBX` · 14,900원 · ★4.84 · 리뷰 1,742건 (2026.12 확인 기준, 가격 변동 가능)
- `data-supplement`: 닥터바이 브레스 강아지 영양제 30포 — 일상 호흡기 관리용 보조 영양제(보호자 참고용). `https://naver.me/GYDQJ7g2` · 30,800원 · ★4.82 · 리뷰 94,932건 (2026.12 확인 기준, 가격 변동 가능)
- `data-food`: 마이펫닥터 강아지사료 시그니처 2.0 눈+눈물 1kg — 일상 식사 참고용(보호자 참고용). `https://naver.me/FVFInqyA` · 정가 36,300원 → 21,800원(최대할인가 19,620원) · ★4.83 · 리뷰 87,479건 (2026.12 확인 기준, 가격 변동 가능)
- 카드에는 상품명·가격·평점·리뷰 수 외에 수수료율 같은 내부 수익 정보를 넣지 않습니다.
- 법적 안전선: 영양제 카드에는 질병 예방·치료·기관지염/면역 치료 표현을 쓰지 않고, 사료 카드에는 치료·처방·눈물병 완치 단정을 쓰지 않습니다.
- 대가성 문구(`.affiliate-note`): `이 포스팅은 네이버 쇼핑 커넥트 활동의 일환으로, 판매 발생 시 수수료를 제공받습니다.`

`[` 대괄호로 시작하는 값(또는 `https://`로 시작하지 않는 값)은 **미치환**으로 판단되어 해당 슬롯을 렌더링하지 않습니다. 유효한 링크가 하나도 없으면 제휴 영역(`#commerceSection`)과 대가성 문구(`.affiliate-note`)까지 통째로 숨겨집니다. `https://` 로 시작하는 실제 링크가 생기면 그 슬롯만 새 창(`rel="noopener noreferrer sponsored nofollow"`) 링크 카드로 표시됩니다. 임의의 쇼핑 링크를 만들지 않습니다.

### 2) 애드센스 자리 3곳 — `index.html` 안 주석

- `<!-- ADSENSE_SLOT_TOP -->` — 상단 면책 배너 아래
- `<!-- ADSENSE_SLOT_MID -->` — 검색 결과·응급 패널 아래, 제휴 영역 위
- `<!-- ADSENSE_SLOT_BOTTOM -->` — 푸터 위

### 3) 콘텐츠팩 URL — `deliverables/36-dog-food-safety-kr-content-pack.md`

- `[WEB_URL]` → 배포된 검색기 주소

## 광고·제휴 분리 동작

- **위험(절대 금지)** 필터, 위험 음식만 나오는 검색(예: `포도`, `초콜릿`), 위험 음식 상세 모달에서는 제휴 영역(`#commerceSection`)이 **숨겨지고** 응급 정보 패널(`#emergencyPanel`, 모달의 `#modalEmergency`)만 표시됩니다.
- **안전/주의** 필터·검색 결과 하단에서만 추천 간식·영양제·사료 영역과 공정위 대가성 문구가 보입니다(실제 제휴 링크가 설정된 경우에 한함).
- 위험 상세 모달에는 제휴 링크·제휴 요소가 0건입니다.
- 제휴 카드는 네이버 쇼핑 커넥트 링크(`target="_blank" rel="noopener noreferrer sponsored nofollow"`)로 열리고, 버튼 문구는 `네이버에서 보기`입니다.

## 검증

```bash
python3 tools/verify_dog_food_safety_kr.py
```

정적 검사 + 헤드리스 Chromium 동작 검사(초성 검색, 필터, 모달, 계산기, 제휴 분리, 390/360/1280 가로 넘침)를 실행하고 `tools/verify_dog_food_safety_kr_result.json`과 `screenshots/`를 갱신합니다.
