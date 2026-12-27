# 얼굴 나이 추정 (face-age-kr)

사진 한 장을 고르면 **이 기기 안에서만** AI가 얼굴을 찾아 나이를 가볍게 추정하는 정적 웹앱입니다.
회원가입·서버·업로드·분석 도구 없이 GitHub Pages에서 그대로 동작합니다.

- 라이브: https://a01046502424-blip.github.io/face-age-kr/
- 모델: `@vladmandic/face-api` 1.7.15 (MIT)
  - `tiny_face_detector_model` (약 189KB)
  - `age_gender_model` (약 420KB)
- 라이브러리와 모델 가중치를 모두 이 저장소 안(`vendor/`, `models/`)에 함께 두어 CDN·CORS에 의존하지 않습니다.
- 사진은 브라우저 메모리 안에서만 읽고 그리며, 서버로 전송하거나 저장하지 않습니다.

## 구성

| 경로 | 설명 |
| --- | --- |
| `index.html` | 앱 화면 |
| `styles.css` | 모바일 퍼스트 스타일 |
| `app.js` | 사진 선택, 모델 로딩, 얼굴 감지, 나이 추정, 비교 UI |
| `vendor/face-api.js` | `@vladmandic/face-api` 브라우저 번들 (TFJS 포함) |
| `models/` | Tiny Face Detector + Age/Gender Net 가중치 |
| `assets/fonts/NotoSansKR-subset.woff2` | 화면 문구용으로 서브셋한 Noto Sans KR |

## 추천 아이템을 나중에 붙이려면

`app.js`의 `RECOMMENDED_ITEMS` 배열에 **실제로 검증한 링크만** 추가하면 `#recommendSection`이 자동으로 나타납니다.
배열이 비어 있으면 섹션은 숨겨지며, 화면에 빈 플레이스홀더가 남지 않습니다.

```js
const RECOMMENDED_ITEMS = [
  {
    title: '상품명',
    description: '한 줄 설명',
    url: 'https://link.naver.com/...',
    cta: '자세히 보기'
  }
];
```

## 라이선스

- 앱 코드: 이 저장소의 목적에 맞게 자유롭게 사용
- `face-api.js` 및 모델 가중치: MIT — `vendor/face-api.LICENSE.txt`
- Noto Sans KR: SIL Open Font License 1.1

이 앱은 재미와 참고용이며 의학적 진단이 아닙니다.
