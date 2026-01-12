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

### 2. **단순 요청(Simple Request)** ⭐ 핵심

단순 요청은 **Preflight 없이 바로 서버로 요청**이 갑니다.

#### 단순 요청 조건 (3가지 모두 만족해야 함)
1. **HTTP 메서드**: `GET`, `HEAD`, `POST` 중 하나
2. **헤더**: 기본 헤더만 사용 (Accept, Accept-Language, Content-Language, Content-Type)
3. **Content-Type**: 다음 중 하나만 가능
   - `application/x-www-form-urlencoded`
   - `multipart/form-data`
   - `text/plain` ✅

#### 왜 이 3가지만 단순 요청인가요?
**이 3가지는 HTML 폼(`<form>`)에서 예전부터 보낼 수 있었던 타입이에요.**

```html
<form enctype="application/x-www-form-urlencoded">  <!-- 기본값 -->
<form enctype="multipart/form-data">                <!-- 파일 업로드 -->
<form enctype="text/plain">                         <!-- 텍스트 -->
```

브라우저는 "예전부터 가능했던 요청"은 안전하다고 판단해서 Preflight 없이 바로 보냅니다.

#### 단순 요청의 동작
- **요청 흐름**: 브라우저 → 서버 (1번만)
- **CORS 에러가 나도**: 서버에 요청이 도달하고 처리됨 ✅
- **브라우저에서**: 응답을 JS에서 못 읽음 (CORS 에러)

---

### 3. **Preflight가 필요한 요청 (Non-Simple Request)** ⭐ 핵심

Preflight는 **브라우저가 실제 요청 전에 "이 요청 괜찮은가요?"라고 먼저 물어보는 것**입니다.

#### Preflight가 필요한 경우
1. **Content-Type**: `application/json` ✅ (가장 흔한 케이스)
2. **커스텀 헤더** 포함 (예: `Authorization`, `X-Custom-Header`)
3. **HTTP 메서드**: `PUT`, `DELETE`, `PATCH` 등

#### 왜 application/json은 Preflight가 필요한가요?
**`application/json`은 HTML 폼에서 원래 불가능한 타입이에요.**

- HTML 폼은 위의 3가지(`x-www-form-urlencoded`, `multipart/form-data`, `text/plain`)만 보낼 수 있어요.
- `application/json`은 **AJAX(fetch, axios 등)로만 보낼 수 있는 새로운 타입**이에요.

#### 보안 이유
오래된 서버들은 CORS를 모르는데, 갑자기 `application/json` 같은 새로운 타입이 오면 보안 문제가 생길 수 있어요.  
그래서 **Preflight로 "이 서버가 CORS를 이해하는지" 먼저 확인**하는 거예요! 🔒

#### Preflight 요청의 동작 (총 2번 왕복)

**1번째: OPTIONS 요청 (Preflight, 사전 확인)**
```
브라우저 → 서버: "POST로 JSON 보내도 될까요?" (OPTIONS)
서버 → 브라우저: "네, 괜찮아요!" (CORS 헤더 포함)
```
- **Request Method**: `OPTIONS`
- **서버 응답 헤더**:
  - `Access-Control-Allow-Origin: *`
  - `Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS`
  - `Access-Control-Allow-Headers: Content-Type, Authorization`

**2번째: 실제 요청**
```
브라우저 → 서버: "그럼 진짜 데이터 보낼게요!" (POST + JSON 데이터)
서버 → 브라우저: "처리 완료했어요!" (응답 데이터)
```
- **Request Method**: `POST`
- **Body**: 실제 JSON 데이터

**총 4번의 통신 (요청 2번 + 응답 2번)**

#### Preflight가 실패하면?
- **OPTIONS 응답에 CORS 헤더가 없으면** 브라우저가 차단
- **실제 요청(POST)은 아예 서버에 도달하지 않음** ❌
- 서버 로그에는 `[OPTIONS]`만 찍히고 `[POST]`는 안 찍힘

---

### 4. **비교표**

| 구분 | 단순 요청 (text/plain) | Preflight 요청 (application/json) |
|------|------------------------|-----------------------------------|
| **예시** | `Content-Type: text/plain` | `Content-Type: application/json` |
| **HTML 폼 가능** | ✅ 예전부터 가능 | ❌ AJAX만 가능 |
| **Preflight** | ❌ 없음 | ✅ OPTIONS 먼저 전송 |
| **요청 횟수** | 1번 (POST만) | 2번 (OPTIONS → POST) |
| **CORS 에러 시 서버 도달** | ✅ 도달함 | ❌ OPTIONS만 도달, POST는 차단 |
| **브라우저 응답 읽기** | CORS 설정 필요 | CORS 설정 필요 |

---

### 5. **CORS 허용 설정**
서버에서 다음 헤더를 응답에 포함하면 CORS 허용:
```javascript
res.setHeader('Access-Control-Allow-Origin', '*'); // 모든 출처 허용
res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

// Preflight 요청(OPTIONS)에 대한 응답
if (req.method === 'OPTIONS') {
  return res.sendStatus(200);
}
```

---

## 🧪 실험 시나리오

### error-version에서 실험

#### 1. "단순 요청" 버튼 클릭
- **브라우저 콘솔**: CORS 에러 발생
- **서버 콘솔**: `[POST] /api/test-simple` 로그 찍힘 ✅
- **Network 탭**: POST 요청 1개만 보임
- **결론**: CORS 에러가 나도 서버에서는 처리됨

#### 2. "JSON 요청" 버튼 클릭
- **브라우저 콘솔**: CORS 에러 발생
- **서버 콘솔**: `[OPTIONS] /api/test`만 찍히고, `[POST] /api/test`는 안 찍힘 ❌
- **Network 탭**: OPTIONS 요청만 보임
- **결론**: Preflight가 실패하면 실제 요청은 서버에 도달하지 않음

---

### success-version에서 실험

#### 1. "단순 요청" 버튼 클릭
- **브라우저**: 정상 응답 표시 ✅
- **서버 콘솔**: `[POST] /api/test-simple` 로그 찍힘 ✅
- **Network 탭**: POST 요청 1개만 보임

#### 2. "JSON 요청" 버튼 클릭 ⭐ 중요
- **브라우저**: 정상 응답 표시 ✅
- **서버 콘솔**: `[OPTIONS] /api/test` → `[POST] /api/test` 순서로 로그 찍힘 ✅
- **Network 탭**: 
  - **1번째 요청**: `OPTIONS` (Preflight)
    - Response Headers에 `Access-Control-Allow-*` 헤더들이 보임
  - **2번째 요청**: `POST` (실제 요청)
- **결론**: CORS 허용 시 총 2번 왕복(OPTIONS + POST)

---

## 💡 핵심 요약

### 1. CORS는 브라우저의 보안 정책
- **서버는 항상 요청을 처리함** (CORS와 무관)
- **브라우저가 응답을 JS에서 읽을 수 있게 할지 결정**

### 2. 단순 요청 (text/plain 등)
- **HTML 폼에서 예전부터 가능했던 타입**
- **Preflight 없이 바로 서버에 도달** (1번 왕복)
- **CORS 에러가 나도 서버에서는 처리됨**

### 3. Preflight 요청 (application/json 등)
- **AJAX로만 가능한 새로운 타입**
- **OPTIONS(Preflight) → 실제 요청(POST) 순서** (2번 왕복)
- **Preflight가 실패하면 실제 요청은 서버에 도달하지 않음**
- **보안 이유**: 오래된 서버가 CORS를 이해하는지 먼저 확인

### 4. 왜 text/plain은 Preflight가 없나요?
- HTML 폼(`<form>`)에서 예전부터 가능했던 타입이라 안전하다고 판단
- 브라우저가 Preflight 없이 바로 보냄

### 5. 왜 application/json은 Preflight가 필요한가요?
- HTML 폼에서는 불가능하고, AJAX로만 보낼 수 있는 새로운 타입
- 오래된 서버에 보안 문제가 생길 수 있어서, 브라우저가 Preflight로 먼저 확인

---

## 📖 참고 자료

- [MDN - CORS](https://developer.mozilla.org/ko/docs/Web/HTTP/CORS)
- [MDN - Preflight request](https://developer.mozilla.org/ko/docs/Glossary/Preflight_request)
- [MDN - Simple requests](https://developer.mozilla.org/ko/docs/Web/HTTP/CORS#simple_requests)

---

## 📝 라이센스

이 프로젝트는 학습 목적으로 작성되었습니다.