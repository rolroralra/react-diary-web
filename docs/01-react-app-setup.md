# 01. React App 생성과 프로젝트 설정 (Vite)

> 감정 일기장 프로젝트로 배우는 React 입문 시리즈의 첫 번째 글입니다.
> 이 글에서는 React가 무엇인지 간단히 살펴보고, Vite로 프로젝트를 만든 뒤 폴더 구조와 기본 설정 파일을 하나씩 읽어봅니다.

- 강의 원본 코드: [section04](https://github.com/winterlood/onebite-react-v2/tree/main/section04)
- 관련 커밋: `a137df5 chore: initialize Vite + React project`

---

## 1. React는 무엇이고 왜 쓰나요?

React는 **UI를 "컴포넌트" 단위로 쪼개서 만드는 JavaScript 라이브러리**입니다.

순수 JavaScript로 화면을 바꾸려면 이렇게 써야 합니다.

```js
// 바닐라 JS: "어떻게" 바꿀지 일일이 명령한다 (명령형)
const $count = document.getElementById("count");
let count = 0;
document.getElementById("plus").addEventListener("click", () => {
  count++;
  $count.innerText = count; // DOM을 직접 수정
});
```

React에서는 "데이터가 이렇다면 화면은 이렇게 생겼다"고 **선언**만 하면 됩니다.

```jsx
// React: "무엇을" 보여줄지만 선언한다 (선언형)
const Counter = () => {
  const [count, setCount] = useState(0);
  return (
    <div>
      <h1>{count}</h1>
      <button onClick={() => setCount(count + 1)}>+</button>
    </div>
  );
};
```

React의 핵심 특징 세 가지만 기억해 두세요.

| 특징 | 설명 |
|---|---|
| **컴포넌트 기반** | 버튼, 헤더, 리스트 같은 UI 조각을 재사용 가능한 함수로 만든다 |
| **선언형 UI** | 상태(state)만 바꾸면 React가 알아서 화면을 다시 그린다 |
| **Virtual DOM** | 바뀐 부분만 계산해서 실제 DOM에 최소한으로 반영한다 |

---

## 2. Vite로 프로젝트 생성하기

예전에는 `create-react-app(CRA)`을 많이 썼지만, 지금은 지원이 중단(deprecated)되었고 **Vite**가 사실상 표준입니다. Vite는 개발 서버가 매우 빠르고 설정이 간단합니다.

```bash
# 1) 프로젝트 생성 (template은 react 선택)
npm create vite@latest diary-web -- --template react

# 2) 폴더로 이동 후 의존성 설치
cd diary-web
npm install

# 3) 개발 서버 실행 (기본 http://localhost:5173)
npm run dev
```

`package.json`의 `scripts`를 보면 어떤 명령을 쓸 수 있는지 알 수 있습니다.

```json
"scripts": {
  "dev": "vite",            // 개발 서버 (HMR 지원)
  "build": "vite build",    // 배포용 번들을 dist/ 에 생성
  "lint": "eslint .",       // 코드 검사
  "preview": "vite preview" // 빌드 결과물을 로컬에서 미리보기
}
```

> **HMR(Hot Module Replacement)** 이란?
> 코드를 저장하면 페이지 전체를 새로고침하지 않고 바뀐 모듈만 교체해 주는 기능입니다. 입력하던 state도 대부분 유지되어 개발 속도가 크게 올라갑니다.

### 이 프로젝트에 추가로 설치한 패키지

```bash
npm install react-router-dom   # 페이지 라우팅 (12편에서 다룸)
npm install react-use          # useMount 등 유용한 커스텀 훅 모음 (7편에서 다룸)
npm install prop-types         # props 타입 검사 (선택)
```

---

## 3. 프로젝트 구조 한눈에 보기

최종 완성된 감정 일기장의 구조입니다.

```
diary-web/
├── index.html              # 앱의 진입 HTML (Vite는 루트에 위치)
├── vite.config.js          # Vite 설정
├── eslint.config.js        # ESLint 설정
├── public/                 # 그대로 복사되는 정적 파일 (폰트, favicon, OG 이미지)
└── src/
    ├── main.jsx            # React 진입점 - index.html의 #root에 App을 렌더링
    ├── App.jsx             # 최상위 컴포넌트 - 상태 관리 + 라우팅
    ├── index.css           # 전역 스타일
    ├── assets/             # import 해서 쓰는 이미지 (빌드 시 해시가 붙음)
    ├── components/         # 재사용 UI 컴포넌트 (Button, Header, DiaryItem ...)
    ├── pages/              # 라우트 단위 페이지 컴포넌트 (HomePage, NewPage ...)
    ├── hooks/              # 커스텀 훅 (usePageTitle, useDiaryState)
    ├── constants/          # 상수 (ActionType, ButtonType)
    └── utils/              # 순수 함수 유틸 (DateUtils, EmotionUtils, ArrayUtils)
```

강의 원본은 `util/` 폴더에 함수를 파일 하나씩 두는 방식(`get-emotion-image.js`, `get-stringed-date.js`)이었는데, 이 프로젝트에서는 커밋 `bc0f6b2 refactor: consolidate date utility functions into DateUtils class`에서 관련 함수를 **클래스의 static 메서드로 묶는 방식**으로 리팩토링했습니다. 어느 쪽이든 "역할별로 폴더를 나눈다"는 원칙이 중요합니다.

---

## 4. 앱은 어디서부터 시작될까? (index.html → main.jsx → App.jsx)

### 4-1. index.html

```html
<!-- index.html -->
<body>
  <div id="root"></div>
  <script type="module" src="/src/main.jsx"></script>
</body>
```

비어있는 `<div id="root">` 하나와 `main.jsx`를 불러오는 스크립트가 전부입니다. React 앱의 모든 화면은 이 `#root` 안에 그려집니다. 이렇게 HTML 한 장 위에서 JavaScript로 화면을 갈아 끼우는 구조를 **SPA(Single Page Application)** 라고 부릅니다.

### 4-2. main.jsx

```jsx
// src/main.jsx
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { BrowserRouter } from "react-router-dom";

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);
```

1. `createRoot(...)`로 `#root` 요소를 React가 관리하는 "루트"로 만듭니다.
2. `.render(<App />)`으로 최상위 컴포넌트 `App`을 그립니다.
3. `BrowserRouter`로 감싼 이유는 12편(라우팅)에서 설명합니다.

> **StrictMode 참고**
> Vite 템플릿은 기본적으로 `<StrictMode>`로 App을 감싸 줍니다. StrictMode는 개발 모드에서 컴포넌트와 Effect를 **일부러 두 번 실행**해 버그를 찾아주는 도구입니다. 강의와 이 프로젝트에서는 `console.log`가 두 번 찍혀 헷갈리지 않도록 제거했지만, 실무에서는 켜 두는 것을 권장합니다.

### 4-3. App.jsx

```jsx
// 가장 단순한 형태의 App
function App() {
  return <h1>Hello React</h1>;
}

export default App;
```

이제부터 모든 화면은 이 `App` 컴포넌트에서 출발합니다.

---

## 5. 정적 파일: `public/` vs `src/assets/`

이 프로젝트에는 두 곳에 이미지가 있습니다. 차이를 알아두면 좋습니다.

| 위치 | 사용 방법 | 특징 |
|---|---|---|
| `public/` | `"/favicon.ico"` 처럼 **절대 경로 문자열**로 참조 | 빌드 시 그대로 복사됨. 파일명이 변하지 않음 |
| `src/assets/` | `import emotion1 from "../assets/emotion1.png"` | 빌드 시 최적화 + 파일명에 해시가 붙어 캐시 무효화에 유리 |

```jsx
// src/utils/emotionUtils.js - assets는 import로 가져온다
import emotion1 from "../assets/emotion1.png";

<img src={emotion1} alt="emotion-1" />;
```

```css
/* src/index.css - public 폴더의 폰트는 절대 경로로 */
@font-face {
  font-family: "NanumPenScript";
  src: url("/NanumPenScript-Regular.ttf");
}
```

> 팁: 코드에서 import해서 쓰는 이미지는 `assets/`, 파일명이 고정되어야 하는 것(favicon, Open Graph 썸네일 등)은 `public/`에 두세요.

---

## 6. ESLint 설정 살펴보기

```js
// eslint.config.js
export default defineConfig([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{js,jsx}"],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended, // Hooks 규칙 검사
      reactRefresh.configs.vite,           // HMR 호환성 검사
    ],
    rules: {
      "no-unused-vars": "off",
      "react-refresh/only-export-components": "off",
    },
  },
]);
```

- `eslint-plugin-react-hooks`: Hooks를 조건문 안에서 호출하는 등의 실수를 잡아줍니다 (7편 참고).
- `react-refresh/only-export-components`: 한 파일에서 컴포넌트와 일반 값을 같이 export 하면 경고합니다. 이 프로젝트는 `App.jsx`에서 `App` 컴포넌트와 `StateContext`를 함께 export 하기 때문에 커밋 `aebccaf`에서 이 규칙을 껐습니다.

---

## 정리

- React는 **컴포넌트 + 선언형 UI** 로 화면을 만드는 라이브러리다.
- `npm create vite@latest`로 빠르게 프로젝트를 만든다.
- 실행 흐름은 `index.html (#root)` → `main.jsx (createRoot)` → `App.jsx`.
- 정적 파일은 용도에 따라 `public/`과 `src/assets/`를 구분한다.

다음 글에서는 React의 가장 기본 단위인 **컴포넌트와 JSX**를 알아봅니다.

---

| 이전 글 | 목차 | 다음 글 |
|:---|:---:|---:|
| - | [전체 목차](../README.md) | [02. 컴포넌트와 JSX →](./02-component-jsx.md) |
