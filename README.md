# CORS 테스트 프로젝트

이 프로젝트는 **CORS(Cross-Origin Resource Sharing)**의 동작 원리를 이해하기 위한 실험용 프로젝트입니다.

---

## 📚 프로젝트 목적

### 이 프로젝트에서 알고 싶었던 것

1. **CORS 에러가 발생해도 서버에서 요청을 처리하는가?**
   - 브라우저에서 CORS 에러가 떠도, 서버에는 요청이 도달하여 실제로 실행되는지 확인
   - 클라이언트에서 응답을 못 읽는 것과 서버에서 처리하는 것은 별개임을 이해

2. **CORS 설정을 하면 어떻게 정상 동작하는가?**
   - 서버에서 CORS 허용 헤더를 보내면 브라우저에서 응답을 읽고 이후 스크립트가 실행되는지 확인

3. **단순 요청(Simple Request)과 Preflight 요청의 차이**
   - `Content-Type: text/plain` (단순 요청): Preflight 없이 바로 서버로 요청
   - `Content-Type: application/json` (복잡한 요청): OPTIONS(Preflight) → POST, 총 2번 왕복

---

## 📁 프로젝트 구조

```
cors2/
├── error-version/          # CORS 에러가 발생하는 버전
│   ├── node/              # Express 서버 (CORS 미설정)
│   │   ├── server.js
│   │   └── package.json
│   └── browser/           # 프론트엔드 (HTML, JS)
│       └── index.html
│
├── success-version/        # CORS가 정상 동작하는 버전
│   ├── node/              # Express 서버 (CORS 허용 설정)
│   │   ├── server.js
│   │   └── package.json
│   └── browser/           # 프론트엔드 (HTML, JS)
│       └── index.html
│
└── README.md              # 이 파일
```

---

## 🚀 실행 방법

### 1. **error-version (CORS 에러 버전)**

#### 서버 실행
```bash
cd error-version/node
npm install
npm start
```

#### 프론트엔드 실행
- `error-version/browser/index.html` 파일을 브라우저에서 직접 열기 (더블클릭 또는 드래그앤드롭)

#### 예상 결과
- **단순 요청(text/plain)**: CORS 에러가 발생하지만, 서버 로그에는 `[POST] /api/test-simple`이 찍힘 (서버에서는 처리됨)
- **JSON 요청(application/json)**: OPTIONS 요청만 서버에 도달하고, POST 요청은 브라우저가 차단하여 서버에 도달하지 않음

---

### 2. **success-version (CORS 정상 버전)**

#### 서버 실행
```bash
cd success-version/node
npm install
npm start
```

#### 프론트엔드 실행
- `success-version/browser/index.html` 파일을 브라우저에서 직접 열기 (더블클릭 또는 드래그앤드롭)

#### 예상 결과
- **단순 요청(text/plain)**: 정상 동작, 서버 응답을 받아 화면에 표시됨
- **JSON 요청(application/json)**: OPTIONS → POST 순서로 요청이 가고, 정상 응답을 받아 화면에 표시됨

---

## 🔍 CORS 동작 원리 정리

### 1. **CORS는 브라우저의 보안 정책**
- 서버는 CORS와 관계없이 요청을 받으면 항상 처리함
- 브라우저가 응답을 JavaScript에서 읽을 수 있게 할지 결정하는 것이 CORS

### 2. **단순 요청(Simple Request)**
- 조건:
  - HTTP 메서드: `GET`, `HEAD`, `POST`
  - Content-Type: `text/plain`, `application/x-www-form-urlencoded`, `multipart/form-data`
  - 커스텀 헤더 없음
- 동작: **Preflight 없이 바로 요청**
- 결과: CORS 에러가 나도 서버에 요청이 도달하고 처리됨 (브라우저 JS에서 응답만 못 읽음)

### 3. **Preflight가 필요한 요청 (Non-Simple Request)**
- 조건:
  - Content-Type: `application/json`
  - 커스텀 헤더 포함 (예: `Authorization`)
  - HTTP 메서드: `PUT`, `DELETE` 등
- 동작:
  1. 브라우저가 먼저 **OPTIONS 요청(Preflight)** 전송
  2. 서버가 CORS 허용 헤더를 응답에 포함
  3. 브라우저가 허락을 받으면 **실제 요청(POST 등)** 전송
  4. 서버가 응답 → 브라우저 JS에서 응답 읽기
- 결과: **총 2번 왕복(OPTIONS + POST)**

### 4. **CORS 에러가 발생하면?**
- **Preflight가 없는 단순 요청**: 서버에 요청이 가고 처리되지만, 브라우저 JS에서 응답을 못 읽음
- **Preflight가 필요한 요청**: OPTIONS 요청만 서버에 도달하고, 실제 요청은 브라우저가 차단하여 서버에 도달하지 않음

### 5. **CORS 허용 설정**
서버에서 다음 헤더를 응답에 포함하면 CORS 허용:
```javascript
res.setHeader('Access-Control-Allow-Origin', '*'); // 모든 출처 허용
res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
```

---

## 🧪 실험 시나리오

### error-version에서 실험
1. "단순 요청" 버튼 클릭
   - 브라우저 콘솔: CORS 에러 발생
   - 서버 콘솔: `[POST] /api/test-simple` 로그 찍힘 ✅
   - **결론**: CORS 에러가 나도 서버에서는 처리됨

2. "JSON 요청" 버튼 클릭
   - 브라우저 콘솔: CORS 에러 발생
   - 서버 콘솔: `[OPTIONS] /api/test`만 찍히고, `[POST] /api/test`는 안 찍힘 ❌
   - **결론**: Preflight가 실패하면 실제 요청은 서버에 도달하지 않음

### success-version에서 실험
1. "단순 요청" 버튼 클릭
   - 브라우저: 정상 응답 표시 ✅
   - 서버 콘솔: `[POST] /api/test-simple` 로그 찍힘 ✅

2. "JSON 요청" 버튼 클릭
   - 브라우저: 정상 응답 표시 ✅
   - 서버 콘솔: `[OPTIONS] /api/test` → `[POST] /api/test` 순서로 로그 찍힘 ✅
   - **결론**: CORS 허용 시 총 2번 왕복(OPTIONS + POST)

---

## 📖 참고 자료

- [MDN - CORS](https://developer.mozilla.org/ko/docs/Web/HTTP/CORS)
- [MDN - Preflight request](https://developer.mozilla.org/ko/docs/Glossary/Preflight_request)

---

## 💡 핵심 요약

1. **CORS는 브라우저의 보안 정책**이며, 서버는 항상 요청을 처리함
2. **단순 요청**은 Preflight 없이 바로 서버에 도달 (1번 왕복)
3. **JSON 요청**은 Preflight(OPTIONS) → 실제 요청(POST) 순서 (2번 왕복)
4. **Preflight가 실패하면** 실제 요청은 서버에 도달하지 않음
5. **CORS 허용 설정**을 하면 브라우저에서 응답을 읽고 이후 스크립트 실행 가능

---

## 📝 라이센스

이 프로젝트는 학습 목적으로 작성되었습니다.