# 순천대흥냉동산업 홈페이지

전남 저온저장고 시공 홍보 및 견적 문의용 한 페이지 사이트입니다. React + Vite (JavaScript/JSX).

## 실행

```bash
npm install
npm run dev      # 화면 개발 서버 (http://localhost:5173)
npm run dev:api  # 견적 API 서버 (http://localhost:3100, /api 는 개발 서버가 여기로 넘김)
npm run build    # 프로덕션 빌드 → dist/
npm run preview  # 빌드 결과 미리보기 (http://localhost:4173)
npm start        # 운영: API + 빌드된 사이트를 한 서버에서 (http://localhost:3100)
```

Node.js 20.12 이상이 필요합니다.

## 구조

```
index.html               Vite 진입점 (제목·검색 설명·OG 태그)
legacy/index.html        React 전환 전 단일 HTML 원본 (비교용, 빌드에 포함되지 않음)
server/                  견적 API 서버 (index.js, notify.js, .env.example)
public/images/cases/     실제 시공 사진을 넣을 위치
public/images/reference/ 참고 이미지 (Wikimedia Commons, 실제 시공 사진 아님)
.github/workflows/       GitHub Pages 자동 배포
src/
  config/site.js         업체 정보: 전화번호, 카페 링크, 주소, 출장 지역  ← 공개 전 수정
  data/cases.js          시공 사례 데이터 (사진 경로 photo 포함)
  data/referenceImages.js 참고 이미지 출처·저작자·라이선스
  api/quote.js           견적 API 호출 (UI와 분리)
  shared/quoteSchema.js  문의 필드 검증 규칙 — 브라우저·서버 공용
  motion/                모션 컴포넌트 (아래 '모션' 참고)
  utils/asset.js         public/ 파일 경로를 배포 위치에 맞게 변환
  components/            Header, Hero, Services, Cases, Contact, QuoteForm, Footer, MobileCta
  styles.css
```

## 공개 전 채울 항목

| 항목 | 위치 | 비어 있을 때 |
| --- | --- | --- |
| 전화번호 (현재 사용 여부 확인) | `src/config/site.js` `phone` | 전화 버튼 모두 숨김 |
| 상세 주소 | `src/config/site.js` `address` | 표시 안 함 |
| 현재 출장 가능 지역 | `src/config/site.js` `serviceArea` | 표시 안 함 |
| 원본 시공 사진 3장 | `public/images/cases/` + `src/data/cases.js` `photo` | '시공 사진 준비 중' |
| 견적 접수 API | `.env` `VITE_QUOTE_API_URL` | 버튼은 보이고, 누르면 '준비 중 · 카페 문의' 안내 |
| 정부지원사업 서류 지원 범위 | 업체 확인 후 `Services.jsx` 문구 검토 | 현재는 '시공 경험 있음'만 표기 |

사진 예: `public/images/cases/gurye-2022.jpg`를 넣고 `photo: '/images/cases/gurye-2022.jpg'`.

## 온라인 문의 → 담당자 메일·문자

문의 폼을 제출하면 `server/`의 API가 내용을 검증한 뒤 담당자에게 **메일(SMTP)** 또는 **문자(솔라피)**로 보냅니다. 둘 중 하나만 설정해도 되고, 둘 다 설정하면 둘 다 보냅니다.

1. `server/.env.example`을 `server/.env`로 복사해 메일 또는 문자 항목을 채웁니다.
2. 루트 `.env`에 `VITE_QUOTE_API_URL=/api/quotes`를 넣습니다.
3. 개발: `npm run dev:api`와 `npm run dev`를 함께 실행합니다. 운영: `npm run build` 후 `npm start`.

- `VITE_QUOTE_API_URL`이 비어 있으면 '견적 문의 보내기' 버튼은 보이지만 아무것도 전송하지 않고, 누르면 '온라인 접수는 준비 중입니다. 카페에서 문의해 주세요.'를 안내합니다.
- 서버는 설정된 채널 중 하나라도 실제로 보냈을 때만 `201`을 돌려주고, 화면은 그때만 '접수 완료'를 표시합니다.
- 비밀 키(SMTP 비밀번호, 솔라피 키)는 `server/.env`에만 둡니다. `VITE_`로 시작하는 값은 브라우저에 노출됩니다.
- 스팸 방지: 숨김 칸(honeypot)과 IP당 10분 5건 제한. 리버스 프록시 뒤라면 `TRUST_PROXY=1`.
- 개발 중 실제 발송 없이 확인하려면 `server/.env`에 `NOTIFY_DRY_RUN=1` (운영 모드에서는 무시).
- 문자 발송에는 솔라피 가입, API 키 발급, **발신번호 사전 등록**이 필요합니다.

### `POST /api/quotes` (server/index.js)

요청 (`Content-Type: application/json`):

| 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| `region` | string | O | 설치 지역 (최대 100자) |
| `size` | string |  | 희망 평수 (최대 50자) |
| `usage` | string |  | `냉장` · `냉동` · `냉장·냉동 분리` · `상담 후 결정` 중 하나, 또는 빈 값 |
| `contact` | string | O | 연락처, 숫자·`+`·`-`·공백·괄호 8~20자 |
| `memo` | string |  | 추가 요청 사항 (최대 2000자) |

```json
{ "region": "순천시 해룡면", "size": "3평", "usage": "냉장·냉동 분리", "contact": "010-0000-0000", "memo": "" }
```

성공 응답 — `201 Created`:

```json
{ "id": "q_20261203_0001", "message": "접수되었습니다." }
```

오류 응답 — 4xx/5xx, 아래 형식이면 `error.message`가 사용자에게 그대로 표시됩니다:

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "연락처를 입력해 주세요.", "fields": { "contact": "required" } } }
```

- `400` 입력 오류 (`src/shared/quoteSchema.js` 규칙을 브라우저와 서버가 함께 사용)
- `429` 요청이 너무 많음 (IP당 10분 5건)
- `502` 설정된 메일·문자가 모두 발송 실패
- `503` 메일·문자 설정이 없음
- `500` 서버 오류. JSON 본문이 없으면 프론트는 상태 코드와 함께 카페·전화 문의를 안내합니다.
- 네트워크 오류도 실패 메시지로 표시되며, 입력 내용은 지워지지 않습니다.

## 이미지 출처

- 첫 화면과 시공 사례의 현장 사진(`public/images/cases/`)은 순천대흥냉동산업 네이버 카페 시공 글의 사진입니다.
- 시공 안내의 응축 장치 사진은 Wikimedia Commons의 참고 이미지이며 실제 시공 현장 사진이 아닙니다. 원본 파일을 수정하지 않고 사용합니다(화면에서 CSS로 일부만 잘라 표시). 페이지 하단 '이미지 출처'에도 표기됩니다.

| 파일 | 출처 | 저작자 | 라이선스 |
| --- | --- | --- | --- |
| `public/images/reference/condensing-unit.jpg` | [File:Condensing_Unit.jpg](https://commons.wikimedia.org/wiki/File:Condensing_Unit.jpg) | AnyNameWillExpire | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |

참고 이미지를 바꾸거나 추가하면 `src/data/referenceImages.js`와 이 표를 함께 정리하세요.

## 배포 (GitHub Pages)

`main`에 푸시하면 `.github/workflows/deploy.yml`이 빌드해서 GitHub Pages에 올립니다. 저장소 이름이 하위 경로가 되도록 `VITE_BASE=/저장소이름/`으로 빌드하며, 이미지 경로는 `src/utils/asset.js`가 맞춰 줍니다.

- GitHub Pages는 정적 사이트만 올리므로 `server/`(메일·문자 API)는 함께 돌지 않습니다. 온라인 접수를 켜려면 API 서버를 따로 띄우고, 저장소 Settings → Variables에 `VITE_QUOTE_API_URL`(API 전체 주소)을 등록하세요. 다른 도메인이면 서버에서 CORS 허용이 필요합니다.

## 모션

[DesignBookmark Motion](https://designbookmark.com/motion)의 무료 컴포넌트를 React로 옮겨 사용합니다. 공용 스프링 엔진은 `src/motion/spring.js`이고, 데모용 자동 재생과 가짜 커서는 뺐습니다. 사용자가 OS에서 '동작 줄이기'를 켜면 튕김과 확대 효과 없이 표시됩니다.

| 모션 | 적용 위치 | 파일 |
| --- | --- | --- |
| Word Roll | 첫 화면 제목 '현장에/용도에/품목에' | `motion/WordRoll.jsx` |
| Roll Links | 상단 메뉴 마우스오버 | `motion/RollLink.jsx` |
| Magnetic Button | 첫 화면 버튼 (마우스 환경만) | `motion/useMagnetic.js` |
| Loading > Success | 견적 문의 보내기 버튼 | `motion/SubmitButton.jsx` |
| 스크롤 등장 (자체 구현) | 섹션 제목, 카드, 문의 영역 | `motion/useReveal.js` |

첫 화면 시공 사진은 버튼 없이 6초마다 자동으로 바뀝니다(천천히 확대되며 교차 전환).
