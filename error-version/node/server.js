const express = require('express');
const app = express();
const PORT = 3000;

// 모든 요청을 콘솔에 찍는 로깅 미들웨어
app.use((req, res, next) => {
  console.log(`[${req.method}] ${req.url}`);
  next();
});

// JSON 파싱 미들웨어
app.use(express.json());

// 단순 요청(text/plain) 엔드포인트
app.post('/api/test-simple', express.text(), (req, res) => {
  console.log('[단순 요청] 받은 데이터:', req.body);
  res.json({ message: '서버에서 받은 데이터 (단순 요청)', data: req.body });
});

// JSON 요청(application/json) 엔드포인트
app.post('/api/test', express.json(), (req, res) => {
  console.log('[JSON 요청] 받은 데이터:', req.body);
  res.json({ message: '서버에서 받은 데이터 (JSON 요청)', data: req.body });
});

app.listen(PORT, () => {
  console.log(`서버가 http://localhost:${PORT} 에서 실행 중입니다.`);
});