# sai — 문화 커뮤니케이션 온보딩

VS Code에서 바로 열어서 실행할 수 있는 React + Vite + Tailwind 프로젝트입니다.

## 실행 방법

```bash
npm install
npm run dev
```

터미널에 뜨는 주소(기본 http://localhost:5173)를 브라우저로 열면 화면이 보여요.

## 폴더 구조

```
src/
  App.jsx                 화면 라우팅 (홈 / 실전 / 트레이닝 / 마이페이지)
  components/
    NavBar.jsx             좌측 아이콘 네비게이션
    RiskCard.jsx            실전 모드 - 위험 표현 카드
    SituationCard.jsx       트레이닝 모드 - 상황 선택 카드
  screens/
    Home.jsx
    RealMode.jsx            실전 모드 (메시지 사전 검토)
    TrainMode.jsx           트레이닝 모드 (상황 선택 + 채팅 세션)
    MyPage.jsx
  data/
    situations.js           실전/트레이닝 목데이터 — API 연동 시 이 파일을 fetch 호출로 교체
```

## API 연동 시 수정할 곳

- `src/screens/RealMode.jsx` : `분석하기` 버튼의 `onClick`에서 `setAnalyzed(true)` 대신 실제 분석 API 호출 후 결과를 state에 반영
- `src/screens/TrainMode.jsx` : `ChatSession`의 메시지 전송 버튼에 실제 대화 API 연결
- `src/data/situations.js` : 목데이터 대신 API 응답으로 대체하거나, 초기 화면 표시용 fallback으로 유지

## 컬러 토큰

`tailwind.config.js`의 `brand` 팔레트(50~900)를 사용합니다. 로고/버튼/포인트 컬러를 바꾸려면 여기서 조정하세요.
