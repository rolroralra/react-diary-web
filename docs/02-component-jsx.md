# 02. React 컴포넌트와 JSX

> 이 글에서는 React의 기본 단위인 **컴포넌트**를 만들고, 컴포넌트가 반환하는 **JSX** 문법과 주의사항, 조건부 렌더링, 리스트 렌더링, 스타일링 방법까지 알아봅니다.

- 강의 원본 코드: [section05/chapter2 (컴포넌트)](https://github.com/winterlood/onebite-react-v2/tree/main/section05/chapter2), [section05/chapter3 (JSX)](https://github.com/winterlood/onebite-react-v2/tree/main/section05/chapter3)
- 관련 커밋: `e286c23 feat: add Button and Header components with styling`, `61b8d5f feat: add DiaryItem and DiaryList components with styling`

---

## 1. 컴포넌트란?

컴포넌트는 **JSX를 반환하는 JavaScript 함수**입니다. 화면을 레고 블록처럼 작게 나누어 만들고, 조립해서 하나의 페이지를 완성합니다.

```jsx
// src/pages/NotFound.jsx - 가장 단순한 컴포넌트
const NotFound = () => {
  return <div>잘못된 페이지입니다.</div>;
};

export default NotFound;
```

컴포넌트 작성 규칙은 단 두 가지입니다.

1. **이름은 반드시 대문자로 시작**한다. (`header`는 HTML 태그로, `Header`는 컴포넌트로 인식)
2. **JSX(또는 null)를 반환**한다.

### 컴포넌트를 조합하기

감정 일기장의 홈 화면은 이렇게 여러 컴포넌트가 조립되어 있습니다.

```
HomePage
├── Header
│   ├── Button  ("<")
│   └── Button  (">")
└── DiaryList
    ├── Button  ("새 일기 쓰기")
    └── DiaryItem × N
        └── Button ("수정하기")
```

```jsx
// src/pages/HomePage.jsx (발췌)
return (
  <div>
    <Header
      title={DateUtils.toLocalDateString_YYYY_MM(pivotDate)}
      leftChild={<Button text={"<"} onClick={onDecreaseMonth} />}
      rightChild={<Button text={">"} onClick={onIncreaseMonth} />}
    />
    <DiaryList diaryList={monthlyDiaryList} />
  </div>
);
```

부모 컴포넌트 안에서 자식 컴포넌트를 **태그처럼** 사용합니다. 이렇게 컴포넌트들이 부모-자식 관계로 이어진 구조를 **컴포넌트 트리**라고 합니다.

### 모듈 시스템: export / import

컴포넌트는 보통 파일 하나에 하나씩 만들고, `export default`로 내보낸 뒤 필요한 곳에서 `import` 합니다.

```jsx
// Header.jsx
const Header = () => { /* ... */ };
export default Header;           // 기본 내보내기 - 파일당 하나

// App.jsx
export const StateContext = createContext([]);  // 이름 있는 내보내기 - 여러 개 가능
export default App;

// 사용하는 쪽
import Header from "../components/Header.jsx";   // default는 이름을 자유롭게
import { StateContext } from "../App.jsx";       // named는 중괄호 + 같은 이름
```

---

## 2. JSX란?

JSX는 **JavaScript 안에서 HTML처럼 생긴 문법을 쓸 수 있게 해주는 확장 문법**입니다. 빌드 시 일반 JavaScript 함수 호출(`jsx(...)` / `React.createElement(...)`)로 변환됩니다.

### JSX 안에서 JavaScript 쓰기: 중괄호 `{}`

```jsx
// src/components/Header.jsx
const Header = ({ title, leftChild, rightChild }) => {
  return (
    <header className="Header">
      <div className="header_left">{leftChild}</div>
      <div className="header_center">{title}</div>
      <div className="header_right">{rightChild}</div>
    </header>
  );
};
```

`{title}`처럼 중괄호 안에 JavaScript **표현식**을 넣으면 그 값이 화면에 출력됩니다.

### JSX 주의사항 4가지 (강의 핵심)

강의 원본 `section05/chapter11/src/components/Main.jsx`에 정리된 규칙입니다.

```jsx
// JSX 주의 사항
// 1. 중괄호 내부에는 자바스크립트 표현식만 넣을 수 있다
// 2. 숫자, 문자열, 배열 값만 렌더링 된다
// 3. 모든 태그는 닫혀있어야 한다
// 4. 최상위 태그는 반드시 하나여야만 한다
```

하나씩 예시로 보겠습니다.

**① 표현식만 가능** - 값으로 평가되는 코드만 넣을 수 있습니다. `if`, `for` 같은 "문(statement)"은 안 됩니다.

```jsx
<div>{count + 1}</div>                    // O 산술 연산
<div>{isLogin ? "로그아웃" : "로그인"}</div> // O 삼항 연산자
<div>{if (isLogin) { ... }}</div>         // X if문은 불가
```

**② 렌더링되는 값** - `true`, `false`, `null`, `undefined`는 화면에 아무것도 출력하지 않고, **일반 객체를 넣으면 에러**가 납니다.

```jsx
const user = { name: "홍길동" };
<div>{user}</div>       // X Error: Objects are not valid as a React child
<div>{user.name}</div>  // O
```

**③ 모든 태그는 닫는다** - `<img>`, `<input>`도 `/>`로 닫아야 합니다.

```jsx
<img src={emotion1} alt="emotion" />
<input type="date" value={date} onChange={onChange} />
```

**④ 최상위 태그는 하나** - 여러 요소를 반환하려면 부모로 감싸야 합니다. 불필요한 `<div>`를 만들기 싫다면 **Fragment `<>...</>`** 를 사용합니다.

```jsx
// X 최상위 요소가 두 개
return (
  <h1>제목</h1>
  <p>내용</p>
);

// O Fragment로 감싸기 - 실제 DOM에는 아무 태그도 생기지 않는다
return (
  <>
    <h1>제목</h1>
    <p>내용</p>
  </>
);
```

### HTML과 다른 속성 이름

| HTML | JSX | 이유 |
|---|---|---|
| `class` | `className` | `class`는 JS 예약어 |
| `for` | `htmlFor` | `for`는 JS 예약어 |
| `onclick` | `onClick` | 이벤트는 camelCase |
| `style="color: red"` | `style={{ color: "red" }}` | 스타일은 객체로 전달 |

---

## 3. 조건부 렌더링

조건에 따라 다른 화면을 보여주는 방법은 크게 세 가지입니다.

```jsx
// 1) if 문 + early return
// src/App.jsx - 데이터 로딩 중이면 로딩 화면만 보여준다
if (isLoading) {
  return <div>Data Loading...</div>;
}
return <Routes>...</Routes>;

// 2) 삼항 연산자 - 둘 중 하나
<h1>{light === "ON" ? "켜짐" : "꺼짐"}</h1>

// 3) && 연산자 - 조건이 참일 때만
{isSelected && <span>선택됨</span>}
```

이 프로젝트의 `Emotion` 컴포넌트는 **선택 여부에 따라 스타일을 바꾸는** 조건부 렌더링을 사용합니다.

```jsx
// src/components/Emotion.jsx
const Emotion = ({ emotion, isSelected = false, onClick }) => {
  return (
    <div
      className={"Emotion"}
      style={{ backgroundColor: isSelected ? emotion.color : null }}
      onClick={onClick}
    >
      <div className={"emotion_img"}>
        <img src={emotion.img} alt={`emotion-${emotion.id}`} />
      </div>
      <div
        className={"emotion_name"}
        style={{ color: isSelected ? "white" : null }}
      >
        {emotion.name}
      </div>
    </div>
  );
};
```

> **`&&` 사용 시 주의**: `{list.length && <List />}`에서 `length`가 `0`이면 화면에 **숫자 0이 출력**됩니다. `{list.length > 0 && <List />}`처럼 boolean으로 만들어 주세요.

---

## 4. 리스트 렌더링과 `key`

배열 데이터를 화면에 그릴 때는 `map()`을 사용합니다.

```jsx
// src/components/DiaryList.jsx (발췌)
<div className="list_wrapper">
  {sortedDiaryList.map((diary) => (
    <DiaryItem key={diary.id} {...diary} />
  ))}
</div>
```

```jsx
// src/components/Emotions.jsx (발췌)
{EmotionUtils.getAllEmotions().map((emotion) => (
  <Emotion
    key={emotion.id}
    emotion={emotion}
    isSelected={emotion.id === selectedEmotionId}
    onClick={() => onClick(emotion.id)}
  />
))}
```

### `key`는 왜 필요한가요?

React는 리스트가 바뀌었을 때 **어떤 항목이 추가/삭제/이동했는지** `key`로 구분합니다. `key`가 없거나 잘못되면 불필요하게 다시 그리거나, 입력 상태가 엉뚱한 항목에 남는 버그가 생깁니다.

```jsx
// X 배열 index를 key로 쓰면 정렬/삭제 시 문제가 생길 수 있다
{list.map((item, index) => <Item key={index} {...item} />)}

// O 데이터의 고유한 id를 사용
{list.map((item) => <Item key={item.id} {...item} />)}
```

감정 일기장은 "최신순/오래된 순" 정렬 기능이 있어서 항목 순서가 자주 바뀝니다. 그래서 반드시 `diary.id`를 key로 써야 합니다.

---

## 5. 스타일링: CSS 파일 import

이 프로젝트는 **컴포넌트마다 같은 이름의 CSS 파일**을 두고, 컴포넌트 이름을 최상위 `className`으로 사용하는 규칙을 따릅니다.

```
components/
├── Button.jsx
├── Button.css
├── Header.jsx
└── Header.css
```

```jsx
// src/components/Button.jsx
import "./Button.css";
import ButtonType from "../constants/ButtonType.js";

const Button = ({ text = "Button", type = ButtonType.DEFAULT, onClick }) => {
  return (
    <button className={`Button Button_${type}`} onClick={onClick}>
      {text}
    </button>
  );
};
```

```css
/* src/components/Button.css */
.Button {
  background-color: rgb(236, 236, 236);
  border: none;
  border-radius: 5px;
  padding: 10px 20px;
}
.Button_POSITIVE { background-color: rgb(100, 201, 100); color: white; }
.Button_NEGATIVE { background-color: rgb(253, 86, 95);  color: white; }
```

템플릿 리터럴로 `Button_${type}` 클래스를 붙여서 **타입별로 다른 스타일**을 적용합니다. `type` 값은 오타를 막기 위해 상수 클래스로 관리합니다.

```js
// src/constants/ButtonType.js
export default class ButtonType {
  static DEFAULT = "DEFAULT";
  static POSITIVE = "POSITIVE";
  static NEGATIVE = "NEGATIVE";
}
```

> **주의**: 일반 CSS import는 전역으로 적용됩니다. 그래서 `.Header .header_left`처럼 **컴포넌트 이름으로 범위를 좁혀** 이름 충돌을 피합니다. 규모가 커지면 CSS Modules(`Button.module.css`)나 CSS-in-JS를 고려해 보세요.

---

## 정리

- 컴포넌트는 **대문자로 시작하는, JSX를 반환하는 함수**다.
- JSX의 `{}`에는 **표현식**만, 최상위 태그는 **하나**(Fragment 활용), 태그는 **반드시 닫기**.
- 조건부 렌더링은 `if`/삼항/`&&`, 리스트 렌더링은 `map` + 고유한 `key`.
- 컴포넌트별 CSS 파일 + 컴포넌트 이름 className 규칙으로 스타일을 관리한다.

다음 글에서는 컴포넌트에 데이터를 전달하는 **Props**를 알아봅니다.

---

| 이전 글 | 목차 | 다음 글 |
|:---|:---:|---:|
| [← 01. React App 생성과 설정](./01-react-app-setup.md) | [전체 목차](../README.md) | [03. Props →](./03-props.md) |
